import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { Container } from "@/components/ui/container";
import { MegaNav } from "@/components/layout/mega-nav";
import { MobileNav } from "@/components/layout/mobile-nav";
import { siteConfig } from "@/lib/config/site";

export function Header() {
  return (
    <header className="sticky top-0 z-40 border-b border-cream/80 bg-ivory/90 backdrop-blur">
      <Container className="flex h-16 items-center justify-between gap-4 md:h-20">
        <div className="flex items-center gap-2">
          <MobileNav items={siteConfig.nav} />
          <Link
            href="/"
            className="flex items-center gap-2"
            aria-label={`${siteConfig.name} home`}
          >
            <Image
              src="/logo.png"
              alt=""
              width={40}
              height={40}
              className="h-9 w-9 object-contain"
            />
            <span className="font-display text-lg font-semibold tracking-tight text-ink md:text-xl">
              Mishree Brass Works
            </span>
          </Link>
        </div>

        <MegaNav items={siteConfig.nav} className="hidden md:flex" />

        <nav aria-label="Utilities" className="flex items-center gap-1 text-ink">
          <IconLink href="/search" label="Search">
            <path d="m21 21-4.3-4.3M11 19a8 8 0 1 1 0-16 8 8 0 0 1 0 16Z" />
          </IconLink>
          <IconLink href="/account" label="Account">
            <path d="M20 21a8 8 0 1 0-16 0M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z" />
          </IconLink>
          <IconLink href="/cart" label="Cart">
            <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4ZM3 6h18M16 10a4 4 0 1 1-8 0" />
          </IconLink>
        </nav>
      </Container>
    </header>
  );
}

function IconLink({
  href,
  label,
  children,
}: {
  href: string;
  label: string;
  children: ReactNode;
}) {
  return (
    <Link
      href={href}
      aria-label={label}
      className="inline-flex h-10 w-10 items-center justify-center rounded-md hover:bg-cream/60"
    >
      <svg
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        {children}
      </svg>
    </Link>
  );
}
