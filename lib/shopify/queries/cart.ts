export const GET_CART = `#graphql
  query GetCart($cartId: ID!) {
    cart(id: $cartId) {
      ...Cart
    }
  }
`;
