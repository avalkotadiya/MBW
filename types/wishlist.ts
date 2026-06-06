import type { Money } from "@/types/catalog";

export type WishlistItem = {
  handle: string;
  title: string;
  imageUrl: string | null;
  price: Money;
  availableForSale: boolean;
};
