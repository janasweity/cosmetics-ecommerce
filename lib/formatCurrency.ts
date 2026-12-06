// ============================================
// Central currency formatting (GLAMOUR)
// ============================================
// Turkish Lira (TRY) in the Turkish locale:
//   - "." as the thousands separator
//   - "," as the decimal separator
//   - the ₺ symbol placed AFTER the amount, per Turkish convention
// Example: formatCurrency(1299.99) -> "1.299,99 ₺"

const formatter = new Intl.NumberFormat("tr-TR", {
  style: "currency",
  currency: "TRY",
});

/**
 * Format a numeric amount as Turkish Lira, e.g. 1299.99 -> "1.299,99 ₺".
 * Non-finite/invalid input falls back to 0,00 ₺ so the UI never shows "NaN".
 */
export function formatCurrency(amount: number | null | undefined): string {
  const value = Number(amount);
  const safe = Number.isFinite(value) ? value : 0;

  // Some ICU builds render the ₺ symbol BEFORE the number (e.g. "₺1.299,99").
  // We rebuild from parts to guarantee the symbol always sits after the amount.
  const parts = formatter.formatToParts(safe);
  const symbol = parts.find((p) => p.type === "currency")?.value ?? "₺";
  const number = parts
    .filter((p) => p.type !== "currency" && p.type !== "literal")
    .map((p) => p.value)
    .join("")
    .trim();

  return `${number} ${symbol}`;
}

export default formatCurrency;
