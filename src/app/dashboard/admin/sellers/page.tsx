"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import toast from "react-hot-toast";
import {
  BadgeCheck,
  CheckCircle2,
  Clock3,
  FileImage,
  Mail,
  MapPin,
  Phone,
  RefreshCw,
  Search,
  Store,
  X,
  XCircle,
} from "lucide-react";
import Avatar from "@/components/Avatar";
import ConfirmDialog from "@/components/ConfirmDialog";
import EmptyState from "@/components/EmptyState";
import FilterTabs from "@/components/dashboard/FilterTabs";
import LoadError from "@/components/dashboard/LoadError";
import PageHeader from "@/components/PageHeader";
import Pagination from "@/components/Pagination";
import StatusBadge from "@/components/StatusBadge";
import { Skeleton } from "@/components/Skeleton";
import {
  SELLER_STATUS_META,
  api,
  errorMessage,
  formatDate,
  formatDateTime,
  type Paged,
  type SellerApplication,
} from "@/lib/bechedaw";
import {
  inputClass,
  labelClass,
  primaryButtonClass,
  secondaryButtonClass,
  textareaClass,
} from "@/components/form-styles";

const STATUS_TABS = [
  { value: "pending", label: "Pending" },
  { value: "approved", label: "Approved" },
  { value: "rejected", label: "Rejected" },
  { value: "", label: "All" },
];

type ActionState = { type: "approve" | "reject"; app: SellerApplication } | null;

function isIncomplete(app: SellerApplication) {
  return Boolean(app.autoCreated) && !app.nidOrDocument;
}

