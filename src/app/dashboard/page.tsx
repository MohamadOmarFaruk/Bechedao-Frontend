"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { Loader2, LogOut, RefreshCw, ShieldAlert } from "lucide-react";
import { authClient, useSession } from "@/lib/auth-client";
import { ApiError, api, clearTokenCache, errorMessage, type User } from "@/lib/bechedaw";
import { dashboardHomeForRole } from "@/components/dashboard/DashboardShell";
import { primaryButtonClass, secondaryButtonClass } from "@/components/form-styles";

export default function DashboardRedirectPage() {
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const [error, setError] = useState<{ message: string; blocked: boolean } | null>(null);

  const resolve = useCallback(async () => {
    setError(null);
    try {
      const res = await api<{ data: User }>("/api/users/me");
      router.replace(dashboardHomeForRole(res.data.role));
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        clearTokenCache();
        router.replace("/login?next=%2Fdashboard");
        return;
      }
      setError({
        message: errorMessage(err, "Could not open your dashboard."),
        blocked: err instanceof ApiError && err.status === 403,
      });
    }
  }, [router]);

  useEffect(() => {
    if (isPending) return;
    if (!session?.user) {
      router.replace("/login?next=%2Fdashboard");
      return;
    }
    void resolve();
  }, [isPending, session?.user, resolve, router]);

  const signOut = async () => {
    try {
      await authClient.signOut();
      clearTokenCache();
      router.replace("/login");
      router.refresh();
    } catch {
      toast.error("Could not sign out.");
    }
  };

  if (error) {
    return (
      <main className="container-page flex min-h-[60vh] items-center justify-center py-12">
        <div className="card-surface w-full max-w-md p-8 text-center">
          <span className="mx-auto inline-flex size-12 items-center justify-center rounded-2xl bg-destructive/10 text-destructive">
            {error.blocked ? (
              <ShieldAlert className="size-6" aria-hidden="true" />
            ) : (
              <RefreshCw className="size-6" aria-hidden="true" />
            )}
          </span>
          <h1 className="mt-4 text-xl font-semibold text-foreground">
            {error.blocked ? "Access unavailable" : "We couldn't open your dashboard"}
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{error.message}</p>
          <div className="mt-6 flex flex-wrap justify-center gap-2">
            {error.blocked ? (
              <button type="button" onClick={() => void signOut()} className={primaryButtonClass}>
                <LogOut className="size-4" aria-hidden="true" />
                Sign out
              </button>
            ) : (
              <button type="button" onClick={() => void resolve()} className={primaryButtonClass}>
                <RefreshCw className="size-4" aria-hidden="true" />
                Try again
              </button>
            )}
            <Link href="/" className={secondaryButtonClass}>
              Back to home
            </Link>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="container-page flex min-h-[60vh] items-center justify-center py-12">
      <div className="flex items-center gap-3 text-sm text-muted-foreground">
        <Loader2 className="size-5 animate-spin text-primary" aria-hidden="true" />
        Taking you to your dashboard…
      </div>
    </main>
  );
}
