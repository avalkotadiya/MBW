"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import {
  createCustomer,
  createCustomerAccessToken,
  deleteCustomerAccessToken,
} from "@/lib/shopify/customer";
import { CUSTOMER_TOKEN_COOKIE } from "@/lib/auth/session";

export type AuthState = { error?: string };

const COOKIE_OPTIONS = {
  httpOnly: true,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
  path: "/",
};

const loginSchema = z.object({
  email: z.string().email("Enter a valid email."),
  password: z.string().min(1, "Password is required."),
});

const registerSchema = z.object({
  email: z.string().email("Enter a valid email."),
  password: z.string().min(8, "Password must be at least 8 characters."),
  firstName: z.string().trim().optional(),
  lastName: z.string().trim().optional(),
});

async function setTokenCookie(accessToken: string, expiresAt: string) {
  const store = await cookies();
  store.set(CUSTOMER_TOKEN_COOKIE, accessToken, {
    ...COOKIE_OPTIONS,
    expires: new Date(expiresAt),
  });
}

export async function loginAction(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid details." };
  }

  const { token, error } = await createCustomerAccessToken(parsed.data.email, parsed.data.password);
  if (error || !token) return { error: error ?? "Sign in failed." };

  await setTokenCookie(token.accessToken, token.expiresAt);
  redirect("/account");
}

export async function registerAction(_prev: AuthState, formData: FormData): Promise<AuthState> {
  const parsed = registerSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
    firstName: formData.get("firstName") ?? undefined,
    lastName: formData.get("lastName") ?? undefined,
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid details." };
  }

  const { email, password, firstName, lastName } = parsed.data;
  const created = await createCustomer({ email, password, firstName, lastName });
  if (created.error) return { error: created.error };

  const { token, error } = await createCustomerAccessToken(email, password);
  if (error || !token) return { error: "Account created — please sign in." };

  await setTokenCookie(token.accessToken, token.expiresAt);
  redirect("/account");
}

export async function logoutAction(): Promise<void> {
  const store = await cookies();
  const token = store.get(CUSTOMER_TOKEN_COOKIE)?.value;
  if (token) await deleteCustomerAccessToken(token);
  store.delete(CUSTOMER_TOKEN_COOKIE);
  redirect("/account/login");
}
