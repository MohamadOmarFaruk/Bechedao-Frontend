import { cn } from "@/lib/utils";

export function initials(name?: string | null) {
  const parts = (name || "").trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export default function Avatar({
  src,
  name,
  className,
  textClassName,
  alt,
}: {
  src?: string | null;
  name?: string | null;
  className?: string;
  textClassName?: string;
  alt?: string;
}) {
  return (
    <span
      className={cn(
        "relative inline-flex size-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-secondary text-xs font-semibold text-secondary-foreground select-none",
        className,
      )}
    >
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src}
          alt={alt || name || "User avatar"}
          className="size-full object-cover"
          loading="lazy"
        />
      ) : (
        <span className={textClassName}>{initials(name)}</span>
      )}
    </span>
  );
}
