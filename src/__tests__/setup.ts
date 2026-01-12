// Global test setup

import { beforeAll, afterAll, beforeEach } from "vitest";
import { prisma } from "@/lib/prisma";

beforeAll(async () => {
  // Ensure test database is ready
  // In CI, DATABASE_URL should point to a test database
});

afterAll(async () => {
  await prisma.$disconnect();
});

beforeEach(async () => {
  // Clean up test data between tests if needed
});
