import { publicEnv } from "@/lib/utils/env";

export type NavItem = {
  label: string;
  href: string;
  children?: { label: string; href: string }[];
};

const nav: NavItem[] = [
  {
    label: "Shop",
    href: "/collections",
    children: [
      { label: "Shivlings", href: "/collections/shivling" },
      { label: "Ghanti (Bells)", href: "/collections/ghanti" },
      { label: "Murtis", href: "/collections/murti" },
      { label: "Home Temple", href: "/collections/home-temple" },
    ],
  },
  { label: "Collections", href: "/collections" },
  { label: "Festivals", href: "/festivals" },
  { label: "Our Craft", href: "/about" },
  { label: "Contact", href: "/contact" },
];

export const siteConfig = {
  name: publicEnv.NEXT_PUBLIC_SITE_NAME,
  url: publicEnv.NEXT_PUBLIC_SITE_URL,
  description:
    "Handcrafted brass and panchdhatu spiritual décor — shivlings, ritual bells, and murtis — made by hand in Jamnagar, Gujarat.",
  locale: "en_IN",
  currency: "INR",
  social: {
    instagram: "https://www.instagram.com/",
    whatsapp: publicEnv.NEXT_PUBLIC_WHATSAPP_PHONE
      ? `https://wa.me/${publicEnv.NEXT_PUBLIC_WHATSAPP_PHONE}`
      : undefined,
  },
  nav,
};
