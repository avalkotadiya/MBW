import crypto from "node:crypto";
import { describe, expect, it } from "vitest";
import { verifyShopifyWebhook } from "@/lib/shopify/webhooks";

const secret = "test-secret";
const body = JSON.stringify({ handle: "brass-shivling" });
const validHmac = crypto.createHmac("sha256", secret).update(body, "utf8").digest("base64");

describe("verifyShopifyWebhook", () => {
  it("accepts a valid signature", () => {
    expect(verifyShopifyWebhook(body, validHmac, secret)).toBe(true);
  });

  it("rejects a tampered body", () => {
    expect(verifyShopifyWebhook(`${body} `, validHmac, secret)).toBe(false);
  });

  it("rejects the wrong secret", () => {
    expect(verifyShopifyWebhook(body, validHmac, "wrong-secret")).toBe(false);
  });

  it("rejects a missing header", () => {
    expect(verifyShopifyWebhook(body, null, secret)).toBe(false);
  });
});
