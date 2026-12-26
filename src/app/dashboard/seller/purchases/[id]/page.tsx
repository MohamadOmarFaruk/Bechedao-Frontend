"use client";

import { useParams } from "next/navigation";
import OrderDetailView from "@/components/dashboard/OrderDetailView";

export default function SellerPurchaseDetailPage() {
  const params = useParams<{ id: string }>();
  return (
    <OrderDetailView
      orderId={String(params.id)}
      viewer="buyer"
      backHref="/dashboard/seller/purchases"
      backLabel="Back to my purchases"
    />
  );
}
