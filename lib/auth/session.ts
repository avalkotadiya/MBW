import { cookies } from "next/headers";
import { getCustomerByToken } from "@/lib/shopify/customer";
import type { Customer } from "@/types/customer";

export const CUSTOMER_TOKEN_COOKIE = "customerAccessToken";

export async function getCustomerToken(): Promise<string | null> {
  const store = await cookies();
  return store.get(CUSTOMER_TOKEN_COOKIE)?.value ?? null;
}

/** Resolves the logged-in customer from the session cookie, or null. */
export async function getCurrentCustomer(): Promise<Customer | null> {
  const token = await getCustomerToken();
  if (!token) return null;
  try {
    return await getCustomerByToken(token);
  } catch {
    return null;
  }
}
