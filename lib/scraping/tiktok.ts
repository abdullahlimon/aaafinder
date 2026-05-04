import { withPage } from "./withPage"

export type TikTokScrapeResult = {
  views: number
  likes: number
  shares: number
  growthRate: number
  mock: boolean
}

function hashSeed(s: string) {
  return s.split("").reduce((a, c) => ((a << 5) - a + c.charCodeAt(0)) | 0, 0)
}

export function mockTikTokData(seed: string): TikTokScrapeResult {
  const h = Math.abs(hashSeed(seed))
  return {
    views: 50_000 + (h % 900_000),
    likes: 2_000 + (h % 80_000),
    shares: 100 + (h % 5_000),
    growthRate: 15 + (h % 75),
    mock: true,
  }
}

export async function scrapeTikTokTrend(url?: string): Promise<TikTokScrapeResult> {
  const target =
    url ||
    "https://ads.tiktok.com/business/creativecenter/topads/pc/en?rid=3g5t4b4n8b4"

  try {
    return await withPage(async (page) => {
      await page.goto(target, { waitUntil: "domcontentloaded" })
      await new Promise((r) => setTimeout(r, 2500))

      const nums = await page.evaluate(() => {
        const text = document.body?.innerText?.slice(0, 100_000) || ""
        const pick = (re: RegExp) => {
          const m = text.match(re)
          return m ? parseFloat(m[1].replace(/,/g, "")) : NaN
        }
        const views = pick(/([\d.,]+)\s*(views|view)/i)
        const likes = pick(/([\d.,]+)\s*(likes|like)/i)
        const growth = pick(/([\d.]+)\s*%?\s*(growth|mom|wow)/i)
        return { views, likes, growth }
      })

      if (
        Number.isFinite(nums.views) &&
        nums.views > 0 &&
        Number.isFinite(nums.likes) &&
        nums.likes > 0
      ) {
        return {
          views: Math.round(nums.views),
          likes: Math.round(nums.likes),
          shares: Math.round(nums.likes * 0.05),
          growthRate: Number.isFinite(nums.growth)
            ? Math.min(100, Math.max(0, nums.growth))
            : 40,
          mock: false,
        }
      }

      return mockTikTokData(target)
    })
  } catch {
    return mockTikTokData(url || "fallback")
  }
}
