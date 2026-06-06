import { describe, expect, it } from "vitest";
import { buildCartSummary, computeOffer, type OfferRule } from "@/lib/offers";

const flat: OfferRule = { id: "f", kind: "flat", label: "₹100 off", amountOff: 100, minSubtotal: 500 };
const percent: OfferRule = { id: "p", kind: "percent", label: "5% off", percentOff: 5, maxDiscount: 300 };

describe("computeOffer", () => {
  it("applies a flat discount above the threshold", () => {
    expect(computeOffer(1000, flat)).toMatchObject({ applies: true, discount: 100, total: 900 });
  });

  it("does not apply below the minimum subtotal", () => {
    expect(computeOffer(400, flat)).toMatchObject({ applies: false, discount: 0, total: 400 });
  });

  it("applies a percentage discount", () => {
    expect(computeOffer(1000, percent)).toMatchObject({ applies: true, discount: 50, total: 950 });
  });

  it("caps the percentage discount at maxDiscount", () => {
    expect(computeOffer(10000, percent)).toMatchObject({ discount: 300, total: 9700 });
  });

  it("never discounts more than the subtotal", () => {
    const noMin: OfferRule = { id: "x", kind: "flat", label: "₹100 off", amountOff: 100 };
    expect(computeOffer(80, noMin)).toMatchObject({ discount: 80, total: 0 });
  });

  it("handles an empty cart", () => {
    expect(computeOffer(0, flat)).toMatchObject({ applies: false, discount: 0, total: 0 });
  });
});

describe("buildCartSummary", () => {
  it("computes payable-now in the cart currency", () => {
    const view = buildCartSummary({ amount: "1000.00", currencyCode: "INR" }, flat);
    expect(view.offerLabel).toBe("₹100 off");
    expect(view.discount).toBe(100);
    expect(view.payableNow).toEqual({ amount: "900", currencyCode: "INR" });
  });

  it("omits the offer below the threshold", () => {
    const view = buildCartSummary({ amount: "400.00", currencyCode: "INR" }, flat);
    expect(view.offerLabel).toBeNull();
    expect(view.payableNow).toEqual({ amount: "400", currencyCode: "INR" });
  });
});
