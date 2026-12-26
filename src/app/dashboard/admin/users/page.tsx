"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import toast from "react-hot-toast";
import {
  Ban,
  RefreshCw,
  Search,
  ShieldCheck,
  Store,
  UserCheck,
  Users,
} from "lucide-react";
import Avatar from "@/components/Avatar";
import ConfirmDialog from "@/components/ConfirmDialog";
import EmptyState from "@/components/EmptyState";
import FilterTabs from "@/components/dashboard/FilterTabs";
import LoadError from "@/components/dashboard/LoadError";
import PageHeader from "@/components/PageHeader";
import Pagination from "@/components/Pagination";
import StatusBadge from "@/components/StatusBadge";
import { TableSkeleton } from "@/components/Skeleton";
import { useDashboardUser } from "@/components/dashboard/DashboardShell";
import {
  ROLE_LABEL,
  SELLER_STATUS_META,
  api,
  errorMessage,
  formatDate,
  type Paged,
  type Tone,
  type User,
} from "@/lib/bechedaw";
import {
  inputClass,
  selectClass,
  secondaryButtonClass,
} from "@/components/form-styles";

const ROLE_TABS = [
  { value: "", label: "All roles" },
  { value: "user", label: "Buyers" },
  { value: "seller", label: "Sellers" },
  { value: "admin", label: "Admins" },
];

type DialogState = { type: "ban" | "unban" | "promote"; user: User } | null;

function roleTone(role: string): Tone {
  if (role === "admin") return "violet";
  if (role === "seller") return "green";
  return "blue";
}

