"use client";

import Link from "next/link";
import { ShoppingBag } from "lucide-react";
import OrdersList from "@/components/dashboard/OrdersList";
import PageHeader from "@/components/PageHeader";
import { secondaryButtonClass } from "@/components/form-styles";

export default function SellerPurchasesPage() {
  return (
    <div>
      <PageHeader
        eyebrow="Seller dashboard"
        title="My purchases"
        description="Items you've bought from other Bechedaw sellers while signed in with your seller account."
        actions={
          <Link href="/browse-listings" className={secondaryButtonClass}>
            <ShoppingBag className="size-4" aria-hidden="true" />
            Browse listings
          </Link>
        }
      />
      <OrdersList
        endpoint="/api/orders/my"
        detailBase="/dashboard/seller/purchases"
        party="seller"
        payable
        emptyTitle="No purchases yet"
        emptyDescription="Items you buy from other sellers will show up here, with the same protection as any Bechedaw order."
      />
    </div>
  );
}
