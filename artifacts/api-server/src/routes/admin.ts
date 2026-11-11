import { Router, type IRouter } from "express";
import { and, eq, count, desc, ilike, or } from "drizzle-orm";
import multer from "multer";
import ExcelJS from "exceljs";
import { db, propertiesTable, leadsTable, adminUsersTable } from "@workspace/db";
import { hashPassword, verifyPassword } from "@workspace/db/seed-admin";
import { resolveMapCoordinates } from "../lib/maps";
import {
  AdminLoginBody,
  AdminLoginResponse,
  AdminMeResponse,
  AdminListPropertiesQueryParams,
  AdminListPropertiesResponse,
  AdminGetAvailableStatesResponse,
  AdminGetPropertyResponse,
  AdminCreatePropertyBody,
  AdminUpdatePropertyParams,
  AdminUpdatePropertyBody,
  AdminUpdatePropertyResponse,
  AdminDeletePropertyParams,
  AdminListLeadsQueryParams,
  AdminListLeadsResponse,
  AdminDeleteLeadParams,
  CreatePropertyBodyPropertyType,
  CreatePropertyBodyJudicialStatus,
  CreatePropertyBodyProductoVenta,
} from "@workspace/api-zod";

declare module "express-session" {
  interface SessionData {
    adminId: number;
    adminUsername: string;
  }
}

const router: IRouter = Router();

function formatProperty(p: typeof propertiesTable.$inferSelect) {
  return {
    id: p.id,
    propertyCode: p.propertyCode,
    title: p.title,
    description: p.description,
    propertyType: p.propertyType,
    state: p.state,
    city: p.city,
    address: p.address,
    price: p.price != null ? Number(p.price) : null,
    originalPrice: p.originalPrice ? Number(p.originalPrice) : null,
    discount: p.discount ? Number(p.discount) : null,
    bedrooms: p.bedrooms,
    bathrooms: p.bathrooms,
    parkingSpaces: p.parkingSpaces,
    areaSqm: p.areaSqm ? Number(p.areaSqm) : null,
    lotSizeSqm: p.lotSizeSqm ? Number(p.lotSizeSqm) : null,
    judicialStatus: p.judicialStatus,
    productoVenta: p.productoVenta,
    images: p.images || [],
    features: p.features || [],
    mapsUrl: p.mapsUrl || null,
    latitude: p.latitude ? Number(p.latitude) : null,
    longitude: p.longitude ? Number(p.longitude) : null,
    featured: p.featured,
    status: p.status,
    isActive: p.isActive,
    createdAt: p.createdAt.toISOString(),
    updatedAt: p.updatedAt.toISOString(),
  };
}

function requireAdmin(req: any, res: any): boolean {
  if (!req.session?.adminId) {
    res.status(401).json({ error: "Unauthorized" });
    return false;
  }
  return true;
}

router.post("/admin/login", async (req, res): Promise<void> => {
  const parsed = AdminLoginBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { username, password } = parsed.data;

  const [admin] = await db
    .select()
    .from(adminUsersTable)
    .where(eq(adminUsersTable.username, username));

  if (!admin) {
    res.status(401).json({ error: "Credenciales incorrectas" });
    return;
  }

  const verification = await verifyPassword(password, admin.passwordHash);
  if (!verification.valid) {
    res.status(401).json({ error: "Credenciales incorrectas" });
    return;
  }

  if (verification.needsRehash) {
    const upgradedHash = await hashPassword(password);
    const [updatedAdmin] = await db
      .update(adminUsersTable)
      .set({ passwordHash: upgradedHash })
      .where(
        and(
          eq(adminUsersTable.id, admin.id),
          eq(adminUsersTable.passwordHash, admin.passwordHash),
        ),
      )
      .returning({ id: adminUsersTable.id });

    if (!updatedAdmin) {
      res.status(401).json({ error: "Credenciales incorrectas" });
      return;
    }
  }

  req.session.adminId = admin.id;
  req.session.adminUsername = admin.username;

  res.json(
    AdminLoginResponse.parse({
      success: true,
      username: admin.username,
    }),
  );
});

router.get("/admin/me", async (req, res): Promise<void> => {
  if (!requireAdmin(req, res)) return;

  res.json(
    AdminMeResponse.parse({
      success: true,
      username: req.session.adminUsername!,
    }),
  );
});

