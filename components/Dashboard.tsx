"use client"

import { useCallback, useEffect, useState } from "react"
import { ProductCard, type SerializedProduct } from "./ProductCard"

export function Dashboard() {
  const [products, setProducts] = useState<SerializedProduct[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [search, setSearch] = useState("")
  const [minScore, setMinScore] = useState("")
  const [maxPrice, setMaxPrice] = useState("")

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const q = new URLSearchParams()
      if (search.trim()) q.set("search", search.trim())
      if (minScore.trim()) q.set("minScore", minScore.trim())
      if (maxPrice.trim()) q.set("maxPrice", maxPrice.trim())
      const res = await fetch(`/api/products?${q.toString()}`)
      const json = await res.json()
      if (!res.ok) throw new Error(json.error || "Failed to load")
      setProducts(json.products as SerializedProduct[])
    } catch (e) {
      setError(e instanceof Error ? e.message : "Error")
    } finally {
      setLoading(false)
    }
  }, [search, minScore, maxPrice])

  useEffect(() => {
    const t = setTimeout(() => {
      void load()
    }, 300)
    return () => clearTimeout(t)
  }, [load])

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <div className="mb-8">
        <h1 className="text-2xl font-semibold text-zinc-900 dark:text-zinc-50">Product research</h1>
        <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
          TikTok signals, AliExpress data, Amazon validation — MVP (free scraping + mock fallbacks).
        </p>
      </div>

      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-end">
        <label className="flex flex-1 min-w-[160px] flex-col gap-1 text-xs font-medium text-zinc-600 dark:text-zinc-400">
          Search
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Name or URL"
            className="rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-900"
          />
        </label>
        <label className="flex w-28 flex-col gap-1 text-xs font-medium text-zinc-600 dark:text-zinc-400">
          Min score
          <input
            value={minScore}
            onChange={(e) => setMinScore(e.target.value)}
            placeholder="0"
            inputMode="decimal"
            className="rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-900"
          />
        </label>
        <label className="flex w-32 flex-col gap-1 text-xs font-medium text-zinc-600 dark:text-zinc-400">
          Max price
          <input
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
            placeholder="99"
            inputMode="decimal"
            className="rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-900"
          />
        </label>
      </div>

      {loading && <p className="text-sm text-zinc-500">Loading…</p>}
      {error && <p className="text-sm text-red-600">{error}</p>}

      {!loading && !error && products.length === 0 && (
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          No products yet.{" "}
          <a href="/add" className="font-medium text-blue-600 dark:text-blue-400">
            Add one from an AliExpress URL
          </a>
          .
        </p>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {products.map((p) => (
          <ProductCard key={p.id} product={p} />
        ))}
      </div>
    </div>
  )
}
