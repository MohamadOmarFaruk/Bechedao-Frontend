"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import {
  ArrowRight,
  CreditCard,
  ImageOff,
  Loader2,
  ShieldCheck,
  ShoppingBag,
  ShoppingCart,
  Trash2,
} from "lucide-react";
import EmptyState from "@/components/EmptyState";
import LoadError from "@/components/dashboard/LoadError";
import PageHeader from "@/components/PageHeader";
import { Skeleton } from "@/components/Skeleton";
import {
  CART_EVENT,
  api,
  errorMessage,
  formatDate,
  money,
  notifyCartUpdated,
  startCheckout,
  type Order,
  type Paged,
} from "@/lib/bechedaw";
import { primaryButtonClass, secondaryButtonClass } from "@/components/form-styles";

/**
 * Cart = pending unpaid orders. Each pre-owned listing is one-of-a-kind, so
 * "Add to cart" reserves the item and payment is completed per item via Stripe.
 */
export default function UserCartPage() {
  const [items, setItems] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [payingId, setPayingId] = useState<string | null>(null);
  const [removingId, setRemovingId] = useState<string | null>(null);

  const load = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    setError(null);
    try {
      const res = await api<Paged<Order>>("/api/orders/my?status=pending&limit=50");
      setItems((res.data || []).filter((order) => order.paymentStatus === "unpaid"));
    } catch (err) {
      setError(errorMessage(err, "Could not load your cart."));
    } finally {
      if (!silent) setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
    const onChange = () => void load(true);
    window.addEventListener(CART_EVENT, onChange);
    window.addEventListener("focus", onChange);
    return () => {
      window.removeEventListener(CART_EVENT, onChange);
      window.removeEventListener("focus", onChange);
    };
  }, [load]);

  const pay = async (order: Order) => {
    if (payingId) return;
    setPayingId(order.id);
    try {
      await startCheckout(order.id);
    } catch (err) {
      toast.error(errorMessage(err, "Could not start checkout."));
      setPayingId(null);
    }
  };

  const remove = async (order: Order) => {
    if (removingId) return;
    setRemovingId(order.id);
    try {
      await api(`/api/orders/${order.id}/cancel`, {
        method: "PATCH",
        body: JSON.stringify({ reason: "Removed from cart" }),
      });
      setItems((current) => current.filter((item) => item.id !== order.id));
      notifyCartUpdated();
      toast.success("Removed from cart.");
    } catch (err) {
      toast.error(errorMessage(err, "Could not remove that item from your cart."));
    } finally {
      setRemovingId(null);
    }
  };

  const total = items.reduce((sum, order) => sum + (Number(order.amount) || 0), 0);

  return (
    <div>
      <PageHeader
        eyebrow="Buyer dashboard"
        title="My cart"
        description="Items you've added to cart are reserved for you while they wait for payment. Each pre-owned item is one of a kind, so checkout is completed one item at a time through Stripe."
        actions={
          <Link href="/browse-listings" className={secondaryButtonClass}>
            <ShoppingBag className="size-4" aria-hidden="true" />
            Keep browsing
          </Link>
        }
      />

      {loading && items.length === 0 ? (
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <div key={index} className="card-surface flex items-center gap-4 p-4">
              <Skeleton className="size-20 shrink-0 rounded-xl" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-4 w-40" />
                <Skeleton className="h-5 w-64 max-w-full" />
                <Skeleton className="h-3 w-48" />
              </div>
            </div>
          ))}
        </div>
      ) : error && items.length === 0 ? (
        <LoadError message={error} onRetry={() => void load()} />
      ) : items.length === 0 ? (
        <EmptyState
          icon={ShoppingCart}
          title="Your cart is empty"
          description="Tap “Add to cart” on any live listing to reserve it here, or use the heart to save it to your wishlist for later."
          action={
            <Link href="/browse-listings" className={primaryButtonClass}>
              Browse listings
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          }
        />
      ) : (
        <div className="grid gap-6 xl:grid-cols-[minmax(0,1.6fr)_minmax(17rem,1fr)] xl:items-start">
          <div className="min-w-0 space-y-3">
            {error && (
              <div className="rounded-xl border border-destructive/25 bg-destructive/8 px-3.5 py-2.5 text-sm text-destructive">
                {error}
              </div>
            )}
            <p className="text-sm text-muted-foreground">
              <span className="font-semibold text-foreground">{items.length}</span>{" "}
              {items.length === 1 ? "item" : "items"} waiting for payment
            </p>
            {items.map((order) => {
              const sellerName =
                order.seller?.businessName || order.seller?.name || "Bechedaw seller";
              const image = order.listing?.image;
              const busy = payingId === order.id || removingId === order.id;
              return (
                <article key={order.id} className="card-surface p-4 sm:p-5">
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                    <Link
                      href={`/dashboard/user/orders/${order.id}`}
                      className="relative block size-20 shrink-0 overflow-hidden rounded-xl bg-secondary"
                      aria-label={order.listing?.title || order.orderNumber}
                    >
                      {image ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={image}
                          alt={order.listing?.title || ""}
                          className="size-full object-cover"
                          loading="lazy"
                        />
                      ) : (
                        <span className="flex size-full items-center justify-center text-muted-foreground">
                          <ImageOff className="size-5" aria-hidden="true" />
                        </span>
                      )}
                    </Link>

                    <div className="min-w-0 flex-1">
                      <h3 className="truncate text-base font-semibold text-foreground">
                        {order.listing?.title || "Listing unavailable"}
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                        {sellerName} · {order.orderNumber}
                        {order.createdAt ? ` · Added ${formatDate(order.createdAt)}` : ""}
                      </p>
                      <p className="mt-1.5 text-xs text-muted-foreground">
                        Reserved for you — complete payment to confirm this order.
                      </p>
                    </div>

                    <div className="flex shrink-0 flex-col items-stretch gap-2 sm:items-end">
                      <p className="font-heading text-lg leading-none font-semibold text-primary">
                        {money(order.amount)}
                      </p>
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          onClick={() => void pay(order)}
                          disabled={busy}
                          className={`${primaryButtonClass} h-9 px-3.5 text-xs`}
                        >
                          {payingId === order.id ? (
                            <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
                          ) : (
                            <CreditCard className="size-3.5" aria-hidden="true" />
                          )}
                          Pay now
                        </button>
                        <button
                          type="button"
                          onClick={() => void remove(order)}
                          disabled={busy}
                          className={`${secondaryButtonClass} h-9 px-3.5 text-xs`}
                        >
                          {removingId === order.id ? (
                            <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
                          ) : (
                            <Trash2 className="size-3.5" aria-hidden="true" />
                          )}
                          Remove
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          <aside className="card-surface min-w-0 p-5 sm:p-6 xl:sticky xl:top-24">
            <h2 className="text-lg font-semibold text-foreground">Order summary</h2>
            <dl className="mt-4 space-y-3 text-sm">
              <div className="flex items-center justify-between gap-3">
                <dt className="min-w-0 text-muted-foreground">
                  Items ({items.length}) — reserved, unpaid
                </dt>
                <dd className="shrink-0 font-medium whitespace-nowrap text-foreground">
                  {money(total)}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-3 border-t border-border pt-3">
                <dt className="font-semibold text-foreground">Total due</dt>
                <dd className="shrink-0 font-heading text-xl leading-none font-semibold whitespace-nowrap text-primary">
                  {money(total)}
                </dd>
              </div>
            </dl>
            <p className="mt-4 flex items-start gap-2 rounded-xl bg-accent/60 px-3.5 py-3 text-xs leading-relaxed text-accent-foreground">
              <ShieldCheck className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
              Payments are processed securely by Stripe in BDT. Use “Pay now” on each item to
              complete checkout — unpaid items stay in your cart until you remove them.
            </p>
            <Link
              href="/dashboard/user/orders"
              className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
            >
              View all my orders
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </aside>
        </div>
      )}
    </div>
  );
}
