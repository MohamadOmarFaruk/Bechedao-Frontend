"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import {
  AlertTriangle,
  ArrowLeft,
  BadgeCheck,
  CalendarDays,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  CreditCard,
  Eye,
  Heart,
  ImageOff,
  Loader2,
  LockKeyhole,
  MapPin,
  PackageSearch,
  RefreshCw,
  ShieldCheck,
  ShoppingBag,
  ShoppingCart,
  Sparkles,
  Store,
  Tag,
  Truck,
} from "lucide-react";
import StatusBadge, { listingStatusBadge } from "@/components/StatusBadge";
import StarRating from "@/components/StarRating";
import ListingCard from "@/components/ListingCard";
import EmptyState from "@/components/EmptyState";
import { Skeleton } from "@/components/Skeleton";
import { useSession, type SessionUser } from "@/lib/auth-client";
import {
  ApiError,
  CONDITION_LABELS,
  api,
  errorMessage,
  formatDate,
  formatNumber,
  money,
  notifyCartUpdated,
  notifyWishlistUpdated,
  startCheckout,
  type ListingDetails,
  type Order,
  type Paged,
} from "@/lib/bechedaw";
import { cn } from "@/lib/utils";

export default function ListingDetailClient({ listingId }: { listingId: string }) {
  const router = useRouter();
  const { data: session } = useSession();
  const sessionUser = session?.user as SessionUser | undefined;

  const [listing, setListing] = useState<ListingDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<{ message: string; notFound: boolean } | null>(null);
  const [activeImage, setActiveImage] = useState(0);
  const [buying, setBuying] = useState(false);
  const [addingToCart, setAddingToCart] = useState(false);
  const [inCart, setInCart] = useState(false);
  const [wishlisted, setWishlisted] = useState(false);
  const [wishlistBusy, setWishlistBusy] = useState(false);
  const [reloadTick, setReloadTick] = useState(0);

  const load = useCallback(async () => {
    try {
      const res = await api<{ data: ListingDetails }>(`/api/listings/${listingId}`);
      setListing(res.data);
      setActiveImage(0);
      setLoadError(null);
    } catch (err) {
      const notFound = err instanceof ApiError && (err.status === 404 || err.status === 400);
      setLoadError({
        message: errorMessage(err, "Could not load this listing."),
        notFound,
      });
    } finally {
      setLoading(false);
    }
  }, [listingId]);

  useEffect(() => {
    setLoading(true);
    setListing(null);
    setLoadError(null);
    load();
  }, [load, reloadTick]);

  useEffect(() => {
    let cancelled = false;
    if (!session?.user) {
      setWishlisted(false);
      return;
    }
    api<{ ids?: string[] }>("/api/wishlist")
      .then((res) => {
        if (!cancelled) setWishlisted((res.ids || []).includes(listingId));
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [session?.user, listingId]);

  // Is this listing already reserved in the signed-in buyer's cart?
  useEffect(() => {
    let cancelled = false;
    if (!session?.user) {
      setInCart(false);
      return;
    }
    api<Paged<Order>>("/api/orders/my?status=pending&limit=50")
      .then((res) => {
        if (cancelled) return;
        setInCart(
          (res.data || []).some(
            (order) =>
              order.listingId === listingId &&
              order.status === "pending" &&
              order.paymentStatus === "unpaid",
          ),
        );
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [session?.user, listingId, reloadTick]);

  const addToCart = async () => {
    if (!listing || addingToCart) return;
    if (!session?.user) {
      toast("Sign in to add items to your cart.");
      router.push(`/login?next=${encodeURIComponent(`/listings/${listingId}`)}`);
      return;
    }
    setAddingToCart(true);
    try {
      await api<{ data: Order }>("/api/orders", {
        method: "POST",
        body: JSON.stringify({ listingId: listing.id }),
      });
      setInCart(true);
      notifyCartUpdated();
      toast.success("Added to cart. Pay from your cart whenever you are ready.");
    } catch (err) {
      if (err instanceof ApiError && err.code === "LISTING_RESERVED") {
        // The listing may already be reserved by this buyer's own cart item.
        try {
          const mine = await api<Paged<Order>>("/api/orders/my?status=pending&limit=50");
          const already = (mine.data || []).some(
            (order) =>
              order.listingId === listing.id &&
              order.status === "pending" &&
              order.paymentStatus === "unpaid",
          );
          if (already) {
            setInCart(true);
            notifyCartUpdated();
            toast("This item is already in your cart.");
          } else {
            toast.error("Someone else is currently checking out this item. Please try again later.");
          }
        } catch {
          toast.error("This item is already reserved by another order.");
        }
      } else if (err instanceof ApiError) {
        toast.error(err.message);
      } else {
        toast.error(errorMessage(err, "Could not add this item to your cart."));
      }
    } finally {
      setAddingToCart(false);
    }
  };

  const toggleWishlist = async () => {
    if (!session?.user) {
      toast("Sign in to save items to your wishlist.");
      router.push(`/login?next=${encodeURIComponent(`/listings/${listingId}`)}`);
      return;
    }
    setWishlistBusy(true);
    try {
      const res = await api<{ data: { wishlisted: boolean } }>(`/api/wishlist/${listingId}`, {
        method: wishlisted ? "DELETE" : "POST",
      });
      const nowSaved = res.data?.wishlisted ?? !wishlisted;
      setWishlisted(nowSaved);
      notifyWishlistUpdated();
      toast.success(nowSaved ? "Saved to your wishlist." : "Removed from your wishlist.");
    } catch (err) {
      toast.error(errorMessage(err, "Could not update your wishlist."));
    } finally {
      setWishlistBusy(false);
    }
  };

  const buyNow = async () => {
    if (!listing || buying) return;
    if (!session?.user) {
      toast("Sign in or create an account to buy this item.");
      router.push(`/login?next=${encodeURIComponent(`/listings/${listingId}`)}`);
      return;
    }
    setBuying(true);
    try {
      const res = await api<{ data: Order; message?: string }>("/api/orders", {
        method: "POST",
        body: JSON.stringify({ listingId: listing.id }),
      });
      await startCheckout(res.data.id);
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.code === "LISTING_RESERVED") {
          // If the reservation is this buyer's own cart item, send them to their cart to pay.
          try {
            const mine = await api<Paged<Order>>("/api/orders/my?status=pending&limit=50");
            const already = (mine.data || []).some(
              (order) =>
                order.listingId === listing.id &&
                order.status === "pending" &&
                order.paymentStatus === "unpaid",
            );
            if (already) {
              setInCart(true);
              notifyCartUpdated();
              toast("This item is already in your cart. Opening your cart to complete payment.");
              setBuying(false);
              router.push("/dashboard/user/cart");
              return;
            }
          } catch {
            // fall through to the generic reserved message
          }
          toast.error("Someone already has an active order for this listing. Try again later.");
        } else if (err.status === 409) {
          toast.error("This listing is no longer available.");
        } else {
          toast.error(err.message);
        }
      } else {
        toast.error(errorMessage(err, "Could not start checkout."));
      }
      setBuying(false);
    }
  };

  if (loading) {
    return (
      <div className="container-page py-8 lg:py-10">
        <Skeleton className="h-4 w-64" />
        <div className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)]">
          <div className="space-y-3">
            <Skeleton className="aspect-[4/3] w-full rounded-3xl" />
            <div className="flex gap-2">
              {Array.from({ length: 4 }).map((_, index) => (
                <Skeleton key={index} className="size-20 rounded-xl" />
              ))}
            </div>
          </div>
          <div className="space-y-4">
            <Skeleton className="h-5 w-24 rounded-full" />
            <Skeleton className="h-9 w-4/5" />
            <Skeleton className="h-9 w-40" />
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-12 w-full rounded-full" />
          </div>
        </div>
      </div>
    );
  }

  if (loadError || !listing) {
    return (
      <div className="container-page py-14">
        {loadError?.notFound ? (
          <EmptyState
            icon={PackageSearch}
            title="This listing isn't available"
            description="It may have been removed, sold, or is still awaiting review. Explore other live listings instead."
            action={
              <Link
                href="/browse-listings"
                className="inline-flex h-10 items-center gap-2 rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground"
              >
                Browse listings
              </Link>
            }
          />
        ) : (
          <EmptyState
            icon={AlertTriangle}
            title="We couldn't load this listing"
            description={loadError?.message || "Please try again."}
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
                <Link
                  href="/browse-listings"
                  className="inline-flex h-10 items-center rounded-full border border-border px-5 text-sm font-medium hover:bg-muted"
                >
                  Browse listings
                </Link>
              </div>
            }
          />
        )}
      </div>
    );
  }

  const images = listing.images?.length ? listing.images : [];
  const currentImage = images[Math.min(activeImage, images.length - 1)];
  const isLive = ["approved", "active"].includes(listing.status);
  const isSold = listing.status === "sold";
  const statusInfo = listingStatusBadge(listing.status);
  const isOwner = Boolean(sessionUser?.id && listing.sellerId && sessionUser.id === listing.sellerId);
  const isAdmin = sessionUser?.role === "admin";
  const sellerName = listing.seller?.businessName || listing.seller?.name || "Bechedaw seller";

  const buyLabel = buying
    ? "Opening Stripe Checkout…"
    : isSold
      ? "This item has been sold"
      : !isLive
        ? `Unavailable (${statusInfo.label.toLowerCase()})`
        : isOwner
          ? "This is your listing"
          : isAdmin
            ? "Admin accounts can't place orders"
            : `Buy now · ${money(listing.price)}`;

  const buyDisabled = buying || !isLive || isOwner || isAdmin;
  const canAddToCart = isLive && !isOwner && !isAdmin;

  return (
    <div className="container-page py-6 lg:py-10">
      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-sm text-muted-foreground">
        <Link href="/" className="hover:text-foreground">
          Home
        </Link>
        <span aria-hidden="true">/</span>
        <Link href="/browse-listings" className="hover:text-foreground">
          Browse listings
        </Link>
        {listing.category && (
          <>
            <span aria-hidden="true">/</span>
            <Link href={`/categories/${listing.category.id}`} className="hover:text-foreground">
              {listing.category.name}
            </Link>
          </>
        )}
        <span aria-hidden="true">/</span>
        <span className="max-w-[14rem] truncate text-foreground">{listing.title}</span>
      </nav>

      {!isLive && (
        <div className="mt-4 flex items-start gap-3 rounded-2xl border border-amber-600/25 bg-amber-500/12 p-4 text-sm text-amber-900 dark:text-amber-200">
          <ShieldCheck className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          <span>
            Preview: this listing is not visible to the public right now.{" "}
            {listing.rejectionReason
              ? `Reason: ${listing.rejectionReason}`
              : "Only you and admins can see this page."}
          </span>
        </div>
      )}

      <div className="mt-5 grid gap-8 lg:grid-cols-[minmax(0,1.08fr)_minmax(0,0.92fr)] lg:items-start">
        {/* Gallery */}
        <div className="space-y-3">
          <div className="relative aspect-[4/3] overflow-hidden rounded-3xl border border-border bg-secondary">
            {currentImage ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={currentImage}
                alt={`${listing.title} — photo ${activeImage + 1}`}
                className={cn("size-full object-cover", isSold && "opacity-80 grayscale-[25%]")}
              />
            ) : (
              <span className="flex size-full items-center justify-center text-muted-foreground">
                <ImageOff className="size-10" aria-hidden="true" />
              </span>
            )}

            <div className="absolute top-4 left-4 flex flex-wrap items-center gap-2">
              {listing.isFeatured && isLive && (
                <span className="inline-flex items-center gap-1.5 rounded-full bg-marigold px-3 py-1.5 text-xs font-bold tracking-wide text-[#1d1403] uppercase shadow-sm">
                  <Sparkles className="size-3.5" aria-hidden="true" />
                  Featured
                </span>
              )}
              <span className="rounded-full bg-black/55 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur-sm">
                {CONDITION_LABELS[listing.condition] || listing.condition}
              </span>
              {!isLive && <StatusBadge label={statusInfo.label} tone={statusInfo.tone} className="bg-card/95" />}
              {isSold && <StatusBadge label="Sold" tone="slate" className="bg-card/95" />}
            </div>

            {images.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={() => setActiveImage((index) => (index - 1 + images.length) % images.length)}
                  aria-label="Previous photo"
                  className="absolute top-1/2 left-3 inline-flex size-10 -translate-y-1/2 items-center justify-center rounded-full bg-card/90 text-foreground shadow-md backdrop-blur-sm transition hover:bg-card"
                >
                  <ChevronLeft className="size-5" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => setActiveImage((index) => (index + 1) % images.length)}
                  aria-label="Next photo"
                  className="absolute top-1/2 right-3 inline-flex size-10 -translate-y-1/2 items-center justify-center rounded-full bg-card/90 text-foreground shadow-md backdrop-blur-sm transition hover:bg-card"
                >
                  <ChevronRight className="size-5" aria-hidden="true" />
                </button>
                <span className="absolute right-4 bottom-4 rounded-full bg-black/55 px-2.5 py-1 text-xs font-medium text-white backdrop-blur-sm">
                  {activeImage + 1}/{images.length}
                </span>
              </>
            )}
          </div>

          {images.length > 1 && (
            <ul className="no-scrollbar flex gap-2.5 overflow-x-auto pb-1">
              {images.map((image, index) => (
                <li key={`${image}-${index}`}>
                  <button
                    type="button"
                    onClick={() => setActiveImage(index)}
                    aria-label={`View photo ${index + 1}`}
                    aria-current={index === activeImage}
                    className={cn(
                      "block size-20 shrink-0 overflow-hidden rounded-xl border-2 bg-secondary transition sm:size-24",
                      index === activeImage
                        ? "border-primary ring-2 ring-ring/25"
                        : "border-transparent opacity-75 hover:opacity-100",
                    )}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={image}
                      alt={`${listing.title} thumbnail ${index + 1}`}
                      className="size-full object-cover"
                      loading="lazy"
                    />
                  </button>
                </li>
              ))}
            </ul>
          )}

          {/* Description (desktop under gallery) */}
          <section className="card-surface mt-2 p-6">
            <h2 className="text-lg font-semibold text-foreground">Description</h2>
            <p className="mt-3 text-sm leading-relaxed whitespace-pre-line text-muted-foreground">
              {listing.description}
            </p>
            <dl className="mt-5 grid grid-cols-2 gap-4 border-t border-border pt-5 text-sm sm:grid-cols-3">
              <div>
                <dt className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                  Condition
                </dt>
                <dd className="mt-1 font-medium text-foreground">
                  {CONDITION_LABELS[listing.condition] || listing.condition}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                  Category
                </dt>
                <dd className="mt-1 font-medium text-foreground">
                  {listing.category ? (
                    <Link href={`/categories/${listing.category.id}`} className="hover:text-primary">
                      {listing.category.name}
                    </Link>
                  ) : (
                    "Uncategorised"
                  )}
                </dd>
              </div>
              <div>
                <dt className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                  Listed
                </dt>
                <dd className="mt-1 font-medium text-foreground">{formatDate(listing.createdAt)}</dd>
              </div>
            </dl>
          </section>
        </div>

        {/* Purchase panel */}
        <div className="space-y-5 lg:sticky lg:top-24">
          <div className="card-surface p-6">
            <div className="flex flex-wrap items-center gap-2">
              {listing.category && (
                <Link
                  href={`/categories/${listing.category.id}`}
                  className="inline-flex items-center gap-1.5 rounded-full bg-secondary px-3 py-1 text-xs font-semibold text-secondary-foreground transition hover:bg-accent hover:text-accent-foreground"
                >
                  <Tag className="size-3.5" aria-hidden="true" />
                  {listing.category.name}
                </Link>
              )}
              <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                <Eye className="size-3.5" aria-hidden="true" />
                {formatNumber(listing.views)} view{listing.views === 1 ? "" : "s"}
              </span>
            </div>

            <h1 className="mt-3 font-heading text-3xl leading-tight font-semibold text-foreground">
              {listing.title}
            </h1>

            <div className="mt-4 flex flex-wrap items-end justify-between gap-3">
              <p className="font-heading text-4xl leading-none font-semibold text-primary">
                {money(listing.price)}
              </p>
              <span className="inline-flex items-center gap-1.5 text-sm text-muted-foreground">
                <MapPin className="size-4" aria-hidden="true" />
                {listing.location}
              </span>
            </div>

            <div className="mt-6 space-y-2.5">
              <button
                type="button"
                onClick={buyNow}
                disabled={buyDisabled}
                className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground shadow-sm transition hover:bg-primary/90 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {buying ? (
                  <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                ) : (
                  <ShoppingBag className="size-4" aria-hidden="true" />
                )}
                {buyLabel}
              </button>

              {canAddToCart &&
                (inCart ? (
                  <Link
                    href="/dashboard/user/cart"
                    className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full border border-primary/30 bg-primary/5 px-6 text-sm font-semibold text-primary transition hover:border-primary/50 hover:bg-primary/10"
                  >
                    <ShoppingCart className="size-4" aria-hidden="true" />
                    In your cart — view cart
                  </Link>
                ) : (
                  <button
                    type="button"
                    onClick={() => void addToCart()}
                    disabled={addingToCart}
                    className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full border border-primary/30 bg-card px-6 text-sm font-semibold text-primary transition hover:border-primary/50 hover:bg-primary/5 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {addingToCart ? (
                      <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                    ) : (
                      <ShoppingCart className="size-4" aria-hidden="true" />
                    )}
                    {addingToCart ? "Adding to cart…" : "Add to cart"}
                  </button>
                ))}

              <button
                type="button"
                onClick={toggleWishlist}
                disabled={wishlistBusy}
                aria-pressed={wishlisted}
                className={cn(
                  "inline-flex h-11 w-full items-center justify-center gap-2 rounded-full border px-6 text-sm font-semibold transition disabled:opacity-60",
                  wishlisted
                    ? "border-red-500/30 bg-red-500/10 text-red-600 dark:text-red-300"
                    : "border-border bg-card text-foreground hover:border-primary/40 hover:bg-accent",
                )}
              >
                {wishlistBusy ? (
                  <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                ) : (
                  <Heart className={cn("size-4", wishlisted && "fill-current")} aria-hidden="true" />
                )}
                {wishlisted ? "Saved to wishlist" : "Add to wishlist"}
              </button>
            </div>

            {isOwner && (
              <Link
                href={`/dashboard/seller/listings/${listing.id}/edit`}
                className="mt-3 inline-flex w-full items-center justify-center text-sm font-semibold text-primary hover:underline"
              >
                Edit this listing in your dashboard →
              </Link>
            )}
            {isSold && !isOwner && (
              <Link
                href="/browse-listings"
                className="mt-3 inline-flex w-full items-center justify-center text-sm font-semibold text-primary hover:underline"
              >
                Find similar items in browse listings →
              </Link>
            )}

            <ul className="mt-6 space-y-2.5 border-t border-border pt-5 text-sm text-muted-foreground">
              <li className="flex items-start gap-2.5">
                <LockKeyhole className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
                Secure Stripe Checkout in BDT. The price is verified on our server.
              </li>
              <li className="flex items-start gap-2.5">
                <Truck className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
                Track your order from confirmed to shipped, then confirm delivery when it arrives.
              </li>
              <li className="flex items-start gap-2.5">
                <ShieldCheck className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
                Admin-reviewed listing. Refunds are processed by administrators via Stripe.
              </li>
            </ul>
          </div>

          {/* Seller card */}
          <div className="card-surface p-5">
            <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
              Sold by
            </p>
            <div className="mt-3 flex items-center gap-3">
              <span className="inline-flex size-12 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-secondary text-primary">
                {listing.seller?.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={listing.seller.image}
                    alt={sellerName}
                    className="size-full object-cover"
                  />
                ) : (
                  <Store className="size-5" aria-hidden="true" />
                )}
              </span>
              <div className="min-w-0 flex-1">
                <p className="flex items-center gap-1.5 truncate text-sm font-semibold text-foreground">
                  {sellerName}
                  <BadgeCheck className="size-4 shrink-0 text-primary" aria-hidden="true" />
                </p>
                {listing.seller?.businessName && listing.seller?.name && (
                  <p className="truncate text-xs text-muted-foreground">{listing.seller.name}</p>
                )}
              </div>
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
              <StarRating
                value={listing.sellerRating?.average || 0}
                count={listing.sellerRating?.count || 0}
                showValue
              />
              {listing.seller?.createdAt && (
                <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                  <CalendarDays className="size-3.5" aria-hidden="true" />
                  Joined {formatDate(listing.seller.createdAt)}
                </span>
              )}
            </div>

            {listing.sellerId && (
              <Link
                href={`/browse-listings?sellerId=${listing.sellerId}`}
                className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
              >
                View all listings from this seller →
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* Reviews */}
      <section className="mt-12">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs font-semibold tracking-[0.16em] text-marigold-strong uppercase">
              Verified purchases
            </p>
            <h2 className="mt-1.5 text-2xl font-semibold text-foreground">
              Buyer reviews{listing.reviews.length > 0 ? ` (${listing.reviews.length})` : ""}
            </h2>
          </div>
          {listing.sellerRating?.count > 0 && (
            <StarRating
              value={listing.sellerRating.average}
              count={listing.sellerRating.count}
              showValue
            />
          )}
        </div>

        {listing.reviews.length === 0 ? (
          <EmptyState
            className="mt-5"
            icon={CheckCircle2}
            title="No reviews for this item yet"
            description="Only buyers with a delivered order can leave a review. Once yours arrives, your feedback will help the next buyer."
          />
        ) : (
          <ul className="mt-6 grid gap-4 md:grid-cols-2">
            {listing.reviews.map((review) => (
              <li key={review.id} className="card-surface p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-2.5">
                    <span className="inline-flex size-9 items-center justify-center overflow-hidden rounded-full bg-secondary text-xs font-bold text-secondary-foreground">
                      {review.reviewer?.image ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={review.reviewer.image}
                          alt={review.reviewer.name}
                          className="size-full object-cover"
                        />
                      ) : (
                        (review.reviewer?.name || "B").slice(0, 1).toUpperCase()
                      )}
                    </span>
                    <span className="text-sm font-semibold text-foreground">
                      {review.reviewer?.name || "Bechedaw buyer"}
                    </span>
                  </span>
                  <span className="text-xs text-muted-foreground">{formatDate(review.createdAt)}</span>
                </div>
                <StarRating value={review.rating} className="mt-3" />
                {review.comment && (
                  <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">
                    {review.comment}
                  </p>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Related */}
      {listing.related.length > 0 && (
        <section className="mt-14">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-xs font-semibold tracking-[0.16em] text-marigold-strong uppercase">
                You might also like
              </p>
              <h2 className="mt-1.5 text-2xl font-semibold text-foreground">Related listings</h2>
            </div>
            <Link
              href={listing.category ? `/browse-listings?category=${listing.category.id}` : "/browse-listings"}
              className="text-sm font-semibold text-primary hover:underline"
            >
              See more →
            </Link>
          </div>
          <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {listing.related.slice(0, 4).map((item) => (
              <ListingCard key={item.id} listing={item} />
            ))}
          </div>
        </section>
      )}

      <div className="mt-12 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-6 text-sm text-muted-foreground">
        <Link
          href="/browse-listings"
          className="inline-flex items-center gap-1.5 font-medium hover:text-foreground"
        >
          <ArrowLeft className="size-4" aria-hidden="true" />
          Back to all listings
        </Link>
        <span className="inline-flex items-center gap-1.5">
          <CreditCard className="size-4" aria-hidden="true" />
          Payments powered by Stripe · Prices in BDT
        </span>
      </div>
    </div>
  );
}
