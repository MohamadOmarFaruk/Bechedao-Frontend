"use client";

import { Suspense, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import toast from "react-hot-toast";
import {
  ArrowRight,
  Check,
  Eye,
  EyeOff,
  Info,
  Loader2,
  LockKeyhole,
  Mail,
  ShoppingBag,
  Store,
  UserRound,
} from "lucide-react";
import AuthShell from "@/components/auth/AuthShell";
import { signIn, signOut, signUp } from "@/lib/auth-client";
import { clearTokenCache } from "@/lib/bechedaw";
import { inputClass, labelClass } from "@/components/form-styles";
import { cn } from "@/lib/utils";

type SignupRole = "user" | "seller";

type AuthResponse = {
  data?: { user?: { role?: string } } | null;
  error?: { message?: string } | null;
};

function passwordChecks(password: string) {
  return [
    { label: "At least 6 characters", ok: password.length >= 6 },
    { label: "One uppercase letter", ok: /[A-Z]/.test(password) },
    { label: "One lowercase letter", ok: /[a-z]/.test(password) },
  ];
}

function safeNext(value: string | null) {
  if (!value) return "";
  return value.startsWith("/") && !value.startsWith("//") ? value : "";
}

function RegisterForm() {
  const router = useRouter();
  const params = useSearchParams();
  const next = safeNext(params.get("next"));
  const initialRole: SignupRole = params.get("role") === "seller" ? "seller" : "user";

  const [role, setRole] = useState<SignupRole>(initialRole);
  const [name, setName] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const busy = loading || googleLoading;
  const checks = passwordChecks(password);
  const passwordOk = checks.every((item) => item.ok);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (busy) return;
    setError(null);

    if (name.trim().length < 2) {
      setError("Please enter your full name.");
      return;
    }
    if (role === "seller" && businessName.trim().length < 2) {
      setError("Please enter your shop or business name.");
      return;
    }
    if (!passwordOk) {
      setError("Password must be at least 6 characters and include an uppercase and a lowercase letter.");
      return;
    }

    setLoading(true);
    try {
      const payload = {
        name: name.trim(),
        email: email.trim(),
        password,
        role,
        ...(role === "seller" ? { businessName: businessName.trim() } : {}),
      } as unknown as Parameters<typeof signUp.email>[0];

      const result = (await signUp.email(payload)) as unknown as AuthResponse;
      if (result?.error) {
        const message = result.error.message || "Could not create your account.";
        setError(message);
        toast.error(message);
        return;
      }

      clearTokenCache();
      // Better Auth signs new accounts in immediately. End that session so new
      // users land on the login page and sign in explicitly.
      try {
        await signOut();
      } catch {
        // Even if sign-out hiccups, the redirect below still sends them to login.
      }
      clearTokenCache();
      toast.success(
        role === "seller"
          ? "Seller account created. Sign in to complete your application."
          : "Account created. Sign in to continue.",
      );
      const loginParams = new URLSearchParams({ registered: "1" });
      if (next) loginParams.set("next", next);
      loginParams.set("email", email.trim());
      router.replace(`/login?${loginParams.toString()}`);
      router.refresh();
    } catch {
      setError("Could not create your account. Please try again.");
      toast.error("Could not create your account. Please try again.");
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
        toast.error(result.error.message || "Google sign-up is not available right now.");
        setGoogleLoading(false);
      }
    } catch {
      toast.error("Unable to continue with Google.");
      setGoogleLoading(false);
    }
  };

  return (
    <AuthShell
      title="Join Bechedaw"
      subtitle="Create a free buyer account, or open a shop and apply to sell pre-owned goods."
      footer={
        <>
          Already have an account?{" "}
          <Link
            href={`/login${next ? `?next=${encodeURIComponent(next)}` : ""}`}
            className="font-semibold text-primary hover:underline"
          >
            Sign in
          </Link>
        </>
      }
    >
      <div className="grid grid-cols-2 gap-3" role="group" aria-label="Account type">
        {(
          [
            {
              value: "user",
              label: "I want to buy",
              hint: "Buyer account",
              icon: ShoppingBag,
            },
            {
              value: "seller",
              label: "I want to sell",
              hint: "Seller account · needs approval",
              icon: Store,
            },
          ] as const
        ).map((option) => {
          const Icon = option.icon;
          const selected = role === option.value;
          return (
            <button
              key={option.value}
              type="button"
              onClick={() => setRole(option.value)}
              aria-pressed={selected}
              className={cn(
                "flex flex-col items-start gap-1.5 rounded-2xl border p-3.5 text-left transition",
                selected
                  ? "border-primary bg-primary/6 ring-2 ring-primary/25"
                  : "border-border bg-background hover:bg-accent",
              )}
            >
              <Icon
                className={cn("size-5", selected ? "text-primary" : "text-muted-foreground")}
                aria-hidden="true"
              />
              <span className="text-sm font-semibold text-foreground">{option.label}</span>
              <span className="text-[0.68rem] leading-snug text-muted-foreground">{option.hint}</span>
            </button>
          );
        })}
      </div>

      {role === "seller" && (
        <div className="mt-4 flex items-start gap-2.5 rounded-2xl border border-marigold/40 bg-marigold/12 p-3.5 text-xs leading-relaxed text-foreground/85">
          <Info className="mt-0.5 size-4 shrink-0 text-marigold-strong" aria-hidden="true" />
          <span>
            Seller accounts start as <strong className="font-semibold">pending approval</strong>.
            After signing up you&apos;ll complete your shop details and upload a document for admin
            review before you can publish listings.
          </span>
        </div>
      )}

      <form onSubmit={submit} className="mt-5 space-y-4" noValidate>
        {error && (
          <div
            role="alert"
            className="rounded-xl border border-destructive/25 bg-destructive/8 px-3.5 py-2.5 text-sm text-destructive"
          >
            {error}
          </div>
        )}

        <div className="space-y-1.5">
          <label htmlFor="register-name" className={labelClass}>
            Full name
          </label>
          <div className="relative">
            <UserRound
              className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <input
              id="register-name"
              name="name"
              required
              autoComplete="name"
              placeholder="e.g. Nusrat Jahan"
              value={name}
              onChange={(event) => setName(event.target.value)}
              maxLength={80}
              className={`${inputClass} h-11 pl-9`}
            />
          </div>
        </div>

        {role === "seller" && (
          <div className="space-y-1.5">
            <label htmlFor="register-business" className={labelClass}>
              Shop or business name
            </label>
            <div className="relative">
              <Store
                className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden="true"
              />
              <input
                id="register-business"
                name="businessName"
                required
                placeholder="e.g. Dhanmondi Gadget House"
                value={businessName}
                onChange={(event) => setBusinessName(event.target.value)}
                maxLength={100}
                className={`${inputClass} h-11 pl-9`}
              />
            </div>
          </div>
        )}

        <div className="space-y-1.5">
          <label htmlFor="register-email" className={labelClass}>
            Email address
          </label>
          <div className="relative">
            <Mail
              className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <input
              id="register-email"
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
          <label htmlFor="register-password" className={labelClass}>
            Password
          </label>
          <div className="relative">
            <LockKeyhole
              className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <input
              id="register-password"
              name="password"
              type={showPassword ? "text" : "password"}
              required
              autoComplete="new-password"
              placeholder="Create a strong password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              aria-describedby="register-password-rules"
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
          <ul id="register-password-rules" className="flex flex-wrap gap-x-4 gap-y-1 pt-1">
            {checks.map((item) => (
              <li
                key={item.label}
                className={cn(
                  "inline-flex items-center gap-1 text-[0.7rem] font-medium",
                  item.ok ? "text-emerald-700 dark:text-emerald-300" : "text-muted-foreground",
                )}
              >
                <Check
                  className={cn("size-3.5", item.ok ? "opacity-100" : "opacity-35")}
                  aria-hidden="true"
                />
                {item.label}
              </li>
            ))}
          </ul>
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
          {loading
            ? "Creating account…"
            : role === "seller"
              ? "Create seller account"
              : "Create buyer account"}
        </button>
      </form>

      <div className="relative my-6">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-border" />
        </div>
        <div className="relative flex justify-center">
          <span className="bg-card px-3 text-xs tracking-wide text-muted-foreground uppercase">
            or sign up with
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
    </AuthShell>
  );
}

export default function RegisterPage() {
  return (
    <Suspense
      fallback={<div className="py-24 text-center text-sm text-muted-foreground">Loading…</div>}
    >
      <RegisterForm />
    </Suspense>
  );
}
