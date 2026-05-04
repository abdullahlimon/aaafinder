import { NextResponse } from "next/server"
import { Prisma } from "@/app/generated/prisma/client"
import { prisma } from "@/lib/prisma"
import { serializeProduct } from "@/lib/serialize"

export const dynamic = "force-dynamic"

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const search = searchParams.get("search")?.trim()
    const minScore = searchParams.get("minScore")
    const maxPrice = searchParams.get("maxPrice")

    const where: Prisma.ProductWhereInput = {}

    if (search) {
      where.OR = [
        { name: { contains: search, mode: "insensitive" } },
        { sourceUrl: { contains: search, mode: "insensitive" } },
      ]
    }

    if (minScore) {
      const n = parseFloat(minScore)
      if (!Number.isNaN(n)) {
        where.score = { finalScore: { gte: n } }
      }
    }

    if (maxPrice) {
      const n = parseFloat(maxPrice)
      if (!Number.isNaN(n)) {
        where.sellingPrice = { lte: new Prisma.Decimal(n) }
      }
    }

    const products = await prisma.product.findMany({
      where,
      include: { tiktok: true, score: true, saves: true },
    })

    products.sort((a, b) => {
      const as = a.score?.finalScore
      const bs = b.score?.finalScore
      if (as != null && bs != null) return bs - as
      if (as != null) return -1
      if (bs != null) return 1
      return b.createdAt.getTime() - a.createdAt.getTime()
    })

    return NextResponse.json({
      products: products.map(serializeProduct),
    })
  } catch (e) {
    console.error(e)
    return NextResponse.json({ error: "Failed to load products" }, { status: 500 })
  }
}

type CreateBody = {
  name: string
  image?: string | null
  sourceUrl: string
  costPrice: string | number
  sellingPrice: string | number
  orders?: number
  rating?: string | number
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as CreateBody
    if (!body?.name || !body?.sourceUrl) {
      return NextResponse.json({ error: "name and sourceUrl are required" }, { status: 400 })
    }

    const costPrice = new Prisma.Decimal(String(body.costPrice ?? "0"))
    const sellingPrice = new Prisma.Decimal(String(body.sellingPrice ?? "0"))
    const rating = new Prisma.Decimal(String(body.rating ?? "0"))

    const product = await prisma.product.create({
      data: {
        name: body.name,
        image: body.image ?? null,
        sourceUrl: body.sourceUrl,
        costPrice,
        sellingPrice,
        orders: body.orders ?? 0,
        rating,
      },
      include: { tiktok: true, score: true, saves: true },
    })

    return NextResponse.json({ product: serializeProduct(product) }, { status: 201 })
  } catch (e) {
    console.error(e)
    return NextResponse.json({ error: "Failed to create product" }, { status: 500 })
  }
}
