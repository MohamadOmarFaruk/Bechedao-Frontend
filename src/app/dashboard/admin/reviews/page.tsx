"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import {
  MessageSquareText,
  RefreshCw,
  Search,
  Store,
  Trash2,
  X,
} from "lucide-react";
import Avatar from "@/components/Avatar";
import ConfirmDialog from "@/components/ConfirmDialog";
import EmptyState from "@/components/EmptyState";
import LoadError from "@/components/dashboard/LoadError";
import PageHeader from "@/components/PageHeader";
import Pagination from "@/components/Pagination";
import StarRating from "@/components/StarRating";
import { Skeleton } from "@/components/Skeleton";
import {
  api,
  errorMessage,
  formatDate,
  type Paged,
  type Review,
} from "@/lib/bechedaw";
import {
  inputClass,
  labelClass,
  secondaryButtonClass,
  selectClass,
} from "@/components/form-styles";

const RATING_OPTIONS = [
  { value: "", label: "All ratings" },
  { value: "5", label: "5 stars" },
  { value: "4", label: "4 stars" },
  { value: "3", label: "3 stars" },
  { value: "2", label: "2 stars" },
  { value: "1", label: "1 star" },
];

export default function AdminReviewsPage() {
  const [rating, setRating] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [data, setData] = useState<Paged<Review> | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [toDelete, setToDelete] = useState<Review | null>(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({ page: String(page), limit: "10" });
      if (rating) params.set("rating", rating);
      if (search) params.set("search", search);
      const res = await api<Paged<Review>>(`/api/reviews?${params.toString()}`);
      if (res.data.length === 0 && res.pagination.totalPages > 0 && page > res.pagination.totalPages) {
        setPage(res.pagination.totalPages);
        return;
      }
      setData(res);
    } catch (err) {
      setError(errorMessage(err, "Could not load reviews."));
    } finally {
      setLoading(false);
    }
  }, [page, rating, search]);

  useEffect(() => {
    void load();
  }, [load]);

  const submitSearch = (event: FormEvent) => {
    event.preventDefault();
    setPage(1);
    setSearch(searchInput.trim());
  };

  const clearFilters = () => {
    setRating("");
    setSearch("");
    setSearchInput("");
    setPage(1);
  };

  const confirmDelete = async () => {
    if (!toDelete) return;
    setDeleting(true);
    try {
      const res = await api<{ message?: string }>(`/api/reviews/${toDelete.id}`, {
        method: "DELETE",
      });
      toast.success(res.message || "Review deleted.");
      setToDelete(null);
      await load();
    } catch (err) {
      toast.error(errorMessage(err, "Could not delete this review."));
    } finally {
      setDeleting(false);
    }
  };

  const hasFilters = Boolean(rating || search);

  return (
    <div>
      <PageHeader
        eyebrow="Admin dashboard"
        title="Reviews"
        description="Moderate feedback left by buyers on delivered orders. Deleting a review removes it from the listing page and the seller's rating, and the reviewer is notified."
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

      <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="w-full space-y-1 sm:w-48">
          <label htmlFor="reviews-rating" className={labelClass}>
            Rating
          </label>
          <select
            id="reviews-rating"
            value={rating}
            onChange={(event) => {
              setRating(event.target.value);
              setPage(1);
            }}
            className={`${selectClass} h-9 text-xs`}
          >
            {RATING_OPTIONS.map((option) => (
              <option key={option.value || "all"} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        <div className="flex w-full gap-2 sm:w-auto">
          <form onSubmit={submitSearch} className="flex flex-1 gap-2 sm:w-80" role="search">
            <div className="relative flex-1">
              <Search
                className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden="true"
              />
              <input
                value={searchInput}
                onChange={(event) => setSearchInput(event.target.value)}
                placeholder="Search review comments…"
                aria-label="Search reviews"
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
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <div key={index} className="card-surface space-y-3 p-5">
              <div className="flex items-center gap-3">
                <Skeleton className="size-10 rounded-full" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-40" />
                  <Skeleton className="h-3 w-56 max-w-full" />
                </div>
                <Skeleton className="h-6 w-20 rounded-full" />
              </div>
              <Skeleton className="h-12 w-full" />
            </div>
          ))}
        </div>
      ) : error && !data ? (
        <LoadError message={error} onRetry={() => void load()} />
      ) : data && data.data.length === 0 ? (
        <EmptyState
          icon={MessageSquareText}
          title={hasFilters ? "No reviews match these filters" : "No reviews yet"}
          description={
            hasFilters
              ? "Try a different rating filter or clear the search."
              : "Buyers can leave a review after an order is marked as delivered. New reviews will appear here for moderation."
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

          <div className={`space-y-3 transition-opacity ${loading ? "opacity-60" : ""}`}>
            {data.data.map((review) => (
              <article key={review.id} className="card-surface p-5">
                <div className="flex flex-col gap-4 lg:flex-row lg:items-start">
                  <div className="flex min-w-0 flex-1 items-start gap-3">
                    <Avatar src={review.reviewer?.image} name={review.reviewer?.name} className="size-10" />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                        <h3 className="text-sm font-semibold text-foreground">
                          {review.reviewer?.name || "Bechedaw user"}
                        </h3>
                        <span className="inline-flex items-center gap-1.5">
                          <StarRating value={review.rating} size="sm" />
                          <span className="text-xs font-semibold text-foreground">
                            {review.rating}/5
                          </span>
                        </span>
                        <span className="text-xs text-muted-foreground">
                          · {formatDate(review.createdAt)}
                        </span>
                      </div>

                      <p className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
                        <span className="inline-flex items-center gap-1.5">
                          <Store className="size-3.5 shrink-0" aria-hidden="true" />
                          <span>
                            Seller:{" "}
                            <span className="font-medium text-foreground/80">
                              {review.seller?.businessName || review.seller?.name || "Unknown seller"}
                            </span>
                          </span>
                        </span>
                        <span>
                          Item:{" "}
                          {review.listingId ? (
                            <Link
                              href={`/listings/${review.listingId}`}
                              className="font-medium text-primary hover:underline"
                            >
                              {review.listingTitle || "View listing"}
                            </Link>
                          ) : (
                            <span className="font-medium text-foreground/80">
                              {review.listingTitle || "Listing unavailable"}
                            </span>
                          )}
                        </span>
                        {review.orderNumber && <span>Order {review.orderNumber}</span>}
                      </p>

                      <p className="mt-3 rounded-xl border border-border bg-muted/30 px-3.5 py-3 text-sm leading-relaxed whitespace-pre-line text-foreground/90">
                        {review.comment || (
                          <span className="text-muted-foreground italic">
                            No written feedback — rating only.
                          </span>
                        )}
                      </p>
                    </div>
                  </div>

                  <div className="flex shrink-0 flex-wrap gap-2 lg:flex-col xl:flex-row">
                    {review.sellerId && (
                      <Link
                        href={`/browse-listings?sellerId=${review.sellerId}`}
                        className={`${secondaryButtonClass} h-9 px-3.5 text-xs`}
                      >
                        <Store className="size-3.5" aria-hidden="true" />
                        Shop listings
                      </Link>
                    )}
                    <button
                      type="button"
                      onClick={() => setToDelete(review)}
                      className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border border-destructive/30 bg-card px-3.5 text-xs font-medium text-destructive transition hover:bg-destructive/10"
                    >
                      <Trash2 className="size-3.5" aria-hidden="true" />
                      Delete
                    </button>
                  </div>
                </div>
              </article>
            ))}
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
        open={Boolean(toDelete)}
        title="Delete this review?"
        description={
          toDelete
            ? `The ${toDelete.rating}-star review${toDelete.listingTitle ? ` on "${toDelete.listingTitle}"` : ""} will be permanently removed, the seller's rating will be recalculated, and ${toDelete.reviewer?.name || "the reviewer"} will be notified.`
            : undefined
        }
        confirmLabel="Delete review"
        tone="danger"
        loading={deleting}
        onConfirm={() => void confirmDelete()}
        onCancel={() => {
          if (!deleting) setToDelete(null);
        }}
      />
    </div>
  );
}
