import type { InstagramPost } from "@/types/instagram";

export const INSTAGRAM_PROFILE_URL = "https://www.instagram.com/";

/**
 * Curated Instagram posts shown on the home feed when no live API token is set.
 * Add posts here — set `productHandle` to make a post shoppable. Image URLs must
 * be on an allowed host (Shopify CDN, Cloudinary, or *.cdninstagram.com — see
 * next.config.mjs). Leave empty to hide the section.
 */
export const CURATED_INSTAGRAM_POSTS: InstagramPost[] = [];
