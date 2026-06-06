"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { importProductsAction, type ImportState } from "@/lib/admin/import-actions";
import type { ImportPlanItem, ImportResult } from "@/lib/admin/import";

const placeholder = "title,price,status,vendor,tags\nBrass Diya,499,ACTIVE,MBW,diwali;brass";

export function AdminImportForm() {
  const [state, action, pending] = useActionState<ImportState, FormData>(importProductsAction, {});

  return (
    <form action={action} className="space-y-4">
      {state.error ? (
        <p className="rounded-md bg-maroon/10 px-3 py-2 text-sm text-maroon">{state.error}</p>
      ) : null}

      <textarea
        name="csv"
        rows={10}
        placeholder={placeholder}
        className="w-full rounded-md border border-ink/20 px-3 py-2 font-mono text-xs text-ink focus:border-brass focus:outline-none"
      />

      <div className="flex gap-3">
        <Button type="submit" name="intent" value="dry-run" variant="outline" disabled={pending}>
          {pending ? "Working…" : "Dry run"}
        </Button>
        <Button type="submit" name="intent" value="apply" disabled={pending}>
          {pending ? "Working…" : "Import"}
        </Button>
      </div>

      {state.plan ? <PlanTable plan={state.plan} /> : null}
      {state.result ? <ResultView result={state.result} /> : null}
    </form>
  );
}

function PlanTable({ plan }: { plan: ImportPlanItem[] }) {
  const validCount = plan.filter((item) => item.valid).length;
  return (
    <div className="rounded-card border border-cream">
      <p className="border-b border-cream px-4 py-2 text-sm text-ink-soft">
        Dry run — {validCount} of {plan.length} row(s) ready to import.
      </p>
      <table className="w-full text-sm">
        <thead className="text-left text-xs uppercase tracking-wide text-ink-soft">
          <tr>
            <th className="px-4 py-2">Row</th>
            <th className="px-4 py-2">Title</th>
            <th className="px-4 py-2">Price</th>
            <th className="px-4 py-2">Status</th>
            <th className="px-4 py-2">Result</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-cream">
          {plan.map((item) => (
            <tr key={item.row}>
              <td className="px-4 py-2 text-ink-soft">{item.row}</td>
              <td className="px-4 py-2 text-ink">{item.title}</td>
              <td className="px-4 py-2 text-ink-soft">{item.price ?? "—"}</td>
              <td className="px-4 py-2 text-ink-soft">{item.status}</td>
              <td className="px-4 py-2">
                {item.valid ? (
                  <span className="text-green-700">OK</span>
                ) : (
                  <span className="text-maroon">{item.error}</span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function ResultView({ result }: { result: ImportResult }) {
  return (
    <div className="rounded-card border border-cream bg-ivory-100 p-4">
      <p className="text-sm text-ink">
        Imported <strong>{result.created}</strong> · Failed <strong>{result.failed}</strong>
      </p>
      {result.errors.length > 0 ? (
        <ul className="mt-2 list-disc space-y-1 pl-5 text-xs text-maroon">
          {result.errors.map((error) => (
            <li key={error}>{error}</li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
