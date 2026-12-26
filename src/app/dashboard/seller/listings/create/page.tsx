"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import ListingForm from "@/components/dashboard/ListingForm";
import { secondaryButtonClass } from "@/components/form-styles";

export default function SellerCreateListingPage() {
  return (
    <div>
      <PageHeader
        eyebrow="Seller dashboard"
        title="Add a listing"
        description="Describe your pre-owned item, add up to five photos and set a price in BDT. New listings are reviewed by an admin before going live."
        actions={
          <Link href="/dashboard/seller/listings" className={secondaryButtonClass}>
            <ArrowLeft className="size-4" aria-hidden="true" />
            Back to listings
          </Link>
        }
      />
      <ListingForm mode="create" />
    </div>
  );
}
