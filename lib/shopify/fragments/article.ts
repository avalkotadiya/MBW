export const ARTICLE_CARD_FRAGMENT = `#graphql
  fragment ArticleCard on Article {
    id
    handle
    title
    excerpt
    publishedAt
    image {
      url
      altText
      width
      height
    }
    authorV2 {
      name
    }
  }
`;

export const ARTICLE_DETAIL_FRAGMENT = `#graphql
  fragment ArticleDetail on Article {
    id
    handle
    title
    excerpt
    contentHtml
    publishedAt
    image {
      url
      altText
      width
      height
    }
    authorV2 {
      name
    }
    seo {
      title
      description
    }
  }
`;
