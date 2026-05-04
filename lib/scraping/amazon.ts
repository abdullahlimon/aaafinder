import { withPage } from "./withPage"

export type AmazonScrapeResult = {
  rating: number
  reviews: number
  mock: boolean
}

export function mockAmazonFromUrl(url: string): AmazonScrapeResult {
  const seed = url.split("").reduce((a, c) => a + c.charCodeAt(0), 0)
  return {
    rating: 4 + (seed % 10) / 10,
    reviews: 500 + (seed % 8000) * 3,
    mock: true,
  }
}

export async function scrapeAmazonProduct(url: string): Promise<AmazonScrapeResult> {
  if (!url.includes("amazon.")) {
    return mockAmazonFromUrl(url)
  }

  try {
    return await withPage(async (page) => {
      await page.goto(url, { waitUntil: "domcontentloaded" })
      await new Promise((r) => setTimeout(r, 2000))

      const data = await page.evaluate(() => {
        const text = document.body?.innerText?.slice(0, 60_000) || ""
        let rating = NaN
        const r1 = text.match(/(\d(?:\.\d)?)\s+out of\s+5\s+stars/i)
        if (r1) rating = parseFloat(r1[1])
        const r2 = document.querySelector("#acrPopover")?.getAttribute("title") || ""
        const r2m = r2.match(/(\d(?:\.\d)?)/)
        if (!Number.isFinite(rating) && r2m) rating = parseFloat(r2m[1])

        let reviews = NaN
        const revEl =
          document.querySelector("#acrCustomerReviewText") ||
          document.querySelector('[data-hook="total-review-count"]')
        const revText = revEl?.textContent || ""
        const rm = revText.match(/([\d,]+)\s+global ratings/i) || revText.match(/([\d,]+)/)
        if (rm) reviews = parseInt(rm[1].replace(/,/g, ""), 10)

        return { rating, reviews }
      })

      if (Number.isFinite(data.rating) && Number.isFinite(data.reviews)) {
        return {
          rating: Math.min(5, Math.max(0, data.rating)),
          reviews: Math.max(0, data.reviews),
          mock: false,
        }
      }

      return mockAmazonFromUrl(url)
    })
  } catch {
    return mockAmazonFromUrl(url)
  }
}
