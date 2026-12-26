"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import {
  AlertTriangle,
  ExternalLink,
  Eye,
  ImageOff,
  Pencil,
  PlusCircle,
  Search,
  Trash2,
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
  type Listing,
  type Paged,
} from "@/lib/bechedaw";
import { inputClass, primaryButtonClass, secondaryButtonClass } from "@/components/form-styles";

const STATUS_TABS = [
  { value: "", label: "All" },
  { value: "pending", label: "Pending" },
  { value: "approved", label: "Live" },
  { value: "rejected", label: "Rejected" },
  { value: "sold", label: "Sold" },
];

export default function SellerListingsPage() {
  const [status, setStatus] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [data, setData] = useState<Paged<Listing> | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [toDelete, setToDelete] = useState<Listing | null>(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({ page: String(page), limit: "8" });
      if (status) params.set("status", status);
      if (search) params.set("search", search);
      const res = await api<Paged<Listing>>(`/api/listings/my?${params.toString()}`);
      // If the current page became empty after a delete, step back a page.
      if (res.data.length === 0 && res.pagination.totalPages > 0 && page > res.pagination.totalPages) {
        setPage(res.pagination.totalPages);
        return;
      }
      setData(res);
    } catch (err) {
      setError(errorMessage(err, "Could not load your listings."));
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

  const confirmDelete = async () => {
    if (!toDelete) return;
    setDeleting(true);
    try {
      await api(`/api/listings/${toDelete.id}`, { method: "DELETE" });
      toast.success("Listing deleted.");
      setToDelete(null);
      await load();
    } catch (err) {
      toast.error(errorMessage(err, "Could not delete this listing."));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div>
      <PageHeader
        eyebrow="Seller dashboard"
        title="My listings"
        description="Manage the items in your shop. New and edited listings go to an admin for review before going live."
        actions={
          <Link href="/dashboard/seller/listings/create" className={primaryButtonClass}>
            <PlusCircle className="size-4" aria-hidden="true" />
            Add listing
          </Link>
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
        <form onSubmit={submitSearch} className="flex w-full gap-2 lg:w-72" role="search">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <input
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              placeholder="Search your listings…"
              aria-label="Search your listings"
              maxLength={100}
              className={`${inputClass} h-9 pl-9 text-xs`}
            />
          </div>
          <button type="submit" className={`${secondaryButtonClass} h-9 px-3.5 text-xs`}>
            Search
          </button>
        </form>
      </div>

      {loading && !data ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="card-surface flex items-center gap-4 p-4">
              <Skeleton className="size-20 shrink-0 rounded-xl" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-4 w-48" />
                <Skeleton className="h-5 w-72 max-w-full" />
                <Skeleton className="h-3 w-40" />
              </div>
            </div>
          ))}
        </div>
      ) : error && !data ? (
        <LoadError message={error} onRetry={() => void load()} />
      ) : data && data.data.length === 0 ? (
        <EmptyState
          icon={PlusCircle}
          title={search || status ? "No listings match these filters" : "Your shop has no listings yet"}
          description={
            search || status
              ? "Try clearing the search or status filter to see the rest of your listings."
              : "Add your first pre-owned item — clear photos, an honest condition and a fair BDT price go a long way."
          }
          action={
            search || status ? (
              <button
                type="button"
                onClick={() => {
                  setStatus("");
                  setSearch("");
                  setSearchInput("");
                  setPage(1);
                }}
                className={secondaryButtonClass}
              >
                Clear filters
              </button>
            ) : (
              <Link href="/dashboard/seller/listings/create" className={primaryButtonClass}>
                <PlusCircle className="size-4" aria-hidden="true" />
                Add your first listing
              </Link>
            )
          }
        />
      ) : data ? (
        <>
          <div className={`space-y-3 transition-opacity ${loading ? "opacity-60" : ""}`}>
            {data.data.map((listing) => {
              const badge = listingStatusBadge(listing.status);
              const image = listing.images?.[0];
              return (
                <article key={listing.id} className="card-surface p-4 sm:p-5">
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
                    <Link
                      href={`/listings/${listing.id}`}
                      className="relative block size-24 shrink-0 overflow-hidden rounded-xl bg-secondary"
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
                        {listing.isFeatured && ["approved", "active"].includes(listing.status) && (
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
                            {listing.rejectionReason} — edit the listing to resubmit it for review.
                          </span>
                        </p>
                      )}
                    </div>

                    <div className="flex shrink-0 flex-wrap gap-2">
                      <Link
                        href={`/dashboard/seller/listings/${listing.id}/edit`}
                        className={`${secondaryButtonClass} h-9 px-3.5 text-xs`}
                      >
                        <Pencil className="size-3.5" aria-hidden="true" />
                        Edit
                      </Link>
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
                        className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border border-destructive/30 bg-card px-3.5 text-xs font-medium text-destructive transition hover:bg-destructive/10"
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

      <ConfirmDialog
        open={Boolean(toDelete)}
        title="Delete this listing?"
        description={
          toDelete
            ? `"${toDelete.title}" will be permanently removed from Bechedaw and from buyers' wishlists. Listings with an active order can't be deleted.`
            : undefined
        }
        confirmLabel="Delete listing"
        loading={deleting}
        onConfirm={() => void confirmDelete()}
        onCancel={() => {
          if (!deleting) setToDelete(null);
        }}
      />
    </div>
  );
}
