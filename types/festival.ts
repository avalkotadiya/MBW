export type Festival = {
  handle: string;
  name: string;
  tagline: string;
  intro: string;
  /** Collection whose products are featured on this landing page. */
  collectionHandle: string;
  active: boolean;
  seoTitle?: string;
  seoDescription?: string;
};
