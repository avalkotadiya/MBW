export type PaymentProviderId = "shopify-hosted" | "razorpay";

export type CheckoutContext = {
  /** Shopify cart id (gid) — the source of truth for line items and totals. */
  cartId: string;
  /** The Storefront-provided checkout URL, when available (Path A). */
  checkoutUrl?: string;
};

export type CheckoutHandoff = {
  /** Where to send the shopper to complete payment. */
  url: string;
  /** Which provider produced this handoff. */
  provider: PaymentProviderId;
};

/**
 * Payment abstraction. Path A ("shopify-hosted") is the live implementation;
 * Path B ("razorpay") can be added later without touching the cart/checkout UI.
 */
export interface PaymentProvider {
  readonly id: PaymentProviderId;
  /** Produce a handoff that takes the shopper to payment completion. */
  createCheckout(context: CheckoutContext): Promise<CheckoutHandoff>;
}
