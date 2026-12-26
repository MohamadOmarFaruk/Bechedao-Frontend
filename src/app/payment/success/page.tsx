"use client";

import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import toast from "react-hot-toast";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Clock3,
  Download,
  HelpCircle,
  Loader2,
  LogIn,
  RefreshCw,
  RotateCcw,
  ShieldCheck,
  XCircle,
} from "lucide-react";
import { useSession } from "@/lib/auth-client";
import {
  ApiError,
  api,
  downloadReceipt,
  errorMessage,
  money,
  type Order,
  type PaymentRecord,
} from "@/lib/bechedaw";
import { primaryButtonClass, secondaryButtonClass } from "@/components/form-styles";

type VerifyData = {
  order: Order;
  payment: PaymentRecord;
  alreadyVerified: boolean;
  refunded: boolean;
};

type Phase = "idle" | "verifying" | "success" | "warning" | "error" | "signin";

export default function PaymentSuccessPage() {
  return (
    <Suspense fallback={<PaymentLoading label="Preparing your payment confirmation…" />}
    >
      <PaymentSuccessContent />
    </Suspense>
  );
}

function PaymentLoading({ label }: { label: string }) {
  return (
    <main className="container-page flex min-h-[65vh] items-center justify-center py-16">
      <div className="card-surface flex w-full max-w-lg flex-col items-center p-8 text-center">
        <Loader2 className="size-9 animate-spin text-primary" aria-hidden="true" />
        <p className="mt-4 text-sm font-medium text-muted-foreground">{label}</p>
      </div>
    </main>
  );
}

