"use server";

import { z } from "zod";
import { adminFetch } from "@/lib/shopify/admin";

export type ReviewFormState = { error?: string; success?: boolean };

const schema = z.object({
  productId: z.string().min(1),
  rating: z.coerce.number().int().min(1).max(5),
  author: z.string().trim().min(1, "Please add your name.").max(80),
  body: z.string().trim().min(4, "Please write a short review.").max(2000),
});

const CREATE_REVIEW = `
  mutation CreateProductReview($metaobject: MetaobjectCreateInput!) {
    metaobjectCreate(metaobject: $metaobject) {
      metaobject {
        id
      }
      userErrors {
        field
        message
      }
    }
  }
`;

type CreateResult = { metaobjectCreate?: { userErrors: { message: string }[] } };

export async function submitReviewAction(
  _prev: ReviewFormState,
  formData: FormData,
): Promise<ReviewFormState> {
  const parsed = schema.safeParse({
    productId: formData.get("productId"),
    rating: formData.get("rating"),
    author: formData.get("author"),
    body: formData.get("body"),
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid review." };
  }

  try {
    const data = await adminFetch<CreateResult>(CREATE_REVIEW, {
      metaobject: {
        type: "product_review",
        fields: [
          { key: "rating", value: String(parsed.data.rating) },
          { key: "author", value: parsed.data.author },
          { key: "body", value: parsed.data.body },
          { key: "product", value: parsed.data.productId },
        ],
      },
    });
    const error = data.metaobjectCreate?.userErrors?.[0]?.message;
    if (error) return { error };
    return { success: true };
  } catch (error) {
    return { error: error instanceof Error ? error.message : "Could not submit your review." };
  }
}
