import { withPage } from "./withPage"

export type AliExpressScrapeResult = {
  title: string
  price: number
  orders: number
  rating: number
  image: string | null
  mock: boolean
}

function parseNumberLoose(s: string | undefined | null): number | null {
  if (!s) return null
  const cleaned = s.replace(/[^\d.,]/g, "").replace(",", ".")
  const n = parseFloat(cleaned)
  return Number.isFinite(n) ? n : null
}

function parseOrdersLoose(s: string): number {
  const m = s.match(/([\d.,]+)\s*([kKmM])?/i)
  if (!m) return 0
  let n = parseFloat(m[1].replace(/,/g, ""))
  if (!Number.isFinite(n)) return 0
  const suf = (m[2] || "").toLowerCase()
  if (suf === "k") n *= 1_000
  if (suf === "m") n *= 1_000_000
  return Math.round(n)
}

export function mockAliExpressFromUrl(url: string): AliExpressScrapeResult {
  const seed = url.split("").reduce((a, c) => a + c.charCodeAt(0), 0)
  const jitter = (n: number) => Math.max(0, Math.round(n + (seed % 17) - 8))
  return {
    title: "Sample dropship product (mock data)",
    price: 12.99 + (seed % 50) / 10,
    orders: jitter(2400),
    rating: 4.2 + (seed % 8) / 10,
    image: "https://picsum.photos/seed/ae-mock/400/400",
    mock: true,
  }
}

export async function scrapeAliExpressProduct(url: string): Promise<AliExpressScrapeResult> {
  if (!url.includes("aliexpress.")) {
    return mockAliExpressFromUrl(url)
  }

  try {
    return await withPage(async (page) => {
      await page.goto(url, { waitUntil: "domcontentloaded" })
      await new Promise((r) => setTimeout(r, 1500))

      const meta = await page.evaluate(() => {
        const ogTitle =
          document.querySelector('meta[property="og:title"]')?.getAttribute("content") ||
          document.title
        const ogImage =
          document.querySelector('meta[property="og:image"]')?.getAttribute("content") || null
        const bodyText = document.body?.innerText?.slice(0, 80_000) || ""

        let priceText = ""
        const priceEl =
          document.querySelector('[data-pl="product-price"]') ||
          document.querySelector(".product-price-current") ||
          document.querySelector('[class*="Price"]')
        if (priceEl?.textContent) priceText = priceEl.textContent

        const orderMatch = bodyText.match(/([\d.,]+\s*[kKmM]?)\+?\s*(sold|orders)/i)
        const orderRaw = orderMatch ? orderMatch[1].trim() : ""

        const rateMatch = bodyText.match(/(\d(?:\.\d)?)\s*(stars?|out of 5)/i)
        const ratingRaw = rateMatch ? rateMatch[1] : ""

        return { ogTitle, ogImage, priceText, orderRaw, ratingRaw }
      })

      const price = parseNumberLoose(meta.priceText) ?? 9.99
      const title = meta.ogTitle?.trim() || "AliExpress product"
      const rating = meta.ratingRaw ? Math.min(5, parseFloat(meta.ratingRaw)) || 4.5 : 4.5
      const orders = meta.orderRaw ? parseOrdersLoose(meta.orderRaw) : 0

      return {
        title,
        price,
        orders,
        rating,
        image: meta.ogImage,
        mock: false,
      }
    })
  } catch {
    return mockAliExpressFromUrl(url)
  }
}
