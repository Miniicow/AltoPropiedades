import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { test } from "node:test";
import { drizzle } from "drizzle-orm/node-postgres";
import pg from "pg";
import { adminUsersTable } from "./src/schema/admin.ts";
import {
  ADMIN_PASSWORD,
  ADMIN_USERNAME,
  hashPassword,
  seedInitialAdminUser,
  type AdminSeedStore,
  verifyPassword,
} from "./seed-admin.ts";

const { Pool } = pg;
const testDatabaseUrl = process.env.TEST_DATABASE_URL;

async function runConcurrentSeedAttempts(existingAdmin?: {
  username: string;
  passwordHash: string;
}) {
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

    if (existingAdmin) {
      await setupPool.query(
        `INSERT INTO "${schema}".admin_users (username, password_hash)
         VALUES ($1, $2)`,
        [existingAdmin.username, existingAdmin.passwordHash],
      );
    }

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
        const [admin] = await db
          .select({ id: adminUsersTable.id })
          .from(adminUsersTable)
          .limit(1);

        completedReads += 1;
        if (completedReads === 2) {
          releaseReads();
        }

        await bothReadsCompleted;
        return Boolean(admin);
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

    if (existingAdmin) {
      assert.deepEqual(results, ["skipped", "skipped"]);
      assert.deepEqual(admins, [existingAdmin]);
      assert.equal(
        admins.some((admin) => admin.username === ADMIN_USERNAME),
        false,
      );
    } else {
      assert.deepEqual(results.sort(), ["created", "skipped"]);
      assert.equal(admins.length, 1);
      assert.equal(admins[0].username, ADMIN_USERNAME);
      assert.deepEqual(
        await verifyPassword(ADMIN_PASSWORD, admins[0].passwordHash),
        { valid: true, needsRehash: false },
      );
    }
  } finally {
    await testPool?.end();
    if (schemaCreated) {
      await setupPool.query(`DROP SCHEMA "${schema}" CASCADE`);
    }
    await setupPool.end();
  }
}

test(
  "PostgreSQL keeps one initial admin when two processes seed simultaneously",
  { skip: !testDatabaseUrl },
  () => runConcurrentSeedAttempts(),
);

test(
  "PostgreSQL preserves an existing admin during simultaneous seed attempts",
  { skip: !testDatabaseUrl },
  async () => {
    await runConcurrentSeedAttempts({
      username: "existing-owner",
      passwordHash: await hashPassword("existing-admin-password"),
    });
  },
);
