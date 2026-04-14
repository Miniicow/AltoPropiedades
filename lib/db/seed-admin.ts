import crypto from "crypto";

export const ADMIN_USERNAME = "admin";
export const ADMIN_PASSWORD = "admin123";

export function hashPassword(password: string): string {
  return crypto.createHash("sha256").update(password).digest("hex");
}
