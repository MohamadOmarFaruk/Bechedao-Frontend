"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Clock3,
  Heart,
  Package,
  ShoppingBag,
  Star,
  Store,
  Wallet,
} from "lucide-react";
import { BarChart, LineChart } from "@/components/charts/Charts";
import EmptyState from "@/components/EmptyState";
import LoadError from "@/components/dashboard/LoadError";
import PageHeader from "@/components/PageHeader";
import RecentOrdersTable from "@/components/dashboard/RecentOrdersTable";
import StatCard from "@/components/dashboard/StatCard";
import { StatCardsSkeleton, TableSkeleton } from "@/components/Skeleton";
import { useDashboardUser } from "@/components/dashboard/DashboardShell";
import {
  ORDER_STATUS_META,
  api,
  compactMoney,
  errorMessage,
  formatNumber,
  money,
  monthLabel,
  type UserAnalytics,
} from "@/lib/bechedaw";
import { primaryButtonClass, secondaryButtonClass } from "@/components/form-styles";

const STATUS_ORDER = ["pending", "confirmed", "shipped", "delivered", "cancelled", "refunded"];

export default function UserOverviewPage() {
  const { user } = useDashboardUser();
  const [data, setData] = useState<UserAnalytics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api<{ success: boolean; data: UserAnalytics }>("/api/analytics/user");
      setData(res.data);
    } catch (err) {
      setError(errorMessage(err, "Could not load your overview."));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const firstName = (user?.name || "there").split(" ")[0];

  if (loading && !data) {
    return (
      <div>
        <PageHeader eyebrow="Buyer dashboard" title={`Welcome back, ${firstName}`} />
        <StatCardsSkeleton />
        <div className="mt-6 grid gap-5 lg:grid-cols-2">
          <div className="card-surface h-80 animate-pulse" />
          <div className="card-surface h-80 animate-pulse" />
        </div>
        <div className="card-surface mt-6 p-5">
          <TableSkeleton rows={4} cols={5} />
        </div>
      </div>
    );
  }

  if (error && !data) {
    return (
      <div>
        <PageHeader eyebrow="Buyer dashboard" title={`Welcome back, ${firstName}`} />
        <LoadError message={error} onRetry={() => void load()} />
      </div>
    );
  }

  if (!data) return null;

  const spending = data.spendingByMonth.map((point) => ({
    label: monthLabel(String(point.month)),
    value: Number(point.spent) || 0,
  }));

  const statusData = STATUS_ORDER.filter((status) => (data.ordersByStatus[status] || 0) > 0).map(
    (status) => ({
      label: ORDER_STATUS_META[status]?.label || status,
      value: data.ordersByStatus[status] || 0,
    }),
  );

  return (
    <div>
      <PageHeader
        eyebrow="Buyer dashboard"
        title={`Welcome back, ${firstName}`}
        description="Track your orders, payments, wishlist and the reviews you've shared with the Bechedaw community."
        actions={
          <>
            <Link href="/browse-listings" className={primaryButtonClass}>
              <ShoppingBag className="size-4" aria-hidden="true" />
              Browse listings
            </Link>
            {user?.role === "user" && (
              <Link href="/dashboard/user/become-seller" className={secondaryButtonClass}>
                <Store className="size-4" aria-hidden="true" />
                Become a seller
              </Link>
            )}
          </>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total orders"
          value={formatNumber(data.totalOrders)}
          hint={`${data.paidOrders} paid ${data.paidOrders === 1 ? "order" : "orders"}`}
          icon={Package}
          accent="forest"
        />
        <StatCard
          label="Active orders"
          value={formatNumber(data.activeOrders)}
          hint="Awaiting payment, shipping or delivery"
          icon={Clock3}
          accent="amber"
        />
        <StatCard
          label="Total spent"
          value={money(data.totalSpent)}
          hint="Paid orders only"
          icon={Wallet}
          accent="blue"
        />
        <StatCard
          label="Wishlist items"
          value={formatNumber(data.wishlistCount)}
          hint={`${data.reviewsWritten} review${data.reviewsWritten === 1 ? "" : "s"} written`}
          icon={Heart}
          accent="red"
        />
      </div>

      <div className="mt-6 grid gap-5 lg:grid-cols-[1.35fr_1fr]">
        <section className="card-surface p-5 sm:p-6">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-lg font-semibold text-foreground">Spending over time</h2>
              <p className="mt-0.5 text-sm text-muted-foreground">
                Paid orders in the last 12 months, in BDT.
              </p>
            </div>
            <span className="hidden rounded-full bg-primary/10 px-2.5 py-1 text-xs font-semibold text-primary sm:inline-flex">
              {compactMoney(data.totalSpent)} total
            </span>
          </div>
          <div className="mt-5">
            <LineChart
              data={spending}
              formatValue={(value) => compactMoney(value).replace("BDT ", "")}
              emptyLabel="No paid orders in the last 12 months yet."
            />
          </div>
        </section>

        <section className="card-surface p-5 sm:p-6">
          <h2 className="text-lg font-semibold text-foreground">Orders by status</h2>
          <p className="mt-0.5 text-sm text-muted-foreground">
            A snapshot of every order you&apos;ve placed.
          </p>
          <div className="mt-5">
            <BarChart
              data={statusData}
              color="#1b5e43"
              formatValue={(value) => `${Math.round(value)}`}
              emptyLabel="Place your first order to see this chart."
            />
          </div>
        </section>
      </div>

      <section className="card-surface mt-6 p-5 sm:p-6">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-foreground">Recent orders</h2>
            <p className="mt-0.5 text-sm text-muted-foreground">Your five most recent purchases.</p>
          </div>
          <Link
            href="/dashboard/user/orders"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
          >
            View all orders
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </div>
        <RecentOrdersTable
          orders={data.recentOrders}
          hrefBase="/dashboard/user/orders"
          party="seller"
          emptyText="You haven't placed any orders yet."
        />
      </section>

      {data.totalOrders === 0 && (
        <div className="mt-6">
          <EmptyState
            icon={ShoppingBag}
            title="Ready to find your first pre-owned gem?"
            description="Browse verified listings from approved sellers across Bangladesh, or ask the Bechedaw Assistant to match what you need."
            action={
              <Link href="/browse-listings" className={primaryButtonClass}>
                Explore the marketplace
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            }
          />
        </div>
      )}

      {data.reviewsWritten === 0 && data.totalOrders > 0 && (
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-dashed border-border bg-card/60 p-5">
          <p className="flex items-center gap-2 text-sm text-muted-foreground">
            <Star className="size-4 text-marigold-strong" aria-hidden="true" />
            Received a delivered order? Share a review to help other buyers.
          </p>
          <Link
            href="/dashboard/user/reviews"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
          >
            Write a review
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </div>
      )}
    </div>
  );
}
