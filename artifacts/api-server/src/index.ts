import app from "./app";
import { logger } from "./lib/logger";
import { db, adminUsersTable } from "@workspace/db";
import { ADMIN_USERNAME, ADMIN_PASSWORD, hashPassword } from "@workspace/db/seed-admin";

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
  const [existingAdmin] = await db
    .select({ id: adminUsersTable.id })
    .from(adminUsersTable)
    .limit(1);

  if (existingAdmin) {
    logger.info("Admin user already exists; initial seed skipped");
    return;
  }

  const [createdAdmin] = await db
    .insert(adminUsersTable)
    .values({
      username: ADMIN_USERNAME,
      passwordHash: hashPassword(ADMIN_PASSWORD),
    })
    .onConflictDoNothing({ target: adminUsersTable.username })
    .returning({ id: adminUsersTable.id });

  logger.info(
    createdAdmin
      ? "Admin user created"
      : "Admin user already exists; initial seed skipped",
  );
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