export default function AdminUsersPage() {
  const { user: currentUser } = useDashboardUser();
  const [role, setRole] = useState("");
  const [sellerStatus, setSellerStatus] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [data, setData] = useState<Paged<User> | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [dialog, setDialog] = useState<DialogState>(null);
  const [acting, setActing] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({ page: String(page), limit: "10" });
      if (role) params.set("role", role);
      if (sellerStatus) params.set("sellerStatus", sellerStatus);
      if (search) params.set("search", search);
      const res = await api<Paged<User>>(`/api/users?${params.toString()}`);
      setData(res);
    } catch (err) {
      setError(errorMessage(err, "Could not load users."));
    } finally {
      setLoading(false);
    }
  }, [page, role, sellerStatus, search]);

  useEffect(() => {
    void load();
  }, [load]);

  const submitSearch = (event: FormEvent) => {
    event.preventDefault();
    setPage(1);
    setSearch(searchInput.trim());
  };

  const resetFilters = () => {
    setRole("");
    setSellerStatus("");
    setSearch("");
    setSearchInput("");
    setPage(1);
  };

  const runAction = async () => {
    if (!dialog) return;
    setActing(true);
    const { type, user } = dialog;
    const path =
      type === "ban"
        ? `/api/users/${user.id}/ban`
        : type === "unban"
          ? `/api/users/${user.id}/unban`
          : `/api/users/${user.id}/promote`;
    try {
      const res = await api<{ message?: string }>(path, { method: "PATCH" });
      toast.success(res.message || "User updated.");
      setDialog(null);
      await load();
    } catch (err) {
      toast.error(errorMessage(err, "Could not update this user."));
    } finally {
      setActing(false);
    }
  };

  const dialogUser = dialog?.user;
  const dialogCopy =
    dialog?.type === "ban"
      ? {
          title: `Ban ${dialogUser?.name || "this user"}?`,
          description:
            "They will be blocked from all Bechedaw APIs immediately and can no longer buy, sell or review until unbanned.",
          confirmLabel: "Ban user",
          tone: "danger" as const,
        }
      : dialog?.type === "unban"
        ? {
            title: `Unban ${dialogUser?.name || "this user"}?`,
            description: "Their account will be able to sign in and use Bechedaw again.",
            confirmLabel: "Unban user",
            tone: "primary" as const,
          }
        : {
            title: `Promote ${dialogUser?.name || "this user"} to seller?`,
            description:
              "Their account becomes an approved seller so they can create listings immediately. If they had a pending seller application, it is approved as well.",
            confirmLabel: "Promote to seller",
            tone: "primary" as const,
          };

  const hasFilters = Boolean(role || sellerStatus || search);

  return (
    <div>
      <PageHeader
        eyebrow="Admin dashboard"
        title="Users"
        description="Search every Bechedaw account, promote trusted buyers to sellers, and suspend accounts that break the rules."
        actions={
          <button
            type="button"
            onClick={() => void load()}
            disabled={loading}
            className={secondaryButtonClass}
          >
            <RefreshCw className={loading ? "size-4 animate-spin" : "size-4"} aria-hidden="true" />
            Refresh
          </button>
        }
      />

      <div className="mb-4 flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
        <FilterTabs
          options={ROLE_TABS}
          value={role}
          onChange={(next) => {
            setRole(next);
            setPage(1);
          }}
        />
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <select
            aria-label="Filter by seller status"
            value={sellerStatus}
            onChange={(event) => {
              setSellerStatus(event.target.value);
              setPage(1);
            }}
            className={`${selectClass} h-9 w-full text-xs sm:w-44`}
          >
            <option value="">Any seller status</option>
            <option value="pending">Seller: pending</option>
            <option value="approved">Seller: approved</option>
            <option value="rejected">Seller: rejected</option>
          </select>
          <form onSubmit={submitSearch} className="flex w-full gap-2 sm:w-72" role="search">
            <div className="relative flex-1">
              <Search
                className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden="true"
              />
              <input
                value={searchInput}
                onChange={(event) => setSearchInput(event.target.value)}
                placeholder="Name, email or shop…"
                aria-label="Search users"
                maxLength={100}
                className={`${inputClass} h-9 pl-9 text-xs`}
              />
            </div>
            <button type="submit" className={`${secondaryButtonClass} h-9 px-3.5 text-xs`}>
              Search
            </button>
          </form>
        </div>
      </div>

      {loading && !data ? (
        <div className="card-surface p-5">
          <TableSkeleton rows={8} cols={6} />
        </div>
      ) : error && !data ? (
        <LoadError message={error} onRetry={() => void load()} />
      ) : data && data.data.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No users match these filters"
          description={
            hasFilters
              ? "Try a different search term, role or seller status."
              : "New Bechedaw members will appear here as soon as they sign up."
          }
          action={
            hasFilters ? (
              <button type="button" onClick={resetFilters} className={secondaryButtonClass}>
                Clear filters
              </button>
            ) : undefined
          }
        />
      ) : data ? (
        <>
          <div
            className={`card-surface overflow-hidden transition-opacity ${loading ? "opacity-60" : ""}`}
          >
            <div className="overflow-x-auto">
              <table className="w-full min-w-[860px] text-left text-sm">
                <thead>
                  <tr className="border-b border-border bg-muted/40 text-[0.68rem] font-semibold tracking-wide text-muted-foreground uppercase">
                    <th className="px-4 py-3">User</th>
                    <th className="px-4 py-3">Role</th>
                    <th className="px-4 py-3">Seller status</th>
                    <th className="px-4 py-3">Joined</th>
                    <th className="px-4 py-3">Account</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {data.data.map((user) => {
                    const isSelf = user.id === currentUser?.id;
                    const isAdmin = user.role === "admin";
                    const sellerMeta = user.sellerStatus ? SELLER_STATUS_META[user.sellerStatus] : null;
                    return (
                      <tr key={user.id} className="transition hover:bg-muted/30">
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-3">
                            <Avatar src={user.image} name={user.name} className="size-9" />
                            <div className="min-w-0">
                              <p className="flex items-center gap-1.5 truncate font-semibold text-foreground">
                                {user.name || "Unnamed user"}
                                {isSelf && (
                                  <span className="rounded-full bg-muted px-1.5 py-0.5 text-[0.62rem] font-semibold tracking-wide text-muted-foreground uppercase">
                                    You
                                  </span>
                                )}
                              </p>
                              <p className="truncate text-xs text-muted-foreground">{user.email}</p>
                              {user.businessName && user.role === "seller" && (
                                <p className="truncate text-xs text-muted-foreground/80">
                                  Shop: {user.businessName}
                                </p>
                              )}
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <StatusBadge label={ROLE_LABEL[user.role] || user.role} tone={roleTone(user.role)} />
                        </td>
                        <td className="px-4 py-3">
                          {user.role === "seller" && sellerMeta ? (
                            <StatusBadge label={sellerMeta.label} tone={sellerMeta.tone} />
                          ) : (
                            <span className="text-xs text-muted-foreground">—</span>
                          )}
                        </td>
                        <td className="px-4 py-3 text-xs whitespace-nowrap text-muted-foreground">
                          {formatDate(user.createdAt)}
                        </td>
                        <td className="px-4 py-3">
                          {user.isBanned ? (
                            <StatusBadge label="Banned" tone="red" dot />
                          ) : (
                            <StatusBadge label="Active" tone="green" dot />
                          )}
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex flex-wrap items-center justify-end gap-1.5">
                            {user.role === "user" && !user.isBanned && (
                              <button
                                type="button"
                                onClick={() => setDialog({ type: "promote", user })}
                                className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-primary/30 bg-primary/8 px-2.5 text-xs font-semibold text-primary transition hover:bg-primary/15"
                                title="Make this buyer an approved seller"
                              >
                                <Store className="size-3.5" aria-hidden="true" />
                                Promote
                              </button>
                            )}
                            {!isAdmin && !isSelf && (
                              user.isBanned ? (
                                <button
                                  type="button"
                                  onClick={() => setDialog({ type: "unban", user })}
                                  className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-emerald-600/30 bg-emerald-500/10 px-2.5 text-xs font-semibold text-emerald-800 transition hover:bg-emerald-500/20 dark:text-emerald-300"
                                >
                                  <UserCheck className="size-3.5" aria-hidden="true" />
                                  Unban
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => setDialog({ type: "ban", user })}
                                  className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-destructive/30 bg-destructive/8 px-2.5 text-xs font-semibold text-destructive transition hover:bg-destructive/15"
                                >
                                  <Ban className="size-3.5" aria-hidden="true" />
                                  Ban
                                </button>
                              )
                            )}
                            {isAdmin && (
                              <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                                <ShieldCheck className="size-3.5" aria-hidden="true" />
                                Protected
                              </span>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          <Pagination
            className="mt-5"
            page={data.pagination.page}
            totalPages={data.pagination.totalPages}
            total={data.pagination.total}
            onPageChange={(next) => {
              setPage(next);
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
          />
        </>
      ) : null}

      <ConfirmDialog
        open={Boolean(dialog)}
        title={dialogCopy.title}
        description={dialogCopy.description}
        confirmLabel={dialogCopy.confirmLabel}
        tone={dialogCopy.tone}
        loading={acting}
        onConfirm={() => void runAction()}
        onCancel={() => {
          if (!acting) setDialog(null);
        }}
      />
    </div>
  );
}
