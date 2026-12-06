// Shared review aggregation so the list (cards) and detail pages compute
// the average rating the exact same way.

export function averageRating(reviews: { rating: number }[] | undefined | null): number {
  if (!reviews || reviews.length === 0) return 0;
  return reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length;
}
