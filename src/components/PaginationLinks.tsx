import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

function pageWindow(page: number, totalPages: number): (number | "…")[] {
  if (totalPages <= 7) return Array.from({ length: totalPages }, (_, i) => i + 1);
  const pages: (number | "…")[] = [1];
  const start = Math.max(2, page - 1);
  const end = Math.min(totalPages - 1, page + 1);
  if (start > 2) pages.push("…");
  for (let i = start; i <= end; i += 1) pages.push(i);
  if (end < totalPages - 1) pages.push("…");
  pages.push(totalPages);
  return pages;
}

export default function PaginationLinks({
  page,
  totalPages,
  total,
  buildHref,
  className,
}: {
  page: number;
  totalPages: number;
  total?: number;
  buildHref: (page: number) => string;
  className?: string;
}) {
  if (!Number.isFinite(totalPages) || totalPages <= 1) return null;
  const current = Math.min(Math.max(1, page), totalPages);
  const linkBase =
    "inline-flex size-9 items-center justify-center rounded-lg border text-sm font-medium transition";

  return (
    <nav aria-label="Pagination" className={cn("flex flex-wrap items-center justify-between gap-3", className)}>
      <p className="text-sm text-muted-foreground">
        Page {current} of {totalPages}
        {typeof total === "number" ? ` · ${total} result${total === 1 ? "" : "s"}` : ""}
      </p>
      <div className="flex items-center gap-1">
        {current > 1 ? (
          <Link
            href={buildHref(current - 1)}
            aria-label="Previous page"
            className={cn(linkBase, "border-border bg-card text-foreground hover:bg-accent")}
          >
            <ChevronLeft className="size-4" aria-hidden="true" />
          </Link>
        ) : (
          <span className={cn(linkBase, "cursor-not-allowed border-border bg-card text-foreground opacity-40")}>
            <ChevronLeft className="size-4" aria-hidden="true" />
          </span>
        )}

        {pageWindow(current, totalPages).map((item, index) =>
          item === "…" ? (
            <span key={`gap-${index}`} className="inline-flex size-9 items-center justify-center text-sm text-muted-foreground">
              …
            </span>
          ) : (
            <Link
              key={item}
              href={buildHref(item)}
              aria-current={item === current ? "page" : undefined}
              className={cn(
                linkBase,
                item === current
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-card text-foreground hover:bg-accent",
              )}
            >
              {item}
            </Link>
          ),
        )}

        {current < totalPages ? (
          <Link
            href={buildHref(current + 1)}
            aria-label="Next page"
            className={cn(linkBase, "border-border bg-card text-foreground hover:bg-accent")}
          >
            <ChevronRight className="size-4" aria-hidden="true" />
          </Link>
        ) : (
          <span className={cn(linkBase, "cursor-not-allowed border-border bg-card text-foreground opacity-40")}>
            <ChevronRight className="size-4" aria-hidden="true" />
          </span>
        )}
      </div>
    </nav>
  );
}
