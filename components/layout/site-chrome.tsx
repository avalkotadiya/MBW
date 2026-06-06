"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { CartProvider } from "@/components/cart/cart-provider";
import { MiniCart } from "@/components/cart/mini-cart";
import { WishlistProvider } from "@/components/wishlist/wishlist-provider";

/**
 * Wraps storefront pages with the cart/wishlist providers, header, and footer.
 * Admin routes render bare (their own shell lives in app/admin) so the storefront
 * chrome never bleeds into the dashboard. `header`/`footer` are passed as
 * server-rendered slots so this client boundary can host Server Components.
 */
export function SiteChrome({
  header,
  footer,
  children,
}: {
  header: ReactNode;
  footer: ReactNode;
  children: ReactNode;
}) {
  const pathname = usePathname();

  if (pathname?.startsWith("/admin")) {
    return <>{children}</>;
  }

  return (
    <CartProvider>
      <WishlistProvider>
        <a
          href="#main"
          className="sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:not-sr-only focus:rounded-md focus:bg-maroon focus:px-4 focus:py-2 focus:text-ivory"
        >
          Skip to content
        </a>
        {header}
        <main id="main" className="flex-1">
          {children}
        </main>
        {footer}
        <MiniCart />
      </WishlistProvider>
    </CartProvider>
  );
}
