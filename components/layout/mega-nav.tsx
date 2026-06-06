import Link from "next/link";
import { cn } from "@/lib/utils/cn";
import type { NavItem } from "@/lib/config/site";

/**
 * Desktop primary nav with CSS-only dropdown panels. Works without JS and stays
 * keyboard-accessible via `group-focus-within`.
 */
export function MegaNav({ items, className }: { items: NavItem[]; className?: string }) {
  return (
    <nav aria-label="Primary" className={cn("items-center gap-6", className)}>
      {items.map((item) => (
        <div key={item.href} className="group relative">
          <Link
            href={item.href}
            className="inline-flex h-20 items-center text-sm font-medium text-ink/80 hover:text-maroon"
          >
            {item.label}
          </Link>

          {item.children && item.children.length > 0 ? (
            <div className="invisible absolute left-1/2 top-full z-50 -translate-x-1/2 opacity-0 transition group-focus-within:visible group-focus-within:opacity-100 group-hover:visible group-hover:opacity-100">
              <div className="mt-1 min-w-56 rounded-card border border-cream bg-ivory p-2 shadow-lg">
                {item.children.map((child) => (
                  <Link
                    key={child.href}
                    href={child.href}
                    className="block rounded-md px-3 py-2 text-sm text-ink/80 hover:bg-cream/60 hover:text-maroon"
                  >
                    {child.label}
                  </Link>
                ))}
              </div>
            </div>
          ) : null}
        </div>
      ))}
    </nav>
  );
}
