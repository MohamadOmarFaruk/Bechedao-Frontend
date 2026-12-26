import type { Metadata } from "next";
import ListingDetailClient from "@/components/listing/ListingDetailClient";
import { serverApiGet } from "@/lib/server-api";
import type { ListingDetails } from "@/lib/bechedaw";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const res = await serverApiGet<{ data?: ListingDetails }>(`/api/listings/${encodeURIComponent(id)}`, {});
  const listing = res.data;
  if (!listing) return { title: "Listing" };
  return {
    title: listing.title,
    description: listing.description?.slice(0, 160) || undefined,
  };
}

export default async function ListingDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <ListingDetailClient listingId={id} />;
}
