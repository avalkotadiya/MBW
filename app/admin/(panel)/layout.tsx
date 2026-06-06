import type { ReactNode } from "react";
import Link from "next/link";
import { adminLogoutAction } from "@/lib/admin/actions";

export default function AdminPanelLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col bg-ivory">
      <header className="border-b border-ink/10 bg-ink text-ivory">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-3">
          <Link href="/admin" className="font-display text-lg">
            MBW Admin
          </Link>
          <nav className="flex items-center gap-5 text-sm">
            <Link href="/admin/products" className="text-ivory/80 hover:text-brass-light">
              Products
            </Link>
            <Link href="/admin/import" className="text-ivory/80 hover:text-brass-light">
              Import
            </Link>
            <Link href="/" className="text-ivory/60 hover:text-brass-light">
              View store ↗
            </Link>
            <form action={adminLogoutAction}>
              <button type="submit" className="text-ivory/60 hover:text-brass-light">
                Sign out
              </button>
            </form>
          </nav>
        </div>
      </header>
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8">{children}</main>
    </div>
  );
}