router.post("/admin/logout", async (req, res): Promise<void> => {
  req.session.destroy((err) => {
    if (err) {
      res.status(500).json({ error: "Failed to logout" });
      return;
    }
    res.clearCookie("connect.sid");
    res.json({ success: true });
  });
});

router.get("/admin/properties", async (req, res): Promise<void> => {
  if (!requireAdmin(req, res)) return;

  const parsed = AdminListPropertiesQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { propertyType, state, page = 1, limit = 20 } = parsed.data;
  const conditions = [];
  if (propertyType) conditions.push(eq(propertiesTable.propertyType, propertyType));
  if (state) conditions.push(eq(propertiesTable.state, state));
  const where = conditions.length > 0 ? and(...conditions) : undefined;

  const [totalResult] = await db.select({ count: count() }).from(propertiesTable).where(where);
  const total = totalResult?.count ?? 0;
  const offset = (page - 1) * limit;

  const properties = await db
    .select()
    .from(propertiesTable)
    .where(where)
    .orderBy(desc(propertiesTable.createdAt))
    .limit(limit)
    .offset(offset);

  res.json(
    AdminListPropertiesResponse.parse({
      properties: properties.map(formatProperty),
      total,
      page,
      totalPages: Math.ceil(total / limit),
    }),
  );
});

router.get("/admin/properties/states", async (req, res): Promise<void> => {
  if (!requireAdmin(req, res)) return;

  const states = await db
    .selectDistinct({ state: propertiesTable.state })
    .from(propertiesTable)
    .orderBy(propertiesTable.state);

  res.json(AdminGetAvailableStatesResponse.parse(states.map(({ state }) => state)));
});

router.post("/admin/properties", async (req, res): Promise<void> => {
  if (!requireAdmin(req, res)) return;

  const parsed = AdminCreatePropertyBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const data = parsed.data;

  let latitude = data.latitude != null ? String(data.latitude) : null;
  let longitude = data.longitude != null ? String(data.longitude) : null;
  if (data.mapsUrl && (latitude === null || longitude === null)) {
    const coords = await resolveMapCoordinates(data.mapsUrl);
    if (coords) {
      latitude = String(coords.latitude);
      longitude = String(coords.longitude);
    }
  }

  const [property] = await db
    .insert(propertiesTable)
    .values({
      propertyCode: data.propertyCode,
      title: data.title,
      description: data.description,
      propertyType: data.propertyType,
      state: data.state,
      city: data.city,
      address: data.address,
      price: data.price != null ? String(data.price) : null,
      originalPrice: data.originalPrice ? String(data.originalPrice) : null,
      discount: data.discount ? String(data.discount) : null,
      bedrooms: data.bedrooms ?? null,
      bathrooms: data.bathrooms ?? null,
      parkingSpaces: data.parkingSpaces ?? null,
      areaSqm: data.areaSqm != null ? String(data.areaSqm) : null,
      lotSizeSqm: data.lotSizeSqm != null ? String(data.lotSizeSqm) : null,
      judicialStatus: data.judicialStatus,
      productoVenta: data.productoVenta ?? null,
      images: data.images ?? [],
      features: data.features ?? [],
      mapsUrl: data.mapsUrl ?? null,
      latitude,
      longitude,
      featured: data.featured ?? false,
      status: data.status ?? "activo",
      isActive: data.isActive ?? true,
    })
    .returning();

  res.status(201).json(formatProperty(property));
});

router.get("/admin/properties/:id", async (req, res, next): Promise<void> => {
  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);

  if (isNaN(id)) {
    next();
    return;
  }

  if (!requireAdmin(req, res)) return;

  const [property] = await db
    .select()
    .from(propertiesTable)
    .where(eq(propertiesTable.id, id));

  if (!property) {
    res.status(404).json({ error: "Property not found" });
    return;
  }

  res.json(AdminGetPropertyResponse.parse(formatProperty(property)));
});

