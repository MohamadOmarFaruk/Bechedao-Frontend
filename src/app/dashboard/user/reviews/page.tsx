"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { CheckCircle2, ImageOff, MessageSquareText, Star } from "lucide-react";
import EmptyState from "@/components/EmptyState";
import LoadError from "@/components/dashboard/LoadError";
import Pagination from "@/components/Pagination";
import PageHeader from "@/components/PageHeader";
import ReviewForm from "@/components/dashboard/ReviewForm";
import StarRating from "@/components/StarRating";
import { Skeleton } from "@/components/Skeleton";
import {
  api,
  errorMessage,
  formatDate,
  type Order,
  type Paged,
  type Review,
} from "@/lib/bechedaw";
import { primaryButtonClass } from "@/components/form-styles";

export default function UserReviewsPage() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState<Order[]>([]);
  const [reviews, setReviews] = useState<Paged<Review> | null>(null);
  const [reviewsLoading, setReviewsLoading] = useState(false);

  const loadPending = useCallback(async () => {
    const [ordersRes, allReviews] = await Promise.all([
      api<Paged<Order>>("/api/orders/my?status=delivered&limit=50"),
      api<Paged<Review>>("/api/reviews/my?limit=50"),
    ]);
    const reviewed = new Set(
      allReviews.data.map((review) => review.orderId).filter((id): id is string => Boolean(id)),
    );
    setPending(ordersRes.data.filter((order) => !reviewed.has(order.id)));
  }, []);

  const loadReviews = useCallback(async (targetPage: number) => {
    setReviewsLoading(true);
    try {
      const res = await api<Paged<Review>>(`/api/reviews/my?page=${targetPage}&limit=5`);
      setReviews(res);
    } finally {
      setReviewsLoading(false);
    }
  }, []);

  const loadAll = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      await Promise.all([loadPending(), loadReviews(1)]);
    } catch (err) {
      setError(errorMessage(err, "Could not load your reviews."));
    } finally {
      setLoading(false);
    }
  }, [loadPending, loadReviews]);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  const afterSubmit = async () => {
    try {
      await Promise.all([loadPending(), loadReviews(1)]);
    } catch {
      // The review itself was saved; a refresh failure should not look like a failed submit.
      window.location.reload();
    }
  };

  return (
    <div>
      <PageHeader
        eyebrow="Buyer dashboard"
        title="My reviews"
        description="Share honest feedback on delivered orders. One review per order — your rating helps sellers and future buyers."
        actions={
          <Link href="/dashboard/user/orders" className={primaryButtonClass}>
            View my orders
          </Link>
        }
      />

      {loading && !reviews ? (
        <div className="space-y-6">
          <div className="card-surface space-y-4 p-6">
            <Skeleton className="h-5 w-52" />
            <div className="flex gap-4">
              <Skeleton className="size-20 rounded-xl" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-4 w-64 max-w-full" />
                <Skeleton className="h-10 w-44" />
                <Skeleton className="h-20 w-full" />
              </div>
            </div>
          </div>
          <div className="card-surface h-40 animate-pulse" />
        </div>
      ) : error && !reviews ? (
        <LoadError message={error} onRetry={() => void loadAll()} />
      ) : (
        <div className="space-y-8">
          <section>
            <div className="mb-4">
              <h2 className="text-lg font-semibold text-foreground">Awaiting your review</h2>
              <p className="mt-0.5 text-sm text-muted-foreground">
                Delivered orders you haven&apos;t reviewed yet.
              </p>
            </div>

            {pending.length === 0 ? (
              <div className="flex items-start gap-3 rounded-2xl border border-dashed border-border bg-card/60 p-5">
                <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-primary" aria-hidden="true" />
                <div className="text-sm">
                  <p className="font-medium text-foreground">You&apos;re all caught up</p>
                  <p className="mt-0.5 leading-relaxed text-muted-foreground">
                    There are no delivered orders waiting for a review. Once a seller&apos;s order
                    is marked delivered, you&apos;ll be able to rate it here or from the order page.
                  </p>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                {pending.map((order) => (
                  <article key={order.id} className="card-surface p-5 sm:p-6">
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
                      <span className="relative block size-20 shrink-0 overflow-hidden rounded-xl bg-secondary">
                        {order.listing?.image ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={order.listing.image}
                            alt={order.listing.title || ""}
                            className="size-full object-cover"
                            loading="lazy"
                          />
                        ) : (
                          <span className="flex size-full items-center justify-center text-muted-foreground">
                            <ImageOff className="size-5" aria-hidden="true" />
                          </span>
                        )}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                          {order.orderNumber} · Delivered {formatDate(order.deliveredAt)}
                        </p>
                        <h3 className="mt-1 text-base font-semibold text-foreground">
                          {order.listing?.title || "Listing"}
                        </h3>
                        <p className="mt-0.5 text-sm text-muted-foreground">
                          Sold by{" "}
                          {order.seller?.businessName || order.seller?.name || "Bechedaw seller"}
                        </p>
                        <div className="mt-4">
                          <ReviewForm
                            orderId={order.id}
                            orderNumber={order.orderNumber}
                            listingTitle={order.listing?.title}
                            onSubmitted={afterSubmit}
                          />
                        </div>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>

          <section>
            <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
              <div>
                <h2 className="text-lg font-semibold text-foreground">Reviews you&apos;ve written</h2>
                <p className="mt-0.5 text-sm text-muted-foreground">
                  {reviews?.pagination.total ?? 0} review
                  {(reviews?.pagination.total ?? 0) === 1 ? "" : "s"} published.
                </p>
              </div>
            </div>

            {reviews && reviews.data.length === 0 ? (
              <EmptyState
                icon={MessageSquareText}
                title="No reviews written yet"
                description="Once you review a delivered order, it will appear here."
              />
            ) : reviews ? (
              <>
                <div
                  className={`space-y-3 transition-opacity ${reviewsLoading ? "opacity-60" : ""}`}
                >
                  {reviews.data.map((review) => (
                    <article key={review.id} className="card-surface p-5">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="min-w-0">
                          <h3 className="text-base font-semibold text-foreground">
                            {review.listingId ? (
                              <Link
                                href={`/listings/${review.listingId}`}
                                className="hover:text-primary"
                              >
                                {review.listingTitle || "Listing"}
                              </Link>
                            ) : (
                              review.listingTitle || "Listing"
                            )}
                          </h3>
                          <p className="mt-0.5 text-xs text-muted-foreground">
                            {review.orderNumber} ·{" "}
                            {review.seller?.businessName || review.seller?.name || "Seller"} ·{" "}
                            {formatDate(review.createdAt)}
                          </p>
                        </div>
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-marigold/15 px-2.5 py-1 text-xs font-semibold text-marigold-strong">
                          <Star className="size-3.5 fill-current" aria-hidden="true" />
                          {review.rating}/5
                        </span>
                      </div>
                      <div className="mt-2">
                        <StarRating value={review.rating} size="sm" />
                      </div>
                      <p className="mt-3 text-sm leading-relaxed text-foreground/85">
                        {review.comment || (
                          <span className="text-muted-foreground italic">
                            No written comment was left with this rating.
                          </span>
                        )}
                      </p>
                    </article>
                  ))}
                </div>
                {reviews.pagination.totalPages > 1 && (
                  <Pagination
                    className="mt-5"
                    page={reviews.pagination.page}
                    totalPages={reviews.pagination.totalPages}
                    total={reviews.pagination.total}
                    onPageChange={(next) => {
                      void loadReviews(next).catch(() => undefined);
                    }}
                  />
                )}
              </>
            ) : null}
          </section>
        </div>
      )}
    </div>
  );
}
