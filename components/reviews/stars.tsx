import { cn } from "@/lib/utils/cn";

export function Stars({ rating, className }: { rating: number; className?: string }) {
  return (
    <span role="img" aria-label={`${rating} out of 5 stars`} className={cn("inline-flex", className)}>
      {[1, 2, 3, 4, 5].map((value) => (
        <span key={value} aria-hidden="true" className={value <= rating ? "text-brass" : "text-ink/20"}>
          ★
        </span>
      ))}
    </span>
  );
}
