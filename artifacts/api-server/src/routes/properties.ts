import { Router, type IRouter } from "express";
import { eq, and, ilike, gte, lte, sql, count, isNotNull } from "drizzle-orm";
import { db, propertiesTable } from "@workspace/db";
import {
  ListPropertiesQueryParams,
  ListPropertiesResponse,
  GetPropertyParams,
  GetPropertyResponse,
  GetPropertiesSummaryResponse,
  GetFeaturedPropertiesResponse,
  GetAvailableStatesResponse,
} from "@workspace/api-zod";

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

router.get("/properties", async (req, res): Promise<void> => {
  const parsed = ListPropertiesQueryParams.safeParse(req.query);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { propertyType, state, judicialStatus, productoVenta, search, minPrice, maxPrice, page = 1, limit = 12 } = parsed.data;

  const conditions = [isNotNull(propertiesTable.price), eq(propertiesTable.isActive, true)];
  if (propertyType) conditions.push(eq(propertiesTable.propertyType, propertyType));
  if (state) conditions.push(eq(propertiesTable.state, state));
  if (judicialStatus) conditions.push(eq(propertiesTable.judicialStatus, judicialStatus));
  if (productoVenta) conditions.push(eq(propertiesTable.productoVenta, productoVenta));
  if (search) conditions.push(ilike(propertiesTable.title, `%${search}%`));
  if (minPrice != null) conditions.push(gte(propertiesTable.price, String(minPrice)));
  if (maxPrice != null) conditions.push(lte(propertiesTable.price, String(maxPrice)));

  const where = conditions.length > 0 ? and(...conditions) : undefined;

  const [totalResult] = await db
    .select({ count: count() })
    .from(propertiesTable)
    .where(where);

  const total = totalResult?.count ?? 0;
  const offset = (page - 1) * limit;

  const properties = await db
    .select()
    .from(propertiesTable)
    .where(where)
    .orderBy(propertiesTable.createdAt)
    .limit(limit)
    .offset(offset);

  res.json(
    ListPropertiesResponse.parse({
      properties: properties.map(formatProperty),
      total,
      page,
      totalPages: Math.ceil(total / limit),
    }),
  );
});

router.get("/properties/summary", async (_req, res): Promise<void> => {
  const visible = eq(propertiesTable.isActive, true);

  const [totalResult] = await db.select({ count: count() }).from(propertiesTable).where(visible);

  const byType = await db
    .select({ type: propertiesTable.propertyType, count: count() })
    .from(propertiesTable)
    .where(visible)
    .groupBy(propertiesTable.propertyType);

  const byState = await db
    .select({ state: propertiesTable.state, count: count() })
    .from(propertiesTable)
    .where(visible)
    .groupBy(propertiesTable.state);

  const byStatus = await db
    .select({ status: propertiesTable.judicialStatus, count: count() })
    .from(propertiesTable)
    .where(visible)
    .groupBy(propertiesTable.judicialStatus);

  const byPropertyStatus = await db
    .select({ status: propertiesTable.status, count: count() })
    .from(propertiesTable)
    .where(visible)
    .groupBy(propertiesTable.status);

  const activeProperties = byPropertyStatus.find((s) => s.status === "activo")?.count ?? 0;
  const soldProperties = byPropertyStatus.find((s) => s.status === "vendido")?.count ?? 0;

  res.json(
    GetPropertiesSummaryResponse.parse({
      totalProperties: totalResult?.count ?? 0,
      activeProperties,
      soldProperties,
      byType,
      byState,
      byStatus,
    }),
  );
});

router.get("/properties/featured", async (_req, res): Promise<void> => {
  const featured = await db
    .select()
    .from(propertiesTable)
    .where(and(eq(propertiesTable.featured, true), isNotNull(propertiesTable.price), eq(propertiesTable.isActive, true)))
    .limit(6);

  res.json(GetFeaturedPropertiesResponse.parse(featured.map(formatProperty)));
});

router.get("/properties/states", async (_req, res): Promise<void> => {
  const states = await db
    .selectDistinct({ state: propertiesTable.state })
    .from(propertiesTable)
    .where(and(isNotNull(propertiesTable.price), eq(propertiesTable.isActive, true)))
    .orderBy(propertiesTable.state);

  res.json(GetAvailableStatesResponse.parse(states.map((s) => s.state)));
});

router.get("/properties/:id", async (req, res): Promise<void> => {
  const params = GetPropertyParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }

  const raw = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
  const id = parseInt(raw, 10);

  const [property] = await db
    .select()
    .from(propertiesTable)
    .where(eq(propertiesTable.id, id));

  if (!property || property.price == null || !property.isActive) {
    res.status(404).json({ error: "Property not found" });
    return;
  }

  res.json(GetPropertyResponse.parse(formatProperty(property)));
});

export default router;
