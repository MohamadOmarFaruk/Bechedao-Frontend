import { AlertTriangle, RefreshCw } from "lucide-react";
import { primaryButtonClass } from "@/components/form-styles";

export default function LoadError({
  message,
  onRetry,
  title = "We couldn't load this data",
}: {
  message: string;
  onRetry: () => void;
  title?: string;
}) {
  return (
    <div className="card-surface flex flex-col items-center justify-center p-8 text-center">
      <span className="inline-flex size-12 items-center justify-center rounded-2xl bg-destructive/10 text-destructive">
        <AlertTriangle className="size-6" aria-hidden="true" />
      </span>
      <h2 className="mt-4 text-lg font-semibold text-foreground">{title}</h2>
      <p className="mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">{message}</p>
      <button type="button" onClick={onRetry} className={`${primaryButtonClass} mt-5`}>
        <RefreshCw className="size-4" aria-hidden="true" />
        Try again
      </button>
    </div>
  );
}
