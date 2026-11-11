import app from "./app";
import { logger } from "./lib/logger";
import { db, adminUsersTable } from "@workspace/db";
import { seedInitialAdminUser } from "@workspace/db/seed-admin";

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
  const result = await seedInitialAdminUser({
    hasAnyAdmin: async () => {
      const [existingAdmin] = await db
        .select({ id: adminUsersTable.id })
        .from(adminUsersTable)
        .limit(1);

      return Boolean(existingAdmin);
    },
    insertIfUsernameAvailable: async (username, passwordHash) => {
      const [createdAdmin] = await db
        .insert(adminUsersTable)
        .values({ username, passwordHash })
        .onConflictDoNothing({ target: adminUsersTable.username })
        .returning({ id: adminUsersTable.id });

      return Boolean(createdAdmin);
    },
  });

  logger.info(
    result === "created"
      ? "Admin user created"
      : "Admin user already exists; initial seed skipped",
  );
}

async function startServer() {
  try {
    await seedAdminUser();
  } catch (err) {
    logger.error({ err }, "Failed to seed admin user; server will not start");
    process.exit(1);
  }

  app.listen(port, (err) => {
    if (err) {
      logger.error({ err }, "Error listening on port");
      process.exit(1);
    }

    logger.info({ port }, "Server listening");
  });
}

void startServer();
