"use client";

import Link from "next/link";
import { PlusCircle } from "lucide-react";
import OrdersList from "@/components/dashboard/OrdersList";
import PageHeader from "@/components/PageHeader";
import { secondaryButtonClass } from "@/components/form-styles";

export default function SellerSalesPage() {
  return (
    <div>
      <PageHeader
        eyebrow="Seller dashboard"
        title="Sales"
        description="Orders buyers have placed on your listings. Confirm paid orders, mark them shipped, and keep an eye on delivery."
        actions={
          <Link href="/dashboard/seller/listings/create" className={secondaryButtonClass}>
            <PlusCircle className="size-4" aria-hidden="true" />
            Add listing
          </Link>
        }
      />
      <OrdersList
        endpoint="/api/orders/sales"
        detailBase="/dashboard/seller/sales"
        party="buyer"
        emptyTitle="No sales yet"
        emptyDescription="When a buyer places an order on one of your listings, it will appear here."
      />
    </div>
  );
}
