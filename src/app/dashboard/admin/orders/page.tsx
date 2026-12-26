"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CalendarDays,
  ImageOff,
  ReceiptText,
  RefreshCw,
  Search,
  X,
} from "lucide-react";
import EmptyState from "@/components/EmptyState";
import FilterTabs from "@/components/dashboard/FilterTabs";
import LoadError from "@/components/dashboard/LoadError";
import PageHeader from "@/components/PageHeader";
import Pagination from "@/components/Pagination";
import StatusBadge, { orderStatusBadge, paymentStatusBadge } from "@/components/StatusBadge";
import { Skeleton } from "@/components/Skeleton";
import {
  api,
  errorMessage,
  formatDate,
  money,
  type Order,
  type Paged,
} from "@/lib/bechedaw";
import {
  inputClass,
  labelClass,
  secondaryButtonClass,
  selectClass,
} from "@/components/form-styles";

const STATUS_TABS = [
  { value: "", label: "All" },
  { value: "pending", label: "Awaiting payment" },
  { value: "confirmed", label: "Confirmed" },
  { value: "shipped", label: "Shipped" },
  { value: "delivered", label: "Delivered" },
  { value: "cancelled", label: "Cancelled" },
  { value: "refunded", label: "Refunded" },
];

export default function AdminOrdersPage() {
  const [status, setStatus] = useState("");
  const [paymentStatus, setPaymentStatus] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [page, setPage] = useState(1);
  const [data, setData] = useState<Paged<Order> | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({ page: String(page), limit: "10" });
      if (status) params.set("status", status);
      if (paymentStatus) params.set("paymentStatus", paymentStatus);
      if (search) params.set("search", search);
      if (from) params.set("from", from);
      if (to) params.set("to", to);
      const res = await api<Paged<Order>>(`/api/orders?${params.toString()}`);
      if (res.data.length === 0 && res.pagination.totalPages > 0 && page > res.pagination.totalPages) {
        setPage(res.pagination.totalPages);
        return;
      }
      setData(res);
    } catch (err) {
      setError(errorMessage(err, "Could not load orders."));
    } finally {
      setLoading(false);
    }
  }, [page, search, status, paymentStatus, from, to]);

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
    setPaymentStatus("");
    setSearch("");
    setSearchInput("");
    setFrom("");
    setTo("");
    setPage(1);
  };

  const hasFilters = Boolean(status || paymentStatus || search || from || to);

  return (
    <div>
      <PageHeader
        eyebrow="Admin dashboard"
        title="Orders"
        description="Every order placed on Bechedaw. Open an order to see its timeline, payment record, receipt and available admin actions such as cancelling unpaid orders or issuing Stripe refunds."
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

      <div className="mb-5 space-y-3">
        <FilterTabs
          options={STATUS_TABS}
          value={status}
          onChange={(next) => {
            setStatus(next);
            setPage(1);
          }}
        />

        <form
          onSubmit={submitSearch}
          className="card-surface grid gap-3 p-3.5 sm:grid-cols-2 lg:grid-cols-12 lg:items-end"
        >
          <div className="space-y-1 lg:col-span-4">
            <label htmlFor="orders-search" className={labelClass}>
              Search
            </label>
            <div className="relative">
              <Search
                className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden="true"
              />
              <input
                id="orders-search"
                value={searchInput}
                onChange={(event) => setSearchInput(event.target.value)}
                placeholder="Order #, item, buyer, seller or transaction ID…"
                maxLength={100}
                className={`${inputClass} h-9 pl-9 text-xs`}
              />
            </div>
          </div>

          <div className="space-y-1 lg:col-span-2">
            <label htmlFor="orders-payment" className={labelClass}>
              Payment
            </label>
            <select
              id="orders-payment"
              value={paymentStatus}
              onChange={(event) => {
                setPaymentStatus(event.target.value);
                setPage(1);
              }}
              className={`${selectClass} h-9 text-xs`}
            >
              <option value="">Any payment</option>
              <option value="unpaid">Unpaid</option>
              <option value="paid">Paid</option>
              <option value="refunded">Refunded</option>
            </select>
          </div>

          <div className="space-y-1 lg:col-span-2">
            <label htmlFor="orders-from" className={labelClass}>
              From date
            </label>
            <input
              id="orders-from"
              type="date"
              value={from}
              max={to || undefined}
              onChange={(event) => {
                setFrom(event.target.value);
                setPage(1);
              }}
              className={`${inputClass} h-9 text-xs`}
            />
          </div>

          <div className="space-y-1 lg:col-span-2">
            <label htmlFor="orders-to" className={labelClass}>
              To date
            </label>
            <input
              id="orders-to"
              type="date"
              value={to}
              min={from || undefined}
              onChange={(event) => {
                setTo(event.target.value);
                setPage(1);
              }}
              className={`${inputClass} h-9 text-xs`}
            />
          </div>

          <div className="flex gap-2 lg:col-span-2">
            <button type="submit" className={`${secondaryButtonClass} h-9 flex-1 px-3.5 text-xs`}>
              <Search className="size-3.5" aria-hidden="true" />
              Apply
            </button>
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
        </form>
      </div>

      {loading && !data ? (
        <div className="card-surface overflow-hidden">
          <div className="space-y-0 divide-y divide-border">
            {Array.from({ length: 6 }).map((_, index) => (
              <div key={index} className="flex items-center gap-4 p-4">
                <Skeleton className="size-12 shrink-0 rounded-lg" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-44" />
                  <Skeleton className="h-3 w-56 max-w-full" />
                </div>
                <Skeleton className="hidden h-4 w-24 sm:block" />
                <Skeleton className="h-6 w-20 rounded-full" />
              </div>
            ))}
          </div>
        </div>
      ) : error && !data ? (
        <LoadError message={error} onRetry={() => void load()} />
      ) : data && data.data.length === 0 ? (
        <EmptyState
          icon={ReceiptText}
          title={hasFilters ? "No orders match these filters" : "No orders yet"}
          description={
            hasFilters
              ? "Try widening the date range, changing the status tabs or clearing the search."
              : "When buyers place orders for live listings they will show up here with their payment status."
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
              <table className="w-full min-w-[860px] text-left text-sm">
                <thead>
                  <tr className="border-b border-border bg-muted/40 text-[0.7rem] font-semibold tracking-wide text-muted-foreground uppercase">
                    <th scope="col" className="px-4 py-3">
                      Order
                    </th>
                    <th scope="col" className="px-4 py-3">
                      Buyer
                    </th>
                    <th scope="col" className="px-4 py-3">
                      Seller
                    </th>
                    <th scope="col" className="px-4 py-3 text-right">
                      Amount
                    </th>
                    <th scope="col" className="px-4 py-3">
                      Payment
                    </th>
                    <th scope="col" className="px-4 py-3">
                      Order status
                    </th>
                    <th scope="col" className="px-4 py-3">
                      Placed
                    </th>
                    <th scope="col" className="px-4 py-3 text-right">
                      <span className="sr-only">Open</span>
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {data.data.map((order) => {
                    const statusBadge = orderStatusBadge(order.status);
                    const payBadge = paymentStatusBadge(order.paymentStatus);
                    const image = order.listing?.image;
                    return (
                      <tr key={order.id} className="align-middle transition hover:bg-muted/25">
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-3">
                            <span className="block size-11 shrink-0 overflow-hidden rounded-lg bg-secondary">
                              {image ? (
                                // eslint-disable-next-line @next/next/no-img-element
                                <img
                                  src={image}
                                  alt={order.listing?.title || "Order item"}
                                  className="size-full object-cover"
                                  loading="lazy"
                                />
                              ) : (
                                <span className="flex size-full items-center justify-center text-muted-foreground">
                                  <ImageOff className="size-4" aria-hidden="true" />
                                </span>
                              )}
                            </span>
                            <div className="min-w-0">
                              <p className="text-xs font-semibold tracking-wide text-muted-foreground">
                                {order.orderNumber}
                              </p>
                              <p className="mt-0.5 line-clamp-1 max-w-56 font-medium text-foreground">
                                {order.listing?.title || "Listing unavailable"}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <p className="font-medium text-foreground">
                            {order.buyer?.name || "Unknown buyer"}
                          </p>
                          <p className="mt-0.5 max-w-48 truncate text-xs text-muted-foreground">
                            {order.buyer?.email || "—"}
                          </p>
                        </td>
                        <td className="px-4 py-3">
                          <p className="font-medium text-foreground">
                            {order.seller?.businessName || order.seller?.name || "Unknown seller"}
                          </p>
                          {order.seller?.businessName && order.seller?.name && (
                            <p className="mt-0.5 max-w-48 truncate text-xs text-muted-foreground">
                              {order.seller.name}
                            </p>
                          )}
                        </td>
                        <td className="px-4 py-3 text-right">
                          <span className="font-heading font-semibold whitespace-nowrap text-primary">
                            {money(order.amount)}
                          </span>
                        </td>
                        <td className="px-4 py-3">
                          <StatusBadge label={payBadge.label} tone={payBadge.tone} />
                        </td>
                        <td className="px-4 py-3">
                          <StatusBadge label={statusBadge.label} tone={statusBadge.tone} />
                        </td>
                        <td className="px-4 py-3">
                          <span className="inline-flex items-center gap-1.5 text-xs whitespace-nowrap text-muted-foreground">
                            <CalendarDays className="size-3.5" aria-hidden="true" />
                            {formatDate(order.createdAt)}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <Link
                            href={`/dashboard/admin/orders/${order.id}`}
                            className={`${secondaryButtonClass} h-8 px-2.5 text-xs`}
                          >
                            Open
                            <ArrowRight className="size-3.5" aria-hidden="true" />
                          </Link>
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
    </div>
  );
}
