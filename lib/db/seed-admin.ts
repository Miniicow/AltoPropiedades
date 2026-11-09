import crypto from "crypto";

export const ADMIN_USERNAME = "AdminisTr4d0r";
export const ADMIN_PASSWORD = "IgCIUeOHb33KUpo7";

export function hashPassword(password: string): string {
  return crypto.createHash("sha256").update(password).digest("hex");
}

export interface AdminSeedStore {
  hasAnyAdmin(): Promise<boolean>;
  insertIfUsernameAvailable(
    username: string,
    passwordHash: string,
  ): Promise<boolean>;
}

export async function seedInitialAdminUser(
  store: AdminSeedStore,
): Promise<"created" | "skipped"> {
  if (await store.hasAnyAdmin()) {
    return "skipped";
  }

  const created = await store.insertIfUsernameAvailable(
    ADMIN_USERNAME,
    hashPassword(ADMIN_PASSWORD),
  );

  return created ? "created" : "skipped";
}
