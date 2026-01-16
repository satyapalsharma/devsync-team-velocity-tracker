// Repository pattern base interface

import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/prisma";

export abstract class BaseRepository<T> {
  protected abstract getModel(): keyof Prisma.ModelName;

  async findById(id: string): Promise<T | null> {
    const model = prisma[this.getModel()];
    return (model as unknown as { findUnique: (args: unknown) => Promise<T | null> }).findUnique({
      where: { id },
    });
  }

  async findAll(): Promise<T[]> {
    const model = prisma[this.getModel()];
    return (model as unknown as { findMany: () => Promise<T[]> }).findMany();
  }
}
