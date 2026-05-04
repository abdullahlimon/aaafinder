import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { calculateScore } from "@/lib/score/calculateScore"

export const dynamic = "force-dynamic"

type Body = { productId: string }

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as Body
    if (!body?.productId) {
      return NextResponse.json({ error: "productId is required" }, { status: 400 })
    }

    const product = await prisma.product.findUnique({
      where: { id: body.productId },
      include: { tiktok: true },
    })

    if (!product) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 })
    }

    const computed = calculateScore({
      views: product.tiktok?.views ?? 0,
      likes: product.tiktok?.likes ?? 0,
      growthRate: product.tiktok?.growthRate ?? 0,
      orders: product.orders,
      rating: Number(product.rating),
      costPrice: Number(product.costPrice),
      sellingPrice: Number(product.sellingPrice),
      amazonRating: product.amazonRating != null ? Number(product.amazonRating) : null,
      amazonReviewCount: product.amazonReviewCount,
    })

    const score = await prisma.score.upsert({
      where: { productId: body.productId },
      create: {
        productId: body.productId,
        ...computed,
      },
      update: computed,
    })

    return NextResponse.json({ score })
  } catch (e) {
    console.error(e)
    return NextResponse.json({ error: "Failed to calculate score" }, { status: 500 })
  }
}
