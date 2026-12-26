import type { ReactNode } from "react";
import type { Tone } from "@/lib/bechedaw";
import { cn } from "@/lib/utils";

const TONE_CLASSES: Record<Tone, string> = {
  green:
    "border-emerald-600/20 bg-emerald-500/12 text-emerald-800 dark:text-emerald-300",
  amber:
    "border-amber-600/25 bg-amber-500/15 text-amber-800 dark:text-amber-300",
  red: "border-red-600/20 bg-red-500/12 text-red-700 dark:text-red-300",
  blue: "border-sky-600/20 bg-sky-500/12 text-sky-700 dark:text-sky-300",
  violet:
    "border-violet-600/20 bg-violet-500/12 text-violet-700 dark:text-violet-300",
  slate:
    "border-slate-500/25 bg-slate-500/12 text-slate-700 dark:text-slate-300",
};

export default function StatusBadge({
  label,
  tone = "slate",
  dot = false,
  className,
  children,
}: {
  label?: string;
  tone?: Tone;
  dot?: boolean;
  className?: string;
  children?: ReactNode;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[0.7rem] font-semibold tracking-wide whitespace-nowrap",
        TONE_CLASSES[tone] || TONE_CLASSES.slate,
        className,
      )}
    >
      {dot && <span className="size-1.5 rounded-full bg-current" aria-hidden="true" />}
      {children ?? label}
    </span>
  );
}

export function listingStatusBadge(status: string) {
  const map: Record<string, { label: string; tone: Tone }> = {
    pending: { label: "Pending review", tone: "amber" },
    approved: { label: "Live", tone: "green" },
    active: { label: "Live", tone: "green" },
    rejected: { label: "Rejected", tone: "red" },
    sold: { label: "Sold", tone: "slate" },
  };
  return map[status] || { label: status || "Unknown", tone: "slate" as Tone };
}

export function orderStatusBadge(status: string) {
  const map: Record<string, { label: string; tone: Tone }> = {
    pending: { label: "Awaiting payment", tone: "amber" },
    confirmed: { label: "Confirmed", tone: "blue" },
    shipped: { label: "Shipped", tone: "violet" },
    delivered: { label: "Delivered", tone: "green" },
    cancelled: { label: "Cancelled", tone: "slate" },
    refunded: { label: "Refunded", tone: "red" },
  };
  return map[status] || { label: status || "Unknown", tone: "slate" as Tone };
}

export function paymentStatusBadge(status: string) {
  const map: Record<string, { label: string; tone: Tone }> = {
    pending: { label: "Pending", tone: "amber" },
    paid: { label: "Paid", tone: "green" },
    failed: { label: "Failed", tone: "red" },
    refunded: { label: "Refunded", tone: "violet" },
    unpaid: { label: "Unpaid", tone: "amber" },
  };
  return map[status] || { label: status || "Unknown", tone: "slate" as Tone };
}