router.patch("/admin/properties/:id", async (req, res): Promise<void> => {
  if (!requireAdmin(req, res)) return;

  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);

  if (isNaN(id)) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }

  const parsed = AdminUpdatePropertyBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const data = parsed.data;
  const updateData: Record<string, any> = {};

  if (data.propertyCode !== undefined) updateData.propertyCode = data.propertyCode;
  if (data.title !== undefined) updateData.title = data.title;
  if (data.description !== undefined) updateData.description = data.description;
  if (data.propertyType !== undefined) updateData.propertyType = data.propertyType;
  if (data.state !== undefined) updateData.state = data.state;
  if (data.city !== undefined) updateData.city = data.city;
  if (data.address !== undefined) updateData.address = data.address;
  if (data.price !== undefined) updateData.price = data.price != null ? String(data.price) : null;
  if (data.originalPrice !== undefined) updateData.originalPrice = data.originalPrice ? String(data.originalPrice) : null;
  if (data.discount !== undefined) updateData.discount = data.discount != null ? String(data.discount) : null;
  if (data.bedrooms !== undefined) updateData.bedrooms = data.bedrooms;
  if (data.bathrooms !== undefined) updateData.bathrooms = data.bathrooms;
  if (data.parkingSpaces !== undefined) updateData.parkingSpaces = data.parkingSpaces;
  if (data.areaSqm !== undefined) updateData.areaSqm = data.areaSqm != null ? String(data.areaSqm) : null;
  if (data.lotSizeSqm !== undefined) updateData.lotSizeSqm = data.lotSizeSqm != null ? String(data.lotSizeSqm) : null;
  if (data.judicialStatus !== undefined) updateData.judicialStatus = data.judicialStatus;
  if (data.productoVenta !== undefined) updateData.productoVenta = data.productoVenta ?? null;
  if (data.images !== undefined) updateData.images = data.images;
  if (data.features !== undefined) updateData.features = data.features;
  if (data.mapsUrl !== undefined) updateData.mapsUrl = data.mapsUrl ?? null;
  if (data.latitude !== undefined) updateData.latitude = data.latitude != null ? String(data.latitude) : null;
  if (data.longitude !== undefined) updateData.longitude = data.longitude != null ? String(data.longitude) : null;
  if (data.featured !== undefined) updateData.featured = data.featured;
  if (data.status !== undefined) updateData.status = data.status;
  if (data.isActive !== undefined) updateData.isActive = data.isActive;

  // When the maps link changes (and coords weren't supplied explicitly),
  // re-resolve coordinates so the public map matches the pasted location.
  if (data.mapsUrl !== undefined && data.latitude === undefined && data.longitude === undefined) {
    if (!data.mapsUrl) {
      // Link explicitly cleared: drop the stored coordinates too.
      updateData.latitude = null;
      updateData.longitude = null;
    } else {
      const [existing] = await db
        .select({ mapsUrl: propertiesTable.mapsUrl })
        .from(propertiesTable)
        .where(eq(propertiesTable.id, id))
        .limit(1);
      // Only hit the network when the link actually changed, and never wipe
      // existing coordinates on a transient resolution failure.
      if (existing && existing.mapsUrl !== data.mapsUrl) {
        const coords = await resolveMapCoordinates(data.mapsUrl);
        if (coords) {
          updateData.latitude = String(coords.latitude);
          updateData.longitude = String(coords.longitude);
        }
      }
    }
  }

  const [property] = await db
    .update(propertiesTable)
    .set(updateData)
    .where(eq(propertiesTable.id, id))
    .returning();

  if (!property) {
    res.status(404).json({ error: "Property not found" });
    return;
  }

  res.json(AdminUpdatePropertyResponse.parse(formatProperty(property)));
});

router.delete("/admin/properties/:id", async (req, res): Promise<void> => {
  if (!requireAdmin(req, res)) return;

  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);

  if (isNaN(id)) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }

  const [property] = await db
    .delete(propertiesTable)
    .where(eq(propertiesTable.id, id))
    .returning();

  if (!property) {
    res.status(404).json({ error: "Property not found" });
    return;
  }

  res.sendStatus(204);
});

