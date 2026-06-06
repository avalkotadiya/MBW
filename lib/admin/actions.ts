"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { ADMIN_COOKIE, computeAdminToken } from "@/lib/admin/auth";

export type AdminAuthState = { error?: string };

export async function adminLoginAction(
  _prev: AdminAuthState,
  formData: FormData,
): Promise<AdminAuthState> {
  const password = String(formData.get("password") ?? "");
  const expected = process.env.ADMIN_ACCESS_PASSWORD;

  if (!expected) return { error: "Admin is not configured (set ADMIN_ACCESS_PASSWORD)." };
  if (!password || password !== expected) return { error: "Incorrect password." };

  const store = await cookies();
  store.set(ADMIN_COOKIE, await computeAdminToken(password), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 12, // 12 hours
  });

  redirect("/admin");
}

export async function adminLogoutAction(): Promise<void> {
  const store = await cookies();
  store.delete(ADMIN_COOKIE);
  redirect("/admin/login");
}
