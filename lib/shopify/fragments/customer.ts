export const CUSTOMER_FRAGMENT = `#graphql
  fragment CustomerDetail on Customer {
    id
    firstName
    lastName
    email
    phone
    orders(first: 10, sortKey: PROCESSED_AT, reverse: true) {
      nodes {
        id
        name
        processedAt
        financialStatus
        fulfillmentStatus
        totalPrice {
          amount
          currencyCode
        }
      }
    }
  }
`;
