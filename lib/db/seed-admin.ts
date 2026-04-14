import crypto from "crypto";

export const ADMIN_USERNAME = "AdminisTr4d0r";
export const ADMIN_PASSWORD = "IgCIUeOHb33KUpo7";

export function hashPassword(password: string): string {
  return crypto.createHash("sha256").update(password).digest("hex");
}
