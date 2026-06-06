import { storefront } from "@/lib/shopify/client";
import { CUSTOMER_FRAGMENT } from "@/lib/shopify/fragments/customer";
import {
  CUSTOMER_ACCESS_TOKEN_CREATE,
  CUSTOMER_ACCESS_TOKEN_DELETE,
  CUSTOMER_CREATE,
} from "@/lib/shopify/mutations/customer";
import { GET_CUSTOMER } from "@/lib/shopify/queries/customer";
import { mapCustomer } from "@/lib/shopify/mappers";
import type {
  CustomerAccessTokenCreateMutation,
  CustomerAccessTokenDeleteMutation,
  CustomerCreateMutation,
  GetCustomerQuery,
} from "@/types/storefront.generated";
import type { Customer } from "@/types/customer";

export type CustomerAccessToken = { accessToken: string; expiresAt: string };

export async function createCustomerAccessToken(
  email: string,
  password: string,
): Promise<{ token?: CustomerAccessToken; error?: string }> {
  const data = await storefront<CustomerAccessTokenCreateMutation>(CUSTOMER_ACCESS_TOKEN_CREATE, {
    input: { email, password },
  });
  const payload = data.customerAccessTokenCreate;
  const error = payload?.customerUserErrors?.[0]?.message;
  if (error) return { error };
  const token = payload?.customerAccessToken;
  if (!token) return { error: "Invalid email or password." };
  return { token: { accessToken: token.accessToken, expiresAt: String(token.expiresAt) } };
}

export async function createCustomer(input: {
  email: string;
  password: string;
  firstName?: string;
  lastName?: string;
}): Promise<{ error?: string }> {
  const data = await storefront<CustomerCreateMutation>(CUSTOMER_CREATE, { input });
  const error = data.customerCreate?.customerUserErrors?.[0]?.message;
  return error ? { error } : {};
}

export async function deleteCustomerAccessToken(token: string): Promise<void> {
  try {
    await storefront<CustomerAccessTokenDeleteMutation>(CUSTOMER_ACCESS_TOKEN_DELETE, {
      customerAccessToken: token,
    });
  } catch {
    // Best-effort; clearing the cookie is what matters for logout.
  }
}

export async function getCustomerByToken(token: string): Promise<Customer | null> {
  const data = await storefront<GetCustomerQuery>(GET_CUSTOMER + CUSTOMER_FRAGMENT, { token });
  return data.customer ? mapCustomer(data.customer) : null;
}
