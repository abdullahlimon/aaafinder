export type ScoreInputs = {
  views: number
  likes: number
  growthRate: number
  orders: number
  /** Product rating, typically 0–5 */
  rating: number
  costPrice: number
  sellingPrice: number
  amazonRating?: number | null
  amazonReviewCount?: number | null
}

function clamp(n: number, min: number, max: number) {
  return Math.min(max, Math.max(min, n))
}

/** Map log-scale counts to 0–100 */
function logNorm(value: number, cap: number) {
  const x = Math.log10(Math.max(0, value) + 1)
  const max = Math.log10(cap + 1)
  if (max <= 0) return 0
  return clamp((x / max) * 100, 0, 100)
}

function round2(n: number) {
  return Math.round(n * 100) / 100
}

export function calculateScore(input: ScoreInputs) {
  const viewsScore = logNorm(input.views, 5_000_000)
  const likesScore = logNorm(input.likes, 500_000)
  const growthScore = clamp(input.growthRate, 0, 100)
  const trendScore = viewsScore * 0.4 + likesScore * 0.3 + growthScore * 0.3

  const ordersScore = logNorm(input.orders, 200_000)
  const ratingScore = clamp((input.rating / 5) * 100, 0, 100)
  const demandScore = ordersScore * 0.5 + ratingScore * 0.5

  const reviewCount = input.amazonReviewCount ?? 0
  const orderSaturation = logNorm(input.orders, 500_000)
  const reviewSaturation = logNorm(reviewCount, 100_000)
  let competitionScore: number
  if (reviewCount <= 0 && input.orders <= 0) {
    competitionScore = 55
  } else if (reviewCount > 0) {
    const saturation = clamp(reviewSaturation * 0.65 + orderSaturation * 0.35, 0, 100)
    competitionScore = 100 - saturation
  } else {
    competitionScore = 100 - clamp(orderSaturation * 0.85, 0, 100)
  }

  const margin =
    input.sellingPrice > 0
      ? ((input.sellingPrice - input.costPrice) / input.sellingPrice) * 100
      : 0
  let profitScore = 20
  if (margin > 20) profitScore = 100
  else if (margin >= 10) profitScore = 60

  const finalScore =
    trendScore * 0.35 +
    demandScore * 0.25 +
    competitionScore * 0.2 +
    profitScore * 0.2

  let label: string
  if (finalScore >= 85) label = "WINNING 🔥"
  else if (finalScore >= 70) label = "GOOD ✅"
  else if (finalScore >= 50) label = "RISKY ⚠️"
  else label = "AVOID ❌"

  return {
    trendScore: round2(trendScore),
    demandScore: round2(demandScore),
    competitionScore: round2(competitionScore),
    profitScore: round2(profitScore),
    finalScore: round2(finalScore),
    label,
  }
}
