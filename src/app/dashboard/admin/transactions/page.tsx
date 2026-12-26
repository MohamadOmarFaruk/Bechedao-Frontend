"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import {
  CreditCard,
  RefreshCw,
  RotateCcw,
  Search,
  X,
} from "lucide-react";
import ConfirmDialog from "@/components/ConfirmDialog";
import EmptyState from "@/components/EmptyState";
import FilterTabs from "@/components/dashboard/FilterTabs";
import LoadError from "@/components/dashboard/LoadError";
import PageHeader from "@/components/PageHeader";
import Pagination from "@/components/Pagination";
import StatusBadge, { paymentStatusBadge } from "@/components/StatusBadge";
import { Skeleton } from "@/components/Skeleton";
import {
  api,
  errorMessage,
  formatDate,
  formatDateTime,
  money,
  type Paged,
  type PaymentRecord,
} from "@/lib/bechedaw";
import {
  inputClass,
  labelClass,
  secondaryButtonClass,
  textareaClass,
} from "@/components/form-styles";

const STATUS_TABS = [
  { value: "", label: "All" },
  { value: "paid", label: "Paid" },
  { value: "pending", label: "Pending" },
  { value: "failed", label: "Failed" },
  { value: "refunded", label: "Refunded" },
];

const DEFAULT_REFUND_REASON = "Refunded by administrator";

