"use client";

import { Suspense, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import toast from "react-hot-toast";
import {
  ArrowRight,
  Eye,
  EyeOff,
  Loader2,
  LockKeyhole,
  Mail,
  ShieldCheck,
  Store,
  UserRound,
} from "lucide-react";
import AuthShell from "@/components/auth/AuthShell";
import { signIn } from "@/lib/auth-client";
import { api, clearTokenCache, type User } from "@/lib/bechedaw";
import { dashboardHomeForRole } from "@/components/dashboard/DashboardShell";
import { inputClass, labelClass } from "@/components/form-styles";

const DEMO_ACCOUNTS = [
  {
    label: "Admin",
    email: "admin@bechedaw.com",
    password: "Admin@123",
    icon: ShieldCheck,
  },
  {
    label: "Seller",
    email: "seller@bechedaw.com",
    password: "Seller@123",
    icon: Store,
  },
  {
    label: "Buyer",
    email: "buyer@bechedaw.com",
    password: "Buyer@123",
    icon: UserRound,
  },
];

type AuthResponse = {
  data?: { user?: { role?: string } } | null;
  error?: { message?: string } | null;
};

function safeNext(value: string | null) {
  if (!value) return "";
  return value.startsWith("/") && !value.startsWith("//") ? value : "";
}

function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const next = safeNext(params.get("next") || params.get("callbackUrl"));
  const justRegistered = params.get("registered") === "1";

  const [email, setEmail] = useState(params.get("email") || "");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  const busy = loading || googleLoading;

  const resolveHome = async (fallbackRole?: string) => {
    if (next) return next;
    try {
      const res = await api<{ data: User }>("/api/users/me");
      return dashboardHomeForRole(res.data.role);
    } catch {
      return dashboardHomeForRole(fallbackRole);
    }
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (busy) return;
    setLoading(true);
    try {
      const result = (await signIn.email({
        email: email.trim(),
        password,
        rememberMe: true,
      })) as unknown as AuthResponse;

      if (result?.error) {
        toast.error(result.error.message || "Unable to sign in. Check your email and password.");
        return;
      }

      clearTokenCache();
      const destination = await resolveHome(result?.data?.user?.role);
      toast.success("Welcome back to Bechedaw.");
      router.replace(destination);
      router.refresh();
    } catch {
      toast.error("Unable to sign in. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const google = async () => {
    if (busy) return;
    setGoogleLoading(true);
    try {
      const result = (await signIn.social({
        provider: "google",
        callbackURL: next || "/dashboard",
      })) as unknown as AuthResponse;
      if (result?.error) {
        toast.error(result.error.message || "Google sign-in is not available right now.");
        setGoogleLoading(false);
      }
    } catch {
      toast.error("Unable to sign in with Google.");
      setGoogleLoading(false);
    }
  };

  const fillDemo = (account: (typeof DEMO_ACCOUNTS)[number]) => {
    setEmail(account.email);
    setPassword(account.password);
    toast.success(`${account.label} demo credentials filled — press Sign in.`);
  };

  return (
    <AuthShell
      title="Welcome back"
      subtitle="Sign in to manage your orders, wishlist, shop or the Bechedaw marketplace."
      footer={
        <>
          New to Bechedaw?{" "}
          <Link href="/register" className="font-semibold text-primary hover:underline">
            Create an account
          </Link>
        </>
      }
    >
      <form onSubmit={submit} className="space-y-4" noValidate>
        {justRegistered && (
          <div
            role="status"
            className="rounded-xl border border-primary/25 bg-primary/8 px-3.5 py-2.5 text-sm text-foreground"
          >
            Your account is ready. Sign in with your email and password to continue.
          </div>
        )}
        <div className="space-y-1.5">
          <label htmlFor="login-email" className={labelClass}>
            Email address
          </label>
          <div className="relative">
            <Mail
              className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <input
              id="login-email"
              name="email"
              type="email"
              required
              autoComplete="email"
              placeholder="you@example.com"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className={`${inputClass} h-11 pl-9`}
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="login-password" className={labelClass}>
            Password
          </label>
          <div className="relative">
            <LockKeyhole
              className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <input
              id="login-password"
              name="password"
              type={showPassword ? "text" : "password"}
              required
              autoComplete="current-password"
              placeholder="Your password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className={`${inputClass} h-11 pr-11 pl-9`}
            />
            <button
              type="button"
              onClick={() => setShowPassword((value) => !value)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="absolute top-1/2 right-3 -translate-y-1/2 rounded-md p-1 text-muted-foreground transition hover:text-foreground"
            >
              {showPassword ? (
                <EyeOff className="size-4" aria-hidden="true" />
              ) : (
                <Eye className="size-4" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        <button
          type="submit"
          disabled={busy}
          className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-primary text-sm font-semibold text-primary-foreground shadow-sm transition hover:bg-primary/90 disabled:opacity-60"
        >
          {loading ? (
            <Loader2 className="size-4 animate-spin" aria-hidden="true" />
          ) : (
            <ArrowRight className="size-4" aria-hidden="true" />
          )}
          {loading ? "Signing in…" : "Sign in"}
        </button>
      </form>

      <div className="relative my-6">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-border" />
        </div>
        <div className="relative flex justify-center">
          <span className="bg-card px-3 text-xs tracking-wide text-muted-foreground uppercase">
            or continue with
          </span>
        </div>
      </div>

      <button
        type="button"
        onClick={() => void google()}
        disabled={busy}
        className="flex h-11 w-full items-center justify-center gap-2.5 rounded-xl border border-border bg-background text-sm font-semibold text-foreground transition hover:bg-accent disabled:opacity-60"
      >
        {googleLoading ? (
          <Loader2 className="size-4 animate-spin" aria-hidden="true" />
        ) : (
          <svg viewBox="0 0 24 24" className="size-4" aria-hidden="true">
            <path
              fill="#4285F4"
              d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47a5.57 5.57 0 0 1-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82Z"
            />
            <path
              fill="#34A853"
              d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09A11.99 11.99 0 0 0 12 24Z"
            />
            <path
              fill="#FBBC05"
              d="M5.27 14.29A7.19 7.19 0 0 1 4.89 12c0-.8.14-1.57.38-2.29V6.62H1.29A11.99 11.99 0 0 0 0 12c0 1.94.46 3.77 1.29 5.38l3.98-3.09Z"
            />
            <path
              fill="#EA4335"
              d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.69 1.29 6.62l3.98 3.09C6.22 6.86 8.87 4.75 12 4.75Z"
            />
          </svg>
        )}
        Continue with Google
      </button>

      <div className="mt-7 rounded-2xl border border-dashed border-border bg-muted/40 p-4">
        <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
          Try a demo account
        </p>
        <div className="mt-2.5 grid gap-2 sm:grid-cols-3">
          {DEMO_ACCOUNTS.map((account) => {
            const Icon = account.icon;
            return (
              <button
                key={account.email}
                type="button"
                onClick={() => fillDemo(account)}
                className="flex items-center gap-2 rounded-xl border border-border bg-card px-3 py-2 text-left text-xs font-semibold text-foreground transition hover:border-primary/40 hover:bg-accent"
                title={`${account.email} / ${account.password}`}
              >
                <Icon className="size-4 shrink-0 text-primary" aria-hidden="true" />
                <span>
                  {account.label}
                  <span className="block text-[0.65rem] font-normal text-muted-foreground">
                    Click to fill
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </AuthShell>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={<div className="py-24 text-center text-sm text-muted-foreground">Loading…</div>}
    >
      <LoginForm />
    </Suspense>
  );
}
