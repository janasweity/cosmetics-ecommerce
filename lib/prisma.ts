import { Pool } from "pg";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

// 1. إنشاء الـ Pool الخاص بـ PostgreSQL
const pool = new Pool({ connectionString: process.env.DATABASE_URL });

// 2. إنشاء الـ Adapter
const adapter = new PrismaPg(pool);

const globalForPrisma = globalThis as unknown as { prisma: PrismaClient };

// 3. تعريف الـ Client مع الـ Adapter
export const prisma =
  globalForPrisma.prisma || new PrismaClient({ adapter });

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;