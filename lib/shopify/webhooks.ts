import crypto from "node:crypto";

/**
 * Verifies a Shopify webhook HMAC signature (timing-safe). Pass the raw request
 * body (not parsed JSON) and the `X-Shopify-Hmac-Sha256` header.
 */
export function verifyShopifyWebhook(
  rawBody: string,
  hmacHeader: string | null,
  secret: string,
): boolean {
  if (!hmacHeader) return false;

  const digest = crypto.createHmac("sha256", secret).update(rawBody, "utf8").digest("base64");
  const expected = Buffer.from(digest);
  const received = Buffer.from(hmacHeader);

  return expected.length === received.length && crypto.timingSafeEqual(expected, received);
}