router.get("/admin/leads", async (req, res): Promise<void> => {
  if (!requireAdmin(req, res)) return;

  const parsed = AdminListLeadsQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { page = 1, limit = 20, search, propertyId } = parsed.data;
  const conditions = [];
  if (propertyId) conditions.push(eq(leadsTable.propertyId, propertyId));
  const normalizedSearch = search?.trim();
  if (normalizedSearch) {
    const pattern = `%${normalizedSearch}%`;
    conditions.push(
      or(
        ilike(leadsTable.name, pattern),
        ilike(leadsTable.email, pattern),
        ilike(leadsTable.phone, pattern),
      )!,
    );
  }
  const where = conditions.length > 0 ? and(...conditions) : undefined;

  const [totalResult] = await db
    .select({ count: count() })
    .from(leadsTable)
    .where(where);
  const total = totalResult?.count ?? 0;
  const offset = (page - 1) * limit;

  const leads = await db
    .select({
      id: leadsTable.id,
      name: leadsTable.name,
      email: leadsTable.email,
      phone: leadsTable.phone,
      message: leadsTable.message,
      propertyId: leadsTable.propertyId,
      propertyTitle: propertiesTable.title,
      createdAt: leadsTable.createdAt,
    })
    .from(leadsTable)
    .leftJoin(propertiesTable, eq(leadsTable.propertyId, propertiesTable.id))
    .where(where)
    .orderBy(desc(leadsTable.createdAt))
    .limit(limit)
    .offset(offset);

  res.json(
    AdminListLeadsResponse.parse({
      leads: leads.map((l) => ({
        ...l,
        propertyTitle: l.propertyTitle || "Propiedad eliminada",
        createdAt: l.createdAt.toISOString(),
      })),
      total,
      page,
      totalPages: Math.ceil(total / limit),
    }),
  );
});

router.get("/admin/leads/export", async (req, res): Promise<void> => {
  if (!requireAdmin(req, res)) return;

  try {
    const leads = await db
      .select({
        id: leadsTable.id,
        name: leadsTable.name,
        email: leadsTable.email,
        phone: leadsTable.phone,
        message: leadsTable.message,
        propertyId: leadsTable.propertyId,
        propertyTitle: propertiesTable.title,
        createdAt: leadsTable.createdAt,
      })
      .from(leadsTable)
      .leftJoin(propertiesTable, eq(leadsTable.propertyId, propertiesTable.id))
      .orderBy(desc(leadsTable.createdAt));

    const workbook = new ExcelJS.Workbook();
    const worksheet = workbook.addWorksheet("Contactos");
    worksheet.columns = [
      { header: "Fecha", key: "createdAt", width: 22 },
      { header: "Nombre", key: "name", width: 28 },
      { header: "Correo electrónico", key: "email", width: 34 },
      { header: "Teléfono", key: "phone", width: 20 },
      { header: "Propiedad de interés", key: "propertyTitle", width: 36 },
      { header: "ID de propiedad", key: "propertyId", width: 18 },
      { header: "Mensaje", key: "message", width: 60 },
    ];
    worksheet.addRows(
      leads.map((lead) => ({
        ...lead,
        propertyTitle: lead.propertyTitle || "Propiedad eliminada",
      })),
    );
    worksheet.getRow(1).font = { bold: true };
    worksheet.autoFilter = {
      from: "A1",
      to: `G${Math.max(1, leads.length + 1)}`,
    };
    worksheet.views = [{ state: "frozen", ySplit: 1 }];

    const buffer = Buffer.from(await workbook.xlsx.writeBuffer());
    res.setHeader(
      "Content-Type",
      "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    );
    res.setHeader(
      "Content-Disposition",
      'attachment; filename="contactos_alto_propiedades.xlsx"',
    );
    res.send(buffer);
  } catch (error) {
    req.log.error({ err: error }, "Failed to export contact leads");
    res.status(500).json({ error: "No se pudo generar el archivo de contactos." });
  }
});

router.delete("/admin/leads/:id", async (req, res): Promise<void> => {
  if (!requireAdmin(req, res)) return;

  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);

  if (isNaN(id)) {
    res.status(400).json({ error: "Invalid id" });
    return;
  }

  const [lead] = await db
    .delete(leadsTable)
    .where(eq(leadsTable.id, id))
    .returning();

  if (!lead) {
    res.status(404).json({ error: "Lead not found" });
    return;
  }

  res.sendStatus(204);
});

const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 10 * 1024 * 1024 } });

