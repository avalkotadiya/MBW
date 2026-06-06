import { Container } from "@/components/ui/container";
import type { Festival } from "@/types/festival";

export function FestivalHero({ festival }: { festival: Festival }) {
  return (
    <section className="bg-ink text-ivory">
      <Container className="py-20 text-center md:py-28">
        <p className="mb-3 text-sm font-medium uppercase tracking-[0.25em] text-brass-light">
          Festival edit
        </p>
        <h1 className="mx-auto max-w-3xl text-4xl text-ivory md:text-6xl">{festival.name}</h1>
        <p className="mx-auto mt-4 max-w-xl text-lg text-ivory/80">{festival.tagline}</p>
      </Container>
    </section>
  );
}
