import Link from "next/link";
import { Compass, SearchX } from "lucide-react";

export default function NotFound() {
  return (
    <main className="container-page flex min-h-[65vh] flex-col items-center justify-center py-16 text-center">
      <span className="flex size-16 items-center justify-center rounded-2xl bg-primary/10 text-primary">
        <SearchX className="size-8" aria-hidden="true" />
      </span>
      <p className="mt-6 text-xs font-semibold tracking-[0.2em] text-marigold-strong uppercase">
        404 — Not found
      </p>
      <h1 className="mt-3 font-heading text-3xl font-semibold text-foreground sm:text-4xl">
        This page has already been sold
      </h1>
      <p className="mt-3 max-w-md text-sm leading-relaxed text-muted-foreground">
        The page you were looking for may have been removed, renamed, or never existed. Try
        searching the marketplace instead.
      </p>
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <Link
          href="/"
          className="inline-flex h-11 items-center rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground"
        >
          Back to home
        </Link>
        <Link
          href="/browse-listings"
          className="inline-flex h-11 items-center gap-2 rounded-full border border-border px-5 text-sm font-semibold text-foreground hover:bg-accent"
        >
          <Compass className="size-4" aria-hidden="true" />
          Browse listings
        </Link>
      </div>
    </main>
  );
}
