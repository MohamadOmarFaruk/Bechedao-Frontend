"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import { Heart, ShoppingBag } from "lucide-react";
import EmptyState from "@/components/EmptyState";
import ListingCard from "@/components/ListingCard";
import LoadError from "@/components/dashboard/LoadError";
import PageHeader from "@/components/PageHeader";
import { ListingGridSkeleton } from "@/components/Skeleton";
import {
  api,
  errorMessage,
  notifyWishlistUpdated,
  type Listing,
} from "@/lib/bechedaw";
import { primaryButtonClass, secondaryButtonClass } from "@/components/form-styles";

type WishlistResponse = {
  success: boolean;
  data: Listing[];
  total: number;
  ids: string[];
};

export default function UserWishlistPage() {
  const [listings, setListings] = useState<Listing[]>([]);
  const [ids, setIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [removingId, setRemovingId] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api<WishlistResponse>("/api/wishlist");
      setListings(res.data || []);
      setIds(res.ids || []);
    } catch (err) {
      setError(errorMessage(err, "Could not load your wishlist."));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const remove = async (listing: Listing) => {
    if (removingId) return;
    setRemovingId(listing.id);
    try {
      await api(`/api/wishlist/${listing.id}`, { method: "DELETE" });
      setListings((current) => current.filter((item) => item.id !== listing.id));
      setIds((current) => current.filter((id) => id !== listing.id));
      notifyWishlistUpdated();
      toast.success("Removed from wishlist.");
    } catch (err) {
      toast.error(errorMessage(err, "Could not remove that item."));
    } finally {
      setRemovingId(null);
    }
  };

  return (
    <div>
      <PageHeader
        eyebrow="Buyer dashboard"
        title="Wishlist"
        description="Items you've saved for later. Wishlisted listings stay here while they are still available."
        actions={
          <Link href="/browse-listings" className={secondaryButtonClass}>
            <ShoppingBag className="size-4" aria-hidden="true" />
            Browse listings
          </Link>
        }
      />

      {loading && listings.length === 0 ? (
        <ListingGridSkeleton count={8} />
      ) : error && listings.length === 0 ? (
        <LoadError message={error} onRetry={() => void load()} />
      ) : listings.length === 0 ? (
        <EmptyState
          icon={Heart}
          title="Your wishlist is empty"
          description="Tap the heart on any listing to save it here. You'll need to be signed in to keep a wishlist."
          action={
            <Link href="/browse-listings" className={primaryButtonClass}>
              Find something to love
            </Link>
          }
        />
      ) : (
        <>
          <p className="mb-4 text-sm text-muted-foreground">
            <span className="font-semibold text-foreground">{listings.length}</span> saved{" "}
            {listings.length === 1 ? "item" : "items"}
          </p>
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {listings.map((listing) => (
              <div
                key={listing.id}
                className={removingId === listing.id ? "pointer-events-none opacity-60" : undefined}
              >
                <ListingCard
                  listing={listing}
                  wishlisted={ids.includes(listing.id)}
                  onToggleWishlist={(item) => void remove(item)}
                />
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
