"use client"

import Image from "next/image"
import { useState } from "react"

export type SerializedProduct = {
  id: string
  name: string
  image: string | null
  sourceUrl: string
  costPrice: string
  sellingPrice: string
  orders: number
  rating: string
  score: {
    finalScore: number
    label: string
  } | null
  saves: { id: string }[]
}

export function ProductCard({
  product,
  onSavedChange,
}: {
  product: SerializedProduct
  onSavedChange?: () => void
}) {
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(product.saves.length > 0)

  async function toggleSave() {
    setSaving(true)
    try {
      if (saved) {
        const res = await fetch(`/api/saved/${product.id}`, { method: "DELETE" })
        if (res.ok) {
          setSaved(false)
          onSavedChange?.()
        }
      } else {
        const res = await fetch("/api/saved", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ productId: product.id }),
        })
        if (res.ok) {
          setSaved(true)
          onSavedChange?.()
        }
      }
    } finally {
      setSaving(false)
    }
  }

  const img = product.image || "/globe.svg"
  const scoreLabel = product.score?.label ?? "—"
  const scoreVal = product.score?.finalScore

  return (
    <article className="flex flex-col overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
      <div className="relative aspect-square w-full bg-zinc-100 dark:bg-zinc-800">
        <Image
          src={img}
          alt={product.name}
          fill
          className="object-cover"
          sizes="(max-width:768px) 100vw, 280px"
          unoptimized={img.startsWith("http")}
        />
      </div>
      <div className="flex flex-1 flex-col gap-2 p-4">
        <h2 className="line-clamp-2 text-sm font-semibold text-zinc-900 dark:text-zinc-50">
          {product.name}
        </h2>
        <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs text-zinc-600 dark:text-zinc-400">
          <span>Sell ${product.sellingPrice}</span>
          <span>Orders {product.orders}</span>
        </div>
        <div className="mt-auto flex items-center justify-between gap-2 pt-2">
          <div>
            <p className="text-xs text-zinc-500">Score</p>
            <p className="text-lg font-bold tabular-nums text-zinc-900 dark:text-zinc-50">
              {scoreVal != null ? scoreVal : "—"}
            </p>
            <p className="text-xs font-medium text-zinc-700 dark:text-zinc-300">{scoreLabel}</p>
          </div>
          <button
            type="button"
            onClick={toggleSave}
            disabled={saving}
            className="rounded-lg border border-zinc-300 px-3 py-1.5 text-xs font-medium text-zinc-800 hover:bg-zinc-50 disabled:opacity-50 dark:border-zinc-600 dark:text-zinc-100 dark:hover:bg-zinc-800"
          >
            {saved ? "Saved" : "Save"}
          </button>
        </div>
        <a
          href={product.sourceUrl}
          target="_blank"
          rel="noreferrer"
          className="text-xs text-blue-600 hover:underline dark:text-blue-400"
        >
          View source
        </a>
      </div>
    </article>
  )
}
