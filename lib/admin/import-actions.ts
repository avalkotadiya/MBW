"use server";

import {
  planImport,
  recordsFromCsv,
  runImport,
  type ImportPlanItem,
  type ImportResult,
} from "@/lib/admin/import";

export type ImportState = {
  plan?: ImportPlanItem[];
  result?: ImportResult;
  error?: string;
};

export async function importProductsAction(
  _prev: ImportState,
  formData: FormData,
): Promise<ImportState> {
  const csv = String(formData.get("csv") ?? "");
  const intent = String(formData.get("intent") ?? "dry-run");

  if (!csv.trim()) return { error: "Paste CSV content first." };

  const records = recordsFromCsv(csv);
  if (records.length === 0) {
    return { error: "No data rows found (need a header row plus at least one row)." };
  }

  if (intent === "apply") {
    return { result: await runImport(records) };
  }

  return { plan: planImport(records) };
}
