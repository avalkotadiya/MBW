import { storefront } from "@/lib/shopify/client";
import { GET_PRODUCT_REVIEWS } from "@/lib/shopify/queries/reviews";
import type { GetProductReviewsQuery } from "@/types/storefront.generated";
import type { Review, ReviewAggregate } from "@/types/review";

type MetaobjectNode = GetProductReviewsQuery["metaobjects"]["nodes"][number];

function fieldMap(node: MetaobjectNode): Record<string, string> {
  const map: Record<string, string> = {};
  for (const field of node.fields) {
    if (field.value != null) map[field.key] = field.value;
  }
  return map;
}

function clampRating(value: number): number {
  if (Number.isNaN(value)) return 0;
  return Math.max(0, Math.min(5, Math.round(value)));
}

/**
 * Reads "product_review" metaobjects and filters to one product. The Storefront
 * API can't filter metaobjects by field, so we fetch a page and filter here —
 * fine for a small catalog. (The metaobject definition's `publishable`
 * capability gives free moderation: only ACTIVE reviews reach the storefront.)
 */
export async function getProductReviews(productId: string, first = 100): Promise<Review[]> {
  const data = await storefront<GetProductReviewsQuery>(GET_PRODUCT_REVIEWS, { first });

  return data.metaobjects.nodes
    .map((node) => ({ id: node.id, fields: fieldMap(node) }))
    .filter((entry) => entry.fields.product === productId)
    .map((entry) => ({
      id: entry.id,
      rating: clampRating(Number(entry.fields.rating)),
      author: entry.fields.author ?? "Anonymous",
      body: entry.fields.body ?? "",
    }))
    .filter((review) => review.body.length > 0);
}

export function aggregateReviews(reviews: Review[]): ReviewAggregate | null {
  if (reviews.length === 0) return null;
  const sum = reviews.reduce((total, review) => total + review.rating, 0);
  return { count: reviews.length, average: Math.round((sum / reviews.length) * 10) / 10 };
}
