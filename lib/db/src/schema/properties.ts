import { pgTable, text, serial, timestamp, numeric, integer, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const propertiesTable = pgTable("properties", {
  id: serial("id").primaryKey(),
  propertyCode: text("property_code").notNull().unique(),
  title: text("title").notNull(),
  description: text("description").notNull(),
  propertyType: text("property_type").notNull(),
  state: text("state").notNull(),
  city: text("city").notNull(),
  address: text("address").notNull(),
  price: numeric("price", { precision: 12, scale: 2 }),
  originalPrice: numeric("original_price", { precision: 12, scale: 2 }),
  discount: numeric("discount", { precision: 5, scale: 2 }),
  bedrooms: integer("bedrooms"),
  bathrooms: integer("bathrooms"),
  parkingSpaces: integer("parking_spaces"),
  areaSqm: numeric("area_sqm", { precision: 10, scale: 2 }),
  lotSizeSqm: numeric("lot_size_sqm", { precision: 10, scale: 2 }),
  judicialStatus: text("judicial_status").notNull(),
  productoVenta: text("producto_venta"),
  images: text("images").array().notNull().default([]),
  features: text("features").array().default([]),
  mapsUrl: text("maps_url"),
  latitude: numeric("latitude", { precision: 10, scale: 7 }),
  longitude: numeric("longitude", { precision: 10, scale: 7 }),
  featured: boolean("featured").notNull().default(false),
  status: text("status").notNull().default("activo"),
  isActive: boolean("is_active").notNull().default(true),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertPropertySchema = createInsertSchema(propertiesTable).omit({
  id: true,
  propertyCode: true,
  createdAt: true,
  updatedAt: true,
});
export type InsertProperty = z.infer<typeof insertPropertySchema>;
export type Property = typeof propertiesTable.$inferSelect;
