"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  BadgeCheck,
  Clock3,
  LogIn,
  RefreshCw,
  ShieldCheck,
  Store,
  XCircle,
} from "lucide-react";
import SellerApplicationForm from "@/components/dashboard/SellerApplicationForm";
import { Skeleton } from "@/components/Skeleton";
import { useSession } from "@/lib/auth-client";
import {
  api,
  errorMessage,
  formatDate,
  type SellerApplication,
  type User,
} from "@/lib/bechedaw";
import { primaryButtonClass, secondaryButtonClass } from "@/components/form-styles";

export default function SellerApplyPanel() {
  const { data: session, isPending } = useSession();
  const signedIn = Boolean(session?.user);

  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<User | null>(null);
  const [application, setApplication] = useState<SellerApplication | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [meRes, appRes] = await Promise.all([
        api<{ data: User }>("/api/users/me"),
        api<{ data: SellerApplication | null }>("/api/seller-applications/me"),
      ]);
      setUser(meRes.data);
      setApplication(appRes.data);
    } catch (err) {
      setError(errorMessage(err, "Could not load your seller application."));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isPending) return;
    if (!signedIn) {
      setLoading(false);
      return;
    }
    load();
  }, [isPending, signedIn, load]);

  if (isPending || (signedIn && loading)) {
    return (
      <div className="card-surface space-y-4 p-6 sm:p-8">
        <Skeleton className="h-6 w-48" />
        <Skeleton className="h-4 w-full max-w-md" />
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-10 w-40" />
      </div>
    );
  }

  if (!signedIn) {
    return (
      <div className="card-surface p-6 sm:p-8">
        <span className="inline-flex size-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
          <Store className="size-6" aria-hidden="true" />
        </span>
        <h2 className="mt-4 text-xl font-semibold text-foreground">
          Sign in to apply as a seller
        </h2>
        <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted-foreground">
          Create a free Bechedaw account or sign in to submit your shop details and NID
          document. Our team reviews every application before a shop goes live.
        </p>
        <div className="mt-5 flex flex-wrap gap-2">
          <Link href="/login?next=%2Fdashboard%2Fuser%2Fbecome-seller" className={primaryButtonClass}>
            <LogIn className="size-4" aria-hidden="true" />
            Sign in
          </Link>
          <Link href="/register?role=seller" className={secondaryButtonClass}>
            Create a seller account
          </Link>
        </div>
      </div>
    );
  }

  if (error || !user) {
    return (
      <div className="card-surface p-6 sm:p-8">
        <h2 className="text-lg font-semibold text-foreground">We couldn&apos;t load your application</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          {error || "Your session may have expired. Please sign in again."}
        </p>
        <div className="mt-5 flex flex-wrap gap-2">
          <button type="button" onClick={load} className={primaryButtonClass}>
            <RefreshCw className="size-4" aria-hidden="true" />
            Try again
          </button>
          <Link href="/login?next=%2Fbecome-seller" className={secondaryButtonClass}>
            Go to login
          </Link>
        </div>
      </div>
    );
  }

  // Approved seller (or admin) — send them straight to their tools.
  if (user.role === "seller" && user.sellerStatus === "approved") {
    return (
      <div className="card-surface p-6 sm:p-8">
        <span className="inline-flex size-12 items-center justify-center rounded-2xl bg-emerald-500/12 text-emerald-700 dark:text-emerald-300">
          <BadgeCheck className="size-6" aria-hidden="true" />
        </span>
        <h2 className="mt-4 text-xl font-semibold text-foreground">
          You&apos;re an approved seller
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          {user.businessName || user.name}, your shop is live on Bechedaw. Add listings from your
          seller dashboard and manage orders as they come in.
        </p>
        <div className="mt-5 flex flex-wrap gap-2">
          <Link href="/dashboard/seller" className={primaryButtonClass}>
            Open seller dashboard
          </Link>
          <Link href="/dashboard/seller/listings/create" className={secondaryButtonClass}>
            Add a listing
          </Link>
        </div>
      </div>
    );
  }

  if (application && application.status === "pending") {
    return (
      <div className="card-surface p-6 sm:p-8">
        <span className="inline-flex size-12 items-center justify-center rounded-2xl bg-marigold/20 text-marigold-strong">
          <Clock3 className="size-6" aria-hidden="true" />
        </span>
        <h2 className="mt-4 text-xl font-semibold text-foreground">Application under review</h2>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          {application.autoCreated
            ? "Your seller account was created, but your shop details are still missing. Complete your application and an admin will review it."
            : "We've received your seller application. An administrator will review it shortly — you'll get a notification with the decision."}
        </p>
        <dl className="mt-5 grid gap-3 rounded-xl border border-border bg-muted/40 p-4 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
              Business name
            </dt>
            <dd className="mt-1 font-medium text-foreground">{application.businessName || "—"}</dd>
          </div>
          <div>
            <dt className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
              Submitted
            </dt>
            <dd className="mt-1 font-medium text-foreground">
              {application.autoCreated ? "Awaiting details" : formatDate(application.createdAt)}
            </dd>
          </div>
        </dl>
        <div className="mt-5 flex flex-wrap gap-2">
          {user.role === "seller" ? (
            <Link href="/dashboard/seller" className={primaryButtonClass}>
              Complete in seller dashboard
            </Link>
          ) : (
            <Link href="/dashboard/user" className={primaryButtonClass}>
              Go to your dashboard
            </Link>
          )}
          <Link href="/browse-listings" className={secondaryButtonClass}>
            Keep browsing
          </Link>
        </div>
      </div>
    );
  }

  // No application yet, or the previous one was rejected — show the form.
  return (
    <div className="space-y-5">
      {application?.status === "rejected" && (
        <div className="flex items-start gap-3 rounded-2xl border border-destructive/25 bg-destructive/6 p-4 text-sm">
          <XCircle className="mt-0.5 size-5 shrink-0 text-destructive" aria-hidden="true" />
          <div>
            <p className="font-semibold text-foreground">Your previous application wasn&apos;t approved</p>
            {application.rejectionReason ? (
              <p className="mt-1 leading-relaxed text-muted-foreground">
                Reason: {application.rejectionReason}
              </p>
            ) : (
              <p className="mt-1 leading-relaxed text-muted-foreground">
                No reason was provided. You can update your details and apply again.
              </p>
            )}
          </div>
        </div>
      )}

      <SellerApplicationForm
        initialBusinessName={application?.businessName || user.businessName || ""}
        initialBusinessDescription={
          application && !application.autoCreated ? application.businessDescription || "" : ""
        }
        onSubmitted={load}
      />

      <p className="flex items-start gap-2 text-xs leading-relaxed text-muted-foreground">
        <ShieldCheck className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
        Your document is only used to verify your shop and is visible to Bechedaw administrators.
        Seller accounts must be approved before listings can go live.
      </p>
    </div>
  );
}
