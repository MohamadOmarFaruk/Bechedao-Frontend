"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Bell,
  BellRing,
  CheckCheck,
  Loader2,
  Trash2,
  X,
} from "lucide-react";
import { api, errorMessage, timeAgo, type NotificationItem } from "@/lib/bechedaw";
import { cn } from "@/lib/utils";

export function notificationHref(item: NotificationItem, role?: string | null) {
  const id = item.relatedId || "";
  const type = item.type || "";
  const isAdmin = role === "admin";
  const isSeller = role === "seller";

  if (type === "order_placed") {
    if (isAdmin) return id ? `/dashboard/admin/orders/${id}` : "/dashboard/admin/orders";
    if (isSeller) return id ? `/dashboard/seller/sales/${id}` : "/dashboard/seller/sales";
    return id ? `/dashboard/user/orders/${id}` : "/dashboard/user/orders";
  }

  if (
    ["order_paid", "payment_verified", "order_confirmed", "order_shipped", "order_delivered", "order_cancelled", "order_refunded", "order_created"].includes(
      type,
    )
  ) {
    if (isAdmin) return id ? `/dashboard/admin/orders/${id}` : "/dashboard/admin/orders";
    if (isSeller) return id ? `/dashboard/seller/sales/${id}` : "/dashboard/seller/sales";
    return id ? `/dashboard/user/orders/${id}` : "/dashboard/user/orders";
  }

  if (type.startsWith("listing_")) {
    if (isAdmin) return "/dashboard/admin/listings";
    if (isSeller) return "/dashboard/seller/listings";
    return id ? `/listings/${id}` : "/browse-listings";
  }

  if (
    ["seller_application", "seller_approved", "seller_rejected", "seller_application_submitted"].includes(type)
  ) {
    if (isAdmin) return "/dashboard/admin/sellers";
    if (isSeller && type !== "seller_rejected") return "/dashboard/seller";
    return "/dashboard/user/become-seller";
  }

  if (type === "review_received") {
    if (isAdmin) return "/dashboard/admin/reviews";
    if (isSeller) return "/dashboard/seller";
    return "/dashboard/user/reviews";
  }

  if (type === "review_removed") {
    if (isAdmin) return "/dashboard/admin/reviews";
    return "/dashboard/user/reviews";
  }

  if (type.startsWith("account_")) return "/dashboard/user/profile";

  return "/dashboard";
}

