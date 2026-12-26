"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import {
  AlertTriangle,
  CheckCircle2,
  ExternalLink,
  Eye,
  ImageOff,
  RefreshCw,
  Search,
  Star,
  Trash2,
  XCircle,
} from "lucide-react";
import ConfirmDialog from "@/components/ConfirmDialog";
import EmptyState from "@/components/EmptyState";
import FilterTabs from "@/components/dashboard/FilterTabs";
import LoadError from "@/components/dashboard/LoadError";
import PageHeader from "@/components/PageHeader";
import Pagination from "@/components/Pagination";
import StatusBadge, { listingStatusBadge } from "@/components/StatusBadge";
import { Skeleton } from "@/components/Skeleton";
import {
  api,
  errorMessage,
  formatDate,
  formatNumber,
  money,
  type Category,
  type Listing,
  type Paged,
} from "@/lib/bechedaw";
import {
  inputClass,
  labelClass,
  primaryButtonClass,
  secondaryButtonClass,
  selectClass,
  textareaClass,
} from "@/components/form-styles";
import { cn } from "@/lib/utils";

const STATUS_TABS = [
  { value: "pending", label: "Pending" },
  { value: "approved", label: "Live" },
  { value: "rejected", label: "Rejected" },
  { value: "sold", label: "Sold" },
  { value: "", label: "All" },
];

