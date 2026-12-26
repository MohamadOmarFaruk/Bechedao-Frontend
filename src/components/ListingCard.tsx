"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { Heart, ImageOff, Loader2, MapPin, ShoppingCart, Sparkles } from "lucide-react";
import { useSession } from "@/lib/auth-client";
import type { Listing, Order, Paged } from "@/lib/bechedaw";
import {
  ApiError,
  CONDITION_LABELS,
  api,
  errorMessage,
  money,
  notifyCartUpdated,
} from "@/lib/bechedaw";
import { cn } from "@/lib/utils";
import StatusBadge, { listingStatusBadge } from "@/components/StatusBadge";

export default function ListingCard({
  listing,
  showStatus = false,
  wishlisted = false,
  onToggleWishlist,
  className,
}: {
  listing: Listing;
  showStatus?: boolean;
  wishlisted?: boolean;
  onToggleWishlist?: (listing: Listing) => void;
  className?: string;
}) {
  const image = listing.images?.[0];
  const isLive = ["approved", "active"].includes(listing.status);
  const statusInfo = listingStatusBadge(listing.status);
  const isSold = listing.status === "sold";

  const router = useRouter();
  const { data: session } = useSession();
  const userId = session?.user?.id;
  const [addingToCart, setAddingToCart] = useState(false);

  const addToCart = async () => {
    if (addingToCart) return;
    if (!userId) {
      toast("Sign in to add items to your cart.");
      router.push(`/login?next=${encodeURIComponent(`/listings/${listing.id}`)}`);
      return;
    }
    setAddingToCart(true);
    try {
      await api<{ data: Order }>("/api/orders", {
        method: "POST",
        body: JSON.stringify({ listingId: listing.id }),
      });
      notifyCartUpdated();
      toast.success("Added to cart. Pay from your cart whenever you are ready.");
    } catch (err) {
      if (err instanceof ApiError && err.code === "LISTING_RESERVED") {
        // The listing may already be reserved by this buyer's own cart item.
        try {
          const mine = await api<Paged<Order>>("/api/orders/my?status=pending&limit=50");
          const already = (mine.data || []).some(
            (order) => order.listingId === listing.id && order.paymentStatus === "unpaid",
          );
          if (already) {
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

  return (
    <article
      className={cn(
        "group card-surface relative flex flex-col overflow-hidden transition duration-300 hover:-translate-y-1 hover:shadow-[0_18px_40px_-24px_rgba(15,59,44,0.45)]",
        className,
      )}
    >
      <Link
        href={`/listings/${listing.id}`}
        className="relative block aspect-[4/3] overflow-hidden bg-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        aria-label={listing.title}
      >
        {image ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={image}
            alt={listing.title}
            loading="lazy"
            className={cn(
              "size-full object-cover transition duration-500 group-hover:scale-[1.04]",
              isSold && "opacity-70 grayscale-[35%]",
            )}
          />
        ) : (
          <span className="flex size-full items-center justify-center text-muted-foreground">
            <ImageOff className="size-8" aria-hidden="true" />
          </span>
        )}

        <div className="absolute top-3 left-3 flex flex-wrap items-center gap-1.5">
          {listing.isFeatured && isLive && (
            <span className="inline-flex items-center gap-1 rounded-full bg-marigold px-2.5 py-1 text-[0.68rem] font-bold tracking-wide text-[#1d1403] uppercase shadow-sm">
              <Sparkles className="size-3" aria-hidden="true" />
              Featured
            </span>
          )}
          {isSold && <StatusBadge label="Sold" tone="slate" className="bg-card/90" />}
          {showStatus && !isSold && !isLive && (
            <StatusBadge label={statusInfo.label} tone={statusInfo.tone} className="bg-card/90" />
          )}
        </div>

        <span className="absolute bottom-3 left-3 rounded-full bg-black/55 px-2.5 py-1 text-[0.68rem] font-semibold text-white backdrop-blur-sm">
          {CONDITION_LABELS[listing.condition] || listing.condition}
        </span>
      </Link>

      {onToggleWishlist && (
        <button
          type="button"
          onClick={() => onToggleWishlist(listing)}
          aria-label={wishlisted ? "Remove from wishlist" : "Add to wishlist"}
          aria-pressed={wishlisted}
          className={cn(
            "absolute top-3 right-3 inline-flex size-9 items-center justify-center rounded-full border shadow-sm backdrop-blur-sm transition hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
            wishlisted
              ? "border-red-500/30 bg-card text-red-500"
              : "border-white/40 bg-card/85 text-foreground hover:text-red-500",
          )}
        >
          <Heart className={cn("size-4", wishlisted && "fill-red-500")} aria-hidden="true" />
        </button>
      )}

      <div className="flex flex-1 flex-col gap-1.5 p-4">
        <div className="flex items-center justify-between gap-2 text-[0.7rem] font-semibold tracking-wide text-muted-foreground uppercase">
          <span className="truncate">{listing.category?.name || "Uncategorised"}</span>
          <span className="inline-flex shrink-0 items-center gap-0.5">
            <MapPin className="size-3" aria-hidden="true" />
            <span className="max-w-[8.5rem] truncate normal-case">{listing.location}</span>
          </span>
        </div>

        <h3 className="line-clamp-2 text-[0.98rem] leading-snug font-semibold text-foreground">
          <Link href={`/listings/${listing.id}`} className="hover:text-primary">
            {listing.title}
          </Link>
        </h3>

        <div className="mt-auto flex items-end justify-between gap-2 pt-3">
          <div>
            <p className="font-heading text-xl leading-none font-semibold text-primary">
              {money(listing.price)}
            </p>
            {listing.seller && (
              <p className="mt-1.5 truncate text-xs text-muted-foreground">
                {listing.seller.businessName || listing.seller.name}
              </p>
            )}
          </div>
          <span className="price-tag bg-accent px-2.5 py-1 text-[0.68rem] font-semibold text-accent-foreground">
            {listing.sellerRating?.count
              ? `★ ${listing.sellerRating.average.toFixed(1)} (${listing.sellerRating.count})`
              : "New seller"}
          </span>
        </div>

        {isLive ? (
          <button
            type="button"
            onClick={() => void addToCart()}
            disabled={addingToCart}
            className="mt-3 inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-xl bg-primary px-3 text-xs font-semibold text-primary-foreground shadow-sm transition hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:opacity-60"
          >
            {addingToCart ? (
              <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
            ) : (
              <ShoppingCart className="size-3.5" aria-hidden="true" />
            )}
            {addingToCart ? "Adding to cart…" : "Add to cart"}
          </button>
        ) : isSold ? (
          <span className="mt-3 inline-flex h-9 w-full items-center justify-center rounded-xl border border-border bg-muted text-xs font-semibold text-muted-foreground">
            Sold
          </span>
        ) : null}
      </div>
    </article>
  );
}
