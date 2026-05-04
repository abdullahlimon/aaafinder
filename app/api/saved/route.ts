import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { serializeProduct } from "@/lib/serialize"

export const dynamic = "force-dynamic"

export async function GET() {
  try {
    const rows = await prisma.savedProduct.findMany({
      include: {
        product: { include: { tiktok: true, score: true, saves: true } },
      },
      orderBy: { createdAt: "desc" },
    })

    return NextResponse.json({
      products: rows.map((r) => serializeProduct(r.product)),
    })
  } catch (e) {
    console.error(e)
    return NextResponse.json({ error: "Failed to load saved products" }, { status: 500 })
  }
}

type Body = { productId: string }

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as Body
    if (!body?.productId) {
      return NextResponse.json({ error: "productId is required" }, { status: 400 })
    }

    const product = await prisma.product.findUnique({ where: { id: body.productId } })
    if (!product) {
      return NextResponse.json({ error: "Product not found" }, { status: 404 })
    }

    await prisma.savedProduct.create({
      data: { productId: body.productId },
    })

    return NextResponse.json({ ok: true }, { status: 201 })
  } catch (e: unknown) {
    const code = typeof e === "object" && e && "code" in e ? (e as { code: string }).code : ""
    if (code === "P2002") {
      return NextResponse.json({ ok: true, message: "Already saved" })
    }
    console.error(e)
    return NextResponse.json({ error: "Failed to save product" }, { status: 500 })
  }
}
