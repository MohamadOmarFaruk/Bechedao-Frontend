"use client";

import { useParams } from "next/navigation";
import OrderDetailView from "@/components/dashboard/OrderDetailView";

export default function UserOrderDetailPage() {
  const params = useParams<{ id: string }>();
  return (
    <OrderDetailView
      orderId={String(params.id)}
      viewer="buyer"
      backHref="/dashboard/user/orders"
      backLabel="Back to my orders"
    />
  );
}
