import type { Metadata } from "next";
import { Container } from "@/components/ui/container";
import { AdminLoginForm } from "@/components/admin/admin-login-form";

export const metadata: Metadata = {
  title: "Admin sign in",
  robots: { index: false },
};

export default function AdminLoginPage() {
  return (
    <Container className="py-16">
      <div className="mx-auto max-w-sm">
        <h1 className="font-display text-2xl text-ink">MBW Admin</h1>
        <p className="mt-2 text-sm text-ink-soft">Sign in to manage products.</p>
        <div className="mt-6">
          <AdminLoginForm />
        </div>
      </div>
    </Container>
  );
}
