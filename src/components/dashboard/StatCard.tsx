import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

const ACCENTS = {
  forest: "bg-primary/10 text-primary",
  amber: "bg-marigold/20 text-marigold-strong",
  blue: "bg-sky-500/12 text-sky-700 dark:text-sky-300",
  red: "bg-destructive/10 text-destructive",
  violet: "bg-violet-500/12 text-violet-700 dark:text-violet-300",
} as const;

export default function StatCard({
  label,
  value,
  hint,
  icon: Icon,
  accent = "forest",
  className,
}: {
  label: string;
  value: string | number;
  hint?: string;
  icon?: LucideIcon;
  accent?: keyof typeof ACCENTS;
  className?: string;
}) {
  return (
    <div className={cn("card-surface flex items-start gap-4 p-5", className)}>
      {Icon && (
        <span
          className={cn(
            "inline-flex size-11 shrink-0 items-center justify-center rounded-2xl",
            ACCENTS[accent],
          )}
        >
          <Icon className="size-5" aria-hidden="true" />
        </span>
      )}
      <div className="min-w-0">
        <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">{label}</p>
        <p className="mt-1.5 font-heading text-2xl leading-none font-semibold text-foreground">
          {value}
        </p>
        {hint && <p className="mt-2 text-xs leading-relaxed text-muted-foreground">{hint}</p>}
      </div>
    </div>
  );
}
