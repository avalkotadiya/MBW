import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Container } from "@/components/ui/container";
import { RegisterForm } from "@/components/account/register-form";
import { getCurrentCustomer } from "@/lib/auth/session";

export const metadata: Metadata = {
  title: "Create account",
  robots: { index: false },
};

export default async function RegisterPage() {
  if (await getCurrentCustomer()) redirect("/account");

  return (
    <Container className="py-12">
      <div className="mx-auto max-w-md">
        <h1 className="text-3xl text-ink">Create your account</h1>
        <p className="mt-2 text-sm text-ink-soft">Save your details, wishlist, and order history.</p>
        <div className="mt-6">
          <RegisterForm />
        </div>
      </div>
    </Container>
  );
}
