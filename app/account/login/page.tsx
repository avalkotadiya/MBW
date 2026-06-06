import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Container } from "@/components/ui/container";
import { LoginForm } from "@/components/account/login-form";
import { getCurrentCustomer } from "@/lib/auth/session";

export const metadata: Metadata = {
  title: "Sign in",
  robots: { index: false },
};

export default async function LoginPage() {
  if (await getCurrentCustomer()) redirect("/account");

  return (
    <Container className="py-12">
      <div className="mx-auto max-w-md">
        <h1 className="text-3xl text-ink">Sign in</h1>
        <p className="mt-2 text-sm text-ink-soft">Welcome back to Mishree Brass Works.</p>
        <div className="mt-6">
          <LoginForm />
        </div>
      </div>
    </Container>
  );
}
