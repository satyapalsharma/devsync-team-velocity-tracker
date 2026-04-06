import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

let prisma: PrismaClient | null = null;

function getPrismaClient(): PrismaClient {
  if (!prisma) {
    const adapter = new PrismaPg({
      connectionString:
        process.env.DATABASE_URL ??
        "postgresql://postgres:postgres@localhost:5432/devsync",
    });
    prisma = new PrismaClient({
      adapter,
      log: ["query", "error", "warn"],
    });
  }
  return prisma;
}

export const prisma = getPrismaClient();
