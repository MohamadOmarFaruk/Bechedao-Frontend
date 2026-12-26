"use client";

import { Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

export default function AskAssistantButton({
  label = "Ask the Bechedaw Assistant",
  variant = "primary",
  className,
}: {
  label?: string;
  variant?: "primary" | "outline" | "light";
  className?: string;
}) {
  const styles = {
    primary:
      "bg-forest text-marigold hover:bg-forest-2 dark:bg-primary dark:text-primary-foreground dark:hover:bg-primary/90",
    outline:
      "border border-border bg-card text-foreground hover:border-marigold/60 hover:bg-accent",
    light:
      "bg-marigold text-[#1d1403] hover:bg-[#f3b658]",
  } as const;

  return (
    <button
      type="button"
      onClick={() => window.dispatchEvent(new CustomEvent("bechedaw:assistant-open"))}
      className={cn(
        "inline-flex h-11 items-center justify-center gap-2 rounded-full px-5 text-sm font-semibold shadow-sm transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
        styles[variant],
        className,
      )}
    >
      <Sparkles className="size-4" aria-hidden="true" />
      {label}
    </button>
  );
}