export default function AdminListingsPage() {
  const [status, setStatus] = useState("pending");
  const [category, setCategory] = useState("");
  const [categories, setCategories] = useState<Category[]>([]);
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [data, setData] = useState<Paged<Listing> | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [busyId, setBusyId] = useState<string | null>(null);
  const [rejectTarget, setRejectTarget] = useState<Listing | null>(null);
  const [reason, setReason] = useState("");
  const [toDelete, setToDelete] = useState<Listing | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({ page: String(page), limit: "8" });
      if (status) params.set("status", status);
      if (search) params.set("search", search);
      if (category) params.set("category", category);
      const res = await api<Paged<Listing>>(`/api/listings/manage?${params.toString()}`);
      if (res.data.length === 0 && res.pagination.totalPages > 0 && page > res.pagination.totalPages) {
        setPage(res.pagination.totalPages);
        return;
      }
      setData(res);
    } catch (err) {
      setError(errorMessage(err, "Could not load listings."));
    } finally {
      setLoading(false);
    }
  }, [page, search, status, category]);

  useEffect(() => {
    void load();
  }, [load]);

  useEffect(() => {
    let active = true;
    api<{ data: Category[] }>("/api/categories?all=true")
      .then((res) => {
        if (active) setCategories(res.data || []);
      })
      .catch(() => {
        // Category filter is optional — the list still works without it.
      });
    return () => {
      active = false;
    };
  }, []);

  const submitSearch = (event: FormEvent) => {
    event.preventDefault();
    setPage(1);
    setSearch(searchInput.trim());
  };

  const clearFilters = () => {
    setStatus("");
    setCategory("");
    setSearch("");
    setSearchInput("");
    setPage(1);
  };

  const approve = async (listing: Listing) => {
    setBusyId(listing.id);
    try {
      const res = await api<{ message?: string }>(`/api/listings/${listing.id}/approve`, {
        method: "PATCH",
      });
      toast.success(res.message || "Listing approved.");
      await load();
    } catch (err) {
      toast.error(errorMessage(err, "Could not approve this listing."));
    } finally {
      setBusyId(null);
    }
  };

  const openReject = (listing: Listing) => {
    setReason("");
    setRejectTarget(listing);
  };

  const confirmReject = async () => {
    if (!rejectTarget) return;
    if (reason.trim().length < 3) {
      toast.error("Please write a short reason (at least 3 characters) so the seller knows what to fix.");
      return;
    }
    setBusyId(rejectTarget.id);
    try {
      const res = await api<{ message?: string }>(`/api/listings/${rejectTarget.id}/reject`, {
        method: "PATCH",
        body: JSON.stringify({ reason: reason.trim() }),
      });
      toast.success(res.message || "Listing rejected.");
      setRejectTarget(null);
      setReason("");
      await load();
    } catch (err) {
      toast.error(errorMessage(err, "Could not reject this listing."));
    } finally {
      setBusyId(null);
    }
  };

  const toggleFeatured = async (listing: Listing) => {
    setBusyId(listing.id);
    try {
      const res = await api<{ message?: string }>(`/api/listings/${listing.id}/feature`, {
        method: "PATCH",
        body: JSON.stringify({ isFeatured: !listing.isFeatured }),
      });
      toast.success(res.message || (listing.isFeatured ? "Removed from featured." : "Listing featured."));
      await load();
    } catch (err) {
      toast.error(errorMessage(err, "Could not update the featured flag."));
    } finally {
      setBusyId(null);
    }
  };

  const confirmDelete = async () => {
    if (!toDelete) return;
    setBusyId(toDelete.id);
    try {
      await api(`/api/listings/${toDelete.id}`, { method: "DELETE" });
      toast.success("Listing deleted.");
      setToDelete(null);
      await load();
    } catch (err) {
      toast.error(errorMessage(err, "Could not delete this listing."));
    } finally {
      setBusyId(null);
    }
  };

  const hasFilters = Boolean(status || search || category);
  const rejectBusy = Boolean(rejectTarget && busyId === rejectTarget.id);
  const deleteBusy = Boolean(toDelete && busyId === toDelete.id);

  return (
    <div>
      <PageHeader
        eyebrow="Admin dashboard"
        title="Listings moderation"
        description="Approve new submissions, reject listings that break the rules, feature great finds on the home page, or remove listings permanently."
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
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <form onSubmit={submitSearch} className="flex flex-1 gap-2" role="search">
            <div className="relative flex-1 sm:max-w-xs">
              <Search
                className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden="true"
              />
              <input
                value={searchInput}
                onChange={(event) => setSearchInput(event.target.value)}
                placeholder="Search title, description, location…"
                aria-label="Search listings"
                maxLength={100}
                className={`${inputClass} h-9 pl-9 text-xs`}
              />
            </div>
            <button type="submit" className={`${secondaryButtonClass} h-9 px-3.5 text-xs`}>
              Search
            </button>
          </form>
          <select
            value={category}
            onChange={(event) => {
              setCategory(event.target.value);
              setPage(1);
            }}
            aria-label="Filter by category"
            className={`${selectClass} h-9 w-full text-xs sm:w-52`}
          >
            <option value="">All categories</option>
            {categories.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
                {item.isActive ? "" : " (inactive)"}
              </option>
            ))}
          </select>
          {hasFilters && (
            <button
              type="button"
              onClick={clearFilters}
              className={`${secondaryButtonClass} h-9 px-3.5 text-xs`}
            >
              Clear filters
            </button>
          )}
        </div>
      </div>

      {loading && !data ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="card-surface flex items-center gap-4 p-4">
              <Skeleton className="size-24 shrink-0 rounded-xl" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-4 w-24" />
                <Skeleton className="h-5 w-64 max-w-full" />
                <Skeleton className="h-3 w-44" />
              </div>
            </div>
          ))}
        </div>
      ) : error && !data ? (
        <LoadError message={error} onRetry={() => void load()} />
      ) : data && data.data.length === 0 ? (
        <EmptyState
          icon={Star}
          title={
            status === "pending"
              ? "No listings waiting for review"
              : "No listings match these filters"
          }
          description={
            status === "pending"
              ? "New listings submitted by sellers will land here for approval before they go live."
              : "Try another status tab, category or search term."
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
          <div className={`space-y-3 transition-opacity ${loading ? "opacity-60" : ""}`}>
            {data.data.map((listing) => {
              const badge = listingStatusBadge(listing.status);
              const image = listing.images?.[0];
              const isLive = ["approved", "active"].includes(listing.status);
              const isBusy = busyId === listing.id;
              return (
                <article key={listing.id} className="card-surface p-4 sm:p-5">
                  <div className="flex flex-col gap-4 lg:flex-row lg:items-start">
                    <Link
                      href={`/listings/${listing.id}`}
                      className="relative block h-28 w-full shrink-0 overflow-hidden rounded-xl bg-secondary sm:h-24 sm:w-32"
                      aria-label={listing.title}
                    >
                      {image ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={image}
                          alt={listing.title}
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
                        <StatusBadge label={badge.label} tone={badge.tone} />
                        {listing.isFeatured && isLive && (
                          <span className="rounded-full bg-marigold px-2.5 py-0.5 text-[0.68rem] font-bold tracking-wide text-[#1d1403] uppercase">
                            Featured
                          </span>
                        )}
                        <span className="text-xs text-muted-foreground">
                          {listing.category?.name || "Uncategorised"}
                        </span>
                      </div>
                      <h3 className="mt-1.5 text-base font-semibold text-foreground">
                        <Link href={`/listings/${listing.id}`} className="hover:text-primary">
                          {listing.title}
                        </Link>
                      </h3>
                      <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                        <span className="font-heading text-sm font-semibold text-primary">
                          {money(listing.price)}
                        </span>
                        <span>
                          Seller:{" "}
                          <span className="font-medium text-foreground/80">
                            {listing.seller?.businessName || listing.seller?.name || "Unknown seller"}
                          </span>
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Eye className="size-3.5" aria-hidden="true" />
                          {formatNumber(listing.views)} views
                        </span>
                        <span>Added {formatDate(listing.createdAt)}</span>
                      </p>

                      {listing.status === "rejected" && listing.rejectionReason && (
                        <p className="mt-3 flex items-start gap-2 rounded-xl border border-destructive/25 bg-destructive/8 px-3 py-2 text-xs leading-relaxed text-foreground/85">
                          <AlertTriangle
                            className="mt-0.5 size-3.5 shrink-0 text-destructive"
                            aria-hidden="true"
                          />
                          <span>
                            <strong className="font-semibold">Rejection reason:</strong>{" "}
                            {listing.rejectionReason}
                          </span>
                        </p>
                      )}
                    </div>

                    <div className="flex shrink-0 flex-wrap gap-2 lg:max-w-60 lg:justify-end">
                      {(listing.status === "pending" || listing.status === "rejected") && (
                        <button
                          type="button"
                          onClick={() => void approve(listing)}
                          disabled={isBusy}
                          className={`${primaryButtonClass} h-9 px-3.5 text-xs`}
                        >
                          <CheckCircle2 className="size-3.5" aria-hidden="true" />
                          Approve
                        </button>
                      )}
                      {(listing.status === "pending" || isLive) && (
                        <button
                          type="button"
                          onClick={() => openReject(listing)}
                          disabled={isBusy}
                          className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border border-destructive/30 bg-card px-3.5 text-xs font-medium text-destructive transition hover:bg-destructive/10 disabled:opacity-50"
                        >
                          <XCircle className="size-3.5" aria-hidden="true" />
                          Reject
                        </button>
                      )}
                      {isLive && (
                        <button
                          type="button"
                          onClick={() => void toggleFeatured(listing)}
                          disabled={isBusy}
                          className={cn(
                            "inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border px-3.5 text-xs font-medium transition disabled:opacity-50",
                            listing.isFeatured
                              ? "border-marigold/50 bg-marigold/15 text-marigold-strong hover:bg-marigold/25"
                              : "border-border bg-card text-foreground hover:bg-accent",
                          )}
                        >
                          <Star
                            className={cn("size-3.5", listing.isFeatured && "fill-marigold text-marigold")}
                            aria-hidden="true"
                          />
                          {listing.isFeatured ? "Unfeature" : "Feature"}
                        </button>
                      )}
                      <Link
                        href={`/listings/${listing.id}`}
                        className={`${secondaryButtonClass} h-9 px-3.5 text-xs`}
                      >
                        <ExternalLink className="size-3.5" aria-hidden="true" />
                        View
                      </Link>
                      <button
                        type="button"
                        onClick={() => setToDelete(listing)}
                        disabled={isBusy}
                        className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border border-destructive/30 bg-card px-3.5 text-xs font-medium text-destructive transition hover:bg-destructive/10 disabled:opacity-50"
                      >
                        <Trash2 className="size-3.5" aria-hidden="true" />
                        Delete
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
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
        open={Boolean(rejectTarget)}
        title={`Reject "${rejectTarget?.title || "this listing"}"?`}
        description="The listing is hidden from buyers immediately and the seller is notified with your reason. They can edit it and resubmit for review."
        confirmLabel="Reject listing"
        tone="danger"
        loading={rejectBusy}
        onConfirm={() => void confirmReject()}
        onCancel={() => {
          if (!rejectBusy) {
            setRejectTarget(null);
            setReason("");
          }
        }}
      >
        <div className="space-y-1.5">
          <label htmlFor="listing-reject-reason" className={labelClass}>
            Reason for rejection <span className="text-destructive">*</span>
          </label>
          <textarea
            id="listing-reject-reason"
            value={reason}
            onChange={(event) => setReason(event.target.value)}
            maxLength={500}
            rows={3}
            placeholder="e.g. Photos are blurry and the description doesn't mention the item's condition."
            className={textareaClass}
          />
          <p className="text-xs text-muted-foreground">{reason.length}/500 characters</p>
        </div>
      </ConfirmDialog>

      <ConfirmDialog
        open={Boolean(toDelete)}
        title="Delete this listing permanently?"
        description={
          toDelete
            ? `"${toDelete.title}" will be removed from Bechedaw and from buyers' wishlists. Listings with an active order can't be deleted — cancel or refund that order first.`
            : undefined
        }
        confirmLabel="Delete listing"
        tone="danger"
        loading={deleteBusy}
        onConfirm={() => void confirmDelete()}
        onCancel={() => {
          if (!deleteBusy) setToDelete(null);
        }}
      />
    </div>
  );
}