export default function NotificationBell({ role }: { role?: string | null }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<NotificationItem[]>([]);
  const [unread, setUnread] = useState(0);
  const [loading, setLoading] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [markingAll, setMarkingAll] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);

  const load = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const res = await api<{ data: NotificationItem[]; unreadCount: number }>(
        "/api/notifications?limit=8",
      );
      setItems(res.data || []);
      setUnread(res.unreadCount || 0);
      setLoaded(true);
    } catch {
      // Signed out or backend unavailable — fail quietly in the navbar.
    } finally {
      if (!silent) setLoading(false);
    }
  }, []);

  useEffect(() => {
    load(true);
    const timer = window.setInterval(() => {
      if (document.visibilityState === "visible") load(true);
    }, 30_000);
    return () => window.clearInterval(timer);
  }, [load]);

  useEffect(() => {
    if (!open) return;
    load();
    const onPointerDown = (event: MouseEvent | TouchEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("touchstart", onPointerDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("touchstart", onPointerDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open, load]);

  const openItem = async (item: NotificationItem) => {
    if (!item.isRead) {
      api(`/api/notifications/${item.id}/read`, { method: "PATCH" })
        .then(() => {
          setItems((prev) =>
            prev.map((entry) => (entry.id === item.id ? { ...entry, isRead: true } : entry)),
          );
          setUnread((count) => Math.max(0, count - 1));
        })
        .catch(() => undefined);
    }
    setOpen(false);
    router.push(notificationHref(item, role));
  };

  const markAllRead = async () => {
    if (unread === 0 || markingAll) return;
    setMarkingAll(true);
    try {
      await api("/api/notifications/read-all", { method: "PATCH" });
      setItems((prev) => prev.map((entry) => ({ ...entry, isRead: true })));
      setUnread(0);
    } catch (error) {
      console.error(errorMessage(error));
    } finally {
      setMarkingAll(false);
    }
  };

  const removeItem = async (id: string) => {
    setBusyId(id);
    try {
      await api(`/api/notifications/${id}`, { method: "DELETE" });
      const target = items.find((entry) => entry.id === id);
      setItems((prev) => prev.filter((entry) => entry.id !== id));
      if (target && !target.isRead) setUnread((count) => Math.max(0, count - 1));
    } catch {
      // Ignore transient delete failures; the list refreshes on next poll.
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div ref={wrapperRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-label={unread > 0 ? `Notifications (${unread} unread)` : "Notifications"}
        aria-expanded={open}
        aria-haspopup="true"
        className="relative inline-flex size-9 items-center justify-center rounded-full border border-border bg-card text-foreground transition hover:border-primary/40 hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        {unread > 0 ? (
          <BellRing className="size-4" aria-hidden="true" />
        ) : (
          <Bell className="size-4" aria-hidden="true" />
        )}
        {unread > 0 && (
          <span className="absolute -top-1 -right-1 inline-flex min-w-[1.15rem] items-center justify-center rounded-full bg-destructive px-1 text-[0.62rem] leading-[1.15rem] font-bold text-white ring-2 ring-background">
            {unread > 9 ? "9+" : unread}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute top-full right-0 z-50 mt-2 w-[min(22rem,calc(100vw-2rem))] overflow-hidden rounded-2xl border border-border bg-popover text-popover-foreground shadow-2xl">
          <div className="flex items-center justify-between gap-2 border-b border-border px-4 py-3">
            <div>
              <p className="text-sm font-semibold text-foreground">Notifications</p>
              <p className="text-xs text-muted-foreground">
                {unread > 0 ? `${unread} unread` : "You're all caught up"}
              </p>
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={markAllRead}
                disabled={unread === 0 || markingAll}
                className="inline-flex items-center gap-1 rounded-lg px-2 py-1.5 text-xs font-medium text-primary transition hover:bg-accent disabled:cursor-not-allowed disabled:opacity-40"
              >
                {markingAll ? (
                  <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
                ) : (
                  <CheckCheck className="size-3.5" aria-hidden="true" />
                )}
                Mark all read
              </button>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close notifications"
                className="inline-flex size-7 items-center justify-center rounded-full text-muted-foreground transition hover:bg-muted hover:text-foreground"
              >
                <X className="size-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="max-h-[24rem] overflow-y-auto">
            {loading && !loaded ? (
              <div className="flex items-center justify-center gap-2 px-4 py-10 text-sm text-muted-foreground">
                <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                Loading notifications…
              </div>
            ) : items.length === 0 ? (
              <div className="px-4 py-10 text-center">
                <span className="mx-auto inline-flex size-10 items-center justify-center rounded-full bg-secondary text-primary">
                  <Bell className="size-4" aria-hidden="true" />
                </span>
                <p className="mt-3 text-sm font-medium text-foreground">No notifications yet</p>
                <p className="mt-1 text-xs text-muted-foreground">
                  Order updates and account alerts will appear here.
                </p>
              </div>
            ) : (
              <ul className="divide-y divide-border">
                {items.map((item) => (
                  <li
                    key={item.id}
                    className={cn(
                      "group relative flex gap-3 px-4 py-3 transition hover:bg-muted/60",
                      !item.isRead && "bg-accent/45",
                    )}
                  >
                    <button
                      type="button"
                      onClick={() => openItem(item)}
                      className="min-w-0 flex-1 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                    >
                      <span className="flex items-start gap-2">
                        {!item.isRead && (
                          <span
                            className="mt-1.5 size-2 shrink-0 rounded-full bg-marigold"
                            aria-label="Unread"
                          />
                        )}
                        <span className="min-w-0">
                          <span className="block truncate text-sm font-semibold text-foreground">
                            {item.title}
                          </span>
                          <span className="mt-0.5 line-clamp-2 block text-xs leading-relaxed text-muted-foreground">
                            {item.message}
                          </span>
                          <span className="mt-1 block text-[0.68rem] text-muted-foreground/80">
                            {item.createdAt ? timeAgo(item.createdAt) : ""}
                          </span>
                        </span>
                      </span>
                    </button>
                    <button
                      type="button"
                      onClick={() => removeItem(item.id)}
                      disabled={busyId === item.id}
                      aria-label="Delete notification"
                      className="mt-0.5 inline-flex size-7 shrink-0 items-center justify-center rounded-full text-muted-foreground/70 transition hover:bg-destructive/10 hover:text-destructive disabled:opacity-40"
                    >
                      {busyId === item.id ? (
                        <Loader2 className="size-3.5 animate-spin" aria-hidden="true" />
                      ) : (
                        <Trash2 className="size-3.5" aria-hidden="true" />
                      )}
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
