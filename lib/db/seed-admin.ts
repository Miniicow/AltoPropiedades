import crypto from "crypto";

export const ADMIN_USERNAME = "AdminisTr4d0r";
export const ADMIN_PASSWORD = "IgCIUeOHb33KUpo7";

const SCRYPT_COST = 32_768;
const SCRYPT_BLOCK_SIZE = 8;
const SCRYPT_PARALLELIZATION = 1;
const SCRYPT_KEY_LENGTH = 64;
const SCRYPT_MAX_MEMORY = 64 * 1024 * 1024;

function deriveScryptHash(
  password: string,
  salt: Buffer,
  cost: number,
  blockSize: number,
  parallelization: number,
  keyLength: number,
): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    crypto.scrypt(
      password,
      salt,
      keyLength,
      {
        N: cost,
        r: blockSize,
        p: parallelization,
        maxmem: SCRYPT_MAX_MEMORY,
      },
      (error, derivedKey) => {
        if (error) reject(error);
        else resolve(derivedKey);
      },
    );
  });
}

export async function hashPassword(password: string): Promise<string> {
  const salt = crypto.randomBytes(16);
  const derivedKey = await deriveScryptHash(
    password,
    salt,
    SCRYPT_COST,
    SCRYPT_BLOCK_SIZE,
    SCRYPT_PARALLELIZATION,
    SCRYPT_KEY_LENGTH,
  );

  return [
    "scrypt",
    SCRYPT_COST,
    SCRYPT_BLOCK_SIZE,
    SCRYPT_PARALLELIZATION,
    salt.toString("hex"),
    derivedKey.toString("hex"),
  ].join("$");
}

export async function verifyPassword(
  password: string,
  storedHash: string,
): Promise<{ valid: boolean; needsRehash: boolean }> {
  if (/^[a-f\d]{64}$/i.test(storedHash)) {
    const legacyHash = Buffer.from(
      crypto.createHash("sha256").update(password).digest("hex"),
      "hex",
    );
    const storedDigest = Buffer.from(storedHash, "hex");
    return {
      valid: crypto.timingSafeEqual(legacyHash, storedDigest),
      needsRehash: true,
    };
  }

  const [algorithm, costValue, blockSizeValue, parallelizationValue, saltValue, hashValue, extra] =
    storedHash.split("$");
  if (
    algorithm !== "scrypt" ||
    extra !== undefined ||
    costValue !== String(SCRYPT_COST) ||
    blockSizeValue !== String(SCRYPT_BLOCK_SIZE) ||
    parallelizationValue !== String(SCRYPT_PARALLELIZATION) ||
    !saltValue ||
    !hashValue ||
    !/^[a-f\d]{32}$/i.test(saltValue) ||
    !/^[a-f\d]{128}$/i.test(hashValue)
  ) {
    return { valid: false, needsRehash: false };
  }

  const salt = Buffer.from(saltValue, "hex");
  const storedDigest = Buffer.from(hashValue, "hex");
  const derivedKey = await deriveScryptHash(
    password,
    salt,
    SCRYPT_COST,
    SCRYPT_BLOCK_SIZE,
    SCRYPT_PARALLELIZATION,
    SCRYPT_KEY_LENGTH,
  );

  return {
    valid: crypto.timingSafeEqual(derivedKey, storedDigest),
    needsRehash: false,
  };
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
    await hashPassword(ADMIN_PASSWORD),
  );

  return created ? "created" : "skipped";
}
