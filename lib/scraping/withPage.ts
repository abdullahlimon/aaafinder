import { chromium, type Page } from "playwright"

export async function withPage<T>(fn: (page: Page) => Promise<T>): Promise<T> {
  const browser = await chromium.launch({ headless: true })
  try {
    const page = await browser.newPage({
      userAgent:
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
    })
    page.setDefaultTimeout(25_000)
    page.setDefaultNavigationTimeout(35_000)
    await page.setExtraHTTPHeaders({ "Accept-Language": "en-US,en;q=0.9" })
    return await fn(page)
  } finally {
    await browser.close()
  }
}
