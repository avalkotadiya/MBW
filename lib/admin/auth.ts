// Edge-safe (used by middleware): only Web Crypto + process.env, no Node APIs.

export const ADMIN_COOKIE = "mbw_admin";

/** Derives an unguessable session token from the admin password. */
export async function computeAdminToken(password: string): Promise<string> {
  const data = new TextEncoder().encode(`mbw-admin:${password}`);
  const digest = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(digest))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

/** The token a valid session cookie must equal, or null if admin is unconfigured. */
export async function expectedAdminToken(): Promise<string | null> {
  const password = process.env.ADMIN_ACCESS_PASSWORD;
  if (!password) return null;
  return computeAdminToken(password);
}
