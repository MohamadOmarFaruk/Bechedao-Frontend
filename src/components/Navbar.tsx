"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import toast from "react-hot-toast";
import {
  ChevronDown,
  Heart,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Search,
  ShoppingCart,
  Sparkles,
  Store,
  UserRound,
} from "lucide-react";
import Logo from "@/components/Logo";
import ThemeToggle from "@/components/theme-toggle";
import NotificationBell from "@/components/NotificationBell";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { authClient, useSession, type SessionUser } from "@/lib/auth-client";
import {
  CART_EVENT,
  WISHLIST_EVENT,
  api,
  clearTokenCache,
  ordersHrefForRole,
  type Order,
  type Paged,
} from "@/lib/bechedaw";
import { cn } from "@/lib/utils";

const NAV_LINKS = [
  { label: "Home", href: "/" },
  { label: "Browse listings", href: "/browse-listings" },
  { label: "Categories", href: "/categories" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
];

function dashboardHref(user: SessionUser) {
  if (user.role === "admin") return "/dashboard/admin";
  if (user.role === "seller") return "/dashboard/seller";
  return "/dashboard/user";
}

function profileHref(user: SessionUser) {
  return user.role === "seller" ? "/dashboard/seller/profile" : "/dashboard/user/profile";
}

function ordersLabel(user: SessionUser) {
  if (user.role === "admin") return "All orders";
  if (user.role === "seller") return "My purchases";
  return "My orders";
}

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const user = session?.user as SessionUser | undefined;

  const [query, setQuery] = useState("");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [wishlistCount, setWishlistCount] = useState(0);
  const [cartCount, setCartCount] = useState(0);
  const menuRef = useRef<HTMLDivElement>(null);
  const userId = user?.id;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Keep the wishlist badge in the navbar in sync with saves/removals anywhere in the app.
  useEffect(() => {
    if (!userId) {
      setWishlistCount(0);
      return;
    }
    let cancelled = false;
    const loadCount = () => {
      api<{ ids?: string[] }>("/api/wishlist")
        .then((res) => {
          if (!cancelled) setWishlistCount((res.ids || []).length);
        })
        .catch(() => undefined);
    };
    loadCount();
    const onWishlistChange = () => loadCount();
    const onFocus = () => loadCount();
    window.addEventListener(WISHLIST_EVENT, onWishlistChange);
    window.addEventListener("focus", onFocus);
    return () => {
      cancelled = true;
      window.removeEventListener(WISHLIST_EVENT, onWishlistChange);
      window.removeEventListener("focus", onFocus);
    };
  }, [userId, pathname]);

  // Cart = the signed-in buyer's pending unpaid orders (reserved items).
  useEffect(() => {
    if (!userId) {
      setCartCount(0);
      return;
    }
    let cancelled = false;
    const loadCart = () => {
      api<Paged<Order>>("/api/orders/my?status=pending&limit=50")
        .then((res) => {
          if (cancelled) return;
          const pending = (res.data || []).filter(
            (order) => order.status === "pending" && order.paymentStatus === "unpaid",
          );
          setCartCount(pending.length);
        })
        .catch(() => undefined);
    };
    loadCart();
    const onCartChange = () => loadCart();
    const onFocus = () => loadCart();
    window.addEventListener(CART_EVENT, onCartChange);
    window.addEventListener("focus", onFocus);
    return () => {
      cancelled = true;
      window.removeEventListener(CART_EVENT, onCartChange);
      window.removeEventListener("focus", onFocus);
    };
  }, [userId, pathname]);

  useEffect(() => {
    setMobileOpen(false);
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!menuOpen) return;
    const onPointerDown = (event: MouseEvent | TouchEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("touchstart", onPointerDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("touchstart", onPointerDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [menuOpen]);

  const submitSearch = (event: FormEvent) => {
    event.preventDefault();
    const trimmed = query.trim();
    setMobileOpen(false);
    router.push(
      trimmed ? `/browse-listings?search=${encodeURIComponent(trimmed)}` : "/browse-listings",
    );
  };

  const openAssistant = () => {
    window.dispatchEvent(new CustomEvent("bechedaw:assistant-open"));
  };

  const handleSignOut = async () => {
    if (signingOut) return;
    setSigningOut(true);
    try {
      await authClient.signOut();
      clearTokenCache();
      setMenuOpen(false);
      toast.success("Signed out. See you soon!");
      router.push("/");
      router.refresh();
    } catch {
      toast.error("Could not sign out. Please try again.");
    } finally {
      setSigningOut(false);
    }
  };

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);

  const displayName = user?.businessName || user?.name || "Account";
  const roleLabel = user?.role === "admin" ? "Admin" : user?.role === "seller" ? "Seller" : "Buyer";

  return (
    <header
      className={cn(
        "sticky top-0 z-50 border-b border-border/80 bg-background/85 backdrop-blur-xl transition-shadow",
        scrolled && "shadow-[0_10px_30px_-24px_rgba(15,59,44,0.5)]",
      )}
    >
      <div className="container-page flex h-16 items-center gap-3">
        <Logo className="shrink-0" />

        <nav aria-label="Primary" className="ml-4 hidden items-center gap-0.5 lg:flex">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                "relative rounded-lg px-3 py-2 text-sm font-medium transition",
                isActive(link.href)
                  ? "text-primary"
                  : "text-foreground/75 hover:bg-muted hover:text-foreground",
              )}
            >
              {link.label}
              {isActive(link.href) && (
                <span className="absolute inset-x-3 -bottom-[1.05rem] h-0.5 rounded-full bg-marigold" />
              )}
            </Link>
          ))}
        </nav>

        <form
          onSubmit={submitSearch}
          role="search"
          className="relative ml-auto hidden min-w-0 flex-1 md:block md:max-w-xs xl:max-w-sm"
        >
          <Search
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <label htmlFor="navbar-search" className="sr-only">
            Search listings
          </label>
          <input
            id="navbar-search"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search laptops, cameras, furniture…"
            className="h-9.5 w-full rounded-full border border-border bg-card pr-3 pl-9 text-sm text-foreground placeholder:text-muted-foreground/80 focus:border-primary focus:ring-2 focus:ring-ring/25 focus:outline-none"
          />
        </form>

        <div className="ml-auto flex items-center gap-1.5 md:ml-0">
          <button
            type="button"
            onClick={openAssistant}
            className="hidden h-9 items-center gap-1.5 rounded-full border border-border bg-card px-3 text-sm font-medium text-foreground transition hover:border-marigold/60 hover:bg-accent xl:inline-flex"
            aria-label="Open Bechedaw Assistant"
          >
            <Sparkles className="size-4 text-marigold-strong" aria-hidden="true" />
            Ask Bechedaw
          </button>
          <button
            type="button"
            onClick={openAssistant}
            aria-label="Open Bechedaw Assistant"
            className="inline-flex size-9 items-center justify-center rounded-full border border-border bg-card text-foreground transition hover:border-marigold/60 hover:bg-accent xl:hidden"
          >
            <Sparkles className="size-4 text-marigold-strong" aria-hidden="true" />
          </button>

          <ThemeToggle />

          {!isPending && user && (
            <>
              {user.role !== "admin" && (
                <Link
                  href="/dashboard/user/cart"
                  aria-label={
                    cartCount > 0
                      ? `Cart (${cartCount} ${cartCount === 1 ? "item" : "items"})`
                      : "Cart"
                  }
                  title="Cart"
                  className="relative hidden size-9 items-center justify-center rounded-full border border-border bg-card text-foreground transition hover:border-primary/40 hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:inline-flex"
                >
                  <ShoppingCart className="size-4" aria-hidden="true" />
                  {cartCount > 0 && (
                    <span className="absolute -top-1 -right-1 inline-flex min-w-[1.15rem] items-center justify-center rounded-full bg-primary px-1 text-[0.62rem] leading-[1.15rem] font-bold text-primary-foreground ring-2 ring-background">
                      {cartCount > 9 ? "9+" : cartCount}
                    </span>
                  )}
                </Link>
              )}
              <Link
                href="/dashboard/user/wishlist"
                aria-label={
                  wishlistCount > 0
                    ? `Wishlist (${wishlistCount} saved)`
                    : "Wishlist"
                }
                title="Wishlist"
                className="relative hidden size-9 items-center justify-center rounded-full border border-border bg-card text-foreground transition hover:border-primary/40 hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:inline-flex"
              >
                <Heart className="size-4" aria-hidden="true" />
                {wishlistCount > 0 && (
                  <span className="absolute -top-1 -right-1 inline-flex min-w-[1.15rem] items-center justify-center rounded-full bg-marigold px-1 text-[0.62rem] leading-[1.15rem] font-bold text-[#1d1403] ring-2 ring-background">
                    {wishlistCount > 9 ? "9+" : wishlistCount}
                  </span>
                )}
              </Link>
              <Link
                href={ordersHrefForRole(user.role)}
                aria-label={ordersLabel(user)}
                title={ordersLabel(user)}
                className="relative hidden size-9 items-center justify-center rounded-full border border-border bg-card text-foreground transition hover:border-primary/40 hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:inline-flex"
              >
                <Package className="size-4" aria-hidden="true" />
              </Link>
            </>
          )}

          {!isPending && user && <NotificationBell role={user.role} />}

          {isPending ? (
            <span className="size-9 animate-pulse rounded-full bg-muted" aria-hidden="true" />
          ) : user ? (
            <div ref={menuRef} className="relative">
              <button
                type="button"
                onClick={() => setMenuOpen((value) => !value)}
                aria-expanded={menuOpen}
                aria-haspopup="menu"
                className="inline-flex h-9 items-center gap-1.5 rounded-full border border-border bg-card pr-2 pl-1 text-sm font-medium text-foreground transition hover:border-primary/40 hover:bg-accent"
              >
                <span className="inline-flex size-7 items-center justify-center overflow-hidden rounded-full bg-primary text-xs font-bold text-primary-foreground">
                  {user.image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={user.image}
                      alt={user.name || "Account"}
                      className="size-full object-cover"
                    />
                  ) : (
                    (user.name || "U").slice(0, 1).toUpperCase()
                  )}
                </span>
                <span className="hidden max-w-[7.5rem] truncate text-sm sm:inline">
                  {displayName.split(" ")[0]}
                </span>
                <ChevronDown
                  className={cn("size-3.5 text-muted-foreground transition", menuOpen && "rotate-180")}
                  aria-hidden="true"
                />
              </button>

              {menuOpen && (
                <div
                  role="menu"
                  className="absolute top-full right-0 z-50 mt-2 w-60 overflow-hidden rounded-2xl border border-border bg-popover p-1.5 text-popover-foreground shadow-2xl"
                >
                  <div className="border-b border-border px-3 pt-2 pb-3">
                    <p className="truncate text-sm font-semibold text-foreground">
                      {user.name || "Bechedaw member"}
                    </p>
                    <p className="truncate text-xs text-muted-foreground">{user.email}</p>
                    <span className="mt-2 inline-flex rounded-full bg-accent px-2 py-0.5 text-[0.65rem] font-semibold tracking-wide text-accent-foreground uppercase">
                      {roleLabel}
                    </span>
                  </div>
                  <Link
                    href={dashboardHref(user)}
                    role="menuitem"
                    className="mt-1 flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-foreground transition hover:bg-muted"
                  >
                    <LayoutDashboard className="size-4 text-muted-foreground" aria-hidden="true" />
                    Dashboard
                  </Link>
                  <Link
                    href={ordersHrefForRole(user.role)}
                    role="menuitem"
                    className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-foreground transition hover:bg-muted"
                  >
                    <Package className="size-4 text-muted-foreground" aria-hidden="true" />
                    {ordersLabel(user)}
                  </Link>
                  {user.role !== "admin" && (
                    <Link
                      href="/dashboard/user/cart"
                      role="menuitem"
                      className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-foreground transition hover:bg-muted"
                    >
                      <ShoppingCart className="size-4 text-muted-foreground" aria-hidden="true" />
                      My cart
                      {cartCount > 0 && (
                        <span className="ml-auto rounded-full bg-primary px-2 py-0.5 text-[0.65rem] font-semibold text-primary-foreground">
                          {cartCount}
                        </span>
                      )}
                    </Link>
                  )}
                  <Link
                    href="/dashboard/user/wishlist"
                    role="menuitem"
                    className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-foreground transition hover:bg-muted"
                  >
                    <Heart className="size-4 text-muted-foreground" aria-hidden="true" />
                    Wishlist
                    {wishlistCount > 0 && (
                      <span className="ml-auto rounded-full bg-accent px-2 py-0.5 text-[0.65rem] font-semibold text-accent-foreground">
                        {wishlistCount}
                      </span>
                    )}
                  </Link>
                  {user.role === "seller" && (
                    <Link
                      href="/dashboard/seller/listings"
                      role="menuitem"
                      className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-foreground transition hover:bg-muted"
                    >
                      <Store className="size-4 text-muted-foreground" aria-hidden="true" />
                      My listings
                    </Link>
                  )}
                  <Link
                    href={profileHref(user)}
                    role="menuitem"
                    className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-foreground transition hover:bg-muted"
                  >
                    <UserRound className="size-4 text-muted-foreground" aria-hidden="true" />
                    Profile settings
                  </Link>
                  <button
                    type="button"
                    role="menuitem"
                    onClick={handleSignOut}
                    disabled={signingOut}
                    className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm text-destructive transition hover:bg-destructive/10 disabled:opacity-60"
                  >
                    <LogOut className="size-4" aria-hidden="true" />
                    {signingOut ? "Signing out…" : "Sign out"}
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="hidden items-center gap-1.5 sm:flex">
              <Link
                href="/login"
                className="inline-flex h-9 items-center rounded-full px-3.5 text-sm font-medium text-foreground transition hover:bg-muted"
              >
                Log in
              </Link>
              <Link
                href="/register"
                className="inline-flex h-9 items-center rounded-full bg-primary px-4 text-sm font-semibold text-primary-foreground shadow-sm transition hover:bg-primary/90"
              >
                Join free
              </Link>
            </div>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="Open menu"
            className="inline-flex size-9 items-center justify-center rounded-full border border-border bg-card text-foreground transition hover:bg-accent lg:hidden"
          >
            <Menu className="size-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetContent side="right" className="w-[19rem] p-0">
          <SheetHeader className="border-b border-border px-5 py-4">
            <SheetTitle>
              <Logo />
            </SheetTitle>
          </SheetHeader>
          <div className="flex-1 overflow-y-auto px-4 py-4">
            <form onSubmit={submitSearch} role="search" className="relative mb-4">
              <Search
                className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden="true"
              />
              <label htmlFor="mobile-search" className="sr-only">
                Search listings
              </label>
              <input
                id="mobile-search"
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search Bechedaw…"
                className="h-10 w-full rounded-full border border-border bg-card pr-3 pl-9 text-sm focus:border-primary focus:outline-none"
              />
            </form>

            <nav aria-label="Mobile" className="space-y-1">
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    "block rounded-xl px-3 py-2.5 text-sm font-medium transition",
                    isActive(link.href)
                      ? "bg-accent text-accent-foreground"
                      : "text-foreground hover:bg-muted",
                  )}
                >
                  {link.label}
                </Link>
              ))}
              <Link
                href="/become-seller"
                onClick={() => setMobileOpen(false)}
                className="block rounded-xl px-3 py-2.5 text-sm font-medium text-foreground transition hover:bg-muted"
              >
                Become a seller
              </Link>
            </nav>

            <div className="mt-5 border-t border-border pt-5">
              {user ? (
                <div className="space-y-2">
                  <div className="rounded-xl bg-muted px-3 py-2.5">
                    <p className="truncate text-sm font-semibold text-foreground">
                      {user.name || "Bechedaw member"}
                    </p>
                    <p className="truncate text-xs text-muted-foreground">{user.email}</p>
                  </div>
                  <Link
                    href={dashboardHref(user)}
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center gap-2 rounded-xl bg-primary px-3 py-2.5 text-sm font-semibold text-primary-foreground"
                  >
                    <LayoutDashboard className="size-4" aria-hidden="true" />
                    Go to dashboard
                  </Link>
                  <div className="grid grid-cols-2 gap-2">
                    <Link
                      href={ordersHrefForRole(user.role)}
                      onClick={() => setMobileOpen(false)}
                      className="flex items-center gap-2 rounded-xl border border-border px-3 py-2.5 text-sm font-medium text-foreground transition hover:bg-muted"
                    >
                      <Package className="size-4 text-muted-foreground" aria-hidden="true" />
                      {ordersLabel(user)}
                    </Link>
                    {user.role !== "admin" && (
                      <Link
                        href="/dashboard/user/cart"
                        onClick={() => setMobileOpen(false)}
                        className="flex items-center gap-2 rounded-xl border border-border px-3 py-2.5 text-sm font-medium text-foreground transition hover:bg-muted"
                      >
                        <ShoppingCart className="size-4 text-muted-foreground" aria-hidden="true" />
                        My cart
                        {cartCount > 0 && (
                          <span className="ml-auto rounded-full bg-primary px-1.5 py-0.5 text-[0.65rem] font-semibold text-primary-foreground">
                            {cartCount}
                          </span>
                        )}
                      </Link>
                    )}
                    <Link
                      href="/dashboard/user/wishlist"
                      onClick={() => setMobileOpen(false)}
                      className="flex items-center gap-2 rounded-xl border border-border px-3 py-2.5 text-sm font-medium text-foreground transition hover:bg-muted"
                    >
                      <Heart className="size-4 text-muted-foreground" aria-hidden="true" />
                      Wishlist
                      {wishlistCount > 0 && (
                        <span className="ml-auto rounded-full bg-accent px-1.5 py-0.5 text-[0.65rem] font-semibold text-accent-foreground">
                          {wishlistCount}
                        </span>
                      )}
                    </Link>
                    {user.role === "seller" && (
                      <Link
                        href="/dashboard/seller/listings"
                        onClick={() => setMobileOpen(false)}
                        className="flex items-center gap-2 rounded-xl border border-border px-3 py-2.5 text-sm font-medium text-foreground transition hover:bg-muted"
                      >
                        <Store className="size-4 text-muted-foreground" aria-hidden="true" />
                        My listings
                      </Link>
                    )}
                    <Link
                      href={profileHref(user)}
                      onClick={() => setMobileOpen(false)}
                      className="flex items-center gap-2 rounded-xl border border-border px-3 py-2.5 text-sm font-medium text-foreground transition hover:bg-muted"
                    >
                      <UserRound className="size-4 text-muted-foreground" aria-hidden="true" />
                      Profile settings
                    </Link>
                  </div>
                  <button
                    type="button"
                    onClick={handleSignOut}
                    disabled={signingOut}
                    className="flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-left text-sm font-medium text-destructive transition hover:bg-destructive/10"
                  >
                    <LogOut className="size-4" aria-hidden="true" />
                    {signingOut ? "Signing out…" : "Sign out"}
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-2">
                  <Link
                    href="/login"
                    onClick={() => setMobileOpen(false)}
                    className="inline-flex h-10 items-center justify-center rounded-xl border border-border text-sm font-medium text-foreground transition hover:bg-muted"
                  >
                    Log in
                  </Link>
                  <Link
                    href="/register"
                    onClick={() => setMobileOpen(false)}
                    className="inline-flex h-10 items-center justify-center rounded-xl bg-primary text-sm font-semibold text-primary-foreground"
                  >
                    Join free
                  </Link>
                </div>
              )}
            </div>
          </div>
        </SheetContent>
      </Sheet>
    </header>
  );
}
