import { describe, expect, it } from "vitest";
import { aggregateReviews } from "@/lib/reviews/shopify";
import type { Review } from "@/types/review";

const review = (rating: number): Review => ({ id: String(rating), rating, author: "A", body: "Good" });

describe("aggregateReviews", () => {
  it("returns null when there are no reviews", () => {
    expect(aggregateReviews([])).toBeNull();
  });

  it("averages and counts, rounded to one decimal", () => {
    expect(aggregateReviews([review(5), review(4), review(4)])).toEqual({ count: 3, average: 4.3 });
  });

  it("handles a single review", () => {
    expect(aggregateReviews([review(5)])).toEqual({ count: 1, average: 5 });
  });
});
