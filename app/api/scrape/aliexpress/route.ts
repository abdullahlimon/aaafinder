import { NextResponse } from "next/server"
import { scrapeAliExpressProduct } from "@/lib/scraping/aliexpress"

export const dynamic = "force-dynamic"

type Body = { url: string }

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as Body
    if (!body?.url || typeof body.url !== "string") {
      return NextResponse.json({ error: "url is required" }, { status: 400 })
    }

    const data = await scrapeAliExpressProduct(body.url.trim())
    return NextResponse.json({ data })
  } catch (e) {
    console.error(e)
    return NextResponse.json({ error: "Scrape failed" }, { status: 500 })
  }
}
