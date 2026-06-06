#!/usr/bin/env node
// Bulk product importer (CSV -> Shopify Admin API).
//
// Usage (Node 20.6+ can load env directly):
//   node --env-file=.env.local scripts/import-products.mjs ./products.csv --dry-run
//   node --env-file=.env.local scripts/import-products.mjs ./products.csv
//
// CSV header columns: title, price, status, vendor, productType, description, tags
// (tags separated by ";"). Requires NEXT_PUBLIC_SHOPIFY_STORE_DOMAIN and
// SHOPIFY_ADMIN_API_ACCESS_TOKEN in the environment.

import { readFileSync } from "node:fs";

const API_VERSION = process.env.SHOPIFY_ADMIN_API_VERSION ?? "2025-10";

function parseCsv(text) {
  const lines = text
    .replace(/\r\n/g, "\n")
    .split("\n")
    .filter((line) => line.trim().length > 0);
  return lines.map((line) => {
    const cells = [];
    let current = "";
    let inQuotes = false;
    for (let i = 0; i < line.length; i++) {
      const char = line.charAt(i);
      if (inQuotes) {
        if (char === '"' && line.charAt(i + 1) === '"') {
          current += '"';
          i++;
        } else if (char === '"') {
          inQuotes = false;
        } else {
          current += char;
        }
      } else if (char === '"') {
        inQuotes = true;
      } else if (char === ",") {
        cells.push(current);
        current = "";
      } else {
        current += char;
      }
    }
    cells.push(current);
    return cells.map((cell) => cell.trim());
  });
}

function records(text) {
  const rows = parseCsv(text);
  if (rows.length < 2) return [];
  const headers = rows[0].map((h) => h.toLowerCase());
  return rows.slice(1).map((cells) => {
    const record = {};
    headers.forEach((h, i) => {
      record[h] = cells[i] ?? "";
    });
    return record;
  });
}

async function adminFetch(query, variables) {
  const host = (process.env.NEXT_PUBLIC_SHOPIFY_STORE_DOMAIN ?? "").replace(/^https?:\/\//, "");
  const token = process.env.SHOPIFY_ADMIN_API_ACCESS_TOKEN;
  if (!host || !token) {
    throw new Error("Set NEXT_PUBLIC_SHOPIFY_STORE_DOMAIN and SHOPIFY_ADMIN_API_ACCESS_TOKEN.");
  }
  const response = await fetch(`https://${host}/admin/api/${API_VERSION}/graphql.json`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "X-Shopify-Access-Token": token },
    body: JSON.stringify({ query, variables }),
  });
  const json = await response.json();
  if (json.errors) throw new Error(JSON.stringify(json.errors));
  return json.data;
}

const PRODUCT_CREATE = `
  mutation Create($input: ProductInput!) {
    productCreate(input: $input) {
      product { id variants(first: 1) { nodes { id } } }
      userErrors { field message }
    }
  }
`;
const VARIANT_UPDATE = `
  mutation Update($productId: ID!, $variants: [ProductVariantsBulkInput!]!) {
    productVariantsBulkUpdate(productId: $productId, variants: $variants) {
      userErrors { field message }
    }
  }
`;

async function main() {
  const args = process.argv.slice(2);
  const dryRun = args.includes("--dry-run");
  const file = args.find((a) => !a.startsWith("--"));
  if (!file) {
    console.error("Usage: node scripts/import-products.mjs <file.csv> [--dry-run]");
    process.exit(1);
  }

  const rows = records(readFileSync(file, "utf8"));
  console.log(`${rows.length} row(s) found.${dryRun ? " (dry run)" : ""}`);

  let created = 0;
  let failed = 0;

  for (const [index, record] of rows.entries()) {
    const rowNum = index + 2;
    const title = (record.title ?? "").trim();
    const price = (record.price ?? "").trim();
    const status = (record.status ?? "DRAFT").trim().toUpperCase() || "DRAFT";

    if (!title) {
      failed++;
      console.warn(`Row ${rowNum}: skipped (missing title)`);
      continue;
    }

    if (dryRun) {
      console.log(`Row ${rowNum}: would create "${title}" (${status})${price ? ` @ ${price}` : ""}`);
      continue;
    }

    try {
      const input = {
        title,
        descriptionHtml: record.descriptionhtml || record.description || undefined,
        vendor: record.vendor || undefined,
        productType: record.producttype || record.type || undefined,
        status,
        tags: record.tags ? record.tags.split(";").map((t) => t.trim()).filter(Boolean) : undefined,
      };
      const data = await adminFetch(PRODUCT_CREATE, { input });
      const errors = data.productCreate.userErrors;
      if (errors && errors.length > 0) {
        failed++;
        console.warn(`Row ${rowNum}: ${errors[0].message}`);
        continue;
      }
      const product = data.productCreate.product;
      if (price && product?.variants?.nodes?.[0]?.id) {
        await adminFetch(VARIANT_UPDATE, {
          productId: product.id,
          variants: [{ id: product.variants.nodes[0].id, price }],
        });
      }
      created++;
      console.log(`Row ${rowNum}: created "${title}"`);
    } catch (error) {
      failed++;
      console.warn(`Row ${rowNum}: ${error instanceof Error ? error.message : error}`);
    }
  }

  console.log(`\nDone. Created ${created}, failed ${failed}.`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
