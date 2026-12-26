"use client";

import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

const SIZES = { sm: "size-3.5", md: "size-4", lg: "size-5" } as const;

export default function StarRating({
  value,
  onChange,
  size = "md",
  count,
  showValue = false,
  className,
}: {
  value: number;
  onChange?: (value: number) => void;
  size?: keyof typeof SIZES;
  count?: number;
  showValue?: boolean;
  className?: string;
}) {
  const rounded = Math.round(Math.max(0, Math.min(5, value)) * 10) / 10;
  const iconClass = SIZES[size];

  if (onChange) {
    return (
      <div className={cn("inline-flex items-center gap-1", className)} role="radiogroup" aria-label="Rating">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type="button"
            role="radio"
            aria-checked={Math.round(value) === star}
            aria-label={`${star} star${star === 1 ? "" : "s"}`}
            onClick={() => onChange(star)}
            className="rounded-md p-0.5 transition hover:scale-110 focus-visible:outline-2 focus-visible:outline-ring"
          >
            <Star
              className={cn(
                iconClass,
                star <= Math.round(value)
                  ? "fill-marigold text-marigold"
                  : "text-muted-foreground/40",
              )}
              aria-hidden="true"
            />
          </button>
        ))}
      </div>
    );
  }

  return (
    <span className={cn("inline-flex items-center gap-1.5", className)}>
      <span className="inline-flex items-center gap-0.5" aria-hidden="true">
        {[1, 2, 3, 4, 5].map((star) => {
          const fill = Math.max(0, Math.min(1, rounded - (star - 1)));
          return (
            <span key={star} className="relative inline-flex">
              <Star className={cn(iconClass, "text-muted-foreground/35")} />
              <span
                className="absolute inset-0 overflow-hidden"
                style={{ width: `${fill * 100}%` }}
              >
                <Star className={cn(iconClass, "fill-marigold text-marigold")} />
              </span>
            </span>
          );
        })}
      </span>
      {(showValue || typeof count === "number") && (
        <span className="text-xs font-medium text-muted-foreground">
          {showValue && rounded > 0 ? rounded.toFixed(1) : null}
          {showValue && typeof count === "number" && count > 0 ? " · " : null}
          {typeof count === "number" ? `(${count})` : null}
        </span>
      )}
      <span className="sr-only">{rounded} out of 5 stars</span>
    </span>
  );
}
