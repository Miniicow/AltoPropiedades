import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, leadsTable, propertiesTable } from "@workspace/db";
import { CreateLeadBody } from "@workspace/api-zod";

const router: IRouter = Router();

router.post("/leads", async (req, res): Promise<void> => {
  const parsed = CreateLeadBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { name, email, phone, message, propertyId } = parsed.data;

  const [property] = await db
    .select({ title: propertiesTable.title })
    .from(propertiesTable)
    .where(eq(propertiesTable.id, propertyId));

  if (!property) {
    res.status(400).json({ error: "Property not found" });
    return;
  }

  const [lead] = await db
    .insert(leadsTable)
    .values({ name, email, phone, message, propertyId })
    .returning();

  res.status(201).json({
    id: lead.id,
    name: lead.name,
    email: lead.email,
    phone: lead.phone,
    message: lead.message,
    propertyId: lead.propertyId,
    propertyTitle: property.title,
    createdAt: lead.createdAt.toISOString(),
  });
});

export default router;
