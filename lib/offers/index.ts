import { PREPAID_OFFER, type OfferRule } from "@/lib/offers/config";
import type { Money } from "@/types/catalog";

export { PREPAID_OFFER } from "@/lib/offers/config";
export type { OfferRule } from "@/lib/offers/config";

export type OfferQuote = {
  applies: boolean;
  label: string;
  discount: number;
  total: number;
};

function round2(value: number): number {
  return Math.round(value * 100) / 100;
}

/** Pure discount math for a subtotal (major units). Unit-tested. */
export function computeOffer(subtotal: number, rule: OfferRule = PREPAID_OFFER): OfferQuote {
  const base = subtotal > 0 ? subtotal : 0;

  if (base <= 0 || (rule.minSubtotal !== undefined && base < rule.minSubtotal)) {
    return { applies: false, label: rule.label, discount: 0, total: round2(base) };
  }

  let discount = rule.kind === "flat" ? rule.amountOff : (base * rule.percentOff) / 100;
  if (rule.kind === "percent" && rule.maxDiscount !== undefined) {
    discount = Math.min(discount, rule.maxDiscount);
  }
  discount = round2(Math.min(discount, base));

  return { applies: discount > 0, label: rule.label, discount, total: round2(base - discount) };
}

export type CartSummaryView = {
  subtotal: Money;
  payableNow: Money;
  discount: number;
  offerLabel: string | null;
};

/** Cart summary view model combining subtotal with the prepaid offer. */
export function buildCartSummary(subtotal: Money, rule: OfferRule = PREPAID_OFFER): CartSummaryView {
  const amount = Number(subtotal.amount);
  const quote = computeOffer(amount, rule);
  return {
    subtotal,
    payableNow: {
      amount: String(quote.applies ? quote.total : round2(amount > 0 ? amount : 0)),
      currencyCode: subtotal.currencyCode,
    },
    discount: quote.discount,
    offerLabel: quote.applies ? quote.label : null,
  };
}
