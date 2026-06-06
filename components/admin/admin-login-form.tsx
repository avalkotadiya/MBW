"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { adminLoginAction, type AdminAuthState } from "@/lib/admin/actions";

export function AdminLoginForm() {
  const [state, action, pending] = useActionState<AdminAuthState, FormData>(adminLoginAction, {});

  return (
    <form action={action} className="space-y-4">
      {state.error ? (
        <p className="rounded-md bg-maroon/10 px-3 py-2 text-sm text-maroon">{state.error}</p>
      ) : null}

      <div>
        <label htmlFor="password" className="text-sm font-medium text-ink">
          Admin password
        </label>
        <input
          id="password"
          name="password"
          type="password"
          required
          autoFocus
          autoComplete="current-password"
          className="mt-1 w-full rounded-md border border-ink/20 px-3 py-2.5 text-sm text-ink focus:border-brass focus:outline-none"
        />
      </div>

      <Button type="submit" size="lg" disabled={pending} className="w-full">
        {pending ? "Signing in…" : "Sign in"}
      </Button>
    </form>
  );
}