function PaymentSuccessContent() {
  const params = useSearchParams();
  const sessionId = (params.get("session_id") || "").trim();
  const { data: session, isPending } = useSession();
  const signedIn = Boolean(session?.user);

  const [phase, setPhase] = useState<Phase>(sessionId ? "verifying" : "error");
  const [data, setData] = useState<VerifyData | null>(null);
  const [message, setMessage] = useState<string>(
    sessionId
      ? ""
      : "We couldn't find a checkout session in this link. If you completed a payment, open the order from your dashboard and refresh its status.",
  );
  const [code, setCode] = useState<string | undefined>(undefined);
  const [downloading, setDownloading] = useState(false);
  const attemptedRef = useRef<string | null>(null);

  const verify = useCallback(
    async (force = false) => {
      if (!sessionId) return;
      if (!force && attemptedRef.current === sessionId) return;
      attemptedRef.current = sessionId;
      setPhase("verifying");
      setMessage("");
      setCode(undefined);
      try {
        const res = await api<{ success: boolean; message?: string; data: VerifyData }>(
          "/api/payments/verify",
          {
            method: "POST",
            body: JSON.stringify({ sessionId }),
          },
        );
        setData(res.data);
        if (res.data.refunded) {
          setPhase("warning");
          setMessage(
            "This payment was refunded. The order is no longer active — check your order for the refund details.",
          );
        } else {
          setPhase("success");
        }
      } catch (err) {
        if (err instanceof ApiError && err.status === 401) {
          attemptedRef.current = null;
          setPhase("signin");
          return;
        }
        if (err instanceof ApiError) {
          setCode(err.code);
          setMessage(err.message);
          if (
            err.code === "DUPLICATE_PAYMENT_REFUNDED" ||
            err.code === "ORDER_NOT_PAYABLE" ||
            err.code === "DUPLICATE_PAYMENT" ||
            err.code === "ALREADY_REFUNDED"
          ) {
            setPhase("warning");
          } else {
            setPhase("error");
          }
        } else {
          setMessage(errorMessage(err, "We couldn't verify this payment. Please try again."));
          setPhase("error");
        }
      }
    },
    [sessionId],
  );

  useEffect(() => {
    if (isPending || !signedIn || !sessionId) return;
    void verify();
  }, [isPending, signedIn, sessionId, verify]);

  // Not signed in: ask them to sign in and come straight back to this page.
  if (!isPending && !signedIn && sessionId) {
    const nextPath = `/payment/success?session_id=${encodeURIComponent(sessionId)}`;
    return (
      <main className="hero-mesh min-h-[70vh]">
        <div className="container-page flex justify-center py-14">
          <div className="card-surface w-full max-w-lg p-8 text-center">
            <span className="mx-auto inline-flex size-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
              <LogIn className="size-7" aria-hidden="true" />
            </span>
            <h1 className="mt-5 font-heading text-2xl font-semibold text-foreground">
              Sign in to confirm your payment
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              For your security, payments can only be verified by the Bechedaw account that placed
              the order. Sign in and we&apos;ll verify this checkout session automatically.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-2">
              <Link
                href={`/login?next=${encodeURIComponent(nextPath)}`}
                className={primaryButtonClass}
              >
                Sign in and verify
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
              <Link href="/browse-listings" className={secondaryButtonClass}>
                Browse listings
              </Link>
            </div>
          </div>
        </div>
      </main>
    );
  }

  if (isPending || phase === "verifying" || phase === "idle") {
    return <PaymentLoading label="Verifying your payment securely with Stripe…" />;
  }

  if (phase === "success" && data) {
    const { order, payment, alreadyVerified } = data;
    const handleReceipt = async () => {
      setDownloading(true);
      try {
        await downloadReceipt(order.id, order.orderNumber);
      } catch (err) {
        toast.error(errorMessage(err, "Could not download the receipt."));
      } finally {
        setDownloading(false);
      }
    };

    return (
      <main className="hero-mesh min-h-[70vh]">
        <div className="container-page flex justify-center py-12 lg:py-16">
          <div className="w-full max-w-2xl">
            <div className="card-surface overflow-hidden">
              <div className="relative bg-forest px-6 py-8 text-center text-[#f3f7ee] sm:px-10">
                <span className="dot-grid absolute inset-0 opacity-[0.16]" aria-hidden="true" />
                <span className="relative mx-auto inline-flex size-16 items-center justify-center rounded-full bg-emerald-400/20 text-emerald-200 ring-8 ring-emerald-400/10">
                  <CheckCircle2 className="size-9" aria-hidden="true" />
                </span>
                <h1 className="relative mt-4 font-heading text-2xl font-semibold sm:text-3xl">
                  {alreadyVerified ? "Payment already confirmed" : "Payment confirmed"}
                </h1>
                <p className="relative mt-2 text-sm leading-relaxed text-[#cfe0d5]">
                  {alreadyVerified
                    ? "This checkout session was verified earlier — your order is all set."
                    : "Thank you! Your payment was verified directly with Stripe and your order is confirmed."}
                </p>
              </div>

              <div className="space-y-5 p-6 sm:p-8">
                <dl className="divide-y divide-border rounded-2xl border border-border bg-muted/30 px-4 text-sm">
                  <div className="flex flex-wrap items-center justify-between gap-2 py-3">
                    <dt className="text-muted-foreground">Order number</dt>
                    <dd className="font-semibold text-foreground">{order.orderNumber}</dd>
                  </div>
                  {order.listing?.title && (
                    <div className="flex flex-wrap items-center justify-between gap-2 py-3">
                      <dt className="text-muted-foreground">Item</dt>
                      <dd className="max-w-[60%] text-right font-medium text-foreground">
                        {order.listing.title}
                      </dd>
                    </div>
                  )}
                  <div className="flex flex-wrap items-center justify-between gap-2 py-3">
                    <dt className="text-muted-foreground">Amount paid</dt>
                    <dd className="font-heading text-lg font-semibold text-primary">
                      {money(payment.amount || order.amount)}
                    </dd>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2 py-3">
                    <dt className="text-muted-foreground">Transaction ID</dt>
                    <dd className="font-mono text-xs break-all text-foreground">
                      {payment.transactionId || "—"}
                    </dd>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2 py-3">
                    <dt className="text-muted-foreground">Status</dt>
                    <dd>
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-600/20 bg-emerald-500/12 px-2.5 py-0.5 text-xs font-semibold text-emerald-800 dark:text-emerald-300">
                        <ShieldCheck className="size-3.5" aria-hidden="true" />
                        Paid · {payment.currency || "BDT"}
                      </span>
                    </dd>
                  </div>
                </dl>

                <p className="flex items-start gap-2 rounded-xl bg-primary/6 p-3.5 text-xs leading-relaxed text-muted-foreground">
                  <Clock3 className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
                  {order.status === "pending"
                    ? "The seller has been notified and will confirm your order shortly. You can follow every step from your order page."
                    : `This order is currently marked as "${order.status}". Open the order to see its full timeline.`}
                </p>

                <div className="flex flex-wrap gap-2">
                  <Link
                    href={`/dashboard/user/orders/${order.id}`}
                    className={primaryButtonClass}
                  >
                    View order
                    <ArrowRight className="size-4" aria-hidden="true" />
                  </Link>
                  <button
                    type="button"
                    onClick={() => void handleReceipt()}
                    disabled={downloading}
                    className={secondaryButtonClass}
                  >
                    {downloading ? (
                      <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                    ) : (
                      <Download className="size-4" aria-hidden="true" />
                    )}
                    Download receipt
                  </button>
                  <Link href="/browse-listings" className={secondaryButtonClass}>
                    Keep browsing
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    );
  }

  const warning = phase === "warning";
  const signInNeeded = phase === "signin";
  const canRetry =
    !signInNeeded &&
    code !== "SESSION_EXPIRED" &&
    code !== "ALREADY_REFUNDED" &&
    code !== "INVALID_SESSION";

  return (
    <main className="hero-mesh min-h-[70vh]">
      <div className="container-page flex justify-center py-12 lg:py-16">
        <div className="card-surface w-full max-w-lg p-7 text-center sm:p-9">
          <span
            className={`mx-auto inline-flex size-16 items-center justify-center rounded-full ${
              warning
                ? "bg-marigold/20 text-marigold-strong"
                : "bg-destructive/10 text-destructive"
            }`}
          >
            {warning ? (
              <RotateCcw className="size-8" aria-hidden="true" />
            ) : code === "PAYMENT_NOT_COMPLETED" ? (
              <HelpCircle className="size-8" aria-hidden="true" />
            ) : (
              <XCircle className="size-8" aria-hidden="true" />
            )}
          </span>
          <h1 className="mt-5 font-heading text-2xl font-semibold text-foreground">
            {warning
              ? "Payment needs attention"
              : code === "PAYMENT_NOT_COMPLETED"
                ? "Payment not completed"
                : "We couldn't confirm this payment"}
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
            {message || "Something went wrong while verifying your payment."}
          </p>

          {code === "PAYMENT_NOT_COMPLETED" && (
            <p className="mt-3 rounded-xl bg-muted/60 p-3 text-xs leading-relaxed text-muted-foreground">
              Stripe hasn&apos;t marked this checkout session as paid. If you closed the payment
              page without finishing, you can retry from your order. If you were charged, wait a
              moment and press &ldquo;Try verifying again&rdquo;.
            </p>
          )}

          {code === "SESSION_EXPIRED" && (
            <p className="mt-3 rounded-xl bg-muted/60 p-3 text-xs leading-relaxed text-muted-foreground">
              Checkout sessions are valid for one hour. Open the order from your dashboard and
              choose &ldquo;Pay now&rdquo; to start a fresh session.
            </p>
          )}

          <div className="mt-6 flex flex-wrap justify-center gap-2">
            {signInNeeded ? (
              <Link
                href={`/login?next=${encodeURIComponent(
                  `/payment/success?session_id=${sessionId}`,
                )}`}
                className={primaryButtonClass}
              >
                <LogIn className="size-4" aria-hidden="true" />
                Sign in to verify
              </Link>
            ) : (
              canRetry && (
                <button
                  type="button"
                  onClick={() => void verify(true)}
                  className={primaryButtonClass}
                >
                  <RefreshCw className="size-4" aria-hidden="true" />
                  Try verifying again
                </button>
              )
            )}
            <Link href="/dashboard/user/orders" className={secondaryButtonClass}>
              Go to my orders
            </Link>
            <Link href="/browse-listings" className={secondaryButtonClass}>
              Browse listings
            </Link>
          </div>

          {!warning && !signInNeeded && (
            <p className="mt-5 flex items-start justify-center gap-2 text-xs leading-relaxed text-muted-foreground">
              <AlertTriangle className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
              If money left your account but the order still shows as unpaid, contact{" "}
              <a
                href="mailto:hello@bechedaw.com"
                className="font-medium text-primary hover:underline"
              >
                hello@bechedaw.com
              </a>{" "}
              with your session ID.
            </p>
          )}
        </div>
      </div>
    </main>
  );
}