export default function AdminTransactionsPage() {
  const [status, setStatus] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [data, setData] = useState<Paged<PaymentRecord> | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [toRefund, setToRefund] = useState<PaymentRecord | null>(null);
  const [reason, setReason] = useState(DEFAULT_REFUND_REASON);
  const [refunding, setRefunding] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({ page: String(page), limit: "10" });
      if (status) params.set("status", status);
      if (search) params.set("search", search);
      const res = await api<Paged<PaymentRecord>>(`/api/payments?${params.toString()}`);
      if (res.data.length === 0 && res.pagination.totalPages > 0 && page > res.pagination.totalPages) {
        setPage(res.pagination.totalPages);
        return;
      }
      setData(res);
    } catch (err) {
      setError(errorMessage(err, "Could not load transactions."));
    } finally {
      setLoading(false);
    }
  }, [page, search, status]);

  useEffect(() => {
    void load();
  }, [load]);

  const submitSearch = (event: FormEvent) => {
    event.preventDefault();
    setPage(1);
    setSearch(searchInput.trim());
  };

  const clearFilters = () => {
    setStatus("");
    setSearch("");
    setSearchInput("");
    setPage(1);
  };

  const openRefund = (payment: PaymentRecord) => {
    setReason(DEFAULT_REFUND_REASON);
    setToRefund(payment);
  };

  const confirmRefund = async () => {
    if (!toRefund?.order?.id) return;
    const trimmed = reason.trim();
    if (trimmed.length > 300) {
      toast.error("Refund reason must be 300 characters or fewer.");
      return;
    }
    setRefunding(true);
    try {
      const res = await api<{ message?: string }>("/api/payments/refund", {
        method: "POST",
        body: JSON.stringify({ orderId: toRefund.order.id, reason: trimmed || DEFAULT_REFUND_REASON }),
      });
      toast.success(res.message || "Refund processed.");
      setToRefund(null);
      await load();
    } catch (err) {
      toast.error(errorMessage(err, "Could not process this refund."));
    } finally {
      setRefunding(false);
    }
  };

  const hasFilters = Boolean(status || search);

  return (
    <div>
      <PageHeader
        eyebrow="Admin dashboard"
        title="Transactions"
        description="Every Stripe checkout attempt in BDT, including pending sessions that were abandoned or superseded. Refunds are issued through Stripe and only recorded once Stripe confirms the refund succeeded."
        actions={
          <button
            type="button"
            onClick={() => void load()}
            disabled={loading}
            className={secondaryButtonClass}
          >
            <RefreshCw className={loading ? "size-4 animate-spin" : "size-4"} aria-hidden="true" />
            Refresh
          </button>
        }
      />

      <div className="mb-5 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <FilterTabs
          options={STATUS_TABS}
          value={status}
          onChange={(next) => {
            setStatus(next);
            setPage(1);
          }}
        />
        <div className="flex w-full gap-2 lg:w-auto">
          <form onSubmit={submitSearch} className="flex flex-1 gap-2 lg:w-80" role="search">
            <div className="relative flex-1">
              <Search
                className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden="true"
              />
              <input
                value={searchInput}
                onChange={(event) => setSearchInput(event.target.value)}
                placeholder="Transaction ID, order #, item…"
                aria-label="Search transactions"
                maxLength={100}
                className={`${inputClass} h-9 pl-9 text-xs`}
              />
            </div>
            <button type="submit" className={`${secondaryButtonClass} h-9 px-3.5 text-xs`}>
              Search
            </button>
          </form>
          {hasFilters && (
            <button
              type="button"
              onClick={clearFilters}
              title="Clear filters"
              aria-label="Clear filters"
              className={`${secondaryButtonClass} h-9 px-3 text-xs`}
            >
              <X className="size-3.5" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      {loading && !data ? (
        <div className="card-surface overflow-hidden">
          <div className="divide-y divide-border">
            {Array.from({ length: 6 }).map((_, index) => (
              <div key={index} className="flex items-center gap-4 p-4">
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-56 max-w-full" />
                  <Skeleton className="h-3 w-40" />
                </div>
                <Skeleton className="hidden h-4 w-24 md:block" />
                <Skeleton className="h-6 w-20 rounded-full" />
              </div>
            ))}
          </div>
        </div>
      ) : error && !data ? (
        <LoadError message={error} onRetry={() => void load()} />
      ) : data && data.data.length === 0 ? (
        <EmptyState
          icon={CreditCard}
          title={hasFilters ? "No transactions match these filters" : "No transactions yet"}
          description={
            hasFilters
              ? "Try another status tab or clear the search."
              : "When a buyer starts a Stripe checkout for an order, the payment attempt is recorded here."
          }
          action={
            hasFilters ? (
              <button type="button" onClick={clearFilters} className={secondaryButtonClass}>
                Clear filters
              </button>
            ) : undefined
          }
        />
      ) : data ? (
        <>
          {error && (
            <p className="mb-3 rounded-xl border border-destructive/25 bg-destructive/8 px-3.5 py-2.5 text-sm text-destructive">
              {error}
            </p>
          )}

          <div
            className={`card-surface overflow-hidden transition-opacity ${loading ? "opacity-60" : ""}`}
          >
            <div className="overflow-x-auto">
              <table className="w-full min-w-[960px] text-left text-sm">
                <thead>
                  <tr className="border-b border-border bg-muted/40 text-[0.7rem] font-semibold tracking-wide text-muted-foreground uppercase">
                    <th scope="col" className="px-4 py-3">
                      Transaction
                    </th>
                    <th scope="col" className="px-4 py-3">
                      Order
                    </th>
                    <th scope="col" className="px-4 py-3">
                      Parties
                    </th>
                    <th scope="col" className="px-4 py-3 text-right">
                      Amount
                    </th>
                    <th scope="col" className="px-4 py-3">
                      Status
                    </th>
                    <th scope="col" className="px-4 py-3">
                      Dates
                    </th>
                    <th scope="col" className="px-4 py-3 text-right">
                      Action
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {data.data.map((payment) => {
                    const badge = paymentStatusBadge(payment.status);
                    const canRefund = payment.status === "paid" && Boolean(payment.order?.id);
                    return (
                      <tr key={payment.id} className="align-top transition hover:bg-muted/25">
                        <td className="px-4 py-3.5">
                          {payment.transactionId ? (
                            <span
                              className="block max-w-48 truncate font-mono text-xs text-foreground"
                              title={payment.transactionId}
                            >
                              {payment.transactionId}
                            </span>
                          ) : (
                            <span className="block text-xs text-muted-foreground">No transaction ID yet</span>
                          )}
                          {payment.sessionId && (
                            <span
                              className="mt-1 block max-w-48 truncate font-mono text-[0.68rem] text-muted-foreground"
                              title={payment.sessionId}
                            >
                              {payment.sessionId}
                            </span>
                          )}
                          <span className="mt-1 block text-[0.7rem] text-muted-foreground">
                            {payment.provider} · {payment.method}
                          </span>
                        </td>

                        <td className="px-4 py-3.5">
                          {payment.order?.id ? (
                            <Link
                              href={`/dashboard/admin/orders/${payment.order.id}`}
                              className="font-medium text-primary hover:underline"
                            >
                              {payment.orderNumber || "View order"}
                            </Link>
                          ) : (
                            <span className="font-medium text-foreground">
                              {payment.orderNumber || "—"}
                            </span>
                          )}
                          <p className="mt-0.5 line-clamp-2 max-w-52 text-xs text-muted-foreground">
                            {payment.listingTitle || "Listing unavailable"}
                          </p>
                        </td>

                        <td className="px-4 py-3.5">
                          <p className="max-w-44 truncate text-xs text-foreground">
                            <span className="text-muted-foreground">Buyer:</span>{" "}
                            {payment.buyer?.name || "Unknown"}
                          </p>
                          <p className="mt-1 max-w-44 truncate text-xs text-foreground">
                            <span className="text-muted-foreground">Seller:</span>{" "}
                            {payment.seller?.businessName || payment.seller?.name || "Unknown"}
                          </p>
                        </td>

                        <td className="px-4 py-3.5 text-right">
                          <span className="font-heading font-semibold whitespace-nowrap text-primary">
                            {money(payment.amount)}
                          </span>
                          <p className="mt-0.5 text-[0.7rem] whitespace-nowrap text-muted-foreground">
                            {payment.amountSmallestUnit.toLocaleString("en-US")} poisha
                          </p>
                          {payment.status === "refunded" && payment.refundAmount !== null && (
                            <p className="mt-0.5 text-[0.7rem] whitespace-nowrap text-muted-foreground">
                              Refunded {(payment.refundAmount / 100).toLocaleString("en-US", {
                                minimumFractionDigits: 2,
                                maximumFractionDigits: 2,
                              })}{" "}
                              BDT
                            </p>
                          )}
                        </td>

                        <td className="px-4 py-3.5">
                          <StatusBadge label={badge.label} tone={badge.tone} />
                          {payment.status === "refunded" && payment.refundReason && (
                            <p
                              className="mt-1 line-clamp-2 max-w-44 text-[0.7rem] leading-snug text-muted-foreground"
                              title={payment.refundReason}
                            >
                              {payment.refundReason}
                            </p>
                          )}
                        </td>

                        <td className="px-4 py-3.5">
                          <p className="text-xs whitespace-nowrap text-foreground">
                            <span className="text-muted-foreground">Created:</span>{" "}
                            {formatDate(payment.createdAt)}
                          </p>
                          {payment.paidAt && (
                            <p
                              className="mt-1 text-xs whitespace-nowrap text-muted-foreground"
                              title={formatDateTime(payment.paidAt)}
                            >
                              Paid: {formatDateTime(payment.paidAt)}
                            </p>
                          )}
                          {payment.refundedAt && (
                            <p
                              className="mt-1 text-xs whitespace-nowrap text-muted-foreground"
                              title={formatDateTime(payment.refundedAt)}
                            >
                              Refunded: {formatDateTime(payment.refundedAt)}
                            </p>
                          )}
                        </td>

                        <td className="px-4 py-3.5 text-right">
                          {canRefund ? (
                            <button
                              type="button"
                              onClick={() => openRefund(payment)}
                              className="inline-flex h-8 items-center justify-center gap-1.5 rounded-lg border border-destructive/30 bg-card px-2.5 text-xs font-medium text-destructive transition hover:bg-destructive/10"
                            >
                              <RotateCcw className="size-3.5" aria-hidden="true" />
                              Refund
                            </button>
                          ) : (
                            <span className="text-xs text-muted-foreground">—</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          <Pagination
            className="mt-5"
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

      <ConfirmDialog
        open={Boolean(toRefund)}
        title={`Refund ${toRefund ? money(toRefund.amount) : "this payment"}?`}
        description={
          toRefund
            ? `This issues a full refund for order ${toRefund.orderNumber} through Stripe. The refund is only recorded if Stripe confirms it as succeeded. If the order has not been delivered yet, its listing goes live again; both the buyer and seller are notified.`
            : undefined
        }
        confirmLabel="Issue refund"
        tone="danger"
        loading={refunding}
        onConfirm={() => void confirmRefund()}
        onCancel={() => {
          if (!refunding) setToRefund(null);
        }}
      >
        <div className="space-y-1.5">
          <label htmlFor="refund-reason" className={labelClass}>
            Reason for refund{" "}
            <span className="font-normal text-muted-foreground">(optional, shown to buyer &amp; seller)</span>
          </label>
          <textarea
            id="refund-reason"
            value={reason}
            onChange={(event) => setReason(event.target.value)}
            maxLength={300}
            rows={3}
            placeholder={DEFAULT_REFUND_REASON}
            className={textareaClass}
          />
          <p className="text-xs text-muted-foreground">{reason.length}/300 characters</p>
        </div>
      </ConfirmDialog>
    </div>
  );
}
