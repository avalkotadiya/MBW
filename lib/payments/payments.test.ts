import { describe, expect, it } from "vitest";
import { getPaymentProvider } from "@/lib/payments";

describe("payment provider abstraction", () => {
  it("defaults to the Shopify-hosted provider (Path A)", () => {
    expect(getPaymentProvider().id).toBe("shopify-hosted");
  });

  it("hands the shopper off to the Storefront checkoutUrl", async () => {
    const handoff = await getPaymentProvider("shopify-hosted").createCheckout({
      cartId: "gid://shopify/Cart/abc123",
      checkoutUrl: "https://checkout.example.com/c/abc123",
    });

    expect(handoff).toEqual({
      url: "https://checkout.example.com/c/abc123",
      provider: "shopify-hosted",
    });
  });

  it("throws when no checkoutUrl is available", async () => {
    await expect(
      getPaymentProvider("shopify-hosted").createCheckout({
        cartId: "gid://shopify/Cart/abc123",
      }),
    ).rejects.toThrow(/checkoutUrl/);
  });

  it("throws for the unimplemented Razorpay path (Path B)", () => {
    expect(() => getPaymentProvider("razorpay")).toThrow(/not implemented/);
  });
});
