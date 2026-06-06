"use client";

import { useActionState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { registerAction, type AuthState } from "@/lib/auth/actions";

const inputClass =
  "mt-1 w-full rounded-md border border-ink/20 px-3 py-2.5 text-sm text-ink focus:border-brass focus:outline-none";

export function RegisterForm() {
  const [state, action, pending] = useActionState<AuthState, FormData>(registerAction, {});

  return (
    <form action={action} className="space-y-4">
      {state.error ? (
        <p className="rounded-md bg-maroon/10 px-3 py-2 text-sm text-maroon">{state.error}</p>
      ) : null}

      <div className="grid grid-cols-2 gap-3">
        <div>
          <label htmlFor="firstName" className="text-sm font-medium text-ink">
            First name
          </label>
          <input id="firstName" name="firstName" type="text" autoComplete="given-name" className={inputClass} />
        </div>
        <div>
          <label htmlFor="lastName" className="text-sm font-medium text-ink">
            Last name
          </label>
          <input id="lastName" name="lastName" type="text" autoComplete="family-name" className={inputClass} />
        </div>
      </div>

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
          minLength={8}
          autoComplete="new-password"
          className={inputClass}
        />
      </div>

      <Button type="submit" size="lg" disabled={pending} className="w-full">
        {pending ? "Creating account…" : "Create account"}
      </Button>

      <p className="text-sm text-ink-soft">
        Already have an account?{" "}
        <Link href="/account/login" className="text-maroon hover:underline">
          Sign in
        </Link>
      </p>
    </form>
  );
}
