// ============================================
// Product discount helpers (GLAMOUR)
// ============================================
// A single source of truth for how a product's discount is applied, so the
// product card, detail page, cart and checkout all agree on the price the
// customer actually pays.

// Only the fields we need to compute a price. Kept loose because cart items
// stored in localStorage (or CSV-sourced products) may not carry these fields.
export interface DiscountableProduct {
  price: number;
  discountActive?: boolean | null;
  discountPercentage?: number | null;
}

/** True when the product has an active, non-zero discount. */
export function hasActiveDiscount(product: DiscountableProduct): boolean {
  return Boolean(product.discountActive) && (product.discountPercentage ?? 0) > 0;
}

/**
 * The price the customer actually pays: the discounted price when a discount
 * is active, otherwise the original price. The percentage is clamped to 0-100
 * so a bad value can never produce a negative or inflated price.
 */
export function getEffectivePrice(product: DiscountableProduct): number {
  if (!hasActiveDiscount(product)) return product.price;
  const pct = Math.min(100, Math.max(0, product.discountPercentage ?? 0));
  return product.price * (1 - pct / 100);
}
