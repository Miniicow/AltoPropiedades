import assert from "node:assert/strict";
import { test } from "node:test";
import {
  ADMIN_PASSWORD,
  ADMIN_USERNAME,
  hashPassword,
  seedInitialAdminUser,
  type AdminSeedStore,
  verifyPassword,
} from "./seed-admin.ts";

interface AdminRecord {
  username: string;
  passwordHash: string;
}

class MemoryAdminStore implements AdminSeedStore {
  readonly admins: AdminRecord[];

  constructor(admins: AdminRecord[] = []) {
    this.admins = admins;
  }

  async hasAnyAdmin(): Promise<boolean> {
    return this.admins.length > 0;
  }

  async insertIfUsernameAvailable(
    username: string,
    passwordHash: string,
  ): Promise<boolean> {
    if (this.admins.some((admin) => admin.username === username)) {
      return false;
    }

    this.admins.push({ username, passwordHash });
    return true;
  }
}

test("creates the initial admin when the admin table is empty", async () => {
  const store = new MemoryAdminStore();

  const result = await seedInitialAdminUser(store);

  assert.equal(result, "created");
  assert.equal(store.admins.length, 1);
  assert.equal(store.admins[0].username, ADMIN_USERNAME);
  assert.deepEqual(
    await verifyPassword(ADMIN_PASSWORD, store.admins[0].passwordHash),
    { valid: true, needsRehash: false },
  );
});

test("keeps existing admin credentials exactly unchanged", async () => {
  const existingAdmin = {
    username: "custom-admin",
    passwordHash: "existing-password-hash",
  };
  const store = new MemoryAdminStore([{ ...existingAdmin }]);

  const result = await seedInitialAdminUser(store);

  assert.equal(result, "skipped");
  assert.deepEqual(store.admins, [existingAdmin]);
});

test("concurrent starts with the same initial username create only one admin", async () => {
  let readyReads = 0;
  let releaseReads!: () => void;
  const bothReadsStarted = new Promise<void>((resolve) => {
    releaseReads = resolve;
  });
  const store = new MemoryAdminStore();
  const concurrentStore: AdminSeedStore = {
    hasAnyAdmin: async () => {
      readyReads += 1;
      if (readyReads === 2) {
        releaseReads();
      }
      await bothReadsStarted;
      return store.hasAnyAdmin();
    },
    insertIfUsernameAvailable: (username, passwordHash) =>
      store.insertIfUsernameAvailable(username, passwordHash),
  };

  const results = await Promise.all([
    seedInitialAdminUser(concurrentStore),
    seedInitialAdminUser(concurrentStore),
  ]);

  assert.deepEqual(results.sort(), ["created", "skipped"]);
  assert.equal(store.admins.length, 1);
  assert.equal(store.admins[0].username, ADMIN_USERNAME);
  assert.deepEqual(
    await verifyPassword(ADMIN_PASSWORD, store.admins[0].passwordHash),
    { valid: true, needsRehash: false },
  );
});
