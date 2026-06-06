"use client";

import { useActionState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { loginAction, type AuthState } from "@/lib/auth/actions";

const inputClass =
  "mt-1 w-full rounded-md border border-ink/20 px-3 py-2.5 text-sm text-ink focus:border-brass focus:outline-none";

export function LoginForm() {
  const [state, action, pending] = useActionState<AuthState, FormData>(loginAction, {});

  return (
    <form action={action} className="space-y-4">
      {state.error ? (
        <p className="rounded-md bg-maroon/10 px-3 py-2 text-sm text-maroon">{state.error}</p>
      ) : null}

      <div>
        <label htmlFor="email" className="text-sm font-medium text-ink">
          Email
        </label>
        <input id="email" name="email" type="email" required autoComplete="email" className={inputClass} />
      </div>

      <div>
        <label htmlFor="password" className="text-sm font-medium text-ink">
          Password
        </label>
        <input
          id="password"
          name="password"
          type="password"
          required
          autoComplete="current-password"
          className={inputClass}
        />
      </div>

      <Button type="submit" size="lg" disabled={pending} className="w-full">
        {pending ? "Signing in…" : "Sign in"}
      </Button>

      <p className="text-sm text-ink-soft">
        No account?{" "}
        <Link href="/account/register" className="text-maroon hover:underline">
          Create one
        </Link>
      </p>
    </form>
  );
}