export default function AdminSellersPage() {
  const [status, setStatus] = useState("pending");
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [data, setData] = useState<Paged<SellerApplication> | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [detail, setDetail] = useState<SellerApplication | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState<string | null>(null);

  const [action, setAction] = useState<ActionState>(null);
  const [reason, setReason] = useState("");
  const [acting, setActing] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({ page: String(page), limit: "8" });
      if (status) params.set("status", status);
      if (search) params.set("search", search);
      const res = await api<Paged<SellerApplication>>(`/api/seller-applications?${params.toString()}`);
      setData(res);
    } catch (err) {
      setError(errorMessage(err, "Could not load seller applications."));
    } finally {
      setLoading(false);
    }
  }, [page, search, status]);

  useEffect(() => {
    void load();
  }, [load]);

  const openDetail = async (app: SellerApplication) => {
    setDetail(app);
    setDetailError(null);
    setDetailLoading(true);
    try {
      const res = await api<{ data: SellerApplication }>(`/api/seller-applications/${app.id}`);
      setDetail(res.data);
    } catch (err) {
      setDetailError(errorMessage(err, "Could not load the full application."));
    } finally {
      setDetailLoading(false);
    }
  };

  const closeDetail = () => {
    if (acting) return;
    setDetail(null);
    setDetailError(null);
  };

  useEffect(() => {
    if (!detail) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !acting) {
        setDetail(null);
        setDetailError(null);
      }
    };
    document.addEventListener("keydown", onKey);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previousOverflow;
    };
  }, [detail, acting]);

  const submitSearch = (event: FormEvent) => {
    event.preventDefault();
    setPage(1);
    setSearch(searchInput.trim());
  };

  const openAction = (type: "approve" | "reject", app: SellerApplication) => {
    setReason("");
    setAction({ type, app });
  };

  const runAction = async () => {
    if (!action) return;
    const { type, app } = action;
    if (type === "reject" && reason.trim().length < 3) {
      toast.error("Please write a short reason (at least 3 characters) so the seller knows what to fix.");
      return;
    }
    setActing(true);
    try {
      if (type === "approve") {
        const res = await api<{ message?: string }>(`/api/seller-applications/${app.id}/approve`, {
          method: "PATCH",
        });
        toast.success(res.message || "Seller application approved.");
      } else {
        const res = await api<{ message?: string }>(`/api/seller-applications/${app.id}/reject`, {
          method: "PATCH",
          body: JSON.stringify({ reason: reason.trim() }),
        });
        toast.success(res.message || "Seller application rejected.");
      }
      setAction(null);
      setDetail(null);
      setReason("");
      await load();
    } catch (err) {
      toast.error(errorMessage(err, "Could not review this application."));
    } finally {
      setActing(false);
    }
  };

  const detailIncomplete = detail ? isIncomplete(detail) : false;

  return (
    <div>
      <PageHeader
        eyebrow="Admin dashboard"
        title="Seller applications"
        description="Review shop details and verification documents. Approving an application upgrades the account to an approved seller; rejecting keeps their account and lets them re-apply."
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

      <div className="mb-5 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <FilterTabs
          options={STATUS_TABS}
          value={status}
          onChange={(next) => {
            setStatus(next);
            setPage(1);
          }}
        />
        <form onSubmit={submitSearch} className="flex w-full gap-2 lg:w-80" role="search">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <input
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              placeholder="Search by business name…"
              aria-label="Search seller applications"
              maxLength={100}
              className={`${inputClass} h-9 pl-9 text-xs`}
            />
          </div>
          <button type="submit" className={`${secondaryButtonClass} h-9 px-3.5 text-xs`}>
            Search
          </button>
        </form>
      </div>

      {loading && !data ? (
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <div key={index} className="card-surface space-y-3 p-5">
              <div className="flex items-center gap-3">
                <Skeleton className="size-10 rounded-full" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-48" />
                  <Skeleton className="h-3 w-64 max-w-full" />
                </div>
              </div>
              <Skeleton className="h-16 w-full" />
            </div>
          ))}
        </div>
      ) : error && !data ? (
        <LoadError message={error} onRetry={() => void load()} />
      ) : data && data.data.length === 0 ? (
        <EmptyState
          icon={Store}
          title={
            status === "pending"
              ? "No seller applications waiting for review"
              : "No seller applications match these filters"
          }
          description={
            status === "pending"
              ? "New applications — including sellers who register and then complete their details — will appear here."
              : "Try another status tab or clear the search."
          }
          action={
            status !== "pending" || search ? (
              <button
                type="button"
                onClick={() => {
                  setStatus("pending");
                  setSearch("");
                  setSearchInput("");
                  setPage(1);
                }}
                className={secondaryButtonClass}
              >
                View pending applications
              </button>
            ) : undefined
          }
        />
      ) : data ? (
        <>
          <div className={`space-y-3 transition-opacity ${loading ? "opacity-60" : ""}`}>
            {data.data.map((app) => {
              const meta = SELLER_STATUS_META[app.status] || { label: app.status, tone: "slate" as const };
              const incomplete = isIncomplete(app);
              return (
                <article key={app.id} className="card-surface p-5">
                  <div className="flex flex-col gap-4 lg:flex-row lg:items-start">
                    <div className="flex min-w-0 flex-1 items-start gap-3">
                      <Avatar
                        src={app.user?.image}
                        name={app.user?.name || app.businessName}
                        className="size-11"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <StatusBadge label={meta.label} tone={meta.tone} />
                          <span className="text-xs text-muted-foreground">
                            Applied {formatDate(app.createdAt)}
                          </span>
                        </div>
                        <h3 className="mt-1.5 text-base font-semibold text-foreground">
                          {app.businessName || "Unnamed shop"}
                        </h3>
                        <p className="mt-0.5 text-xs text-muted-foreground">
                          {app.user?.name || "Unknown user"} · {app.user?.email || "—"}
                          {app.user?.sellerStatus ? ` · account status: ${app.user.sellerStatus}` : ""}
                        </p>
                        <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-muted-foreground">
                          {app.businessDescription || "No business description provided."}
                        </p>
                        {incomplete && (
                          <p className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-marigold/15 px-2.5 py-1 text-[0.7rem] font-semibold text-marigold-strong">
                            <Clock3 className="size-3.5" aria-hidden="true" />
                            Auto-created at signup — seller hasn&apos;t submitted document details yet
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex shrink-0 flex-wrap gap-2 lg:flex-col xl:flex-row">
                      <button
                        type="button"
                        onClick={() => void openDetail(app)}
                        className={`${secondaryButtonClass} h-9 px-3.5 text-xs`}
                      >
                        <FileImage className="size-3.5" aria-hidden="true" />
                        Review details
                      </button>
                      {app.status === "pending" && (
                        <>
                          <button
                            type="button"
                            onClick={() => openAction("approve", app)}
                            disabled={incomplete}
                            title={
                              incomplete
                                ? "The seller needs to submit their shop details and document first"
                                : "Approve this seller"
                            }
                            className={`${primaryButtonClass} h-9 px-3.5 text-xs`}
                          >
                            <CheckCircle2 className="size-3.5" aria-hidden="true" />
                            Approve
                          </button>
                          <button
                            type="button"
                            onClick={() => openAction("reject", app)}
                            className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border border-destructive/30 bg-card px-3.5 text-xs font-medium text-destructive transition hover:bg-destructive/10"
                          >
                            <XCircle className="size-3.5" aria-hidden="true" />
                            Reject
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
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

      {/* Application detail modal */}
      {detail && (
        <div className="fixed inset-0 z-[80] flex items-end justify-center p-4 sm:items-center">
          <button
            type="button"
            aria-label="Close application details"
            tabIndex={-1}
            onClick={closeDetail}
            className="absolute inset-0 cursor-default bg-black/50 backdrop-blur-sm"
          />
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="seller-detail-title"
            className="relative flex max-h-[88vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-border bg-card text-card-foreground shadow-2xl"
          >
            <div className="flex items-start justify-between gap-3 border-b border-border px-6 py-4">
              <div className="min-w-0">
                <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                  Seller application
                </p>
                <h2 id="seller-detail-title" className="mt-0.5 truncate text-lg font-semibold text-foreground">
                  {detail.businessName || "Unnamed shop"}
                </h2>
              </div>
              <button
                type="button"
                onClick={closeDetail}
                disabled={acting}
                aria-label="Close"
                className="inline-flex size-8 shrink-0 items-center justify-center rounded-full text-muted-foreground transition hover:bg-muted hover:text-foreground disabled:opacity-50"
              >
                <X className="size-4" aria-hidden="true" />
              </button>
            </div>

            <div className="flex-1 space-y-5 overflow-y-auto px-6 py-5">
              {detailError && (
                <p className="rounded-xl border border-destructive/25 bg-destructive/8 px-3.5 py-2.5 text-sm text-destructive">
                  {detailError}
                </p>
              )}

              {detailLoading && !detail.nidOrDocument ? (
                <div className="space-y-3">
                  <Skeleton className="h-5 w-40" />
                  <Skeleton className="h-20 w-full" />
                  <Skeleton className="h-48 w-full" />
                </div>
              ) : (
                <>
                  <div className="flex flex-wrap items-center gap-2">
                    {(() => {
                      const meta = SELLER_STATUS_META[detail.status] || {
                        label: detail.status,
                        tone: "slate" as const,
                      };
                      return <StatusBadge label={meta.label} tone={meta.tone} />;
                    })()}
                    {detail.autoCreated && (
                      <StatusBadge label="Auto-created at signup" tone="amber" />
                    )}
                    <span className="text-xs text-muted-foreground">
                      Submitted {formatDateTime(detail.createdAt)}
                    </span>
                  </div>

                  <div className="grid gap-3 rounded-2xl border border-border bg-muted/30 p-4 text-sm sm:grid-cols-2">
                    <div className="flex items-start gap-2.5">
                      <Avatar src={detail.user?.image} name={detail.user?.name} className="size-9" />
                      <div className="min-w-0">
                        <p className="font-semibold text-foreground">{detail.user?.name || "Unknown user"}</p>
                        <p className="mt-0.5 flex items-center gap-1.5 text-xs break-all text-muted-foreground">
                          <Mail className="size-3.5 shrink-0" aria-hidden="true" />
                          {detail.user?.email || "—"}
                        </p>
                      </div>
                    </div>
                    <div className="space-y-1.5 text-xs text-muted-foreground">
                      <p className="flex items-center gap-1.5">
                        <Phone className="size-3.5 shrink-0" aria-hidden="true" />
                        {detail.user?.phone || "No phone on file"}
                      </p>
                      <p className="flex items-start gap-1.5">
                        <MapPin className="mt-0.5 size-3.5 shrink-0" aria-hidden="true" />
                        {detail.user?.address || "No address on file"}
                      </p>
                      <p className="pl-5">
                        Account role: {detail.user?.role || "user"}
                        {detail.user?.sellerStatus ? ` · seller status: ${detail.user.sellerStatus}` : ""}
                      </p>
                    </div>
                  </div>

                  <div>
                    <h3 className="text-sm font-semibold text-foreground">What they sell</h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                      {detail.businessDescription || "No business description provided."}
                    </p>
                  </div>

                  <div>
                    <h3 className="text-sm font-semibold text-foreground">Verification document</h3>
                    {detail.nidOrDocument ? (
                      <a
                        href={detail.nidOrDocument}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-2 block overflow-hidden rounded-2xl border border-border bg-muted/30"
                        title="Open full image in a new tab"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={detail.nidOrDocument}
                          alt={`Verification document for ${detail.businessName || "seller"}`}
                          className="max-h-80 w-full object-contain"
                        />
                      </a>
                    ) : (
                      <div className="mt-2 flex flex-col items-center justify-center rounded-2xl border border-dashed border-border px-4 py-8 text-center">
                        <FileImage className="size-6 text-muted-foreground" aria-hidden="true" />
                        <p className="mt-2 text-sm text-muted-foreground">
                          No document has been uploaded yet.
                        </p>
                        <p className="mt-1 max-w-md text-xs leading-relaxed text-muted-foreground/80">
                          This application was created automatically when the seller signed up. They
                          need to complete it with a description and document image before it can be
                          approved.
                        </p>
                      </div>
                    )}
                  </div>

                  {detail.status === "rejected" && detail.rejectionReason && (
                    <div className="rounded-xl border border-destructive/25 bg-destructive/8 p-3.5 text-sm">
                      <p className="font-semibold text-foreground">Rejection reason</p>
                      <p className="mt-1 leading-relaxed text-muted-foreground">{detail.rejectionReason}</p>
                    </div>
                  )}

                  {detail.reviewedAt && detail.status !== "pending" && (
                    <p className="text-xs text-muted-foreground">
                      Reviewed {formatDateTime(detail.reviewedAt)}
                    </p>
                  )}
                </>
              )}
            </div>

            {detail.status === "pending" && (
              <div className="flex flex-wrap items-center justify-end gap-2 border-t border-border bg-muted/30 px-6 py-4">
                <button
                  type="button"
                  onClick={() => openAction("reject", detail)}
                  disabled={acting || detailLoading}
                  className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-destructive/30 bg-card px-4 text-sm font-medium text-destructive transition hover:bg-destructive/10 disabled:opacity-50"
                >
                  <XCircle className="size-4" aria-hidden="true" />
                  Reject
                </button>
                <button
                  type="button"
                  onClick={() => openAction("approve", detail)}
                  disabled={acting || detailLoading || detailIncomplete}
                  title={
                    detailIncomplete
                      ? "The seller must submit their details and document first"
                      : undefined
                  }
                  className={primaryButtonClass}
                >
                  <BadgeCheck className="size-4" aria-hidden="true" />
                  Approve seller
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(action)}
        title={
          action?.type === "approve"
            ? `Approve ${action.app.businessName || "this shop"}?`
            : `Reject ${action?.app.businessName || "this application"}?`
        }
        description={
          action?.type === "approve"
            ? "The account becomes an approved seller and can publish listings immediately. The seller will be notified."
            : "The applicant will be notified with your reason. They keep their account and can update their details and apply again."
        }
        confirmLabel={action?.type === "approve" ? "Approve seller" : "Reject application"}
        tone={action?.type === "approve" ? "primary" : "danger"}
        loading={acting}
        onConfirm={() => void runAction()}
        onCancel={() => {
          if (!acting) setAction(null);
        }}
      >
        {action?.type === "reject" && (
          <div className="space-y-1.5">
            <label htmlFor="reject-reason" className={labelClass}>
              Reason for rejection <span className="text-destructive">*</span>
            </label>
            <textarea
              id="reject-reason"
              value={reason}
              onChange={(event) => setReason(event.target.value)}
              maxLength={500}
              rows={3}
              placeholder="e.g. The document photo is too blurry to read — please upload a clearer image."
              className={textareaClass}
            />
            <p className="text-xs text-muted-foreground">{reason.length}/500 characters</p>
          </div>
        )}
      </ConfirmDialog>
    </div>
  );
}
