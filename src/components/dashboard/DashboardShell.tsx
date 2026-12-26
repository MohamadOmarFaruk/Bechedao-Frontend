"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import toast from "react-hot-toast";
import {
  ClipboardList,
  ExternalLink,
  Heart,
  LayoutDashboard,
  Loader2,
  LogOut,
  Menu,
  Package,
  PlusCircle,
  ReceiptText,
  RefreshCw,
  ShieldAlert,
  ShoppingBag,
  ShoppingCart,
  Star,
  Store,
  Tags,
  UserRound,
  Users,
  type LucideIcon,
} from "lucide-react";
import Logo from "@/components/Logo";
import Avatar from "@/components/Avatar";
import SellerGate from "@/components/SellerGate";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { authClient, useSession } from "@/lib/auth-client";
import {
  ApiError,
  ROLE_LABEL,
  api,
  clearTokenCache,
  errorMessage,
  type Role,
  type User,
} from "@/lib/bechedaw";
import { cn } from "@/lib/utils";

type ShellRole = "user" | "seller" | "admin";

type NavItem = { label: string; href: string; icon: LucideIcon; exact?: boolean };

const NAV_ITEMS: Record<ShellRole, NavItem[]> = {
  user: [
    { label: "Overview", href: "/dashboard/user", icon: LayoutDashboard, exact: true },
    { label: "My orders", href: "/dashboard/user/orders", icon: Package },
    { label: "My cart", href: "/dashboard/user/cart", icon: ShoppingCart },
    { label: "Wishlist", href: "/dashboard/user/wishlist", icon: Heart },
    { label: "My reviews", href: "/dashboard/user/reviews", icon: Star },
    { label: "Become a seller", href: "/dashboard/user/become-seller", icon: Store },
    { label: "Profile", href: "/dashboard/user/profile", icon: UserRound },
  ],
  seller: [
    { label: "Overview", href: "/dashboard/seller", icon: LayoutDashboard, exact: true },
    { label: "My listings", href: "/dashboard/seller/listings", icon: Package },
    { label: "Add listing", href: "/dashboard/seller/listings/create", icon: PlusCircle },
    { label: "Sales", href: "/dashboard/seller/sales", icon: ShoppingBag },
    { label: "My purchases", href: "/dashboard/seller/purchases", icon: ClipboardList },
    { label: "Profile", href: "/dashboard/seller/profile", icon: UserRound },
  ],
  admin: [
    { label: "Overview", href: "/dashboard/admin", icon: LayoutDashboard, exact: true },
    { label: "Users", href: "/dashboard/admin/users", icon: Users },
    { label: "Seller applications", href: "/dashboard/admin/sellers", icon: Store },
    { label: "Listings", href: "/dashboard/admin/listings", icon: Package },
    { label: "Categories", href: "/dashboard/admin/categories", icon: Tags },
    { label: "Orders", href: "/dashboard/admin/orders", icon: ClipboardList },
    { label: "Transactions", href: "/dashboard/admin/transactions", icon: ReceiptText },
    { label: "Reviews", href: "/dashboard/admin/reviews", icon: Star },
  ],
};

const ROLE_TITLE: Record<ShellRole, string> = {
  user: "Buyer dashboard",
  seller: "Seller dashboard",
  admin: "Admin dashboard",
};

export function dashboardHomeForRole(role?: string | null) {
  if (role === "admin") return "/dashboard/admin";
  if (role === "seller") return "/dashboard/seller";
  return "/dashboard/user";
}

type DashboardContextValue = {
  user: User | null;
  refreshUser: () => Promise<User | null>;
};

const DashboardContext = createContext<DashboardContextValue | null>(null);

export function useDashboardUser() {
  const context = useContext(DashboardContext);
  if (!context) {
    throw new Error("useDashboardUser must be used inside DashboardShell");
  }
  return context;
}

function isNavActive(pathname: string, item: NavItem) {
  if (item.exact) return pathname === item.href;
  return pathname === item.href || pathname.startsWith(`${item.href}/`);
}

