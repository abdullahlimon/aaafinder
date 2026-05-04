"use client"

import { useState } from "react"
import { ProductCard, type SerializedProduct } from "./ProductCard"

export function AddProductFlow() {
  const [aliUrl, setAliUrl] = useState("")
  const [amazonUrl, setAmazonUrl] = useState("")
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [result, setResult] = useState<SerializedProduct | null>(null)

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError(null)
    setResult(null)

    try {
      const scrapeRes = await fetch("/api/scrape/aliexpress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: aliUrl.trim() }),
      })
      const scrapeJson = await scrapeRes.json()
      if (!scrapeRes.ok) throw new Error(scrapeJson.error || "AliExpress scrape failed")

      const d = scrapeJson.data as {
        title: string
        price: number
        orders: number
        rating: number
        image: string | null
        mock: boolean
      }

      const cost = Math.max(0.01, d.price * 0.35)
      const sell = Math.max(d.price * 1.8, d.price + 1)

      const createRes = await fetch("/api/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: d.title,
          image: d.image,
          sourceUrl: aliUrl.trim(),
          costPrice: cost.toFixed(2),
          sellingPrice: sell.toFixed(2),
          orders: d.orders,
          rating: d.rating.toFixed(2),
        }),
      })
      const createJson = await createRes.json()
      if (!createRes.ok) throw new Error(createJson.error || "Create product failed")
      const productId = createJson.product.id as string

      const ttRes = await fetch("/api/scrape/tiktok", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({}),
      })
      const ttJson = await ttRes.json()
      if (!ttRes.ok) throw new Error(ttJson.error || "TikTok scrape failed")
      const tt = ttJson.data as {
        views: number
        likes: number
        shares: number
        growthRate: number
      }

      await fetch("/api/tiktok", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId,
          views: tt.views,
          likes: tt.likes,
          shares: tt.shares,
          growthRate: tt.growthRate,
        }),
      })

      if (amazonUrl.trim()) {
        await fetch("/api/scrape/amazon", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ productId, url: amazonUrl.trim() }),
        })
      }

      const scoreRes = await fetch("/api/score", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId }),
      })
      const scoreJson = await scoreRes.json()
      if (!scoreRes.ok) throw new Error(scoreJson.error || "Score failed")

      const listRes = await fetch(`/api/products`)
      const listJson = await listRes.json()
      const full = (listJson.products as SerializedProduct[]).find((p) => p.id === productId)
      setResult(full ?? null)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="mx-auto max-w-lg px-4 py-8">
      <h1 className="text-2xl font-semibold text-zinc-900 dark:text-zinc-50">Add product</h1>
      <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
        Paste an AliExpress product URL. We scrape with Playwright and fall back to mock data if the
        page blocks us. Optional Amazon URL for demand validation.
      </p>

      <form onSubmit={onSubmit} className="mt-6 flex flex-col gap-4">
        <label className="flex flex-col gap-1 text-sm font-medium text-zinc-700 dark:text-zinc-300">
          AliExpress URL
          <input
            required
            value={aliUrl}
            onChange={(e) => setAliUrl(e.target.value)}
            placeholder="https://www.aliexpress.com/item/..."
            className="rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm font-normal dark:border-zinc-700 dark:bg-zinc-900"
          />
        </label>
        <label className="flex flex-col gap-1 text-sm font-medium text-zinc-700 dark:text-zinc-300">
          Amazon URL (optional)
          <input
            value={amazonUrl}
            onChange={(e) => setAmazonUrl(e.target.value)}
            placeholder="https://www.amazon.com/dp/..."
            className="rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm font-normal dark:border-zinc-700 dark:bg-zinc-900"
          />
        </label>
        <button
          type="submit"
          disabled={loading}
          className="rounded-lg bg-zinc-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-zinc-800 disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
        >
          {loading ? "Working…" : "Scrape & analyze"}
        </button>
      </form>

      {error && <p className="mt-4 text-sm text-red-600">{error}</p>}

      {result && (
        <div className="mt-8">
          <h2 className="text-sm font-semibold text-zinc-900 dark:text-zinc-50">Result</h2>
          <div className="mt-3 max-w-sm">
            <ProductCard product={result} />
          </div>
        </div>
      )}
    </div>
  )
}
