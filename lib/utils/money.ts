/**
 * Money helpers. Shopify returns money as `{ amount, currencyCode }` where
 * `amount` is a major-unit decimal string (e.g. "1499.00").
 */
export type Money = {
  amount: string;
  currencyCode: string;
};

const LOCALE_BY_CURRENCY: Record<string, string> = {
  INR: "en-IN",
  USD: "en-US",
  EUR: "en-IE",
  GBP: "en-GB",
};

/** Formats a Shopify Money value using the locale that matches its currency. */
export function formatMoney(money: Money): string {
  const locale = LOCALE_BY_CURRENCY[money.currencyCode] ?? "en-IN";
  const amount = Number(money.amount);
  if (Number.isNaN(amount)) {
    throw new Error(`Invalid money amount: ${money.amount}`);
  }
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency: money.currencyCode,
    // Show paise/cents only when the amount actually has a fractional part.
    minimumFractionDigits: Number.isInteger(amount) ? 0 : 2,
  }).format(amount);
}

/** Convenience wrapper for formatting a numeric INR amount. */
export function formatPriceINR(amount: number): string {
  return formatMoney({ amount: String(amount), currencyCode: "INR" });
}
