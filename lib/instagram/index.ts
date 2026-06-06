import { CURATED_INSTAGRAM_POSTS } from "@/lib/instagram/config";
import type { InstagramPost } from "@/types/instagram";

/**
 * Returns posts for the home Instagram feed. Uses the curated config by default;
 * to go live, plug the Instagram Graph API here (gated on INSTAGRAM_ACCESS_TOKEN)
 * — verify the current API surface before relying on it. Keeping this behind one
 * function means the UI never changes when the data source does.
 */
export async function getInstagramPosts(limit = 8): Promise<InstagramPost[]> {
  return CURATED_INSTAGRAM_POSTS.slice(0, limit);
}

export { INSTAGRAM_PROFILE_URL } from "@/lib/instagram/config";
