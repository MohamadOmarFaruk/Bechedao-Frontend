"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Eye,
  Package,
  PlusCircle,
  ShoppingBag,
  Star,
  Truck,
  Wallet,
} from "lucide-react";
import { BarChart, CHART_COLORS, DonutChart } from "@/components/charts/Charts";
import LoadError from "@/components/dashboard/LoadError";
import PageHeader from "@/components/PageHeader";
import RecentOrdersTable from "@/components/dashboard/RecentOrdersTable";
import StatCard from "@/components/dashboard/StatCard";
import { StatCardsSkeleton, TableSkeleton } from "@/components/Skeleton";
import { useDashboardUser } from "@/components/dashboard/DashboardShell";
import {
  LISTING_STATUS_META,
  api,
  compactMoney,
  errorMessage,
  formatNumber,
  money,
  monthLabel,
  type SellerAnalytics,
} from "@/lib/bechedaw";
import { primaryButtonClass, secondaryButtonClass } from "@/components/form-styles";

const LISTING_STATUS_ORDER = ["approved", "active", "pending", "rejected", "sold"];

export default function SellerOverviewPage() {
  const { user } = useDashboardUser();
  const [data, setData] = useState<SellerAnalytics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api<{ success: boolean; data: SellerAnalytics }>("/api/analytics/seller");
      setData(res.data);
    } catch (err) {
      setError(errorMessage(err, "Could not load your seller overview."));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const shopName = user?.businessName || user?.name || "your shop";

  if (loading && !data) {
    return (
      <div>
        <PageHeader eyebrow="Seller dashboard" title={shopName} />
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
        <PageHeader eyebrow="Seller dashboard" title={shopName} />
        <LoadError message={error} onRetry={() => void load()} />
      </div>
    );
  }

  if (!data) return null;

  const revenue = data.revenueByMonth.map((point) => ({
    label: monthLabel(String(point.month)),
    value: Number(point.revenue) || 0,
  }));

  // Merge approved + active (legacy) into a single "Live" slice for the donut.
  const statusTotals = new Map<string, number>();
  for (const status of LISTING_STATUS_ORDER) {
    const count = data.listings.byStatus[status] || 0;
    if (!count) continue;
    const key = status === "active" ? "approved" : status;
    statusTotals.set(key, (statusTotals.get(key) || 0) + count);
  }
  const donutData = Array.from(statusTotals.entries()).map(([status, value], index) => ({
    label: LISTING_STATUS_META[status]?.label || status,
    value,
    color: CHART_COLORS[index % CHART_COLORS.length],
  }));

  return (
    <div>
      <PageHeader
        eyebrow="Seller dashboard"
        title={shopName}
        description="Your shop at a glance — revenue, listings, orders that need action and recent sales."
        actions={
          <>
            <Link href="/dashboard/seller/listings/create" className={primaryButtonClass}>
              <PlusCircle className="size-4" aria-hidden="true" />
              Add listing
            </Link>
            <Link href="/dashboard/seller/sales" className={secondaryButtonClass}>
              <ShoppingBag className="size-4" aria-hidden="true" />
              View sales
            </Link>
          </>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total revenue"
          value={money(data.sales.totalRevenue)}
          hint={`${data.sales.totalSales} paid sale${data.sales.totalSales === 1 ? "" : "s"} · avg ${compactMoney(data.sales.averageOrderValue)}`}
          icon={Wallet}
          accent="forest"
        />
        <StatCard
          label="Live listings"
          value={formatNumber(data.listings.approved)}
          hint={`${data.listings.pending} pending review · ${data.listings.rejected} rejected`}
          icon={Package}
          accent="amber"
        />
        <StatCard
          label="Orders to ship"
          value={formatNumber(data.orders.toShip)}
          hint={`${data.orders.awaitingPayment} awaiting payment`}
          icon={Truck}
          accent="blue"
        />
        <StatCard
          label="Total views"
          value={formatNumber(data.listings.totalViews)}
          hint={
            data.rating.count > 0
              ? `★ ${data.rating.average.toFixed(1)} from ${data.rating.count} review${data.rating.count === 1 ? "" : "s"}`
              : "No seller reviews yet"
          }
          icon={Star}
          accent="violet"
        />
      </div>

      {(data.orders.toShip > 0 || data.listings.pending > 0) && (
        <div className="mt-5 flex flex-wrap items-center gap-3 rounded-2xl border border-marigold/40 bg-marigold/12 p-4 text-sm">
          <span className="font-semibold text-foreground">Needs your attention:</span>
          {data.orders.toShip > 0 && (
            <Link
              href="/dashboard/seller/sales"
              className="inline-flex items-center gap-1 font-semibold text-primary hover:underline"
            >
              {data.orders.toShip} paid order{data.orders.toShip === 1 ? "" : "s"} to ship
              <ArrowRight className="size-3.5" aria-hidden="true" />
            </Link>
          )}
          {data.listings.pending > 0 && (
            <span className="text-muted-foreground">
              {data.listings.pending} listing{data.listings.pending === 1 ? "" : "s"} waiting for
              admin review
            </span>
          )}
        </div>
      )}

      <div className="mt-6 grid gap-5 lg:grid-cols-[1.3fr_1fr]">
        <section className="card-surface p-5 sm:p-6">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-lg font-semibold text-foreground">Revenue over time</h2>
              <p className="mt-0.5 text-sm text-muted-foreground">
                Paid sales in the last 12 months, in BDT.
              </p>
            </div>
            <span className="hidden rounded-full bg-primary/10 px-2.5 py-1 text-xs font-semibold text-primary sm:inline-flex">
              {compactMoney(data.sales.totalRevenue)} total
            </span>
          </div>
          <div className="mt-5">
            <BarChart
              data={revenue}
              formatValue={(value) => compactMoney(value).replace("BDT ", "")}
              emptyLabel="No paid sales in the last 12 months yet."
            />
          </div>
        </section>

        <section className="card-surface p-5 sm:p-6">
          <h2 className="text-lg font-semibold text-foreground">Listings by status</h2>
          <p className="mt-0.5 text-sm text-muted-foreground">
            {data.listings.total} listing{data.listings.total === 1 ? "" : "s"} in your shop.
          </p>
          <div className="mt-6">
            <DonutChart
              data={donutData}
              centerValue={formatNumber(data.listings.total)}
              centerLabel="Listings"
              formatValue={(value) => formatNumber(value)}
            />
          </div>
        </section>
      </div>

      <div className="mt-6 grid gap-5 lg:grid-cols-[1fr_1.2fr]">
        <section className="card-surface p-5 sm:p-6">
          <div className="mb-4 flex items-center justify-between gap-3">
            <h2 className="text-lg font-semibold text-foreground">Most viewed listings</h2>
            <Link
              href="/dashboard/seller/listings"
              className="inline-flex items-center gap-1 text-sm font-semibold text-primary hover:underline"
            >
              All listings
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
          {data.listings.topViewed.length === 0 ? (
            <p className="rounded-xl border border-dashed border-border px-4 py-8 text-center text-sm text-muted-foreground">
              No listings yet. Add your first item to start getting views.
            </p>
          ) : (
            <ul className="space-y-2">
              {data.listings.topViewed.map((item, index) => (
                <li key={item._id}>
                  <Link
                    href={`/listings/${item._id}`}
                    className="flex items-center gap-3 rounded-xl border border-transparent p-2 transition hover:border-border hover:bg-muted/40"
                  >
                    <span className="inline-flex size-7 shrink-0 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">
                      {index + 1}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-foreground">{item.title}</p>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        {money(item.price)} ·{" "}
                        {LISTING_STATUS_META[item.status]?.label || item.status}
                      </p>
                    </div>
                    <span className="inline-flex shrink-0 items-center gap-1 text-xs font-semibold text-muted-foreground">
                      <Eye className="size-3.5" aria-hidden="true" />
                      {formatNumber(item.views)}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="card-surface p-5 sm:p-6">
          <div className="mb-4 flex items-center justify-between gap-3">
            <h2 className="text-lg font-semibold text-foreground">Recent sales</h2>
            <Link
              href="/dashboard/seller/sales"
              className="inline-flex items-center gap-1 text-sm font-semibold text-primary hover:underline"
            >
              View all sales
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
          <RecentOrdersTable
            orders={data.recentOrders}
            hrefBase="/dashboard/seller/sales"
            party="buyer"
            emptyText="No sales yet — share your listings to get your first order."
          />
        </section>
      </div>
    </div>
  );
}
