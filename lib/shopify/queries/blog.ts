export const GET_ARTICLES = `#graphql
  query GetArticles($first: Int!) {
    articles(first: $first, sortKey: PUBLISHED_AT, reverse: true) {
      nodes {
        ...ArticleCard
      }
    }
  }
`;

export const GET_ARTICLE = `#graphql
  query GetArticle($blogHandle: String!, $handle: String!) {
    blog(handle: $blogHandle) {
      articleByHandle(handle: $handle) {
        ...ArticleDetail
      }
    }
  }
`;