const TEMPLATE_COLUMNS = [
  "id_propiedad",
  "titulo",
  "descripcion",
  "tipo_propiedad",
  "estado",
  "ciudad",
  "direccion",
  "enlace_google_maps",
  "precio",
  "valor_comercial",
  "descuento_porcentaje",
  "recamaras",
  "banos",
  "estacionamientos",
  "construccion_m2",
  "terreno_m2",
  "estatus_juridico",
  "producto_venta",
  "amenidades",
  "destacada",
];

const VALID_PROPERTY_TYPES: string[] = Object.values(CreatePropertyBodyPropertyType);
const VALID_JUDICIAL_STATUSES: string[] = Object.values(CreatePropertyBodyJudicialStatus);
const VALID_PRODUCTO_VENTA: string[] = Object.values(CreatePropertyBodyProductoVenta);

router.get("/admin/properties/template", async (req, res): Promise<void> => {
  if (!requireAdmin(req, res)) return;

  const wb = new ExcelJS.Workbook();

  const ws = wb.addWorksheet("Propiedades");
  ws.columns = TEMPLATE_COLUMNS.map((col) => ({
    header: col,
    key: col,
    width: Math.max(col.length + 2, 20),
  }));

  ws.addRow({
    id_propiedad: "AP-001",
    titulo: "Casa en Polanco",
    descripcion: "Hermosa casa de 3 pisos con jardín",
    tipo_propiedad: "casa",
    estado: "Ciudad de México",
    ciudad: "Miguel Hidalgo",
    direccion: "Polanco, Calle Ejemplo 123",
    enlace_google_maps: "https://maps.google.com/?q=19.4326,-99.1332",
    precio: 2500000,
    valor_comercial: 3500000,
    descuento_porcentaje: 28.5,
    recamaras: 3,
    banos: 2.5,
    estacionamientos: 2,
    construccion_m2: 250,
    terreno_m2: 300,
    estatus_juridico: "adjudicado",
    producto_venta: "compraventa_con_posesion",
    amenidades: "Alberca, Jardín, Vigilancia 24/7",
    destacada: "sí",
  });

  ws.addRow({
    id_propiedad: "AP-002",
    titulo: "Departamento en Reforma",
    descripcion: "Departamento con vista panorámica",
    tipo_propiedad: "departamento",
    estado: "Ciudad de México",
    ciudad: "Cuauhtémoc",
    direccion: "Paseo de la Reforma 200",
    enlace_google_maps: "",
    precio: 1800000,
    valor_comercial: 2400000,
    descuento_porcentaje: 25,
    recamaras: 2,
    banos: 2,
    estacionamientos: 1,
    construccion_m2: 120,
    terreno_m2: "",
    estatus_juridico: "en_proceso",
    producto_venta: "cesion_derechos_litigiosa",
    amenidades: "Gimnasio, Roof Garden",
    destacada: "no",
  });

  const wsInstructions = wb.addWorksheet("Instrucciones");
  wsInstructions.columns = [
    { width: 25 },
    { width: 35 },
    { width: 12 },
    { width: 50 },
  ];

  const instructionsData = [
    ["Campo", "Descripción", "Requerido", "Valores permitidos"],
    ["id_propiedad", "Identificador único de la propiedad", "Sí", "Texto libre (debe ser único)"],
    ["titulo", "Nombre de la propiedad", "Sí", "Texto libre"],
    ["descripcion", "Descripción completa", "Sí", "Texto libre"],
    ["tipo_propiedad", "Tipo de inmueble", "Sí", VALID_PROPERTY_TYPES.join(", ")],
    ["estado", "Estado de la república", "Sí", "Texto libre"],
    ["ciudad", "Ciudad o municipio", "Sí", "Texto libre"],
    ["direccion", "Dirección o colonia", "Sí", "Texto libre"],
    ["enlace_google_maps", "URL de Google Maps", "No", "URL válida o vacío"],
    ["precio", "Precio de venta", "No", "Número o vacío (sin precio queda como borrador)"],
    ["valor_comercial", "Valor comercial original", "No", "Número o vacío"],
    ["descuento_porcentaje", "Porcentaje de descuento", "No", "Número o vacío"],
    ["recamaras", "Número de recámaras", "No", "Número o vacío"],
    ["banos", "Número de baños", "No", "Número o vacío"],
    ["estacionamientos", "Espacios de estacionamiento", "No", "Número o vacío"],
    ["construccion_m2", "Metros cuadrados de construcción", "No", "Número o vacío"],
    ["terreno_m2", "Metros cuadrados de terreno", "No", "Número o vacío"],
    ["estatus_juridico", "Estatus jurídico", "Sí", VALID_JUDICIAL_STATUSES.join(", ")],
    ["producto_venta", "Producto de venta (formalización)", "No", VALID_PRODUCTO_VENTA.join(", ") + " o vacío"],
    ["amenidades", "Lista separada por comas", "No", "Texto libre"],
    ["destacada", "Mostrar en página de inicio", "No", "sí / no"],
  ];
  instructionsData.forEach((row) => wsInstructions.addRow(row));

  const buf = Buffer.from(await wb.xlsx.writeBuffer());

  res.setHeader("Content-Type", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet");
  res.setHeader("Content-Disposition", "attachment; filename=template_propiedades.xlsx");
  res.send(buf);
});

router.post("/admin/properties/batch", upload.single("file"), async (req, res): Promise<void> => {
  if (!requireAdmin(req, res)) return;

  const file = (req as any).file;
  if (!file) {
    res.status(400).json({ error: "No se envió ningún archivo" });
    return;
  }

  const wb = new ExcelJS.Workbook();
  try {
    await wb.xlsx.load(file.buffer);
  } catch {
    res.status(400).json({ error: "No se pudo leer el archivo. Asegúrate de que sea un archivo .xlsx válido." });
    return;
  }

  const ws = wb.worksheets[0];
  if (!ws) {
    res.status(400).json({ error: "El archivo no contiene hojas de cálculo." });
    return;
  }

  const getCellValue = (cell: ExcelJS.Cell): any => {
    const v = cell.value;
    if (v === null || v === undefined) return "";
    if (typeof v === "object" && "formula" in v) return (v as ExcelJS.CellFormulaValue).result ?? "";
    if (typeof v === "object" && "richText" in v) return (v as ExcelJS.CellRichTextValue).richText.map((r) => r.text).join("");
    if (typeof v === "object" && "text" in v) return (v as ExcelJS.CellHyperlinkValue).text;
    return v;
  };

  const headers: string[] = [];
  const headerRow = ws.getRow(1);
  headerRow.eachCell({ includeEmpty: false }, (cell, colNumber) => {
    headers[colNumber - 1] = String(getCellValue(cell) ?? "").trim();
  });

  const rows: any[] = [];
  ws.eachRow((row, rowNumber) => {
    if (rowNumber === 1) return;
    const hasData = row.values && (row.values as any[]).some((v: any, i: number) => i > 0 && v !== null && v !== undefined && v !== "");
    if (!hasData) return;
    const obj: Record<string, any> = {};
    headers.forEach((header, idx) => {
      if (header) obj[header] = getCellValue(row.getCell(idx + 1));
    });
    rows.push(obj);
  });

  if (rows.length === 0) {
    res.status(400).json({ error: "El archivo está vacío. Agrega al menos una fila de datos." });
    return;
  }

  const toText = (val: any): string => {
    if (val == null) return "";
    return String(val).trim();
  };

  const toNumber = (val: any): number => {
    if (val == null || val === "") return NaN;
    if (typeof val === "number") return val;
    const cleaned = String(val).replace(/[$,\s%]/g, "").trim();
    return Number(cleaned);
  };

  const toOptionalNumber = (val: any): number | null => {
    if (val == null || val === "") return null;
    const n = toNumber(val);
    return isNaN(n) ? null : n;
  };

  const results: { row: number; status: "ok" | "error"; title?: string; error?: string }[] = [];
  let created = 0;

  for (let i = 0; i < rows.length; i++) {
    const row = rows[i];
    const rowNum = i + 2;

    try {
      const propertyCode = toText(row.id_propiedad);
      const title = toText(row.titulo);
      const description = toText(row.descripcion);
      const propertyType = toText(row.tipo_propiedad).toLowerCase();
      const state = toText(row.estado);
      const city = toText(row.ciudad);
      const address = toText(row.direccion);
      const mapsUrl = toText(row.enlace_google_maps) || null;
      const price = toOptionalNumber(row.precio);
      const judicialStatus = toText(row.estatus_juridico).toLowerCase();
      const productoVenta = toText(row.producto_venta).toLowerCase() || null;

      if (!propertyCode) throw new Error("Falta el ID de propiedad (id_propiedad)");
      if (!title) throw new Error("Falta el título");
      if (!description) throw new Error("Falta la descripción");
      if (!VALID_PROPERTY_TYPES.includes(propertyType)) throw new Error(`Tipo de propiedad inválido: "${row.tipo_propiedad}". Valores: ${VALID_PROPERTY_TYPES.join(", ")}`);
      if (!state) throw new Error("Falta el estado");
      if (!city) throw new Error("Falta la ciudad");
      if (!address) throw new Error("Falta la dirección");
      if (!VALID_JUDICIAL_STATUSES.includes(judicialStatus)) throw new Error(`Estatus jurídico inválido: "${row.estatus_juridico}". Valores: ${VALID_JUDICIAL_STATUSES.join(", ")}`);
      if (productoVenta && !VALID_PRODUCTO_VENTA.includes(productoVenta)) throw new Error(`Producto de venta inválido: "${row.producto_venta}". Valores: ${VALID_PRODUCTO_VENTA.join(", ")}`);

      const originalPrice = toOptionalNumber(row.valor_comercial);
      const discount = toOptionalNumber(row.descuento_porcentaje);
      const bedrooms = toOptionalNumber(row.recamaras) != null ? Math.round(toOptionalNumber(row.recamaras)!) : null;
      const bathrooms = toOptionalNumber(row.banos) != null ? Math.round(toOptionalNumber(row.banos)!) : null;
      const parkingSpaces = toOptionalNumber(row.estacionamientos) != null ? Math.round(toOptionalNumber(row.estacionamientos)!) : null;
      const areaSqm = toOptionalNumber(row.construccion_m2);
      const lotSizeSqm = toOptionalNumber(row.terreno_m2);

      const amenitiesVal = row.amenidades ?? row.Amenidades ?? row.AMENIDADES ?? "";
      const amenitiesRaw = toText(amenitiesVal);
      const features = amenitiesRaw ? amenitiesRaw.split(/[,;|]+/).map((s: string) => s.trim()).filter(Boolean) : [];

      const featuredRaw = String(row.destacada || "").trim().toLowerCase();
      const featured = featuredRaw === "sí" || featuredRaw === "si" || featuredRaw === "yes" || featuredRaw === "1" || featuredRaw === "true";

      const coords = mapsUrl ? await resolveMapCoordinates(mapsUrl) : null;

      await db.insert(propertiesTable).values({
        propertyCode,
        title,
        description,
        propertyType,
        state,
        city,
        address,
        mapsUrl,
        latitude: coords ? String(coords.latitude) : null,
        longitude: coords ? String(coords.longitude) : null,
        price: price != null ? String(price) : null,
        originalPrice: originalPrice != null ? String(originalPrice) : null,
        discount: discount != null ? String(discount) : null,
        bedrooms,
        bathrooms,
        parkingSpaces,
        areaSqm: areaSqm != null ? String(areaSqm) : null,
        lotSizeSqm: lotSizeSqm != null ? String(lotSizeSqm) : null,
        judicialStatus,
        productoVenta,
        images: [],
        features,
        featured,
      });

      results.push({ row: rowNum, status: "ok", title });
      created++;
    } catch (err: any) {
      const pgErr = err?.cause || err;
      let errorMsg = pgErr.message || err.message || "Error desconocido";
      if (pgErr.code === "23505") {
        errorMsg = "Propiedad duplicada: ya existe un registro con los mismos datos.";
      } else if (pgErr.code === "23502") {
        const col = pgErr.column || "";
        errorMsg = `Campo obligatorio faltante en la base de datos${col ? `: ${col}` : ""}.`;
      } else if (pgErr.code === "22P02") {
        errorMsg = "Tipo de dato inválido: revisa que los números sean números y los textos sean textos.";
      } else if (pgErr.code === "22003") {
        errorMsg = "Número fuera de rango: el precio o algún valor numérico es demasiado grande.";
      } else if (pgErr.detail) {
        errorMsg = `${errorMsg} — ${pgErr.detail}`;
      }
      results.push({ row: rowNum, status: "error", title: String(row.titulo || ""), error: errorMsg });
    }
  }

  res.json({ total: rows.length, created, errors: rows.length - created, results });
});

export default router;
