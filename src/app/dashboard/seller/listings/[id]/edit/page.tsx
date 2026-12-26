"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import ListingForm from "@/components/dashboard/ListingForm";
import { secondaryButtonClass } from "@/components/form-styles";

export default function SellerEditListingPage() {
  const params = useParams<{ id: string }>();
  return (
    <div>
      <PageHeader
        eyebrow="Seller dashboard"
        title="Edit listing"
        description="Changes to a live listing send it back to an admin for review before it reappears in the marketplace."
        actions={
          <Link href="/dashboard/seller/listings" className={secondaryButtonClass}>
            <ArrowLeft className="size-4" aria-hidden="true" />
            Back to listings
          </Link>
        }
      />
      <ListingForm mode="edit" listingId={String(params.id)} />
    </div>
  );
}
