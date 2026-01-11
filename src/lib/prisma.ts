import { PrismaClient } from "@prisma/client";

let prisma: PrismaClient | null = null;

function getPrismaClient(): PrismaClient {
  if (!prisma) {
    prisma = new PrismaClient({
      log: ["query", "error", "warn"],
    });
  }
  return prisma;
}

export const prisma = getPrismaClient();
