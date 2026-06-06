import { ShopifyHostedProvider } from "@/lib/payments/shopify-hosted";
import type { PaymentProvider, PaymentProviderId } from "@/lib/payments/types";

const providerFactories: Record<PaymentProviderId, () => PaymentProvider> = {
  "shopify-hosted": () => new ShopifyHostedProvider(),
  // Path B — implement and wire up RazorpayProvider when/if a custom checkout is required.
  razorpay: () => {
    throw new Error(
      "Razorpay (Path B) provider is not implemented. The active path is A (shopify-hosted).",
    );
  },
};

/** Returns the active payment provider. Defaults to Path A (shopify-hosted). */
export function getPaymentProvider(id: PaymentProviderId = "shopify-hosted"): PaymentProvider {
  return providerFactories[id]();
}

export type { PaymentProvider, PaymentProviderId } from "@/lib/payments/types";