function SidebarBody({
  role,
  user,
  items,
  onNavigate,
  onSignOut,
  signingOut,
}: {
  role: ShellRole;
  user: User;
  items: NavItem[];
  onNavigate?: () => void;
  onSignOut: () => void;
  signingOut: boolean;
}) {
  const pathname = usePathname();
  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between gap-2 px-4 pt-5 pb-4">
        <div>
          <p className="text-[0.68rem] font-semibold tracking-[0.16em] text-marigold-strong uppercase">
            {ROLE_TITLE[role]}
          </p>
          <p className="mt-0.5 truncate text-sm font-semibold text-foreground">
            {user.businessName || user.name || "Bechedaw member"}
          </p>
        </div>
        <span className="shrink-0 rounded-full bg-accent px-2.5 py-1 text-[0.66rem] font-semibold text-accent-foreground">
          {ROLE_LABEL[user.role] || user.role}
        </span>
      </div>

      <nav aria-label={`${ROLE_TITLE[role]} navigation`} className="flex-1 space-y-1 overflow-y-auto px-3 py-2">
        {items.map((item) => {
          const active = isNavActive(pathname, item);
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onNavigate}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition",
                active
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "text-foreground/80 hover:bg-muted hover:text-foreground",
              )}
            >
              <Icon className="size-4 shrink-0" aria-hidden="true" />
              <span className="truncate">{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="space-y-2 border-t border-border p-3">
        <Link
          href="/browse-listings"
          onClick={onNavigate}
          className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-foreground/80 transition hover:bg-muted hover:text-foreground"
        >
          <ExternalLink className="size-4" aria-hidden="true" />
          Visit marketplace
        </Link>
        {user.role !== "user" && (
          <Link
            href="/dashboard/user"
            onClick={onNavigate}
            className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-foreground/80 transition hover:bg-muted hover:text-foreground"
          >
            <ShoppingBag className="size-4" aria-hidden="true" />
            Buying dashboard
          </Link>
        )}
        <div className="mt-1 flex items-center gap-2.5 rounded-xl bg-muted/60 p-2.5">
          <Avatar src={user.image} name={user.name} className="size-9" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-semibold text-foreground">{user.name || "Member"}</p>
            <p className="truncate text-[0.7rem] text-muted-foreground">{user.email}</p>
          </div>
          <button
            type="button"
            onClick={onSignOut}
            disabled={signingOut}
            aria-label="Sign out"
            title="Sign out"
            className="inline-flex size-8 shrink-0 items-center justify-center rounded-full text-muted-foreground transition hover:bg-destructive/10 hover:text-destructive disabled:opacity-50"
          >
            {signingOut ? (
              <Loader2 className="size-4 animate-spin" aria-hidden="true" />
            ) : (
              <LogOut className="size-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function DashboardShell({
  role,
  children,
}: {
  role: ShellRole;
  children: ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const { data: session, isPending } = useSession();

  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<{ message: string; blocked: boolean } | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  const loadUser = useCallback(async (): Promise<User | null> => {
    try {
      const res = await api<{ data: User }>("/api/users/me");
      const me = res.data;
      setUser(me);
      setError(null);
      return me;
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        clearTokenCache();
        setUser(null);
        return null;
      }
      const blocked = err instanceof ApiError && err.status === 403;
      setError({
        message: errorMessage(err, "Could not load your account."),
        blocked,
      });
      return null;
    }
  }, []);

  const refreshUser = useCallback(async () => {
    return loadUser();
  }, [loadUser]);

  useEffect(() => {
    if (isPending) return;
    let cancelled = false;

    if (!session?.user) {
      setLoading(false);
      router.replace(`/login?next=${encodeURIComponent(pathname)}`);
      return;
    }

    (async () => {
      const me = await loadUser();
      if (cancelled) return;
      setLoading(false);
      if (!me) return;

      // Role gates: keep each role inside the dashboards it is allowed to use.
      if (role === "admin" && me.role !== "admin") {
        router.replace(dashboardHomeForRole(me.role));
        return;
      }
      if (role === "seller" && me.role !== "seller") {
        router.replace(dashboardHomeForRole(me.role));
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [isPending, session?.user, loadUser, pathname, role, router]);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  const handleSignOut = async () => {
    if (signingOut) return;
    setSigningOut(true);
    try {
      await authClient.signOut();
      clearTokenCache();
      toast.success("Signed out.");
      router.replace("/login");
      router.refresh();
    } catch {
      toast.error("Could not sign out. Please try again.");
      setSigningOut(false);
    }
  };

  const retry = async () => {
    setLoading(true);
    setError(null);
    const me = await loadUser();
    setLoading(false);
    if (me && !(role === "admin" && me.role !== "admin") && !(role === "seller" && me.role !== "seller")) {
      return;
    }
    if (me) router.replace(dashboardHomeForRole(me.role));
  };

  if (loading || isPending) {
    return (
      <main className="container-page py-10">
        <div className="flex items-center gap-3 text-sm text-muted-foreground">
          <Loader2 className="size-4 animate-spin" aria-hidden="true" />
          Loading your dashboard…
        </div>
        <div className="mt-8 grid gap-6 lg:grid-cols-[250px_minmax(0,1fr)]">
          <div className="hidden h-[28rem] animate-pulse rounded-2xl bg-muted lg:block" />
          <div className="space-y-4">
            <div className="h-9 w-56 animate-pulse rounded-lg bg-muted" />
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {Array.from({ length: 4 }).map((_, index) => (
                <div key={index} className="h-28 animate-pulse rounded-2xl bg-muted" />
              ))}
            </div>
            <div className="h-72 animate-pulse rounded-2xl bg-muted" />
          </div>
        </div>
      </main>
    );
  }

  if (error || !user) {
    return (
      <main className="container-page flex min-h-[60vh] items-center justify-center py-12">
        <div className="card-surface w-full max-w-md p-8 text-center">
          <span className="mx-auto inline-flex size-12 items-center justify-center rounded-2xl bg-destructive/10 text-destructive">
            <ShieldAlert className="size-6" aria-hidden="true" />
          </span>
          <h1 className="mt-4 text-xl font-semibold text-foreground">
            {error?.blocked ? "Access unavailable" : "We couldn't open your dashboard"}
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            {error?.message || "Your session may have expired. Please sign in again."}
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-2">
            {!error?.blocked && (
              <button
                type="button"
                onClick={retry}
                className="inline-flex h-10 items-center gap-2 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground"
              >
                <RefreshCw className="size-4" aria-hidden="true" />
                Try again
              </button>
            )}
            <Link
              href="/login"
              className="inline-flex h-10 items-center rounded-lg border border-border px-4 text-sm font-medium text-foreground hover:bg-muted"
            >
              Go to login
            </Link>
            {error?.blocked && (
              <button
                type="button"
                onClick={handleSignOut}
                className="inline-flex h-10 items-center rounded-lg px-4 text-sm font-medium text-destructive hover:bg-destructive/10"
              >
                Sign out
              </button>
            )}
          </div>
        </div>
      </main>
    );
  }

  // Pending or rejected sellers only get the status/application screen.
  const sellerLocked = user.role === "seller" && user.sellerStatus !== "approved";
  const visibleItems = sellerLocked ? NAV_ITEMS[role].slice(0, 1) : NAV_ITEMS[role];

  return (
    <DashboardContext.Provider value={{ user, refreshUser }}>
      <div className="container-page py-6 lg:py-8">
        <div className="flex flex-col gap-6 lg:flex-row">
          <aside className="hidden w-[250px] shrink-0 lg:block">
            <div className="card-surface sticky top-20 max-h-[calc(100vh-6rem)] overflow-hidden">
              <SidebarBody
                role={role}
                user={user}
                items={visibleItems}
                onSignOut={handleSignOut}
                signingOut={signingOut}
              />
            </div>
          </aside>

          <div className="min-w-0 flex-1">
            <div className="mb-4 flex items-center justify-between gap-3 lg:hidden">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                className="inline-flex h-10 items-center gap-2 rounded-xl border border-border bg-card px-3 text-sm font-medium text-foreground"
                aria-label="Open dashboard navigation"
              >
                <Menu className="size-4" aria-hidden="true" />
                {ROLE_TITLE[role]}
              </button>
              <span className="rounded-full bg-accent px-2.5 py-1 text-[0.68rem] font-semibold text-accent-foreground">
                {ROLE_LABEL[user.role] || user.role}
              </span>
            </div>

            <main id="dashboard-content">
              {sellerLocked ? (
                <SellerGate user={user} refreshUser={refreshUser} />
              ) : (
                children
              )}
            </main>
          </div>
        </div>
      </div>

      <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
        <SheetContent side="left" className="w-[17.5rem] p-0" showCloseButton={false}>
          <SheetHeader className="sr-only">
            <SheetTitle>
              <Logo />
            </SheetTitle>
          </SheetHeader>
          <SidebarBody
            role={role}
            user={user}
            items={visibleItems}
            onNavigate={() => setMobileOpen(false)}
            onSignOut={handleSignOut}
            signingOut={signingOut}
          />
        </SheetContent>
      </Sheet>
    </DashboardContext.Provider>
  );
}

export type { Role };
