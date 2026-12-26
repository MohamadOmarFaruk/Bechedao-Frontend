"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ClipboardList,
  Clock3,
  Package,
  ReceiptText,
  Star,
  Store,
  Users,
  Wallet,
} from "lucide-react";
import { BarChart, CHART_COLORS, DonutChart, LineChart } from "@/components/charts/Charts";
import Avatar from "@/components/Avatar";
import LoadError from "@/components/dashboard/LoadError";
import PageHeader from "@/components/PageHeader";
import RecentOrdersTable from "@/components/dashboard/RecentOrdersTable";
import StatCard from "@/components/dashboard/StatCard";
import StatusBadge from "@/components/StatusBadge";
import { StatCardsSkeleton, TableSkeleton } from "@/components/Skeleton";
import {
  LISTING_STATUS_META,
  ORDER_STATUS_META,
  ROLE_LABEL,
  SELLER_STATUS_META,
  api,
  compactMoney,
  errorMessage,
  formatNumber,
  money,
  monthLabel,
  type AdminAnalytics,
} from "@/lib/bechedaw";
import { primaryButtonClass } from "@/components/form-styles";

const ORDER_STATUS_ORDER = ["pending", "confirmed", "shipped", "delivered", "cancelled", "refunded"];

export default function AdminOverviewPage() {
  const [data, setData] = useState<AdminAnalytics | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api<{ success: boolean; data: AdminAnalytics }>("/api/analytics/admin");
      setData(res.data);
    } catch (err) {
      setError(errorMessage(err, "Could not load the admin overview."));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  if (loading && !data) {
    return (
      <div>
        <PageHeader eyebrow="Admin dashboard" title="Marketplace overview" />
        <StatCardsSkeleton />
        <div className="mt-6 grid gap-5 lg:grid-cols-2">
          <div className="card-surface h-80 animate-pulse" />
          <div className="card-surface h-80 animate-pulse" />
        </div>
        <div className="card-surface mt-6 p-5">
          <TableSkeleton rows={5} cols={6} />
        </div>
      </div>
    );
  }

  if (error && !data) {
    return (
      <div>
        <PageHeader eyebrow="Admin dashboard" title="Marketplace overview" />
        <LoadError message={error} onRetry={() => void load()} />
      </div>
    );
  }

  if (!data) return null;

  const revenueTrend = data.monthlyTrend.map((point) => ({
    label: monthLabel(String(point.month)),
    value: Number(point.revenue) || 0,
  }));

  const ordersTrend = data.monthlyTrend.map((point) => ({
    label: monthLabel(String(point.month)),
    value: Number(point.orders) || 0,
  }));

  const orderStatusData = ORDER_STATUS_ORDER.filter(
    (status) => (data.orders.byStatus[status] || 0) > 0,
  ).map((status, index) => ({
    label: ORDER_STATUS_META[status]?.label || status,
    value: data.orders.byStatus[status] || 0,
    color: CHART_COLORS[index % CHART_COLORS.length],
  }));

  const listingStatusData = Object.entries(data.listings.byStatus)
    .filter(([, count]) => count > 0)
    .map(([status, count], index) => ({
      label: LISTING_STATUS_META[status]?.label || status.charAt(0).toUpperCase() + status.slice(1),
      value: count,
      color: CHART_COLORS[index % CHART_COLORS.length],
    }));

  return (
    <div>
      <PageHeader
        eyebrow="Admin dashboard"
        title="Marketplace overview"
        description="Users, listings, orders and money flowing through Bechedaw — plus the moderation queue that needs your attention."
        actions={
          <>
            {data.users.pendingApplications > 0 && (
              <Link href="/dashboard/admin/sellers" className={primaryButtonClass}>
                <Store className="size-4" aria-hidden="true" />
                {data.users.pendingApplications} seller application
                {data.users.pendingApplications === 1 ? "" : "s"}
              </Link>
            )}
            <Link href="/dashboard/admin/listings" className={primaryButtonClass}>
              <Package className="size-4" aria-hidden="true" />
              Review listings ({data.listings.pending} pending)
            </Link>
          </>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total users"
          value={formatNumber(data.users.total)}
          hint={`${data.users.buyers} buyers · ${data.users.sellers} sellers · ${data.users.admins} admins`}
          icon={Users}
          accent="forest"
        />
        <StatCard
          label="Net revenue"
          value={money(data.revenue.net)}
          hint={`Gross ${compactMoney(data.revenue.gross)} · refunded ${compactMoney(data.revenue.refunded)}`}
          icon={Wallet}
          accent="amber"
        />
        <StatCard
          label="Total orders"
          value={formatNumber(data.orders.total)}
          hint={`${data.orders.active} active · ${data.orders.byPaymentStatus.paid || 0} paid`}
          icon={ClipboardList}
          accent="blue"
        />
        <StatCard
          label="Listings"
          value={formatNumber(data.listings.total)}
          hint={`${data.listings.pending} pending · ${data.listings.featured} featured live`}
          icon={Package}
          accent="violet"
        />
      </div>

      {(data.users.pendingApplications > 0 || data.listings.pending > 0 || data.users.banned > 0) && (
        <div className="mt-5 grid gap-3 sm:grid-cols-3">
          <Link
            href="/dashboard/admin/sellers"
            className="card-surface flex items-center gap-3 p-4 transition hover:border-primary/40"
          >
            <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-2xl bg-marigold/20 text-marigold-strong">
              <Store className="size-5" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="font-heading text-xl leading-none font-semibold text-foreground">
                {data.users.pendingApplications}
              </p>
              <p className="mt-1 text-xs font-medium text-muted-foreground">
                Seller applications pending
              </p>
            </div>
            <ArrowRight className="ml-auto size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
          </Link>
          <Link
            href="/dashboard/admin/listings"
            className="card-surface flex items-center gap-3 p-4 transition hover:border-primary/40"
          >
            <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-2xl bg-amber-500/15 text-amber-800 dark:text-amber-300">
              <Clock3 className="size-5" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="font-heading text-xl leading-none font-semibold text-foreground">
                {data.listings.pending}
              </p>
              <p className="mt-1 text-xs font-medium text-muted-foreground">Listings awaiting review</p>
            </div>
            <ArrowRight className="ml-auto size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
          </Link>
          <Link
            href="/dashboard/admin/users"
            className="card-surface flex items-center gap-3 p-4 transition hover:border-primary/40"
          >
            <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-2xl bg-sky-500/12 text-sky-700 dark:text-sky-300">
              <Star className="size-5" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="font-heading text-xl leading-none font-semibold text-foreground">
                {data.reviews.count}
              </p>
              <p className="mt-1 text-xs font-medium text-muted-foreground">
                Reviews · avg {data.reviews.count ? data.reviews.average.toFixed(1) : "—"} ★
              </p>
            </div>
            <ArrowRight className="ml-auto size-4 shrink-0 text-muted-foreground" aria-hidden="true" />
          </Link>
        </div>
      )}

      <div className="mt-6 grid gap-5 lg:grid-cols-[1.3fr_1fr]">
        <section className="card-surface p-5 sm:p-6">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-lg font-semibold text-foreground">Revenue trend</h2>
              <p className="mt-0.5 text-sm text-muted-foreground">
                Paid payment volume over the last 12 months, in BDT.
              </p>
            </div>
            <Link
              href="/dashboard/admin/transactions"
              className="hidden shrink-0 items-center gap-1 text-sm font-semibold text-primary hover:underline sm:inline-flex"
            >
              Transactions
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
          <div className="mt-5">
            <LineChart
              data={revenueTrend}
              formatValue={(value) => compactMoney(value).replace("BDT ", "")}
              emptyLabel="No paid transactions in the last 12 months yet."
            />
          </div>
        </section>

        <section className="card-surface p-5 sm:p-6">
          <h2 className="text-lg font-semibold text-foreground">Orders by status</h2>
          <p className="mt-0.5 text-sm text-muted-foreground">
            {data.orders.total} order{data.orders.total === 1 ? "" : "s"} in total.
          </p>
          <div className="mt-6">
            <DonutChart
              data={orderStatusData}
              centerValue={formatNumber(data.orders.total)}
              centerLabel="Orders"
              formatValue={(value) => formatNumber(value)}
            />
          </div>
        </section>
      </div>

      <div className="mt-6 grid gap-5 lg:grid-cols-[1.3fr_1fr]">
        <section className="card-surface p-5 sm:p-6">
          <h2 className="text-lg font-semibold text-foreground">Orders per month</h2>
          <p className="mt-0.5 text-sm text-muted-foreground">
            Order volume created each month over the last year.
          </p>
          <div className="mt-5">
            <BarChart
              data={ordersTrend}
              color="#e9a23b"
              formatValue={(value) => `${Math.round(value)}`}
              emptyLabel="No orders recorded yet."
            />
          </div>
        </section>

        <section className="card-surface p-5 sm:p-6">
          <h2 className="text-lg font-semibold text-foreground">Listings by status</h2>
          <p className="mt-0.5 text-sm text-muted-foreground">
            Moderation pipeline across the marketplace.
          </p>
          <div className="mt-6">
            <DonutChart
              data={listingStatusData}
              centerValue={formatNumber(data.listings.total)}
              centerLabel="Listings"
              formatValue={(value) => formatNumber(value)}
            />
          </div>
        </section>
      </div>

      <div className="mt-6 grid gap-5 xl:grid-cols-[1.45fr_1fr]">
        <section className="card-surface min-w-0 p-5 sm:p-6">
          <div className="mb-4 flex items-center justify-between gap-3">
            <h2 className="text-lg font-semibold text-foreground">Recent orders</h2>
            <Link
              href="/dashboard/admin/orders"
              className="inline-flex items-center gap-1 text-sm font-semibold text-primary hover:underline"
            >
              All orders
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
          <RecentOrdersTable
            orders={data.orders.recent}
            hrefBase="/dashboard/admin/orders"
            party="buyer"
            emptyText="No orders have been placed yet."
          />
        </section>

        <div className="space-y-5">
          <section className="card-surface p-5 sm:p-6">
            <div className="mb-4 flex items-center justify-between gap-3">
              <h2 className="text-lg font-semibold text-foreground">Recent users</h2>
              <Link
                href="/dashboard/admin/users"
                className="inline-flex items-center gap-1 text-sm font-semibold text-primary hover:underline"
              >
                Manage users
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </div>
            {data.users.recent.length === 0 ? (
              <p className="rounded-xl border border-dashed border-border px-4 py-6 text-center text-sm text-muted-foreground">
                No users yet.
              </p>
            ) : (
              <ul className="divide-y divide-border">
                {data.users.recent.map((user) => (
                  <li key={user._id} className="flex items-center gap-3 py-2.5 first:pt-0 last:pb-0">
                    <Avatar src={user.image} name={user.name} className="size-9" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-foreground">
                        {user.name || "Unnamed user"}
                      </p>
                      <p className="truncate text-xs text-muted-foreground">{user.email}</p>
                    </div>
                    <div className="flex shrink-0 flex-col items-end gap-1">
                      <StatusBadge
                        label={ROLE_LABEL[user.role] || user.role}
                        tone={user.role === "admin" ? "violet" : user.role === "seller" ? "green" : "blue"}
                      />
                      {user.role === "seller" && user.sellerStatus && (
                        <span className="text-[0.65rem] font-medium text-muted-foreground">
                          {SELLER_STATUS_META[user.sellerStatus]?.label || user.sellerStatus}
                        </span>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="card-surface p-5 sm:p-6">
            <h2 className="text-lg font-semibold text-foreground">Money snapshot</h2>
            <dl className="mt-3 divide-y divide-border text-sm">
              <div className="flex items-center justify-between py-2.5">
                <dt className="text-muted-foreground">Gross paid volume</dt>
                <dd className="font-semibold text-foreground">{money(data.revenue.gross)}</dd>
              </div>
              <div className="flex items-center justify-between py-2.5">
                <dt className="text-muted-foreground">Refunded</dt>
                <dd className="font-semibold text-destructive">− {money(data.revenue.refunded)}</dd>
              </div>
              <div className="flex items-center justify-between py-2.5">
                <dt className="text-muted-foreground">Net revenue</dt>
                <dd className="font-semibold text-primary">{money(data.revenue.net)}</dd>
              </div>
              <div className="flex items-center justify-between py-2.5">
                <dt className="inline-flex items-center gap-1.5 text-muted-foreground">
                  <ReceiptText className="size-4" aria-hidden="true" />
                  Transactions
                </dt>
                <dd className="text-xs text-muted-foreground">
                  {data.revenue.paidTransactions} paid · {data.revenue.refundedTransactions} refunded ·{" "}
                  {data.revenue.transactions} total
                </dd>
              </div>
              <div className="flex items-center justify-between py-2.5">
                <dt className="text-muted-foreground">Categories</dt>
                <dd className="font-semibold text-foreground">{data.categoriesCount}</dd>
              </div>
              <div className="flex items-center justify-between py-2.5">
                <dt className="inline-flex items-center gap-1.5 text-muted-foreground">
                  <Star className="size-4" aria-hidden="true" />
                  Reviews
                </dt>
                <dd className="text-xs text-muted-foreground">
                  {data.reviews.count} total · avg {data.reviews.count ? data.reviews.average.toFixed(1) : "—"} ★
                </dd>
              </div>
            </dl>
            <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
              Banner counts reflect the live database — open each section to moderate.{" "}
              {data.users.banned > 0 && `${data.users.banned} banned account${data.users.banned === 1 ? "" : "s"}.`}
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
