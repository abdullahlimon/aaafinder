"use client"

import { useCallback, useEffect, useState } from "react"
import { ProductCard, type SerializedProduct } from "./ProductCard"

export function SavedList() {
  const [products, setProducts] = useState<SerializedProduct[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await fetch("/api/saved")
      const json = await res.json()
      if (!res.ok) throw new Error(json.error || "Failed to load")
      setProducts(json.products as SerializedProduct[])
    } catch (e) {
      setError(e instanceof Error ? e.message : "Error")
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    const id = setTimeout(() => {
      void load()
    }, 0)
    return () => clearTimeout(id)
  }, [load])

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="text-2xl font-semibold text-zinc-900 dark:text-zinc-50">Saved products</h1>
      <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">Bookmarks stored in PostgreSQL.</p>

      {loading && <p className="mt-6 text-sm text-zinc-500">Loading…</p>}
      {error && <p className="mt-6 text-sm text-red-600">{error}</p>}

      {!loading && !error && products.length === 0 && (
        <p className="mt-6 text-sm text-zinc-600">Nothing saved yet.</p>
      )}

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {products.map((p) => (
          <ProductCard key={p.id} product={p} onSavedChange={load} />
        ))}
      </div>
    </div>
  )
}
