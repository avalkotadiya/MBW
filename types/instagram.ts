export type InstagramPost = {
  id: string;
  imageUrl: string;
  permalink: string;
  caption?: string;
  /** Optional product tag — makes the post shoppable (links to the PDP). */
  productHandle?: string;
};
