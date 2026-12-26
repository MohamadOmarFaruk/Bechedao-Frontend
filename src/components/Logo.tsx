import Link from "next/link";
import { Tag } from "lucide-react";

export default function Logo({
  light = false,
  className = "",
}: {
  light?: boolean;
  className?: string;
}) {
  return (
    <Link
      href="/"
      aria-label="Bechedaw home"
      className={`group inline-flex items-center gap-2.5 ${className}`}
    >
      <span className="relative inline-flex size-9 items-center justify-center rounded-xl bg-forest text-marigold shadow-sm transition-transform duration-200 group-hover:-rotate-6 dark:bg-primary dark:text-primary-foreground">
        <Tag className="size-4 -rotate-12" strokeWidth={2.4} aria-hidden="true" />
        <span className="absolute -right-1 -top-1 size-2.5 rounded-full bg-marigold ring-2 ring-background" />
      </span>
      <span
        className={`font-heading text-[1.5rem] leading-none font-semibold tracking-tight ${
          light ? "text-[#f4f6ef]" : "text-foreground"
        }`}
      >
        Bechedaw<span className="text-marigold-strong">.</span>
      </span>
    </Link>
  );
}
