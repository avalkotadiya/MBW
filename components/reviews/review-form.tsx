"use client";

import { useActionState, useState } from "react";
import { Button } from "@/components/ui/button";
import { submitReviewAction, type ReviewFormState } from "@/lib/reviews/actions";

const inputClass =
  "mt-1 w-full rounded-md border border-ink/20 px-3 py-2.5 text-sm text-ink focus:border-brass focus:outline-none";

export function ReviewForm({ productId }: { productId: string }) {
  const [state, action, pending] = useActionState<ReviewFormState, FormData>(submitReviewAction, {});
  const [rating, setRating] = useState(5);

  if (state.success) {
    return (
      <p className="rounded-md bg-cream/60 px-3 py-2 text-sm text-ink-soft">
        Thank you! Your review has been submitted for moderation.
      </p>
    );
  }

  return (
    <form action={action} className="space-y-3">
      <input type="hidden" name="productId" value={productId} />
      <input type="hidden" name="rating" value={rating} />

      {state.error ? <p className="text-sm text-maroon">{state.error}</p> : null}

      <div>
        <span className="text-sm font-medium text-ink">Rating</span>
        <div className="mt-1 flex gap-1">
          {[1, 2, 3, 4, 5].map((value) => (
            <button
              key={value}
              type="button"
              onClick={() => setRating(value)}
              aria-label={`${value} star${value > 1 ? "s" : ""}`}
              aria-pressed={value === rating ? "true" : "false"}
              className={value <= rating ? "text-2xl text-brass" : "text-2xl text-ink/30"}
            >
              ★
            </button>
          ))}
        </div>
      </div>

      <div>
        <label htmlFor="author" className="text-sm font-medium text-ink">
          Name
        </label>
        <input id="author" name="author" required maxLength={80} className={inputClass} />
      </div>

      <div>
        <label htmlFor="body" className="text-sm font-medium text-ink">
          Review
        </label>
        <textarea id="body" name="body" required rows={4} maxLength={2000} className={inputClass} />
      </div>

      <Button type="submit" disabled={pending}>
        {pending ? "Submitting…" : "Submit review"}
      </Button>
    </form>
  );
}
