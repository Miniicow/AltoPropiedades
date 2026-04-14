import { eq } from "drizzle-orm";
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
  const passwordHash = hashPassword(ADMIN_PASSWORD);

  const allAdmins = await db.select().from(adminUsersTable);

  if (allAdmins.length === 0) {
    await db.insert(adminUsersTable).values({
      username: ADMIN_USERNAME,
      passwordHash,
    });
    logger.info("Admin user created");
  } else {
    const first = allAdmins[0];
    if (first.username !== ADMIN_USERNAME || first.passwordHash !== passwordHash) {
      await db
        .update(adminUsersTable)
        .set({ username: ADMIN_USERNAME, passwordHash })
        .where(eq(adminUsersTable.id, first.id));
      logger.info("Admin user updated");
    }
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
