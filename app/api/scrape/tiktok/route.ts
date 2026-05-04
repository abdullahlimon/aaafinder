import { NextResponse } from "next/server"
import { scrapeTikTokTrend } from "@/lib/scraping/tiktok"

export const dynamic = "force-dynamic"

type Body = { url?: string }

export async function POST(request: Request) {
  try {
    const body = (await request.json().catch(() => ({}))) as Body
    const data = await scrapeTikTokTrend(body.url?.trim())
    return NextResponse.json({ data })
  } catch (e) {
    console.error(e)
    return NextResponse.json({ error: "TikTok scrape failed" }, { status: 500 })
  }
}
