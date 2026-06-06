import { revalidatePath } from "next/cache";
import { verifyShopifyWebhook } from "@/lib/shopify/webhooks";

export const dynamic = "force-dynamic";

/**
 * Shopify webhook receiver for on-demand revalidation. Configure webhooks in
 * Shopify Admin (products/update, products/delete, collections/update,
 * orders/create) pointing at /api/webhooks/shopify, using SHOPIFY_WEBHOOK_SECRET.
 */
export async function POST(request: Request) {
  const secret = process.env.SHOPIFY_WEBHOOK_SECRET;
  if (!secret) {
    return new Response("Webhook secret not configured", { status: 500 });
  }

  const rawBody = await request.text();
  const hmac = request.headers.get("x-shopify-hmac-sha256");
  if (!verifyShopifyWebhook(rawBody, hmac, secret)) {
    return new Response("Invalid signature", { status: 401 });
  }

  const topic = request.headers.get("x-shopify-topic") ?? "";

  try {
    const payload = JSON.parse(rawBody) as { handle?: string };

    if (topic.startsWith("products/")) {
      if (payload.handle) revalidatePath(`/products/${payload.handle}`);
      revalidatePath("/");
      revalidatePath("/collections");
      revalidatePath("/sitemap.xml");
    } else if (topic.startsWith("collections/")) {
      if (payload.handle) revalidatePath(`/collections/${payload.handle}`);
      revalidatePath("/collections");
      revalidatePath("/sitemap.xml");
    } else if (topic.startsWith("orders/")) {
      // An order changed inventory/availability — refresh listings.
      revalidatePath("/");
      revalidatePath("/collections");
    }
  } catch {
    // Always 200 on a verified webhook so Shopify doesn't retry indefinitely.
  }

  return new Response("ok", { status: 200 });
}
