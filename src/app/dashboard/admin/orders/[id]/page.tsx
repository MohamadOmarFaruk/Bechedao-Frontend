"use client";

import { useParams } from "next/navigation";
import OrderDetailView from "@/components/dashboard/OrderDetailView";

export default function AdminOrderDetailPage() {
  const params = useParams<{ id: string }>();
  return (
    <OrderDetailView
      orderId={String(params.id)}
      viewer="admin"
      backHref="/dashboard/admin/orders"
      backLabel="Back to all orders"
    />
  );
}
