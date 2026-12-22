import crypto from "crypto";
import bcrypt from "bcryptjs";

const BCRYPT_COST = 12;

// Excludes visually ambiguous characters: 0/O, 1/I/l
const UPPER = "ABCDEFGHJKLMNPQRSTUVWXYZ";
const LOWER = "abcdefghjkmnpqrstuvwxyz";
const DIGITS = "23456789";
const SYMBOLS = "@#%*-!";
const ALL_CHARS = UPPER + LOWER + DIGITS + SYMBOLS;

/**
 * Cryptographically random readable temporary password (>= 12 chars).
 * Guarantees at least two characters from uppercase, lowercase, digits, and symbols.
 */
export function generateTempPassword(length = 12): string {
  const targetLen = Math.max(12, length);
  const pick = (charset: string) => charset[crypto.randomInt(charset.length)];

  const chars: string[] = [
    pick(UPPER),
    pick(UPPER),
    pick(LOWER),
    pick(LOWER),
    pick(DIGITS),
    pick(DIGITS),
    pick(SYMBOLS),
    pick(SYMBOLS),
  ];

  while (chars.length < targetLen) {
    chars.push(pick(ALL_CHARS));
  }

  // Fisher-Yates shuffle using CSPRNG
  for (let i = chars.length - 1; i > 0; i--) {
    const j = crypto.randomInt(i + 1);
    [chars[i], chars[j]] = [chars[j], chars[i]];
  }

  return chars.join("");
}

export function validatePasswordPolicy(
  password: string,
  minLength = 10
): { valid: boolean; errors: string[] } {
  const errors: string[] = [];
  if (!password || password.length < minLength) {
    errors.push(`Password must be at least ${minLength} characters long.`);
  }
  if (!/[A-Z]/.test(password)) {
    errors.push("Password must contain at least one uppercase letter.");
  }
  if (!/[a-z]/.test(password)) {
    errors.push("Password must contain at least one lowercase letter.");
  }
  if (!/[0-9]/.test(password)) {
    errors.push("Password must contain at least one number.");
  }
  if (!/[^A-Za-z0-9]/.test(password)) {
    errors.push("Password must contain at least one special character.");
  }
  return { valid: errors.length === 0, errors };
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, BCRYPT_COST);
}

export async function verifyPassword(password: string, passwordHash: string): Promise<boolean> {
  if (!password || !passwordHash) return false;
  return bcrypt.compare(password, passwordHash);
}

export function generateOpaqueToken(): string {
  return crypto.randomBytes(32).toString("hex");
}

export function hashOpaqueToken(rawToken: string): string {
  return crypto.createHash("sha256").update(rawToken).digest("hex");
}

/**
 * Neutralize spreadsheet formula injection (`=`, `+`, `-`, `@`, tab, CR)
 * and apply RFC 4180 CSV quoting.
 */
export function sanitizeCsvCell(value: unknown): string {
  if (value === null || value === undefined) return '""';
  let str = String(value);
  const trimmedStart = str.replace(/^[\s]+/, "");
  if (
    trimmedStart.startsWith("=") ||
    trimmedStart.startsWith("+") ||
    trimmedStart.startsWith("-") ||
    trimmedStart.startsWith("@") ||
    str.startsWith("\t") ||
    str.startsWith("\r")
  ) {
    str = `'${str}`;
  }
  return `"${str.replace(/"/g, '""')}"`;
}

export function toCsvLine(cells: unknown[]): string {
  return cells.map(sanitizeCsvCell).join(",");
}

/**
 * Strip sensitive keys from audit log metadata so credentials/hashes/tokens are never logged.
 */
export function sanitizeAuditMetadata(input: unknown): string | null {
  if (!input || typeof input !== "object") return null;
  const scrub = (val: unknown): unknown => {
    if (Array.isArray(val)) return val.map(scrub);
    if (val && typeof val === "object") {
      const out: Record<string, unknown> = {};
      for (const [k, v] of Object.entries(val as Record<string, unknown>)) {
        if (/password|secret|token|hash|credential|pass/i.test(k)) {
          continue;
        }
        out[k] = scrub(v);
      }
      return out;
    }
    return val;
  };
  return JSON.stringify(scrub(input));
}
