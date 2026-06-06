import { describe, expect, it } from "vitest";
import { formatMoney, formatPriceINR } from "@/lib/utils/money";

describe("formatMoney", () => {
  it("uses Indian digit grouping (lakh system) for INR", () => {
    expect(formatPriceINR(149900)).toContain("1,49,900");
  });

  it("omits paise for whole-rupee amounts", () => {
    const output = formatPriceINR(1499);
    expect(output).toContain("1,499");
    expect(output).not.toContain(".00");
  });

  it("keeps paise when the amount is fractional", () => {
    expect(formatPriceINR(1499.5)).toContain("1,499.50");
  });

  it("formats USD with its own locale", () => {
    expect(formatMoney({ amount: "1999.99", currencyCode: "USD" })).toContain("1,999.99");
  });

  it("throws on a non-numeric amount", () => {
    expect(() => formatMoney({ amount: "not-a-number", currencyCode: "INR" })).toThrow();
  });
});
