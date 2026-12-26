"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import ListingCard from "@/components/ListingCard";
import { useSession } from "@/lib/auth-client";
import {
  api,
  errorMessage,
  notifyWishlistUpdated,
  type Listing,
} from "@/lib/bechedaw";
import { cn } from "@/lib/utils";

/**
 * Home page listing grid with working wishlist hearts for signed-in visitors.
 * Mirrors the browse page behaviour: guests are nudged to sign in first.
 */
export default function HomeListingGrid({
  listings,
  className,
}: {
  listings: Listing[];
  className?: string;
}) {
  const router = useRouter();
  const { data: session } = useSession();
  const userId = session?.user?.id;
  const [wishlistIds, setWishlistIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    let cancelled = false;
    if (!userId) {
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
  }, [userId]);

  const toggleWishlist = useCallback(
    async (listing: Listing) => {
      if (!userId) {
        toast("Sign in to save items to your wishlist.");
        router.push(`/login?next=${encodeURIComponent(`/listings/${listing.id}`)}`);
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
    },
    [userId, wishlistIds, router],
  );

  return (
    <div className={cn("grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4", className)}>
      {listings.map((listing) => (
        <ListingCard
          key={listing.id}
          listing={listing}
          wishlisted={wishlistIds.has(listing.id)}
          onToggleWishlist={toggleWishlist}
        />
      ))}
    </div>
  );
}
