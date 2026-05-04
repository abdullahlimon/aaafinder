import { PrismaClient } from "@/app/generated/prisma/client"
import { PrismaPg } from "@prisma/adapter-pg"
import { Pool } from "pg"

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined
}

export const prisma =
  globalForPrisma.prisma ??
  (() => {
    const url = process.env.DATABASE_URL
    if (!url) {
      throw new Error(
        "DATABASE_URL is not set. Copy .env.example to .env and configure PostgreSQL.",
      )
    }
    const pool = new Pool({ connectionString: url })
    const adapter = new PrismaPg(pool)
    const client = new PrismaClient({ adapter })
    if (process.env.NODE_ENV !== "production") {
      globalForPrisma.prisma = client
    }
    return client
  })()
