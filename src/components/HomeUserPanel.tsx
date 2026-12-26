"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Heart,
  ImageOff,
  LayoutDashboard,
  Package,
  ShoppingBag,
  ShoppingCart,
} from "lucide-react";
import StatusBadge, { orderStatusBadge } from "@/components/StatusBadge";
import { useSession } from "@/lib/auth-client";
import {
  CART_EVENT,
  WISHLIST_EVENT,
  api,
  formatDate,
  money,
  ordersHrefForRole,
  type Listing,
  type Order,
  type Paged,
} from "@/lib/bechedaw";
function dashboardForUser(role?: string | null) {
  if (role === "admin") return "/dashboard/admin";
  if (role === "seller") return "/dashboard/seller";
  return "/dashboard/user";
}

/**
 * Signed-in home page shortcut panel: recent orders and saved wishlist items
 * so visitors can jump straight back into what they were doing.
 */
export default function HomeUserPanel() {
  const { data: session } = useSession();
  const user = session?.user as
    | { id: string; name?: string | null; role?: string | null }
    | undefined;
  const userId = user?.id;

  const [orders, setOrders] = useState<Order[]>([]);
  const [wishlist, setWishlist] = useState<Listing[]>([]);
  const [cart, setCart] = useState<Order[]>([]);
  const [loading, setLoading] = useState(false);

  const load = useCallback(async () => {
    if (!userId) return;
    try {
      const [ordersRes, wishRes, cartRes] = await Promise.all([
        api<Paged<Order>>("/api/orders/my?limit=3").catch(() => null),
        api<{ data?: Listing[] }>("/api/wishlist").catch(() => null),
        api<Paged<Order>>("/api/orders/my?status=pending&limit=50").catch(() => null),
      ]);
      setOrders(ordersRes?.data || []);
      setWishlist(wishRes?.data || []);
      setCart(
        (cartRes?.data || []).filter(
          (order) => order.status === "pending" && order.paymentStatus === "unpaid",
        ),
      );
    } catch {
      // Home page shortcut panel fails quietly; the dashboards remain the source of truth.
    }
  }, [userId]);

  useEffect(() => {
    if (!userId) {
      setOrders([]);
      setWishlist([]);
      setCart([]);
      return;
    }
    let cancelled = false;
    setLoading(true);
    load().finally(() => {
      if (!cancelled) setLoading(false);
    });
    const onChange = () => {
      void load();
    };
    window.addEventListener(WISHLIST_EVENT, onChange);
    window.addEventListener(CART_EVENT, onChange);
    return () => {
      cancelled = true;
      window.removeEventListener(WISHLIST_EVENT, onChange);
      window.removeEventListener(CART_EVENT, onChange);
    };
  }, [userId, load]);

  if (!user) return null;

  const role = user.role;
  const ordersLink = ordersHrefForRole(role);
  const ordersLabel =
    role === "admin" ? "All orders" : role === "seller" ? "My purchases" : "My orders";
  const wishlistLink = "/dashboard/user/wishlist";
  const cartLink = "/dashboard/user/cart";
  const firstName = (user.name || "there").split(" ")[0];
  const hasContent = orders.length > 0 || wishlist.length > 0 || cart.length > 0;
  const cartTotal = cart.reduce((sum, order) => sum + (Number(order.amount) || 0), 0);
  const cartTitles = cart
    .map((order) => order.listing?.title)
    .filter((title): title is string => Boolean(title));
  const cartSummary =
    cartTitles.length > 0
      ? `${cartTitles.slice(0, 2).join(", ")}${cartTitles.length > 2 ? ` +${cartTitles.length - 2} more` : ""} · ${money(cartTotal)} due`
      : `${cart.length} reserved item${cart.length === 1 ? "" : "s"} · ${money(cartTotal)} due`;

  return (
    <section className="container-page pt-8 lg:pt-10" aria-label="Your Bechedaw activity">
      <div className="card-surface relative overflow-hidden p-5 sm:p-6">
        <div className="pointer-events-none absolute -top-20 -right-16 size-56 rounded-full bg-marigold/15 blur-3xl" aria-hidden="true" />
        <div className="relative flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-semibold tracking-[0.16em] text-marigold-strong uppercase">
              Your Bechedaw
            </p>
            <h2 className="mt-1 font-heading text-2xl font-semibold text-foreground">
              Welcome back, {firstName}
            </h2>
          </div>
          <Link
            href={dashboardForUser(role)}
            className="inline-flex h-9 items-center gap-1.5 rounded-full border border-border bg-card px-4 text-xs font-semibold text-foreground transition hover:border-primary/40 hover:bg-accent"
          >
            <LayoutDashboard className="size-3.5" aria-hidden="true" />
            Go to dashboard
            <ArrowRight className="size-3.5" aria-hidden="true" />
          </Link>
        </div>

        {role !== "admin" && (
          <div className="relative mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-primary/15 bg-primary/5 px-4 py-3">
            <div className="flex min-w-0 items-center gap-3">
              <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground">
                <ShoppingCart className="size-4" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <p className="text-sm font-semibold text-foreground">
                  My cart
                  {!loading && cart.length > 0
                    ? ` · ${cart.length} item${cart.length === 1 ? "" : "s"} reserved`
                    : " · empty"}
                </p>
                <p className="truncate text-xs text-muted-foreground">
                  {loading && cart.length === 0
                    ? "Checking your cart…"
                    : cart.length > 0
                      ? cartSummary
                      : "Tap “Add to cart” on any live listing to reserve it here until you pay."}
                </p>
              </div>
            </div>
            <Link
              href={cartLink}
              className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full border border-border bg-card px-4 text-xs font-semibold text-foreground transition hover:border-primary/40 hover:bg-accent"
            >
              View cart
              <ArrowRight className="size-3.5" aria-hidden="true" />
            </Link>
          </div>
        )}

        <div className="relative mt-5 grid gap-4 lg:grid-cols-[1.2fr_1fr]">
          {/* Recent orders */}
          <div className="rounded-2xl border border-border bg-background/60 p-4">
            <div className="flex items-center justify-between gap-3">
              <h3 className="inline-flex items-center gap-2 text-sm font-semibold text-foreground">
                <Package className="size-4 text-primary" aria-hidden="true" />
                {ordersLabel}
                {!loading && orders.length > 0 && (
                  <span className="rounded-full bg-accent px-2 py-0.5 text-[0.65rem] font-semibold text-accent-foreground">
                    {orders.length} recent
                  </span>
                )}
              </h3>
              <Link
                href={ordersLink}
                className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
              >
                View all
                <ArrowRight className="size-3.5" aria-hidden="true" />
              </Link>
            </div>

            {loading && orders.length === 0 ? (
              <div className="mt-3 space-y-2.5" aria-hidden="true">
                {[0, 1].map((index) => (
                  <div key={index} className="flex items-center gap-3">
                    <span className="size-11 animate-pulse rounded-xl bg-muted" />
                    <span className="h-4 flex-1 animate-pulse rounded bg-muted" />
                  </div>
                ))}
              </div>
            ) : orders.length === 0 ? (
              <div className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-dashed border-border px-4 py-5">
                <p className="text-sm text-muted-foreground">
                  No orders yet — find something you love and it will show up here.
                </p>
                <Link
                  href="/browse-listings"
                  className="inline-flex h-9 items-center gap-1.5 rounded-full bg-primary px-4 text-xs font-semibold text-primary-foreground transition hover:bg-primary/90"
                >
                  <ShoppingBag className="size-3.5" aria-hidden="true" />
                  Browse listings
                </Link>
              </div>
            ) : (
              <ul className="mt-2 divide-y divide-border">
                {orders.map((order) => {
                  const badge = orderStatusBadge(order.status);
                  return (
                    <li key={order.id}>
                      <Link
                        href={`${ordersLink}/${order.id}`}
                        className="group flex items-center gap-3 py-2.5 transition hover:opacity-85"
                      >
                        <span className="relative block size-11 shrink-0 overflow-hidden rounded-xl bg-secondary">
                          {order.listing?.image ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={order.listing.image}
                              alt={order.listing.title}
                              className="size-full object-cover"
                              loading="lazy"
                            />
                          ) : (
                            <span className="flex size-full items-center justify-center text-muted-foreground">
                              <ImageOff className="size-4" aria-hidden="true" />
                            </span>
                          )}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-semibold text-foreground group-hover:text-primary">
                            {order.listing?.title || "Listing unavailable"}
                          </span>
                          <span className="mt-0.5 block truncate text-xs text-muted-foreground">
                            {order.orderNumber}
                            {order.createdAt ? ` · ${formatDate(order.createdAt)}` : ""} ·{" "}
                            {money(order.amount)}
                          </span>
                        </span>
                        <StatusBadge label={badge.label} tone={badge.tone} className="shrink-0" />
                      </Link>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          {/* Wishlist */}
          <div className="rounded-2xl border border-border bg-background/60 p-4">
            <div className="flex items-center justify-between gap-3">
              <h3 className="inline-flex items-center gap-2 text-sm font-semibold text-foreground">
                <Heart className="size-4 text-red-500" aria-hidden="true" />
                Wishlist
                {!loading && wishlist.length > 0 && (
                  <span className="rounded-full bg-accent px-2 py-0.5 text-[0.65rem] font-semibold text-accent-foreground">
                    {wishlist.length} saved
                  </span>
                )}
              </h3>
              <Link
                href={wishlistLink}
                className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
              >
                View wishlist
                <ArrowRight className="size-3.5" aria-hidden="true" />
              </Link>
            </div>

            {loading && wishlist.length === 0 ? (
              <div className="mt-3 grid grid-cols-2 gap-2" aria-hidden="true">
                {[0, 1].map((index) => (
                  <span key={index} className="h-16 animate-pulse rounded-xl bg-muted" />
                ))}
              </div>
            ) : wishlist.length === 0 ? (
              <div className="mt-3 rounded-xl border border-dashed border-border px-4 py-5">
                <p className="text-sm text-muted-foreground">
                  Nothing saved yet. Tap the heart on any listing to keep it here for later.
                </p>
                <Link
                  href="/browse-listings"
                  className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
                >
                  Start exploring
                  <ArrowRight className="size-3.5" aria-hidden="true" />
                </Link>
              </div>
            ) : (
              <ul className="mt-2 space-y-1.5">
                {wishlist.slice(0, 4).map((listing) => (
                  <li key={listing.id}>
                    <Link
                      href={`/listings/${listing.id}`}
                      className="group flex items-center gap-2.5 rounded-xl p-1.5 transition hover:bg-muted/60"
                    >
                      <span className="relative block size-10 shrink-0 overflow-hidden rounded-lg bg-secondary">
                        {listing.images?.[0] ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={listing.images[0]}
                            alt={listing.title}
                            className="size-full object-cover"
                            loading="lazy"
                          />
                        ) : (
                          <span className="flex size-full items-center justify-center text-muted-foreground">
                            <Heart className="size-3.5" aria-hidden="true" />
                          </span>
                        )}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-medium text-foreground group-hover:text-primary">
                          {listing.title}
                        </span>
                        <span className="block text-xs font-semibold text-primary">
                          {money(listing.price)}
                        </span>
                      </span>
                    </Link>
                  </li>
                ))}
                {wishlist.length > 4 && (
                  <li className="pt-1 text-xs text-muted-foreground">
                    +{wishlist.length - 4} more saved item{wishlist.length - 4 === 1 ? "" : "s"}
                  </li>
                )}
              </ul>
            )}
          </div>
        </div>

        {!loading && !hasContent && role !== "admin" && (
          <p className="relative mt-4 text-xs text-muted-foreground">
            Tip: hearts save listings to your wishlist, “Add to cart” reserves them for you, and every checkout shows up under your orders.
          </p>
        )}
      </div>
    </section>
  );
}
