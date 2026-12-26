"use client";

import Link from "next/link";
import { ShoppingBag } from "lucide-react";
import OrdersList from "@/components/dashboard/OrdersList";
import PageHeader from "@/components/PageHeader";
import { secondaryButtonClass } from "@/components/form-styles";

export default function UserOrdersPage() {
  return (
    <div>
      <PageHeader
        eyebrow="Buyer dashboard"
        title="My orders"
        description="Every purchase you've started or completed on Bechedaw. Unpaid orders can be paid or cancelled from their detail page."
        actions={
          <Link href="/browse-listings" className={secondaryButtonClass}>
            <ShoppingBag className="size-4" aria-hidden="true" />
            Browse listings
          </Link>
        }
      />
      <OrdersList
        endpoint="/api/orders/my"
        detailBase="/dashboard/user/orders"
        party="seller"
        payable
        emptyTitle="You haven't placed any orders yet"
        emptyDescription="Find something you love in the marketplace — your orders will show up here."
      />
    </div>
  );
}
