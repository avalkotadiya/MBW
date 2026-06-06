import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { FeaturedProducts } from "@/components/sections/featured-products";
import { InstagramFeed } from "@/components/instagram/instagram-feed";

const trustPoints: ReadonlyArray<readonly [string, string]> = [
  ["Handmade in Jamnagar", "Traditional brass & panchdhatu craft"],
  ["Prepaid offers + COD", "Flat savings on prepaid orders"],
  ["Ships across India", "Carefully packed, fully insured"],
];

export default function HomePage() {
  return (
    <>
      {/* Hero */}
      <section className="overflow-hidden bg-ivory">
        <Container className="grid gap-10 py-16 md:grid-cols-2 md:items-center md:py-24">
          <div className="max-w-xl">
            <p className="mb-4 text-sm font-medium uppercase tracking-[0.2em] text-brass-dark">
              Jamnagar, Gujarat · Handcrafted
            </p>
            <h1 className="text-balance text-4xl leading-tight text-ink md:text-6xl">
              Brass &amp; panchdhatu for the modern home temple
            </h1>
            <p className="mt-6 text-lg text-ink-soft">
              Shivlings, ritual ghanti, and murtis — cast and finished by hand, made to be
              lived with and passed on.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Button asChild size="lg">
                <Link href="/collections">Shop the collection</Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link href="/about">Our craft</Link>
              </Button>
            </div>
          </div>

          <div className="relative aspect-[4/5] overflow-hidden rounded-card bg-cream shadow-sm">
            <div className="flex h-full w-full items-center justify-center">
              <Image
                src="/logo.png"
                alt="Mishree Brass Works"
                width={180}
                height={180}
                priority
                className="opacity-80"
              />
            </div>
          </div>
        </Container>
      </section>

      {/* Trust strip */}
      <section className="border-y border-cream bg-ivory-100">
        <Container className="grid gap-6 py-8 text-center sm:grid-cols-3">
          {trustPoints.map(([title, sub]) => (
            <div key={title}>
              <p className="font-display text-lg text-maroon">{title}</p>
              <p className="text-sm text-ink-soft">{sub}</p>
            </div>
          ))}
        </Container>
      </section>

      {/* Featured products (degrades gracefully until the store is connected) */}
      <FeaturedProducts />

      {/* Instagram feed (renders only when posts are configured) */}
      <InstagramFeed />

      {/* Craft story band */}
      <section className="bg-ink text-ivory">
        <Container className="py-16 text-center md:py-24">
          <p className="mb-4 text-sm font-medium uppercase tracking-[0.2em] text-brass-light">
            The MBW workshop
          </p>
          <h2 className="mx-auto max-w-2xl text-3xl text-ivory md:text-4xl">
            Cast in brass, finished by hand in Jamnagar
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-ivory/70">
            Every piece carries the marks of the artisan who made it — a quiet kind of
            craftsmanship meant for daily devotion.
          </p>
          <div className="mt-8">
            <Button asChild size="lg" variant="outline" className="border-ivory/30 text-ivory hover:bg-ivory/10">
              <Link href="/about">Read our story</Link>
            </Button>
          </div>
        </Container>
      </section>
    </>
  );
}
