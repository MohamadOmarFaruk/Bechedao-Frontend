import type { Metadata } from "next";
import { Suspense } from "react";
import BrowseClient from "@/components/browse/BrowseClient";
import { ListingGridSkeleton } from "@/components/Skeleton";

export const metadata: Metadata = {
  title: "Browse listings",
  description:
    "Browse admin-approved pre-owned goods on Bechedaw. Filter by category, condition, location and price in BDT.",
};

function BrowseFallback() {
  return (
    <div className="container-page py-8 lg:py-10">
      <div className="h-4 w-28 animate-pulse rounded bg-muted" />
      <div className="mt-3 h-10 w-80 max-w-full animate-pulse rounded-lg bg-muted" />
      <div className="card-surface mt-7 h-48 animate-pulse" />
      <div className="mt-7">
        <ListingGridSkeleton count={8} />
      </div>
    </div>
  );
}

export default function BrowseListingsPage() {
  return (
    <Suspense fallback={<BrowseFallback />}>
      <BrowseClient />
    </Suspense>
  );
}
