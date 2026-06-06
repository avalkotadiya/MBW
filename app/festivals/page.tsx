import type { Metadata } from "next";
import Link from "next/link";
import { Container } from "@/components/ui/container";
import { getActiveFestivals } from "@/lib/festivals";
import { buildMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = buildMetadata({
  title: "Festivals",
  description: "Shop Mishree Brass Works festival collections — Diwali, Mahashivratri, Navratri.",
  path: "/festivals",
});

export default function FestivalsPage() {
  const festivals = getActiveFestivals();

  return (
    <Container className="py-12">
      <h1 className="text-3xl text-ink md:text-4xl">Festival edits</h1>
      <p className="mt-2 text-ink-soft">Handpicked collections for every occasion.</p>

      <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {festivals.map((festival) => (
          <Link
            key={festival.handle}
            href={`/festivals/${festival.handle}`}
            className="block rounded-card border border-cream bg-ivory-100 p-6 transition-colors hover:border-brass"
          >
            <h2 className="font-display text-xl text-ink">{festival.name}</h2>
            <p className="mt-1 text-sm text-ink-soft">{festival.tagline}</p>
          </Link>
        ))}
      </div>
    </Container>
  );
}
