import {
  createAdminProduct,
  getAdminProduct,
  updateAdminVariantPrice,
} from "@/lib/admin/products";
import type { AdminProductStatus } from "@/types/admin";

export type ImportPlanItem = {
  row: number;
  title: string;
  price: string | null;
  status: string;
  valid: boolean;
  error?: string;
};

export type ImportResult = {
  created: number;
  failed: number;
  errors: string[];
};

const STATUSES = ["ACTIVE", "DRAFT", "ARCHIVED"];

/** Minimal CSV parser: handles quoted fields and escaped quotes ("") on single-line rows. */
export function parseCsv(text: string): string[][] {
  const lines = text
    .replace(/\r\n/g, "\n")
    .split("\n")
    .filter((line) => line.trim().length > 0);

  return lines.map((line) => {
    const cells: string[] = [];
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

export function recordsFromCsv(text: string): Record<string, string>[] {
  const rows = parseCsv(text);
  if (rows.length < 2) return [];

  const headers = rows[0]!.map((header) => header.toLowerCase());
  return rows.slice(1).map((cells) => {
    const record: Record<string, string> = {};
    headers.forEach((header, index) => {
      record[header] = cells[index] ?? "";
    });
    return record;
  });
}

export function planImport(records: Record<string, string>[]): ImportPlanItem[] {
  return records.map((record, index) => {
    const title = (record.title ?? "").trim();
    const price = (record.price ?? "").trim();
    const status = ((record.status ?? "DRAFT").trim().toUpperCase() || "DRAFT");

    let error: string | undefined;
    if (!title) error = "Missing title";
    else if (price && !/^\d+(\.\d{1,2})?$/.test(price)) error = "Invalid price";
    else if (!STATUSES.includes(status)) error = "Invalid status";

    return {
      row: index + 2, // +1 for header, +1 for 1-based
      title: title || "(untitled)",
      price: price || null,
      status,
      valid: !error,
      error,
    };
  });
}

export async function runImport(records: Record<string, string>[]): Promise<ImportResult> {
  const plan = planImport(records);
  let created = 0;
  let failed = 0;
  const errors: string[] = [];

  for (const item of plan) {
    if (!item.valid) {
      failed++;
      errors.push(`Row ${item.row}: ${item.error}`);
      continue;
    }

    const record = records[item.row - 2] ?? {};
    try {
      const { id, error } = await createAdminProduct({
        title: item.title,
        descriptionHtml: record.descriptionhtml || record.description || undefined,
        vendor: record.vendor || undefined,
        productType: record.producttype || record.type || undefined,
        status: item.status as AdminProductStatus,
        tags: record.tags
          ? record.tags.split(";").map((tag) => tag.trim()).filter(Boolean)
          : undefined,
      });

      if (error || !id) {
        failed++;
        errors.push(`Row ${item.row}: ${error ?? "create failed"}`);
        continue;
      }

      if (item.price) {
        const product = await getAdminProduct(id);
        const variantId = product?.variants[0]?.id;
        if (variantId) {
          const priceResult = await updateAdminVariantPrice(id, variantId, item.price);
          if (priceResult.error) errors.push(`Row ${item.row}: price not set (${priceResult.error})`);
        }
      }

      created++;
    } catch (caught) {
      failed++;
      errors.push(`Row ${item.row}: ${caught instanceof Error ? caught.message : "error"}`);
    }
  }

  return { created, failed, errors };
}
