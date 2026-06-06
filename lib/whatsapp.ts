import { publicEnv } from "@/lib/utils/env";

type InquiryParams = {
  productTitle: string;
  productUrl: string;
  variantTitle?: string | null;
};

/** Pure builder for a pre-filled wa.me deep link. Unit-tested. */
export function buildWhatsappLink(phone: string, params: InquiryParams): string {
  const variant =
    params.variantTitle && params.variantTitle !== "Default Title"
      ? ` (${params.variantTitle})`
      : "";
  const text = [
    "Hi Mishree Brass Works, I'd like to know more about:",
    `${params.productTitle}${variant}`,
    params.productUrl,
  ].join("\n");
  return `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
}

/** Returns a WhatsApp inquiry link, or null if no business number is configured. */
export function whatsappInquiryLink(params: InquiryParams): string | null {
  const phone = publicEnv.NEXT_PUBLIC_WHATSAPP_PHONE;
  return phone ? buildWhatsappLink(phone, params) : null;
}
