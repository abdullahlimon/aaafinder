import { NextResponse } from "next/server"
import { Prisma } from "@/app/generated/prisma/client"
import { prisma } from "@/lib/prisma"
import { serializeProduct } from "@/lib/serialize"
import { scrapeAmazonProduct } from "@/lib/scraping/amazon"

export const dynamic = "force-dynamic"

type Body = { productId: string; url: string }

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as Body
    if (!body?.productId || !body?.url) {
      return NextResponse.json({ error: "productId and url are required" }, { status: 400 })
    }

    const product = await prisma.product.findUnique({ where: { id: body.productId } })
    if (!product) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 })
    }

    const data = await scrapeAmazonProduct(body.url.trim())
    const updated = await prisma.product.update({
      where: { id: body.productId },
      data: {
        amazonRating: new Prisma.Decimal(data.rating.toFixed(2)),
        amazonReviewCount: data.reviews,
      },
      include: { tiktok: true, score: true, saves: true },
    })

    return NextResponse.json({ data, product: serializeProduct(updated) })
  } catch (e) {
    console.error(e)
    return NextResponse.json({ error: "Amazon scrape failed" }, { status: 500 })
  }
}
