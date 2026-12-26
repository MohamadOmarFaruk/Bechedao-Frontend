"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import {
  ArrowRight,
  CreditCard,
  ImageOff,
  Loader2,
  PackageOpen,
  RefreshCw,
} from "lucide-react";
import EmptyState from "@/components/EmptyState";
import LoadError from "@/components/dashboard/LoadError";
import Pagination from "@/components/Pagination";
import FilterTabs from "@/components/dashboard/FilterTabs";
import StatusBadge, { orderStatusBadge, paymentStatusBadge } from "@/components/StatusBadge";
import { Skeleton } from "@/components/Skeleton";
import {
  api,
  errorMessage,
  formatDateTime,
  money,
  startCheckout,
  type Order,
  type Paged,
} from "@/lib/bechedaw";
import { primaryButtonClass, secondaryButtonClass } from "@/components/form-styles";

const STATUS_TABS = [
  { value: "", label: "All" },
  { value: "pending", label: "Awaiting payment" },
  { value: "confirmed", label: "Confirmed" },
  { value: "shipped", label: "Shipped" },
  { value: "delivered", label: "Delivered" },
  { value: "cancelled", label: "Cancelled" },
  { value: "refunded", label: "Refunded" },
];

export default function OrdersList({
  endpoint,
  detailBase,
  party,
  payable = false,
  emptyTitle = "No orders here yet",
  emptyDescription = "Orders will appear here as soon as they are placed.",
}: {
  endpoint: "/api/orders/my" | "/api/orders/sales";
  detailBase: string;
  /** Which party name to show on each card: "buyer" or "seller". */
  party: "buyer" | "seller";
  payable?: boolean;
  emptyTitle?: string;
  emptyDescription?: string;
}) {
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [data, setData] = useState<Paged<Order> | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [payingId, setPayingId] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({ page: String(page), limit: "8" });
      if (status) params.set("status", status);
      const res = await api<Paged<Order>>(`${endpoint}?${params.toString()}`);
      setData(res);
    } catch (err) {
      setError(errorMessage(err, "Could not load orders."));
    } finally {
      setLoading(false);
    }
  }, [endpoint, page, status]);

  useEffect(() => {
    void load();
  }, [load]);

  const changeStatus = (next: string) => {
    setStatus(next);
    setPage(1);
  };

  const pay = async (order: Order) => {
    setPayingId(order.id);
    try {
      await startCheckout(order.id);
    } catch (err) {
      toast.error(errorMessage(err, "Could not start checkout."));
      setPayingId(null);
    }
  };

  return (
    <div>
      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <FilterTabs options={STATUS_TABS} value={status} onChange={changeStatus} />
        <button
          type="button"
          onClick={() => void load()}
          disabled={loading}
          className="inline-flex h-9 shrink-0 items-center justify-center gap-1.5 self-start rounded-full border border-border bg-card px-3.5 text-xs font-semibold text-foreground transition hover:bg-accent disabled:opacity-60 sm:self-auto"
        >
          <RefreshCw className={loading ? "size-3.5 animate-spin" : "size-3.5"} aria-hidden="true" />
          Refresh
        </button>
      </div>

      {loading && !data ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="card-surface flex items-center gap-4 p-4">
              <Skeleton className="size-20 shrink-0 rounded-xl" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-4 w-40" />
                <Skeleton className="h-5 w-64 max-w-full" />
                <Skeleton className="h-3 w-48" />
              </div>
            </div>
          ))}
        </div>
      ) : error && !data ? (
        <LoadError message={error} onRetry={() => void load()} />
      ) : data && data.data.length === 0 ? (
        <EmptyState
          icon={PackageOpen}
          title={status ? `No ${STATUS_TABS.find((tab) => tab.value === status)?.label.toLowerCase()} orders` : emptyTitle}
          description={
            status
              ? "Try another status filter to see more of your orders."
              : emptyDescription
          }
          action={
            status ? (
              <button type="button" onClick={() => changeStatus("")} className={secondaryButtonClass}>
                Clear filter
              </button>
            ) : (
              <Link href="/browse-listings" className={primaryButtonClass}>
                Browse listings
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            )
          }
        />
      ) : data ? (
        <>
          {error && (
            <div className="mb-3 rounded-xl border border-destructive/25 bg-destructive/8 px-3.5 py-2.5 text-sm text-destructive">
              {error}
            </div>
          )}
          <div className={`space-y-3 transition-opacity ${loading ? "opacity-60" : ""}`}>
            {data.data.map((order) => {
              const statusInfo = orderStatusBadge(order.status);
              const paymentInfo = paymentStatusBadge(order.paymentStatus);
              const partyName =
                party === "buyer" ? order.buyer?.name : order.seller?.businessName || order.seller?.name;
              const image = order.listing?.image;
              return (
                <article key={order.id} className="card-surface p-4 sm:p-5">
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                    <Link
                      href={`${detailBase}/${order.id}`}
                      className="relative block size-20 shrink-0 overflow-hidden rounded-xl bg-secondary"
                      aria-label={order.listing?.title || order.orderNumber}
                    >
                      {image ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={image}
                          alt={order.listing?.title || ""}
                          className="size-full object-cover"
                          loading="lazy"
                        />
                      ) : (
                        <span className="flex size-full items-center justify-center text-muted-foreground">
                          <ImageOff className="size-5" aria-hidden="true" />
                        </span>
                      )}
                    </Link>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <StatusBadge label={statusInfo.label} tone={statusInfo.tone} />
                        <StatusBadge label={paymentInfo.label} tone={paymentInfo.tone} />
                        <span className="text-xs text-muted-foreground">{order.orderNumber}</span>
                      </div>
                      <h3 className="mt-1.5 truncate text-base font-semibold text-foreground">
                        {order.listing?.title || "Listing unavailable"}
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                        {party === "buyer" ? "Buyer" : "Seller"}: {partyName || "—"} ·{" "}
                        {formatDateTime(order.createdAt)}
                      </p>
                    </div>

                    <div className="flex shrink-0 flex-row items-center justify-between gap-3 sm:flex-col sm:items-end">
                      <p className="font-heading text-lg leading-none font-semibold text-primary">
                        {money(order.amount)}
                      </p>
                      <div className="flex flex-wrap gap-2">
                        {payable && order.status === "pending" && order.paymentStatus === "unpaid" && (
                          <button
                            type="button"
                            onClick={() => void pay(order)}
                            disabled={payingId === order.id}
                            className={`${primaryButtonClass} h-9 px-3.5 text-xs`}
                          >
                            {payingId === order.id ? (
                              <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
                            ) : (
                              <CreditCard className="size-3.5" aria-hidden="true" />
                            )}
                            Pay now
                          </button>
                        )}
                        <Link
                          href={`${detailBase}/${order.id}`}
                          className={`${secondaryButtonClass} h-9 px-3.5 text-xs`}
                        >
                          View details
                          <ArrowRight className="size-3.5" aria-hidden="true" />
                        </Link>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          <Pagination
            className="mt-6"
            page={data.pagination.page}
            totalPages={data.pagination.totalPages}
            total={data.pagination.total}
            onPageChange={(next) => {
              setPage(next);
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
          />
        </>
      ) : null}
    </div>
  );
}
