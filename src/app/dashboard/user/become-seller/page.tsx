"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  BadgeCheck,
  CheckCircle2,
  Clock3,
  FileImage,
  RefreshCw,
  ShieldCheck,
  Store,
  XCircle,
} from "lucide-react";
import LoadError from "@/components/dashboard/LoadError";
import PageHeader from "@/components/PageHeader";
import SellerApplicationForm from "@/components/dashboard/SellerApplicationForm";
import { Skeleton } from "@/components/Skeleton";
import { useDashboardUser } from "@/components/dashboard/DashboardShell";
import {
  api,
  errorMessage,
  formatDate,
  type SellerApplication,
} from "@/lib/bechedaw";
import { primaryButtonClass, secondaryButtonClass } from "@/components/form-styles";

const NEXT_STEPS = [
  {
    icon: FileImage,
    title: "Share your shop details",
    text: "Tell us what you sell and upload a clear photo of your NID or a supporting document (JPG, PNG, WEBP or GIF up to 5 MB).",
  },
  {
    icon: ShieldCheck,
    title: "Admin review",
    text: "A Bechedaw administrator checks your application. You'll get a notification when a decision is made.",
  },
  {
    icon: Store,
    title: "Start listing",
    text: "Once approved, your account becomes a seller account and you can publish listings right away.",
  },
];

export default function UserBecomeSellerPage() {
  const { user, refreshUser } = useDashboardUser();
  const [application, setApplication] = useState<SellerApplication | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api<{ data: SellerApplication | null }>("/api/seller-applications/me");
      setApplication(res.data);
    } catch (err) {
      setError(errorMessage(err, "Could not load your seller application."));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const handleSubmitted = async () => {
    await load();
    await refreshUser();
  };

  return (
    <div>
      <PageHeader
        eyebrow="Buyer dashboard"
        title="Become a seller"
        description="Open a verified Bechedaw shop to sell pre-owned goods. Applications are reviewed by an admin before your listings can go live."
        actions={
          <button
            type="button"
            onClick={() => void load()}
            disabled={loading}
            className={secondaryButtonClass}
          >
            <RefreshCw className={loading ? "size-4 animate-spin" : "size-4"} aria-hidden="true" />
            Refresh status
          </button>
        }
      />

      <div className="grid gap-6 lg:grid-cols-[1.25fr_0.75fr]">
        <div className="min-w-0">
          {user?.role === "seller" && user?.sellerStatus === "approved" ? (
            <div className="card-surface p-6 sm:p-8">
              <span className="inline-flex size-12 items-center justify-center rounded-2xl bg-emerald-500/12 text-emerald-700 dark:text-emerald-300">
                <BadgeCheck className="size-6" aria-hidden="true" />
              </span>
              <h2 className="mt-4 text-xl font-semibold text-foreground">
                Your account is already an approved seller
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                Head to your seller dashboard to manage listings and sales.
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
          ) : loading && !application ? (
            <div className="card-surface space-y-4 p-6 sm:p-8">
              <Skeleton className="h-6 w-52" />
              <Skeleton className="h-4 w-full max-w-md" />
              <Skeleton className="h-24 w-full" />
              <Skeleton className="h-10 w-36" />
            </div>
          ) : error && !application ? (
            <LoadError message={error} onRetry={() => void load()} />
          ) : application?.status === "pending" ? (
            <div className="card-surface overflow-hidden">
              <div className="flex items-start gap-3 border-b border-border bg-marigold/12 px-6 py-4">
                <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-2xl bg-marigold/25 text-marigold-strong">
                  <Clock3 className="size-5" aria-hidden="true" />
                </span>
                <div>
                  <h2 className="text-lg font-semibold text-foreground">
                    Application under review
                  </h2>
                  <p className="mt-0.5 text-sm text-muted-foreground">
                    Submitted {formatDate(application.createdAt)} — an administrator will review it
                    shortly.
                  </p>
                </div>
              </div>
              <div className="space-y-5 p-6">
                <dl className="grid gap-4 rounded-2xl border border-border bg-muted/30 p-4 text-sm sm:grid-cols-2">
                  <div>
                    <dt className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                      Business name
                    </dt>
                    <dd className="mt-1 font-medium text-foreground">
                      {application.businessName || "—"}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                      Status
                    </dt>
                    <dd className="mt-1">
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-600/25 bg-amber-500/15 px-2.5 py-0.5 text-xs font-semibold text-amber-800 dark:text-amber-300">
                        <Clock3 className="size-3.5" aria-hidden="true" />
                        Pending approval
                      </span>
                    </dd>
                  </div>
                  <div className="sm:col-span-2">
                    <dt className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                      What you sell
                    </dt>
                    <dd className="mt-1 leading-relaxed text-foreground/85">
                      {application.businessDescription || "—"}
                    </dd>
                  </div>
                </dl>
                <p className="flex items-start gap-2 text-xs leading-relaxed text-muted-foreground">
                  <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
                  You&apos;ll receive a notification in the bell menu once an admin approves or
                  rejects your application. If it is rejected, you can update your details and
                  apply again here.
                </p>
                <div className="flex flex-wrap gap-2">
                  <Link href="/browse-listings" className={secondaryButtonClass}>
                    Keep browsing
                  </Link>
                  <Link href="/dashboard/user" className={secondaryButtonClass}>
                    Back to overview
                  </Link>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-5">
              {application?.status === "rejected" && (
                <div className="flex items-start gap-3 rounded-2xl border border-destructive/25 bg-destructive/8 p-4 text-sm">
                  <XCircle className="mt-0.5 size-5 shrink-0 text-destructive" aria-hidden="true" />
                  <div>
                    <p className="font-semibold text-foreground">
                      Your previous application was not approved
                    </p>
                    {application.rejectionReason ? (
                      <p className="mt-1 leading-relaxed text-muted-foreground">
                        Reason: {application.rejectionReason}
                      </p>
                    ) : (
                      <p className="mt-1 leading-relaxed text-muted-foreground">
                        No reason was provided. Please update your details and apply again.
                      </p>
                    )}
                  </div>
                </div>
              )}

              <SellerApplicationForm
                initialBusinessName={application?.businessName || user?.businessName || ""}
                initialBusinessDescription={
                  application && !application.autoCreated
                    ? application.businessDescription || ""
                    : ""
                }
                onSubmitted={handleSubmitted}
              />
            </div>
          )}
        </div>

        <aside className="space-y-4">
          <div className="card-surface p-5 sm:p-6">
            <h2 className="text-base font-semibold text-foreground">How seller approval works</h2>
            <ol className="mt-4 space-y-4">
              {NEXT_STEPS.map((step, index) => {
                const Icon = step.icon;
                return (
                  <li key={step.title} className="flex items-start gap-3">
                    <span className="relative inline-flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                      <Icon className="size-4" aria-hidden="true" />
                      <span className="absolute -top-1.5 -right-1.5 inline-flex size-4 items-center justify-center rounded-full bg-forest text-[0.6rem] font-bold text-white">
                        {index + 1}
                      </span>
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-foreground">{step.title}</p>
                      <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
                        {step.text}
                      </p>
                    </div>
                  </li>
                );
              })}
            </ol>
          </div>
          <div className="rounded-2xl border border-dashed border-border bg-card/60 p-5 text-xs leading-relaxed text-muted-foreground">
            <p className="font-semibold text-foreground">Good to know</p>
            <p className="mt-1.5">
              Applying doesn&apos;t change your account until an admin approves it. While your
              application is pending you keep full access to buying, wishlists and reviews.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
