import type { Festival } from "@/types/festival";

/**
 * Content-driven festival landing pages. Add a festival here (pointing at an
 * existing collection handle) and a themed page appears at /festivals/<handle>.
 * Set `active: false` to hide one off-season without deleting it.
 */
export const FESTIVALS: Festival[] = [
  {
    handle: "diwali",
    name: "Diwali",
    tagline: "Light up your home temple",
    intro:
      "Welcome Lakshmi with handcrafted brass diyas, bells, and murtis — pieces made to glow through the festival of lights and the years that follow.",
    collectionHandle: "home-temple",
    active: true,
    seoTitle: "Diwali Collection — Handcrafted Brass Décor",
    seoDescription:
      "Shop Mishree Brass Works' Diwali collection of handcrafted brass diyas, bells, and home-temple décor.",
  },
  {
    handle: "mahashivratri",
    name: "Mahashivratri",
    tagline: "Devotion cast in brass",
    intro:
      "Mark the great night of Shiva with handcrafted brass and panchdhatu shivlings and ritual essentials, finished by hand in Jamnagar.",
    collectionHandle: "shivling",
    active: true,
    seoTitle: "Mahashivratri Collection — Brass Shivlings",
    seoDescription:
      "Handcrafted brass and panchdhatu shivlings for Mahashivratri from Mishree Brass Works.",
  },
  {
    handle: "navratri",
    name: "Navratri",
    tagline: "Nine nights of devotion",
    intro:
      "Celebrate the Goddess with brass murtis, bells, and home-temple pieces for a season of worship and festivity.",
    collectionHandle: "murti",
    active: true,
    seoTitle: "Navratri Collection — Brass Murtis & Décor",
    seoDescription:
      "Shop handcrafted brass murtis and décor for Navratri from Mishree Brass Works.",
  },
];
