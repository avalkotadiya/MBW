import { describe, expect, it } from "vitest";
import { buildWhatsappLink } from "@/lib/whatsapp";

describe("buildWhatsappLink", () => {
  it("builds a wa.me link with encoded product + variant context", () => {
    const link = buildWhatsappLink("919876543210", {
      productTitle: "Brass Shivling",
      productUrl: "https://mbw.example/products/brass-shivling",
      variantTitle: "Small",
    });
    expect(link.startsWith("https://wa.me/919876543210?text=")).toBe(true);
    const decoded = decodeURIComponent(link);
    expect(decoded).toContain("Brass Shivling (Small)");
    expect(decoded).toContain("https://mbw.example/products/brass-shivling");
  });

  it("omits the synthetic default variant title", () => {
    const link = buildWhatsappLink("91", {
      productTitle: "Ghanti",
      productUrl: "https://mbw.example/products/ghanti",
      variantTitle: "Default Title",
    });
    expect(decodeURIComponent(link)).not.toContain("Default Title");
  });
});
