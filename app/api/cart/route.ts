import { NextResponse } from "next/server";
import { getCart } from "@/lib/shopify/cart";

// Reads the cart-id cookie, so it must be dynamic.
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    return NextResponse.json({ cart: await getCart() });
  } catch {
    return NextResponse.json({ cart: null });
  }
}
