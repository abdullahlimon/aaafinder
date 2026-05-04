import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

export const dynamic = "force-dynamic"

type Body = {
  productId: string
  views?: number
  likes?: number
  shares?: number
  growthRate?: number
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as Body
    if (!body?.productId) {
      return NextResponse.json({ error: "productId is required" }, { status: 400 })
    }

    const exists = await prisma.product.findUnique({ where: { id: body.productId } })
    if (!exists) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 })
    }

    const tiktok = await prisma.tikTokData.upsert({
      where: { productId: body.productId },
      create: {
        productId: body.productId,
        views: body.views ?? 0,
        likes: body.likes ?? 0,
        shares: body.shares ?? 0,
        growthRate: body.growthRate ?? 0,
      },
      update: {
        views: body.views ?? 0,
        likes: body.likes ?? 0,
        shares: body.shares ?? 0,
        growthRate: body.growthRate ?? 0,
      },
    })

    return NextResponse.json({ tiktok })
  } catch (e) {
    console.error(e)
    return NextResponse.json({ error: "Failed to save TikTok data" }, { status: 500 })
  }
}
