"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  CreditCard,
  Download,
  ImageOff,
  Loader2,
  MapPin,
  RefreshCw,
  RotateCcw,
  Star,
  Truck,
  XCircle,
} from "lucide-react";
import StatusBadge, { orderStatusBadge, paymentStatusBadge } from "@/components/StatusBadge";
import ConfirmDialog from "@/components/ConfirmDialog";
import StarRating from "@/components/StarRating";
import ReviewForm from "@/components/dashboard/ReviewForm";
import { Skeleton } from "@/components/Skeleton";
import {
  CONDITION_LABELS,
  api,
  downloadReceipt,
  errorMessage,
  formatDateTime,
  money,
  startCheckout,
  type OrderDetail,
} from "@/lib/bechedaw";
import {
  primaryButtonClass,
  secondaryButtonClass,
  textareaClass,
} from "@/components/form-styles";
import { cn } from "@/lib/utils";

type Viewer = "buyer" | "seller" | "admin";
type DialogType = "cancel" | "deliver" | "refund" | null;

function DetailRow({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-2 py-2.5 text-sm">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="min-w-0 text-right font-medium text-foreground">{children}</dd>
    </div>
  );
}

export default function OrderDetailView({
  orderId,
  viewer,
  backHref,
  backLabel = "Back to orders",
  onChanged,
}: {
  orderId: string;
  viewer: Viewer;
  backHref: string;
  backLabel?: string;
  onChanged?: () => void;
}) {
  const [order, setOrder] = useState<OrderDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [acting, setActing] = useState<string | null>(null);
  const [dialog, setDialog] = useState<DialogType>(null);
  const [reason, setReason] = useState("");

  const load = useCallback(async () => {
    try {
      const res = await api<{ data: OrderDetail }>(`/api/orders/${orderId}`);
      setOrder(res.data);
      setLoadError(null);
    } catch (err) {
      setLoadError(errorMessage(err, "Could not load this order."));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [orderId]);

  useEffect(() => {
    setLoading(true);
    load();
  }, [load]);

  const refresh = async () => {
    setRefreshing(true);
    await load();
    onChanged?.();
  };

  const runSimple = async (
    label: string,
    path: string,
    method: "PATCH" | "POST",
    body?: Record<string, unknown>,
  ) => {
    setActing(label);
    try {
      const res = await api<{ message?: string }>(path, {
        method,
        body: body ? JSON.stringify(body) : undefined,
      });
      toast.success(res.message || "Order updated.");
      setDialog(null);
      setReason("");
      await load();
      onChanged?.();
    } catch (err) {
      toast.error(errorMessage(err, "Could not update this order."));
    } finally {
      setActing(null);
    }
  };

  const handlePay = async () => {
    if (!order) return;
    setActing("pay");
    try {
      await startCheckout(order.id);
    } catch (err) {
      toast.error(errorMessage(err, "Could not start checkout."));
      setActing(null);
    }
  };

  const handleReceipt = async () => {
    if (!order) return;
    setActing("receipt");
    try {
      await downloadReceipt(order.id, order.orderNumber);
    } catch (err) {
      toast.error(errorMessage(err, "Could not download the receipt."));
    } finally {
      setActing(null);
    }
  };

  if (loading) {
    return (
      <div className="space-y-5">
        <Skeleton className="h-5 w-40" />
        <div className="flex items-center justify-between gap-4">
          <div className="space-y-2">
            <Skeleton className="h-4 w-16" />
            <Skeleton className="h-8 w-52" />
          </div>
          <Skeleton className="h-6 w-32 rounded-full" />
        </div>
        <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_320px]">
          <div className="space-y-5">
            <Skeleton className="h-32 w-full rounded-2xl" />
            <Skeleton className="h-56 w-full rounded-2xl" />
          </div>
          <Skeleton className="h-72 w-full rounded-2xl" />
        </div>
      </div>
    );
  }

  if (loadError || !order) {
    return (
      <div className="card-surface p-8 text-center">
        <AlertTriangle className="mx-auto size-8 text-destructive" aria-hidden="true" />
        <p className="mt-3 text-sm font-medium text-foreground">
          {loadError || "Order not found."}
        </p>
        <div className="mt-5 flex flex-wrap justify-center gap-2">
          <button type="button" onClick={refresh} className={secondaryButtonClass}>
            <RefreshCw className="size-4" aria-hidden="true" />
            Try again
          </button>
          <Link href={backHref} className={primaryButtonClass}>
            {backLabel}
          </Link>
        </div>
      </div>
    );
  }

  const statusInfo = orderStatusBadge(order.status);
  const paymentInfo = paymentStatusBadge(order.paymentStatus);
  const payment = order.payment;
  const listing = order.listing;

  const canPay = viewer === "buyer" && order.status === "pending" && order.paymentStatus === "unpaid";
  const canCancelBuyer = viewer === "buyer" && order.status === "pending" && order.paymentStatus === "unpaid";
  const canDeliver = viewer === "buyer" && order.status === "shipped";
  const canConfirm = viewer === "seller" && order.status === "pending" && order.paymentStatus === "paid";
  const canShip = viewer === "seller" && order.status === "confirmed";
  const canRefund = viewer === "admin" && order.paymentStatus === "paid";
  const canCancelAdmin = viewer === "admin" && order.status === "pending" && order.paymentStatus === "unpaid";
  const canReceipt =
    (viewer === "buyer" || viewer === "admin") && ["paid", "refunded"].includes(order.paymentStatus);

  const hasActions =
    canPay || canCancelBuyer || canDeliver || canConfirm || canShip || canRefund || canCancelAdmin || canReceipt;

  const history = order.statusHistory || [];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href={backHref}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition hover:text-foreground"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          {backLabel}
        </Link>
        <button
          type="button"
          onClick={refresh}
          disabled={refreshing}
          className="inline-flex h-9 items-center gap-2 rounded-lg border border-border bg-card px-3 text-sm font-medium text-foreground transition hover:bg-accent disabled:opacity-60"
        >
          <RefreshCw className={cn("size-4", refreshing && "animate-spin")} aria-hidden="true" />
          Refresh
        </button>
      </div>

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-xs font-semibold tracking-[0.16em] text-marigold-strong uppercase">
            Order details
          </p>
          <h1 className="mt-1 font-heading text-2xl font-semibold text-foreground sm:text-3xl">
            {order.orderNumber}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Placed {formatDateTime(order.createdAt)}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <StatusBadge label={statusInfo.label} tone={statusInfo.tone} dot />
          <StatusBadge label={`Payment: ${paymentInfo.label}`} tone={paymentInfo.tone} />
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="space-y-5">
          <section className="card-surface overflow-hidden">
            <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center">
              <span className="block h-28 w-full shrink-0 overflow-hidden rounded-xl bg-secondary sm:w-36">
                {listing?.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={listing.image}
                    alt={listing.title || "Order item"}
                    className="size-full object-cover"
                  />
                ) : (
                  <span className="flex size-full items-center justify-center text-muted-foreground">
                    <ImageOff className="size-7" aria-hidden="true" />
                  </span>
                )}
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                  Item
                </p>
                <h2 className="mt-1 text-lg leading-snug font-semibold text-foreground">
                  {order.listingId ? (
                    <Link href={`/listings/${order.listingId}`} className="hover:text-primary">
                      {listing?.title || "Listing"}
                    </Link>
                  ) : (
                    listing?.title || "Listing"
                  )}
                </h2>
                <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                  {listing?.condition && (
                    <span className="rounded-full bg-muted px-2.5 py-1 font-medium text-foreground">
                      {CONDITION_LABELS[listing.condition] || listing.condition}
                    </span>
                  )}
                  {listing?.categoryName && (
                    <span className="rounded-full bg-muted px-2.5 py-1 font-medium text-foreground">
                      {listing.categoryName}
                    </span>
                  )}
                  {listing?.location && (
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="size-3.5" aria-hidden="true" />
                      {listing.location}
                    </span>
                  )}
                </div>
              </div>
              <div className="shrink-0 text-left sm:text-right">
                <p className="text-xs text-muted-foreground">Order total</p>
                <p className="mt-0.5 font-heading text-2xl font-semibold text-primary">
                  {money(order.amount)}
                </p>
              </div>
            </div>
          </section>

          {order.status === "delivered" && (
            <section className="card-surface p-5">
              <h2 className="flex items-center gap-2 text-base font-semibold text-foreground">
                <Star className="size-4 text-marigold-strong" aria-hidden="true" />
                Review
              </h2>
              {order.review ? (
                <div className="mt-3 space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <StarRating value={order.review.rating} showValue />
                    <span className="text-xs text-muted-foreground">
                      {formatDateTime(order.review.createdAt)}
                    </span>
                  </div>
                  {order.review.comment ? (
                    <p className="text-sm leading-relaxed text-muted-foreground">
                      {order.review.comment}
                    </p>
                  ) : (
                    <p className="text-sm text-muted-foreground italic">No written comment.</p>
                  )}
                </div>
              ) : viewer === "buyer" ? (
                <div className="mt-3">
                  <p className="mb-3 text-sm text-muted-foreground">
                    Your order was delivered. Share your experience to help other buyers.
                  </p>
                  <ReviewForm
                    orderId={order.id}
                    orderNumber={order.orderNumber}
                    listingTitle={listing?.title}
                    onSubmitted={() => {
                      load();
                      onChanged?.();
                    }}
                  />
                </div>
              ) : (
                <p className="mt-3 text-sm text-muted-foreground">
                  The buyer hasn&apos;t left a review yet.
                </p>
              )}
            </section>
          )}

          <section className="card-surface p-5">
            <h2 className="text-base font-semibold text-foreground">Order progress</h2>
            {history.length === 0 ? (
              <p className="mt-3 text-sm text-muted-foreground">No status updates recorded yet.</p>
            ) : (
              <ol className="mt-4 space-y-0">
                {history.map((entry, index) => {
                  const meta = orderStatusBadge(entry.status);
                  const isLast = index === history.length - 1;
                  return (
                    <li key={`${entry.status}-${index}`} className="relative flex gap-3.5 pb-5 last:pb-0">
                      {!isLast && (
                        <span
                          className="absolute top-6 left-[0.68rem] bottom-0 w-px bg-border"
                          aria-hidden="true"
                        />
                      )}
                      <span
                        className={cn(
                          "relative z-10 mt-1 inline-flex size-5 shrink-0 items-center justify-center rounded-full ring-4 ring-card",
                          isLast ? "bg-primary" : "bg-border",
                        )}
                      >
                        {isLast && <span className="size-1.5 rounded-full bg-primary-foreground" />}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="text-sm font-semibold text-foreground">{meta.label}</p>
                          {entry.at && (
                            <span className="text-xs text-muted-foreground">
                              {formatDateTime(entry.at)}
                            </span>
                          )}
                        </div>
                        {entry.note && (
                          <p className="mt-0.5 text-sm leading-relaxed text-muted-foreground">
                            {entry.note}
                          </p>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ol>
            )}
          </section>

          <div className="grid gap-5 sm:grid-cols-2">
            <section className="card-surface p-5">
              <h2 className="text-base font-semibold text-foreground">Buyer</h2>
              <dl className="mt-2 divide-y divide-border text-sm">
                <DetailRow label="Name">{order.buyer?.name || "—"}</DetailRow>
                <DetailRow label="Email">
                  <span className="break-all">{order.buyer?.email || "—"}</span>
                </DetailRow>
                <DetailRow label="Phone">{order.buyer?.phone || "—"}</DetailRow>
                <DetailRow label="Delivery address">{order.buyer?.address || "—"}</DetailRow>
              </dl>
            </section>
            <section className="card-surface p-5">
              <h2 className="text-base font-semibold text-foreground">Seller</h2>
              <dl className="mt-2 divide-y divide-border text-sm">
                <DetailRow label="Shop">
                  {order.seller?.businessName || order.seller?.name || "—"}
                </DetailRow>
                <DetailRow label="Contact">
                  {order.seller?.businessName ? order.seller?.name || "—" : "—"}
                </DetailRow>
                <DetailRow label="Email">
                  <span className="break-all">{order.seller?.email || "—"}</span>
                </DetailRow>
              </dl>
              {order.sellerId && viewer !== "seller" && (
                <Link
                  href={`/browse-listings?sellerId=${order.sellerId}`}
                  className="mt-3 inline-flex text-sm font-semibold text-primary hover:underline"
                >
                  View seller&apos;s listings
                </Link>
              )}
            </section>
          </div>

          <section className="card-surface p-5">
            <h2 className="text-base font-semibold text-foreground">Payment details</h2>
            {payment ? (
              <dl className="mt-2 divide-y divide-border text-sm">
                <DetailRow label="Payment status">
                  <StatusBadge
                    label={paymentStatusBadge(payment.status).label}
                    tone={paymentStatusBadge(payment.status).tone}
                  />
                </DetailRow>
                <DetailRow label="Amount">{money(payment.amount)}</DetailRow>
                <DetailRow label="Currency">{payment.currency || "BDT"}</DetailRow>
                <DetailRow label="Transaction ID">
                  <span className="font-mono text-xs break-all">
                    {payment.transactionId || "Not assigned yet"}
                  </span>
                </DetailRow>
                {payment.paidAt && (
                  <DetailRow label="Paid at">{formatDateTime(payment.paidAt)}</DetailRow>
                )}
                {payment.refundedAt && (
                  <DetailRow label="Refunded at">{formatDateTime(payment.refundedAt)}</DetailRow>
                )}
                <DetailRow label="Method">
                  {payment.status === "pending"
                    ? "Stripe Checkout (awaiting completion)"
                    : "Stripe Checkout"}
                </DetailRow>
              </dl>
            ) : (
              <p className="mt-3 text-sm text-muted-foreground">
                No payment has been started for this order yet.
              </p>
            )}

            {payment?.status === "pending" && payment.sessionUrl && viewer === "buyer" && (
              <a
                href={payment.sessionUrl}
                className="mt-4 inline-flex text-sm font-semibold text-primary hover:underline"
              >
                Resume the Stripe Checkout session →
              </a>
            )}
            {payment?.status === "failed" && (
              <p className="mt-3 rounded-xl border border-destructive/25 bg-destructive/10 px-3.5 py-2.5 text-xs text-destructive">
                The previous payment attempt did not complete. You can start a fresh checkout with
                the Pay now button.
              </p>
            )}
          </section>
        </div>

        <aside className="space-y-5">
          {hasActions ? (
            <section className="card-surface space-y-3 p-5 lg:sticky lg:top-24">
              <h2 className="text-base font-semibold text-foreground">Next steps</h2>

              {canPay && (
                <div className="space-y-2">
                  <button
                    type="button"
                    onClick={handlePay}
                    disabled={acting !== null}
                    className={`${primaryButtonClass} w-full`}
                  >
                    {acting === "pay" ? (
                      <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                    ) : (
                      <CreditCard className="size-4" aria-hidden="true" />
                    )}
                    {acting === "pay" ? "Opening Stripe…" : `Pay now · ${money(order.amount)}`}
                  </button>
                  <p className="text-center text-xs text-muted-foreground">
                    Secure Stripe Checkout in BDT. Your order confirms automatically after payment is
                    verified.
                  </p>
                </div>
              )}

              {canConfirm && (
                <button
                  type="button"
                  onClick={() =>
                    runSimple("confirm", `/api/orders/${order.id}/confirm`, "PATCH")
                  }
                  disabled={acting !== null}
                  className={`${primaryButtonClass} w-full`}
                >
                  {acting === "confirm" ? (
                    <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                  ) : (
                    <CheckCircle2 className="size-4" aria-hidden="true" />
                  )}
                  Confirm order
                </button>
              )}

              {canShip && (
                <button
                  type="button"
                  onClick={() => runSimple("ship", `/api/orders/${order.id}/ship`, "PATCH")}
                  disabled={acting !== null}
                  className={`${primaryButtonClass} w-full`}
                >
                  {acting === "ship" ? (
                    <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                  ) : (
                    <Truck className="size-4" aria-hidden="true" />
                  )}
                  Mark as shipped
                </button>
              )}

              {canDeliver && (
                <button
                  type="button"
                  onClick={() => setDialog("deliver")}
                  disabled={acting !== null}
                  className={`${primaryButtonClass} w-full`}
                >
                  <CheckCircle2 className="size-4" aria-hidden="true" />
                  Confirm delivery received
                </button>
              )}

              {canReceipt && (
                <button
                  type="button"
                  onClick={handleReceipt}
                  disabled={acting !== null}
                  className={`${secondaryButtonClass} w-full`}
                >
                  {acting === "receipt" ? (
                    <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                  ) : (
                    <Download className="size-4" aria-hidden="true" />
                  )}
                  Download PDF receipt
                </button>
              )}

              {canCancelBuyer && (
                <button
                  type="button"
                  onClick={() => setDialog("cancel")}
                  disabled={acting !== null}
                  className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg border border-destructive/30 bg-destructive/5 px-4 text-sm font-medium text-destructive transition hover:bg-destructive/10 disabled:opacity-60"
                >
                  <XCircle className="size-4" aria-hidden="true" />
                  Cancel order
                </button>
              )}

              {canRefund && (
                <button
                  type="button"
                  onClick={() => setDialog("refund")}
                  disabled={acting !== null}
                  className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-destructive px-4 text-sm font-semibold text-white transition hover:bg-destructive/90 disabled:opacity-60"
                >
                  <RotateCcw className="size-4" aria-hidden="true" />
                  Refund via Stripe
                </button>
              )}

              {canCancelAdmin && (
                <button
                  type="button"
                  onClick={() => setDialog("cancel")}
                  disabled={acting !== null}
                  className="inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg border border-border bg-card px-4 text-sm font-medium text-foreground transition hover:bg-accent disabled:opacity-60"
                >
                  <XCircle className="size-4" aria-hidden="true" />
                  Cancel unpaid order
                </button>
              )}

              {viewer === "seller" && order.status === "pending" && order.paymentStatus !== "paid" && (
                <p className="text-xs leading-relaxed text-muted-foreground">
                  Waiting for the buyer to complete payment. You&apos;ll be notified as soon as it is
                  verified — then you can ship the item.
                </p>
              )}
            </section>
          ) : (
            <section className="card-surface p-5">
              <h2 className="text-base font-semibold text-foreground">What happens next?</h2>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                {order.status === "pending" && viewer === "buyer"
                  ? "Complete payment to confirm your order. Once paid, the seller prepares your item for handover or delivery."
                  : order.status === "pending" && viewer === "seller"
                    ? "The order will move forward as soon as the buyer's payment is verified."
                    : order.status === "confirmed"
                      ? viewer === "buyer"
                        ? "The seller has confirmed your order and will ship it soon."
                        : "Ship the item, then the buyer confirms delivery."
                      : order.status === "shipped"
                        ? viewer === "buyer"
                          ? "Once you receive the item, confirm delivery so the seller gets paid and you can leave a review."
                          : "Waiting for the buyer to confirm delivery."
                        : order.status === "delivered"
                          ? "This order is complete. Thanks for using Bechedaw!"
                          : order.status === "refunded"
                            ? "The payment for this order has been refunded to the buyer."
                            : "This order was cancelled and no payment was taken."}
              </p>
            </section>
          )}

          <section className="card-surface p-5">
            <h2 className="text-base font-semibold text-foreground">Summary</h2>
            <dl className="mt-2 divide-y divide-border text-sm">
              <DetailRow label="Item total">{money(order.amount)}</DetailRow>
              <DetailRow label="Currency">BDT</DetailRow>
              <DetailRow label="Order number">
                <span className="font-mono text-xs">{order.orderNumber}</span>
              </DetailRow>
              <DetailRow label="Placed">{formatDateTime(order.createdAt)}</DetailRow>
              {order.paidAt && <DetailRow label="Paid">{formatDateTime(order.paidAt)}</DetailRow>}
              {order.shippedAt && (
                <DetailRow label="Shipped">{formatDateTime(order.shippedAt)}</DetailRow>
              )}
              {order.deliveredAt && (
                <DetailRow label="Delivered">{formatDateTime(order.deliveredAt)}</DetailRow>
              )}
              {order.cancelledAt && (
                <DetailRow label="Cancelled">{formatDateTime(order.cancelledAt)}</DetailRow>
              )}
              {order.refundedAt && (
                <DetailRow label="Refunded">{formatDateTime(order.refundedAt)}</DetailRow>
              )}
            </dl>
            {order.cancelReason && (
              <p className="mt-3 rounded-xl bg-muted/70 px-3.5 py-2.5 text-xs text-muted-foreground">
                <span className="font-semibold text-foreground">Cancellation reason:</span>{" "}
                {order.cancelReason}
              </p>
            )}
            {order.refundReason && (
              <p className="mt-2 rounded-xl bg-muted/70 px-3.5 py-2.5 text-xs text-muted-foreground">
                <span className="font-semibold text-foreground">Refund reason:</span>{" "}
                {order.refundReason}
              </p>
            )}
          </section>
        </aside>
      </div>

      <ConfirmDialog
        open={dialog !== null}
        title={
          dialog === "refund"
            ? "Refund this order via Stripe?"
            : dialog === "deliver"
              ? "Confirm you received this item?"
              : "Cancel this order?"
        }
        description={
          dialog === "refund"
            ? `Stripe will refund ${money(order.amount)} to the buyer. This cannot be undone. The listing is relisted automatically if the order wasn't delivered.`
            : dialog === "deliver"
              ? "This confirms the item arrived as expected. The order will be marked delivered and you'll be able to leave a review."
              : "The order will be cancelled and the item released for other buyers. No payment has been taken."
        }
        confirmLabel={
          dialog === "refund" ? "Refund payment" : dialog === "deliver" ? "Yes, I received it" : "Cancel order"
        }
        cancelLabel={dialog === "refund" ? "Keep order" : "Keep order"}
        tone={dialog === "refund" || dialog === "cancel" ? "danger" : "primary"}
        loading={acting === dialog}
        onCancel={() => {
          if (acting) return;
          setDialog(null);
          setReason("");
        }}
        onConfirm={() => {
          if (dialog === "refund") {
            runSimple("refund", "/api/payments/refund", "POST", {
              orderId: order.id,
              reason: reason.trim(),
            });
          } else if (dialog === "deliver") {
            runSimple("deliver", `/api/orders/${order.id}/deliver`, "PATCH");
          } else if (dialog === "cancel") {
            runSimple("cancel", `/api/orders/${order.id}/cancel`, "PATCH", {
              reason: reason.trim(),
            });
          }
        }}
      >
        {dialog !== "deliver" && (
          <div className="space-y-1.5">
            <label
              htmlFor="order-dialog-reason"
              className="block text-sm font-medium text-foreground"
            >
              Reason {dialog === "refund" ? "(recommended)" : "(optional)"}
            </label>
            <textarea
              id="order-dialog-reason"
              value={reason}
              onChange={(event) => setReason(event.target.value)}
              maxLength={300}
              rows={3}
              placeholder={
                dialog === "refund"
                  ? "e.g. Buyer requested a refund before delivery"
                  : "e.g. Found another option"
              }
              className={textareaClass}
            />
          </div>
        )}
      </ConfirmDialog>
    </div>
  );
}
