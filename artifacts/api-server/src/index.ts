import crypto from "crypto";
import { eq } from "drizzle-orm";
import app from "./app";
import { logger } from "./lib/logger";
import { db, adminUsersTable } from "@workspace/db";

const rawPort = process.env["PORT"];

if (!rawPort) {
  throw new Error(
    "PORT environment variable is required but was not provided.",
  );
}

const port = Number(rawPort);

if (Number.isNaN(port) || port <= 0) {
  throw new Error(`Invalid PORT value: "${rawPort}"`);
}

async function seedAdminUser() {
  const ADMIN_USERNAME = "admin";
  const ADMIN_PASSWORD = "admin123";

  const [existing] = await db
    .select()
    .from(adminUsersTable)
    .where(eq(adminUsersTable.username, ADMIN_USERNAME));

  if (!existing) {
    const passwordHash = crypto.createHash("sha256").update(ADMIN_PASSWORD).digest("hex");
    await db.insert(adminUsersTable).values({
      username: ADMIN_USERNAME,
      passwordHash,
    });
    logger.info("Admin user seeded successfully");
  }
}

seedAdminUser().catch((err) => {
  logger.error({ err }, "Failed to seed admin user");
});

app.listen(port, (err) => {
  if (err) {
    logger.error({ err }, "Error listening on port");
    process.exit(1);
  }

  logger.info({ port }, "Server listening");
});
