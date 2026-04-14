import { Router, type IRouter } from "express";
import { eq, count, desc } from "drizzle-orm";
import crypto from "crypto";
import { db, propertiesTable, leadsTable, adminUsersTable } from "@workspace/db";
import {
  AdminLoginBody,
  AdminLoginResponse,
  AdminMeResponse,
  AdminListPropertiesQueryParams,
  AdminListPropertiesResponse,
  AdminCreatePropertyBody,
  AdminUpdatePropertyParams,
  AdminUpdatePropertyBody,
  AdminUpdatePropertyResponse,
  AdminDeletePropertyParams,
  AdminListLeadsQueryParams,
  AdminListLeadsResponse,
  AdminDeleteLeadParams,
} from "@workspace/api-zod";

declare module "express-session" {
  interface SessionData {
    adminId: number;
    adminUsername: string;
  }
}

const router: IRouter = Router();

function hashPassword(password: string): string {
  return crypto.createHash("sha256").update(password).digest("hex");
}

function formatProperty(p: typeof propertiesTable.$inferSelect) {
  return {
    id: p.id,
    title: p.title,
    description: p.description,
    propertyType: p.propertyType,
    state: p.state,
    city: p.city,
    address: p.address,
    price: Number(p.price),
    originalPrice: p.originalPrice ? Number(p.originalPrice) : null,
    discount: p.discount ? Number(p.discount) : null,
    bedrooms: p.bedrooms,
    bathrooms: p.bathrooms,
    parkingSpaces: p.parkingSpaces,
    areaSqm: p.areaSqm ? Number(p.areaSqm) : null,
    lotSizeSqm: p.lotSizeSqm ? Number(p.lotSizeSqm) : null,
    judicialStatus: p.judicialStatus,
    images: p.images || [],
    features: p.features || [],
    mapsUrl: p.mapsUrl || null,
    latitude: p.latitude ? Number(p.latitude) : null,
    longitude: p.longitude ? Number(p.longitude) : null,
    featured: p.featured,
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
  const passwordHash = hashPassword(password);

  const [admin] = await db
    .select()
    .from(adminUsersTable)
    .where(eq(adminUsersTable.username, username));

  if (!admin || admin.passwordHash !== passwordHash) {
    res.status(401).json({ error: "Credenciales incorrectas" });
    return;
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

  const { page = 1, limit = 20 } = parsed.data;

  const [totalResult] = await db.select({ count: count() }).from(propertiesTable);
  const total = totalResult?.count ?? 0;
  const offset = (page - 1) * limit;

  const properties = await db
    .select()
    .from(propertiesTable)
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

router.post("/admin/properties", async (req, res): Promise<void> => {
  if (!requireAdmin(req, res)) return;

  const parsed = AdminCreatePropertyBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const data = parsed.data;

  const [property] = await db
    .insert(propertiesTable)
    .values({
      title: data.title,
      description: data.description,
      propertyType: data.propertyType,
      state: data.state,
      city: data.city,
      address: data.address,
      price: String(data.price),
      originalPrice: data.originalPrice != null ? String(data.originalPrice) : null,
      discount: data.discount != null ? String(data.discount) : null,
      bedrooms: data.bedrooms ?? null,
      bathrooms: data.bathrooms ?? null,
      parkingSpaces: data.parkingSpaces ?? null,
      areaSqm: data.areaSqm != null ? String(data.areaSqm) : null,
      lotSizeSqm: data.lotSizeSqm != null ? String(data.lotSizeSqm) : null,
      judicialStatus: data.judicialStatus,
      images: data.images ?? [],
      features: data.features ?? [],
      mapsUrl: data.mapsUrl ?? null,
      latitude: data.latitude != null ? String(data.latitude) : null,
      longitude: data.longitude != null ? String(data.longitude) : null,
      featured: data.featured ?? false,
    })
    .returning();

  res.status(201).json(formatProperty(property));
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

  if (data.title !== undefined) updateData.title = data.title;
  if (data.description !== undefined) updateData.description = data.description;
  if (data.propertyType !== undefined) updateData.propertyType = data.propertyType;
  if (data.state !== undefined) updateData.state = data.state;
  if (data.city !== undefined) updateData.city = data.city;
  if (data.address !== undefined) updateData.address = data.address;
  if (data.price !== undefined) updateData.price = String(data.price);
  if (data.originalPrice !== undefined) updateData.originalPrice = data.originalPrice != null ? String(data.originalPrice) : null;
  if (data.discount !== undefined) updateData.discount = data.discount != null ? String(data.discount) : null;
  if (data.bedrooms !== undefined) updateData.bedrooms = data.bedrooms;
  if (data.bathrooms !== undefined) updateData.bathrooms = data.bathrooms;
  if (data.parkingSpaces !== undefined) updateData.parkingSpaces = data.parkingSpaces;
  if (data.areaSqm !== undefined) updateData.areaSqm = data.areaSqm != null ? String(data.areaSqm) : null;
  if (data.lotSizeSqm !== undefined) updateData.lotSizeSqm = data.lotSizeSqm != null ? String(data.lotSizeSqm) : null;
  if (data.judicialStatus !== undefined) updateData.judicialStatus = data.judicialStatus;
  if (data.images !== undefined) updateData.images = data.images;
  if (data.features !== undefined) updateData.features = data.features;
  if (data.mapsUrl !== undefined) updateData.mapsUrl = data.mapsUrl ?? null;
  if (data.latitude !== undefined) updateData.latitude = data.latitude != null ? String(data.latitude) : null;
  if (data.longitude !== undefined) updateData.longitude = data.longitude != null ? String(data.longitude) : null;
  if (data.featured !== undefined) updateData.featured = data.featured;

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

  const { page = 1, limit = 20 } = parsed.data;

  const [totalResult] = await db.select({ count: count() }).from(leadsTable);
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

export default router;
