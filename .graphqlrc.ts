import { ApiType, shopifyApiProject } from "@shopify/api-codegen-preset";

// Keep this in sync with SHOPIFY_STOREFRONT_API_VERSION in lib/shopify/constants.ts.
const apiVersion = "2025-10";
const documents = ["./lib/shopify/**/*.ts", "!./lib/shopify/**/*.test.ts"];

const config = {
  // Public schema proxy — no credentials needed to generate types.
  schema: "https://shopify.dev/storefront-graphql-direct-proxy",
  documents,
  projects: {
    default: shopifyApiProject({
      apiType: ApiType.Storefront,
      apiVersion,
      documents,
      outputDir: "./types",
    }),
  },
};

export default config;
