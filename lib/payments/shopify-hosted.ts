import type { CheckoutContext, CheckoutHandoff, PaymentProvider } from "@/lib/payments/types";

/**
 * Path A: payment happens on Shopify's hosted checkout. We simply hand the
 * shopper the Storefront-provided `checkoutUrl`. Razorpay is configured inside
 * Shopify as a third-party gateway, so no Razorpay credentials live in this app.
 */
export class ShopifyHostedProvider implements PaymentProvider {
  readonly id = "shopify-hosted" as const;

  async createCheckout(context: CheckoutContext): Promise<CheckoutHandoff> {
    if (!context.checkoutUrl) {
      throw new Error(
        "ShopifyHostedProvider requires a checkoutUrl from the Storefront cart.",
      );
    }
    return { url: context.checkoutUrl, provider: this.id };
  }
}
