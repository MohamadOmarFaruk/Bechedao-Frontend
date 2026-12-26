"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Clock,
  Loader2,
  RefreshCw,
  ShieldAlert,
  XCircle,
} from "lucide-react";
import SellerApplicationForm from "@/components/dashboard/SellerApplicationForm";
import StatusBadge from "@/components/StatusBadge";
import { api, errorMessage, formatDate, type SellerApplication, type User } from "@/lib/bechedaw";

export default function SellerGate({
  user,
  refreshUser,
}: {
  user: User;
  refreshUser: () => Promise<User | null>;
}) {
  const [application, setApplication] = useState<SellerApplication | null | undefined>(undefined);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [checking, setChecking] = useState(false);

  const loadApplication = useCallback(async () => {
    try {
      const res = await api<{ data: SellerApplication | null }>("/api/seller-applications/me");
      setApplication(res.data ?? null);
      setError(null);
    } catch (err) {
      setError(errorMessage(err, "Could not load your seller application."));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (user.sellerStatus === "approved") {
      refreshUser();
      return;
    }
    loadApplication();
  }, [loadApplication, refreshUser, user.sellerStatus]);

  const checkAgain = async () => {
    setChecking(true);
    try {
      await Promise.all([loadApplication(), refreshUser()]);
    } finally {
      setChecking(false);
    }
  };

  if (loading) {
    return (
      <div className="card-surface flex items-center justify-center gap-2 px-6 py-16 text-sm text-muted-foreground">
        <Loader2 className="size-4 animate-spin" aria-hidden="true" />
        Checking your seller status…
      </div>
    );
  }

  if (error) {
    return (
      <div className="card-surface p-6 text-center">
        <ShieldAlert className="mx-auto size-8 text-destructive" aria-hidden="true" />
        <p className="mt-3 text-sm font-medium text-foreground">{error}</p>
        <button
          type="button"
          onClick={checkAgain}
          className="mt-4 inline-flex h-9 items-center gap-2 rounded-lg border border-border px-4 text-sm font-medium hover:bg-muted"
        >
          <RefreshCw className="size-4" aria-hidden="true" />
          Try again
        </button>
      </div>
    );
  }

  if (application?.status === "pending" || user.sellerStatus === "pending") {
    return (
      <div className="mx-auto max-w-2xl space-y-5">
        <div className="card-surface overflow-hidden">
          <div className="flex items-start gap-4 bg-accent/60 p-6">
            <span className="inline-flex size-12 shrink-0 items-center justify-center rounded-2xl bg-marigold/25 text-marigold-strong">
              <Clock className="size-6" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-xl font-semibold text-foreground">
                  Your seller application is under review
                </h2>
                <StatusBadge label="Pending approval" tone="amber" dot />
              </div>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                Thanks for applying{application?.businessName ? `, ${application.businessName}` : ""}.
                Our team reviews every application to keep Bechedaw trustworthy. You&apos;ll be
                notified once a decision has been made — this usually takes 1–2 business days.
              </p>
            </div>
          </div>
          <dl className="grid gap-4 p-6 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                Business name
              </dt>
              <dd className="mt-1 font-medium text-foreground">
                {application?.businessName || user.businessName || "—"}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                Submitted
              </dt>
              <dd className="mt-1 font-medium text-foreground">
                {application?.createdAt ? formatDate(application.createdAt) : "—"}
              </dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                What can you do while you wait?
              </dt>
              <dd className="mt-1.5 text-muted-foreground">
                You can still browse listings, save items to your wishlist and buy as a buyer. Creating
                listings unlocks automatically once you&apos;re approved.
              </dd>
            </div>
          </dl>
          <div className="flex flex-wrap items-center gap-2 border-t border-border bg-muted/40 px-6 py-4">
            <button
              type="button"
              onClick={checkAgain}
              disabled={checking}
              className="inline-flex h-9 items-center gap-2 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90 disabled:opacity-60"
            >
              {checking ? (
                <Loader2 className="size-4 animate-spin" aria-hidden="true" />
              ) : (
                <RefreshCw className="size-4" aria-hidden="true" />
              )}
              Check status
            </button>
            <Link
              href="/dashboard/user"
              className="inline-flex h-9 items-center rounded-lg border border-border bg-card px-4 text-sm font-medium text-foreground transition hover:bg-accent"
            >
              Go to buyer dashboard
            </Link>
            <Link
              href="/browse-listings"
              className="inline-flex h-9 items-center rounded-lg px-3 text-sm font-medium text-primary hover:underline"
            >
              Browse listings
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (application?.status === "rejected" || user.sellerStatus === "rejected") {
    return (
      <div className="mx-auto max-w-3xl space-y-5">
        <div className="card-surface overflow-hidden">
          <div className="flex items-start gap-4 p-6">
            <span className="inline-flex size-12 shrink-0 items-center justify-center rounded-2xl bg-destructive/10 text-destructive">
              <XCircle className="size-6" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-xl font-semibold text-foreground">
                  Your application wasn&apos;t approved
                </h2>
                <StatusBadge label="Rejected" tone="red" dot />
              </div>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {application?.rejectionReason
                  ? `Reviewer note: ${application.rejectionReason}`
                  : "No specific reason was provided. You can update your details and apply again."}
              </p>
              <p className="mt-1.5 text-sm text-muted-foreground">
                You can fix the issue below and resubmit — your new application will go back into the
                review queue.
              </p>
            </div>
          </div>
        </div>
        <SellerApplicationForm
          initialBusinessName={application?.businessName || user.businessName || ""}
          initialBusinessDescription={
            application?.businessDescription || user.businessDescription || ""
          }
          onSubmitted={checkAgain}
        />
      </div>
    );
  }

  if (application?.status === "approved") {
    return (
      <div className="card-surface flex flex-col items-center gap-3 p-10 text-center">
        <CheckCircle2 className="size-10 text-primary" aria-hidden="true" />
        <h2 className="text-xl font-semibold">You&apos;re approved!</h2>
        <p className="max-w-md text-sm text-muted-foreground">
          Your seller account is ready. Refresh to open your seller tools.
        </p>
        <button
          type="button"
          onClick={checkAgain}
          disabled={checking}
          className="mt-2 inline-flex h-10 items-center gap-2 rounded-lg bg-primary px-5 text-sm font-semibold text-primary-foreground"
        >
          {checking && <Loader2 className="size-4 animate-spin" aria-hidden="true" />}
          Open seller dashboard
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <div className="card-surface flex items-start gap-4 p-6">
        <span className="inline-flex size-12 shrink-0 items-center justify-center rounded-2xl bg-accent text-accent-foreground">
          <ShieldAlert className="size-6" aria-hidden="true" />
        </span>
        <div>
          <h2 className="text-xl font-semibold text-foreground">Finish your seller application</h2>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            Your account is set up as a seller, but you need an approved application before you can
            publish listings. Add your business details and a clear photo of your NID or supporting
            document to get started.
          </p>
        </div>
      </div>
      <SellerApplicationForm
        initialBusinessName={user.businessName || ""}
        initialBusinessDescription={user.businessDescription || ""}
        onSubmitted={checkAgain}
      />
    </div>
  );
}
