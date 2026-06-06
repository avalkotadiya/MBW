import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";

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
                <Link href="/collections/all">Shop the collection</Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link href="/about">Our craft</Link>
              </Button>
            </div>
          </div>

          <div className="relative aspect-[4/5] overflow-hidden rounded-card bg-cream shadow-sm">
            {/* Placeholder until product imagery is wired in Phase 1 */}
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

      {/* Dark feature band — demonstrates the maroon/ink section direction */}
      <section className="bg-ink text-ivory">
        <Container className="py-16 text-center md:py-20">
          <h2 className="mx-auto max-w-2xl text-3xl text-ivory md:text-4xl">
            Storefront scaffold is live
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-ivory/70">
            Phase 0 is complete — design tokens, base layout, and tooling are in place.
            Catalog, cart, and checkout arrive in the next phases.
          </p>
        </Container>
      </section>
    </>
  );
}
