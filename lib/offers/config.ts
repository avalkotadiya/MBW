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
 * swap to a percentage rule, change the threshold, etc.
 */
export const PREPAID_OFFER: OfferRule = {
  id: "prepaid-flat-100",
  kind: "flat",
  label: "₹100 off on prepaid orders",
  amountOff: 100,
  minSubtotal: 500,
};
