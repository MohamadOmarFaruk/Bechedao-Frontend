"use client";

import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import toast from "react-hot-toast";
import {
  AlertTriangle,
  Filter,
  MapPin,
  RefreshCw,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import ListingCard from "@/components/ListingCard";
import EmptyState from "@/components/EmptyState";
import Pagination from "@/components/Pagination";
import AskAssistantButton from "@/components/AskAssistantButton";
import { ListingGridSkeleton } from "@/components/Skeleton";
import { useSession } from "@/lib/auth-client";
import {
  CONDITION_LABELS,
  DHAKA_LOCATIONS,
  LISTING_CONDITIONS,
  api,
  errorMessage,
  notifyWishlistUpdated,
  type Category,
  type Listing,
  type Paged,
} from "@/lib/bechedaw";
import { inputClass, selectClass } from "@/components/form-styles";
import { cn } from "@/lib/utils";

const SORT_OPTIONS = [
  { value: "newest", label: "Newest first" },
  { value: "price_asc", label: "Price: low to high" },
  { value: "price_desc", label: "Price: high to low" },
  { value: "popularity", label: "Most viewed" },
];

const PAGE_SIZE = 12;

export default function BrowseClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const queryString = searchParams.toString();
  const { data: session } = useSession();

  const [categories, setCategories] = useState<Category[]>([]);
  const [listings, setListings] = useState<Listing[]>([]);
  const [pagination, setPagination] = useState({ page: 1, limit: PAGE_SIZE, total: 0, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [reloadTick, setReloadTick] = useState(0);

  const [searchInput, setSearchInput] = useState(searchParams.get("search") || "");
  const [minPriceInput, setMinPriceInput] = useState(searchParams.get("minPrice") || "");
  const [maxPriceInput, setMaxPriceInput] = useState(searchParams.get("maxPrice") || "");

  const [wishlistIds, setWishlistIds] = useState<Set<string>>(new Set());

  const appliedSearch = searchParams.get("search") || "";
  const appliedMin = searchParams.get("minPrice") || "";
  const appliedMax = searchParams.get("maxPrice") || "";
  const category = searchParams.get("category") || "";
  const condition = searchParams.get("condition") || "";
  const location = searchParams.get("location") || "";
  const sort = searchParams.get("sort") || "newest";
  const sellerId = searchParams.get("sellerId") || "";
  const page = Math.max(1, Number.parseInt(searchParams.get("page") || "1", 10) || 1);

  useEffect(() => {
    setSearchInput(appliedSearch);
  }, [appliedSearch]);
  useEffect(() => {
    setMinPriceInput(appliedMin);
  }, [appliedMin]);
  useEffect(() => {
    setMaxPriceInput(appliedMax);
  }, [appliedMax]);

  useEffect(() => {
    let cancelled = false;
    api<{ data: Category[] }>("/api/categories")
      .then((res) => {
        if (!cancelled) setCategories(res.data || []);
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;
    if (!session?.user) {
      setWishlistIds(new Set());
      return;
    }
    api<{ ids?: string[] }>("/api/wishlist")
      .then((res) => {
        if (!cancelled) setWishlistIds(new Set(res.ids || []));
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [session?.user]);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError(null);
    const params = new URLSearchParams(searchParams.toString());
    params.set("limit", String(PAGE_SIZE));
    api<Paged<Listing>>(`/api/listings?${params.toString()}`, { signal: controller.signal })
      .then((res) => {
        if (controller.signal.aborted) return;
        setListings(res.data || []);
        setPagination(
          res.pagination || { page, limit: PAGE_SIZE, total: 0, totalPages: 1 },
        );
      })
      .catch((err) => {
        if (controller.signal.aborted) return;
        setError(errorMessage(err, "Could not load listings."));
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });
    return () => controller.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [queryString, reloadTick]);

  const updateParams = useCallback(
    (patch: Record<string, string | null>, resetPage = true) => {
      const next = new URLSearchParams(searchParams.toString());
      for (const [key, value] of Object.entries(patch)) {
        if (value === null || value === "") next.delete(key);
        else next.set(key, value);
      }
      if (resetPage) next.delete("page");
      const qs = next.toString();
      router.push(qs ? `/browse-listings?${qs}` : "/browse-listings", { scroll: false });
    },
    [router, searchParams],
  );

  const submitFilters = (event: FormEvent) => {
    event.preventDefault();
    updateParams({
      search: searchInput.trim() || null,
      minPrice: minPriceInput.trim() || null,
      maxPrice: maxPriceInput.trim() || null,
    });
  };

  const clearAll = () => {
    setSearchInput("");
    setMinPriceInput("");
    setMaxPriceInput("");
    router.push("/browse-listings", { scroll: false });
  };

  const toggleWishlist = async (listing: Listing) => {
    if (!session?.user) {
      toast("Sign in to save items to your wishlist.");
      router.push(`/login?next=${encodeURIComponent("/browse-listings")}`);
      return;
    }
    const saved = wishlistIds.has(listing.id);
    try {
      const res = await api<{ data: { wishlisted: boolean } }>(`/api/wishlist/${listing.id}`, {
        method: saved ? "DELETE" : "POST",
      });
      const nowSaved = res.data?.wishlisted ?? !saved;
      setWishlistIds((prev) => {
        const next = new Set(prev);
        if (nowSaved) next.add(listing.id);
        else next.delete(listing.id);
        return next;
      });
      notifyWishlistUpdated();
      toast.success(nowSaved ? "Saved to your wishlist." : "Removed from your wishlist.");
    } catch (err) {
      toast.error(errorMessage(err, "Could not update your wishlist."));
    }
  };

  const activeChips = useMemo(() => {
    const chips: { key: string; label: string }[] = [];
    if (appliedSearch) chips.push({ key: "search", label: `“${appliedSearch}”` });
    if (category) {
      const match = categories.find((item) => item.id === category);
      chips.push({ key: "category", label: match?.name || "Category" });
    }
    if (condition) chips.push({ key: "condition", label: CONDITION_LABELS[condition] || condition });
    if (location) chips.push({ key: "location", label: location });
    if (sellerId) chips.push({ key: "sellerId", label: "Specific seller" });
    if (appliedMin || appliedMax) {
      const format = (value: string) => (value ? `৳${Number(value).toLocaleString("en-US")}` : "");
      chips.push({
        key: "price",
        label:
          appliedMin && appliedMax
            ? `${format(appliedMin)} – ${format(appliedMax)}`
            : appliedMin
              ? `From ${format(appliedMin)}`
              : `Up to ${format(appliedMax)}`,
      });
    }
    return chips;
  }, [appliedSearch, category, condition, location, sellerId, appliedMin, appliedMax, categories]);

  const removeChip = (key: string) => {
    if (key === "price") {
      setMinPriceInput("");
      setMaxPriceInput("");
      updateParams({ minPrice: null, maxPrice: null });
      return;
    }
    if (key === "search") setSearchInput("");
    updateParams({ [key]: null });
  };

  const from = pagination.total === 0 ? 0 : (pagination.page - 1) * pagination.limit + 1;
  const to = Math.min(pagination.total, pagination.page * pagination.limit);

  return (
    <div className="container-page py-8 lg:py-10">
      <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-xs font-semibold tracking-[0.16em] text-marigold-strong uppercase">
            Marketplace
          </p>
          <h1 className="mt-2 font-heading text-3xl font-semibold text-foreground sm:text-4xl">
            Browse pre-owned listings
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
            Every item here has been approved by a Bechedaw admin. Filter by category, condition,
            area and budget to find something worth keeping.
          </p>
        </div>
        <AskAssistantButton variant="outline" label="Can't find it? Ask the assistant" className="shrink-0" />
      </div>

      {/* Filters */}
      <form
        onSubmit={submitFilters}
        className="card-surface mt-7 space-y-4 p-4 sm:p-5"
        role="search"
        aria-label="Filter listings"
      >
        <div className="flex flex-col gap-2 sm:flex-row">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <label htmlFor="browse-search" className="sr-only">
              Search listings
            </label>
            <input
              id="browse-search"
              type="search"
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              placeholder="Search by title or description — e.g. iPhone, study desk, bicycle…"
              className={`${inputClass} h-11 pl-10`}
            />
          </div>
          <button
            type="submit"
            className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-primary px-5 text-sm font-semibold text-primary-foreground transition hover:bg-primary/90"
          >
            <Search className="size-4" aria-hidden="true" />
            Search
          </button>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label htmlFor="browse-category" className="mb-1.5 block text-xs font-semibold text-muted-foreground">
              Category
            </label>
            <select
              id="browse-category"
              value={category}
              onChange={(event) => updateParams({ category: event.target.value || null })}
              className={selectClass}
            >
              <option value="">All categories</option>
              {categories.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="browse-condition" className="mb-1.5 block text-xs font-semibold text-muted-foreground">
              Condition
            </label>
            <select
              id="browse-condition"
              value={condition}
              onChange={(event) => updateParams({ condition: event.target.value || null })}
              className={selectClass}
            >
              <option value="">Any condition</option>
              {LISTING_CONDITIONS.map((item) => (
                <option key={item} value={item}>
                  {CONDITION_LABELS[item]}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="browse-location" className="mb-1.5 block text-xs font-semibold text-muted-foreground">
              Location
            </label>
            <select
              id="browse-location"
              value={location}
              onChange={(event) => updateParams({ location: event.target.value || null })}
              className={selectClass}
            >
              <option value="">Anywhere in Bangladesh</option>
              {DHAKA_LOCATIONS.map((place) => (
                <option key={place} value={place}>
                  {place}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="browse-sort" className="mb-1.5 block text-xs font-semibold text-muted-foreground">
              Sort by
            </label>
            <select
              id="browse-sort"
              value={sort}
              onChange={(event) =>
                updateParams({ sort: event.target.value === "newest" ? null : event.target.value })
              }
              className={selectClass}
            >
              {SORT_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
          <div>
            <label htmlFor="browse-min" className="mb-1.5 block text-xs font-semibold text-muted-foreground">
              Minimum price (BDT)
            </label>
            <input
              id="browse-min"
              type="number"
              min={0}
              step="1"
              inputMode="numeric"
              value={minPriceInput}
              onChange={(event) => setMinPriceInput(event.target.value)}
              placeholder="e.g. 1000"
              className={inputClass}
            />
          </div>
          <div>
            <label htmlFor="browse-max" className="mb-1.5 block text-xs font-semibold text-muted-foreground">
              Maximum price (BDT)
            </label>
            <input
              id="browse-max"
              type="number"
              min={0}
              step="1"
              inputMode="numeric"
              value={maxPriceInput}
              onChange={(event) => setMaxPriceInput(event.target.value)}
              placeholder="e.g. 50000"
              className={inputClass}
            />
          </div>
          <button
            type="submit"
            className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-border bg-card px-5 text-sm font-semibold text-foreground transition hover:border-primary/40 hover:bg-accent"
          >
            <SlidersHorizontal className="size-4" aria-hidden="true" />
            Apply price
          </button>
        </div>

        {(activeChips.length > 0 || sellerId) && (
          <div className="flex flex-wrap items-center gap-2 border-t border-border pt-4">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted-foreground">
              <Filter className="size-3.5" aria-hidden="true" />
              Active filters:
            </span>
            {activeChips.map((chip) => (
              <button
                key={chip.key}
                type="button"
                onClick={() => removeChip(chip.key)}
                className="inline-flex items-center gap-1.5 rounded-full border border-primary/25 bg-accent px-3 py-1 text-xs font-medium text-accent-foreground transition hover:border-destructive/40 hover:text-destructive"
              >
                {chip.label}
                <X className="size-3.5" aria-hidden="true" />
              </button>
            ))}
            <button
              type="button"
              onClick={clearAll}
              className="ml-auto text-xs font-semibold text-primary hover:underline"
            >
              Clear all
            </button>
          </div>
        )}
      </form>

      {/* Results */}
      <div className="mt-7 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground" aria-live="polite">
          {loading
            ? "Loading listings…"
            : pagination.total === 0
              ? "No listings found"
              : `Showing ${from}–${to} of ${pagination.total} listing${pagination.total === 1 ? "" : "s"}`}
        </p>
        {sellerId && (
          <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
            <MapPin className="size-3.5" aria-hidden="true" />
            Showing listings from one seller
          </span>
        )}
      </div>

      <div className="mt-4">
        {loading ? (
          <ListingGridSkeleton count={8} />
        ) : error ? (
          <EmptyState
            icon={AlertTriangle}
            title="We couldn't load listings"
            description={error}
            action={
              <div className="flex flex-wrap justify-center gap-2">
                <button
                  type="button"
                  onClick={() => setReloadTick((tick) => tick + 1)}
                  className="inline-flex h-10 items-center gap-2 rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground"
                >
                  <RefreshCw className="size-4" aria-hidden="true" />
                  Try again
                </button>
                <button
                  type="button"
                  onClick={clearAll}
                  className="inline-flex h-10 items-center rounded-full border border-border px-5 text-sm font-medium text-foreground hover:bg-muted"
                >
                  Clear filters
                </button>
              </div>
            }
          />
        ) : listings.length === 0 ? (
          <EmptyState
            icon={Search}
            title="No listings match those filters"
            description={
              activeChips.length > 0
                ? "Try removing a filter or widening your price range. You can also ask the Bechedaw Assistant to look for something similar."
                : "Nothing is live in the marketplace just yet. Check back soon — or be the first to list something."
            }
            action={
              <div className="flex flex-wrap justify-center gap-2">
                {activeChips.length > 0 && (
                  <button
                    type="button"
                    onClick={clearAll}
                    className="inline-flex h-10 items-center rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground"
                  >
                    Clear all filters
                  </button>
                )}
                <AskAssistantButton variant="outline" label="Ask the assistant" />
              </div>
            }
          />
        ) : (
          <div className={cn("grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4")}>
            {listings.map((listing) => (
              <ListingCard
                key={listing.id}
                listing={listing}
                wishlisted={wishlistIds.has(listing.id)}
                onToggleWishlist={toggleWishlist}
              />
            ))}
          </div>
        )}
      </div>

      {!loading && !error && listings.length > 0 && (
        <Pagination
          className="mt-10"
          page={pagination.page}
          totalPages={pagination.totalPages}
          total={pagination.total}
          onPageChange={(nextPage) => {
            updateParams({ page: nextPage > 1 ? String(nextPage) : null }, false);
            window.scrollTo({ top: 0, behavior: "smooth" });
          }}
        />
      )}

      {!loading && !error && listings.length > 0 && (
        <p className="mt-8 text-center text-sm text-muted-foreground">
          Looking for something specific?{" "}
          <Link href="/categories" className="font-semibold text-primary hover:underline">
            Browse by category
          </Link>{" "}
          or{" "}
          <button
            type="button"
            onClick={() => window.dispatchEvent(new CustomEvent("bechedaw:assistant-open"))}
            className="font-semibold text-primary hover:underline"
          >
            ask the Bechedaw Assistant
          </button>
          .
        </p>
      )}
    </div>
  );
}
