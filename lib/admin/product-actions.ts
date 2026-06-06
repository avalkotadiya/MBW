"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import {
  addAdminProductImage,
  createAdminProduct,
  deleteAdminProductMedia,
  idToProductGid,
  productGidToId,
  updateAdminProduct,
  updateAdminVariantPrice,
} from "@/lib/admin/products";

export type AdminFormState = { error?: string; success?: boolean };

const statusValues = ["ACTIVE", "ARCHIVED", "DRAFT"] as const;

const createSchema = z.object({
  title: z.string().trim().min(1, "Title is required."),
  descriptionHtml: z.string().optional(),
  vendor: z.string().optional(),
  productType: z.string().optional(),
  status: z.enum(statusValues).default("DRAFT"),
});

const updateSchema = createSchema.extend({
  id: z.string().min(1),
  status: z.enum(statusValues),
  tags: z.string().optional(),
});

const priceSchema = z.object({
  productId: z.string().min(1),
  variantId: z.string().min(1),
  price: z.string().regex(/^\d+(\.\d{1,2})?$/, "Enter a valid price (e.g. 1499 or 1499.00)."),
});

export async function createProductAction(
  _prev: AdminFormState,
  formData: FormData,
): Promise<AdminFormState> {
  const parsed = createSchema.safeParse({
    title: formData.get("title"),
    descriptionHtml: formData.get("descriptionHtml") ?? undefined,
    vendor: formData.get("vendor") ?? undefined,
    productType: formData.get("productType") ?? undefined,
    status: formData.get("status") ?? undefined,
  });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Invalid input." };

  const { id, error } = await createAdminProduct(parsed.data);
  if (error || !id) return { error: error ?? "Could not create product." };

  revalidatePath("/admin/products");
  redirect(`/admin/products/${productGidToId(id)}`);
}

export async function updateProductAction(
  _prev: AdminFormState,
  formData: FormData,
): Promise<AdminFormState> {
  const parsed = updateSchema.safeParse({
    id: formData.get("id"),
    title: formData.get("title"),
    descriptionHtml: formData.get("descriptionHtml") ?? undefined,
    vendor: formData.get("vendor") ?? undefined,
    productType: formData.get("productType") ?? undefined,
    status: formData.get("status") ?? undefined,
    tags: formData.get("tags") ?? undefined,
  });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Invalid input." };

  const { id, tags, ...rest } = parsed.data;
  const result = await updateAdminProduct({
    id: idToProductGid(id),
    ...rest,
    tags: tags ? tags.split(",").map((tag) => tag.trim()).filter(Boolean) : undefined,
  });
  if (result.error) return { error: result.error };

  revalidatePath(`/admin/products/${id}`);
  return { success: true };
}

export async function updateVariantPriceAction(
  _prev: AdminFormState,
  formData: FormData,
): Promise<AdminFormState> {
  const parsed = priceSchema.safeParse({
    productId: formData.get("productId"),
    variantId: formData.get("variantId"),
    price: formData.get("price"),
  });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Invalid price." };

  const result = await updateAdminVariantPrice(
    idToProductGid(parsed.data.productId),
    parsed.data.variantId,
    parsed.data.price,
  );
  if (result.error) return { error: result.error };

  revalidatePath(`/admin/products/${parsed.data.productId}`);
  return { success: true };
}

export async function addImageAction(formData: FormData): Promise<void> {
  const productId = String(formData.get("productId") ?? "");
  const src = String(formData.get("src") ?? "").trim();
  if (!productId || !src) return;

  await addAdminProductImage(idToProductGid(productId), src);
  revalidatePath(`/admin/products/${productId}`);
}

export async function deleteImageAction(formData: FormData): Promise<void> {
  const productId = String(formData.get("productId") ?? "");
  const mediaId = String(formData.get("mediaId") ?? "");
  if (!productId || !mediaId) return;

  await deleteAdminProductMedia(idToProductGid(productId), mediaId);
  revalidatePath(`/admin/products/${productId}`);
}
