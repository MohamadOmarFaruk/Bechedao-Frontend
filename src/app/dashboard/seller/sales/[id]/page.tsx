"use client";

import { useParams } from "next/navigation";
import OrderDetailView from "@/components/dashboard/OrderDetailView";

export default function SellerSaleDetailPage() {
  const params = useParams<{ id: string }>();
  return (
    <OrderDetailView
      orderId={String(params.id)}
      viewer="seller"
      backHref="/dashboard/seller/sales"
      backLabel="Back to sales"
    />
  );
}
