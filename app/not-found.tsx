import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";

export default function NotFound() {
  return (
    <Container className="flex min-h-[60vh] flex-col items-center justify-center py-20 text-center">
      <p className="font-display text-6xl text-brass">404</p>
      <h1 className="mt-4 text-2xl text-ink">This page has wandered off</h1>
      <p className="mt-2 text-ink-soft">The page you’re looking for doesn’t exist.</p>
      <Button asChild className="mt-8">
        <Link href="/">Back to home</Link>
      </Button>
    </Container>
  );
}
