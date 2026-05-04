import type { Product, SavedProduct, Score, TikTokData } from "@/app/generated/prisma/client"

export type ProductWithRelations = Product & {
  tiktok: TikTokData | null
  score: Score | null
  saves: SavedProduct[]
}

export function serializeProduct(p: ProductWithRelations) {
  return {
    id: p.id,
    name: p.name,
    image: p.image,
    sourceUrl: p.sourceUrl,
    costPrice: p.costPrice.toString(),
    sellingPrice: p.sellingPrice.toString(),
    orders: p.orders,
    rating: p.rating.toString(),
    amazonRating: p.amazonRating?.toString() ?? null,
    amazonReviewCount: p.amazonReviewCount,
    createdAt: p.createdAt.toISOString(),
    updatedAt: p.updatedAt.toISOString(),
    tiktok: p.tiktok,
    score: p.score,
    saves: p.saves,
  }
}
