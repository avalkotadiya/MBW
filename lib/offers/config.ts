export type OfferRule =
  | { id: string; kind: "flat"; label: string; amountOff: number; minSubtotal?: number }
  | {
      id: string;
      kind: "percent";
      label: string;
      percentOff: number;
      maxDiscount?: number;
      minSubtotal?: number;
    };

/**
 * Prepaid (pay-online) incentive shown in the cart. It is display-only here and
 * is reconciled to a real Shopify discount at checkout (Phase 3). Edit freely —
 * change to a flat amount, add a threshold/cap, etc.
 */
export const PREPAID_OFFER: OfferRule = {
  id: "prepaid-5pct",
  kind: "percent",
  label: "5% off on prepaid orders",
  percentOff: 5,
};
