import { cn } from "@/lib/utils/cn";
import { formatMoney } from "@/lib/utils/money";
import type { Money } from "@/types/catalog";

export function Price({
  price,
  compareAt,
  className,
}: {
  price: Money;
  compareAt?: Money | null;
  className?: string;
}) {
  return (
    <span className={cn("inline-flex items-baseline gap-2", className)}>
      <span className="font-medium text-ink">{formatMoney(price)}</span>
      {compareAt ? (
        <span className="text-sm text-ink-soft line-through">{formatMoney(compareAt)}</span>
      ) : null}
    </span>
  );
}
