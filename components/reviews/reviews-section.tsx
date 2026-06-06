import { ReviewForm } from "@/components/reviews/review-form";
import { Stars } from "@/components/reviews/stars";
import { aggregateReviews } from "@/lib/reviews/shopify";
import type { Review } from "@/types/review";

export function ReviewsSection({ productId, reviews }: { productId: string; reviews: Review[] }) {
  const aggregate = aggregateReviews(reviews);

  return (
    <section className="mt-16 border-t border-cream pt-10">
      <div className="grid gap-10 md:grid-cols-2">
        <div>
          <h2 className="text-2xl text-ink">Reviews</h2>
          {aggregate ? (
            <div className="mt-2 flex items-center gap-2">
              <Stars rating={Math.round(aggregate.average)} />
              <span className="text-sm text-ink-soft">
                {aggregate.average} · {aggregate.count} review{aggregate.count === 1 ? "" : "s"}
              </span>
            </div>
          ) : (
            <p className="mt-2 text-sm text-ink-soft">No reviews yet — be the first.</p>
          )}

          {reviews.length > 0 ? (
            <ul className="mt-6 space-y-6">
              {reviews.map((review) => (
                <li key={review.id} className="border-b border-cream pb-6 last:border-0">
                  <Stars rating={review.rating} />
                  <p className="mt-2 font-medium text-ink">{review.author}</p>
                  <p className="mt-1 text-sm text-ink-soft">{review.body}</p>
                </li>
              ))}
            </ul>
          ) : null}
        </div>

        <div>
          <h3 className="font-display text-lg text-ink">Write a review</h3>
          <div className="mt-4">
            <ReviewForm productId={productId} />
          </div>
        </div>
      </div>
    </section>
  );
}
