export const GET_PRODUCT_REVIEWS = `#graphql
  query GetProductReviews($first: Int!) {
    metaobjects(type: "product_review", first: $first) {
      nodes {
        id
        fields {
          key
          value
        }
      }
    }
  }
`;
