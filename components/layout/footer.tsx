import Link from "next/link";
import { Container } from "@/components/ui/container";
import { siteConfig } from "@/lib/config/site";

type FooterLink = { label: string; href: string };

export function Footer() {
  return (
    <footer className="mt-auto border-t border-cream bg-ivory-100">
      <Container className="grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-4">
        <div className="max-w-xs">
          <p className="font-display text-xl text-ink">Mishree Brass Works</p>
          <p className="mt-3 text-sm text-ink-soft">
            Handcrafted brass &amp; panchdhatu spiritual décor from Jamnagar, Gujarat.
          </p>
        </div>

        <FooterCol title="Shop" links={siteConfig.nav[0]?.children ?? []} />
        <FooterCol
          title="Company"
          links={[
            { label: "Our Craft", href: "/about" },
            { label: "Contact", href: "/contact" },
            { label: "Blog", href: "/blog" },
          ]}
        />
        <FooterCol
          title="Policies"
          links={[
            { label: "Shipping", href: "/policies/shipping" },
            { label: "Returns", href: "/policies/returns" },
            { label: "Privacy", href: "/policies/privacy" },
            { label: "Terms", href: "/policies/terms" },
          ]}
        />
      </Container>

      <div className="border-t border-cream">
        <Container className="flex flex-col items-center justify-between gap-2 py-6 text-sm text-ink-soft sm:flex-row">
          <p>© {new Date().getFullYear()} Mishree Brass Works. All rights reserved.</p>
          <p>Made in Jamnagar, India</p>
        </Container>
      </div>
    </footer>
  );
}

function FooterCol({ title, links }: { title: string; links: FooterLink[] }) {
  return (
    <div>
      <p className="text-sm font-semibold uppercase tracking-wider text-brass-dark">{title}</p>
      <ul className="mt-4 space-y-2">
        {links.map((link) => (
          <li key={link.href}>
            <Link href={link.href} className="text-sm text-ink/80 hover:text-maroon">
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
