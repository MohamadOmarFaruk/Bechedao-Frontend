import type { ReactNode } from "react";
import DashboardShell from "@/components/dashboard/DashboardShell";

export default function SellerDashboardLayout({ children }: { children: ReactNode }) {
  return <DashboardShell role="seller">{children}</DashboardShell>;
}
