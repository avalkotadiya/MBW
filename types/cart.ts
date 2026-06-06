import type { CatalogImage, Money, SelectedOption } from "@/types/catalog";

export type CartLineMerchandise = {
  variantId: string;
  variantTitle: string;
  availableForSale: boolean;
  selectedOptions: SelectedOption[];
  unitPrice: Money;
  image: CatalogImage | null;
  productHandle: string;
  productTitle: string;
};

export type CartLine = {
  id: string;
  quantity: number;
  lineTotal: Money;
  merchandise: CartLineMerchandise;
};

export type CartCost = {
  subtotal: Money;
  total: Money;
  totalTax: Money | null;
};

export type Cart = {
  id: string;
  checkoutUrl: string;
  totalQuantity: number;
  cost: CartCost;
  lines: CartLine[];
};

export type CartActionResult = { cart: Cart | null; error?: string };
