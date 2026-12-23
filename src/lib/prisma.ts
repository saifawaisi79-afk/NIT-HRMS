import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export function normalizeMongoDatabaseUrl(rawUrl?: string | null): string | undefined {
  const trimmed = (rawUrl || "").trim();
  if (!trimmed) return undefined;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === "mongodb+srv:" || parsed.protocol === "mongodb:") {
      if (!parsed.pathname || parsed.pathname === "/") {
        parsed.pathname = "/nit_hrms";
      }
      // Keep serverless failure under Vercel Hobby's 10s function timeout
      if (!parsed.searchParams.has("serverSelectionTimeoutMS")) {
        parsed.searchParams.set("serverSelectionTimeoutMS", "5000");
      }
      if (!parsed.searchParams.has("connectTimeoutMS")) {
        parsed.searchParams.set("connectTimeoutMS", "5000");
      }
      return parsed.toString();
    }
  } catch {
    return trimmed;
  }
  return trimmed;
}

const resolvedDatabaseUrl = normalizeMongoDatabaseUrl(
  process.env.DATABASE_URL || process.env.MONGODB_URI
);

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    ...(resolvedDatabaseUrl ? { datasourceUrl: resolvedDatabaseUrl } : {}),
    log: process.env.NODE_ENV === "development" ? ["warn", "error"] : ["error"],
  });

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
