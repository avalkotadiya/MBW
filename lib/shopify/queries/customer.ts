export const GET_CUSTOMER = `#graphql
  query GetCustomer($token: String!) {
    customer(customerAccessToken: $token) {
      ...CustomerDetail
    }
  }
`;
