import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { getCurrentCustomer } from "@/lib/auth/session";
import { logoutAction } from "@/lib/auth/actions";
import { formatMoney } from "@/lib/utils/money";

export const metadata: Metadata = {
  title: "Account",
  robots: { index: false },
};

export default async function AccountPage() {
  const customer = await getCurrentCustomer();
  if (!customer) redirect("/account/login");

  const name =
    [customer.firstName, customer.lastName].filter(Boolean).join(" ") || customer.email || "there";

  return (
    <Container className="py-12">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-3xl text-ink md:text-4xl">Hello, {name}</h1>
        <form action={logoutAction}>
          <Button type="submit" variant="outline">
            Sign out
          </Button>
        </form>
      </div>

      <div className="mt-10 grid gap-10 md:grid-cols-3">
        <section className="md:col-span-2">
          <h2 className="font-display text-xl text-ink">Recent orders</h2>
          {customer.orders.length === 0 ? (
            <p className="mt-3 text-ink-soft">You haven’t placed any orders yet.</p>
          ) : (
            <ul className="mt-4 divide-y divide-cream">
              {customer.orders.map((order) => (
                <li key={order.id} className="flex items-center justify-between py-3">
                  <div>
                    <p className="font-medium text-ink">{order.name}</p>
                    <p className="text-xs text-ink-soft">
                      {new Date(order.processedAt).toLocaleDateString("en-IN")} · {order.fulfillmentStatus}
                    </p>
                  </div>
                  <span className="text-sm text-ink">{formatMoney(order.total)}</span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <aside>
          <h2 className="font-display text-xl text-ink">Details</h2>
          <p className="mt-3 text-sm text-ink-soft">{customer.email}</p>
          {customer.phone ? <p className="text-sm text-ink-soft">{customer.phone}</p> : null}
          <Link
            href="/account/wishlist"
            className="mt-4 inline-block text-sm font-medium text-maroon hover:underline"
          >
            View wishlist →
          </Link>
        </aside>
      </div>
    </Container>
  );
}
