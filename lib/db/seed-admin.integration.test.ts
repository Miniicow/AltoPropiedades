import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { test } from "node:test";
import { drizzle } from "drizzle-orm/node-postgres";
import pg from "pg";
import { adminUsersTable } from "./src/schema/admin.ts";
import {
  ADMIN_PASSWORD,
  ADMIN_USERNAME,
  seedInitialAdminUser,
  type AdminSeedStore,
  verifyPassword,
} from "./seed-admin.ts";

const { Pool } = pg;
const testDatabaseUrl = process.env.TEST_DATABASE_URL;

test(
  "PostgreSQL keeps one initial admin when two processes seed simultaneously",
  { skip: !testDatabaseUrl },
  async () => {
    const schema = `seed_admin_test_${randomUUID().replaceAll("-", "")}`;
    const setupPool = new Pool({ connectionString: testDatabaseUrl });
    let schemaCreated = false;
    let testPool: InstanceType<typeof Pool> | undefined;

    try {
      await setupPool.query(`CREATE SCHEMA "${schema}"`);
      schemaCreated = true;
      await setupPool.query(`
        CREATE TABLE "${schema}".admin_users (
          id serial PRIMARY KEY,
          username text NOT NULL UNIQUE,
          password_hash text NOT NULL,
          created_at timestamptz NOT NULL DEFAULT now()
        )
      `);

      testPool = new Pool({
        connectionString: testDatabaseUrl,
        max: 2,
        options: `-c search_path=${schema}`,
      });
      const db = drizzle(testPool, { schema: { adminUsersTable } });

      let completedReads = 0;
      let releaseReads!: () => void;
      const bothReadsCompleted = new Promise<void>((resolve) => {
        releaseReads = resolve;
      });
      const store: AdminSeedStore = {
        hasAnyAdmin: async () => {
          const [existingAdmin] = await db
            .select({ id: adminUsersTable.id })
            .from(adminUsersTable)
            .limit(1);

          completedReads += 1;
          if (completedReads === 2) {
            releaseReads();
          }

          await bothReadsCompleted;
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
      };

      const results = await Promise.all([
        seedInitialAdminUser(store),
        seedInitialAdminUser(store),
      ]);
      const admins = await db
        .select({
          username: adminUsersTable.username,
          passwordHash: adminUsersTable.passwordHash,
        })
        .from(adminUsersTable);

      assert.deepEqual(results.sort(), ["created", "skipped"]);
      assert.equal(admins.length, 1);
      assert.equal(admins[0].username, ADMIN_USERNAME);
      assert.deepEqual(
        await verifyPassword(ADMIN_PASSWORD, admins[0].passwordHash),
        { valid: true, needsRehash: false },
      );
    } finally {
      await testPool?.end();
      if (schemaCreated) {
        await setupPool.query(`DROP SCHEMA "${schema}" CASCADE`);
      }
      await setupPool.end();
    }
  },
);
