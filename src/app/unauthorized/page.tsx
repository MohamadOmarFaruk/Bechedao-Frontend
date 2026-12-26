import Link from "next/link";
import { LockKeyhole } from "lucide-react";

export default function UnauthorizedPage() {
  return (
    <main className="container-page flex min-h-[65vh] flex-col items-center justify-center py-16 text-center">
      <span className="flex size-16 items-center justify-center rounded-2xl bg-destructive/10 text-destructive">
        <LockKeyhole className="size-8" aria-hidden="true" />
      </span>
      <p className="mt-6 text-xs font-semibold tracking-[0.2em] text-marigold-strong uppercase">
        401 — Sign in required
      </p>
      <h1 className="mt-3 font-heading text-3xl font-semibold text-foreground sm:text-4xl">
        You need to be signed in to view that page
      </h1>
      <p className="mt-3 max-w-md text-sm leading-relaxed text-muted-foreground">
        Your session may have expired, or you followed a link meant for signed-in members. Sign in
        again and we&apos;ll take you back on track.
      </p>
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <Link
          href="/login"
          className="inline-flex h-11 items-center rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground"
        >
          Sign in
        </Link>
        <Link
          href="/browse-listings"
          className="inline-flex h-11 items-center rounded-full border border-border px-5 text-sm font-semibold text-foreground hover:bg-accent"
        >
          Browse listings
        </Link>
        <Link
          href="/"
          className="inline-flex h-11 items-center rounded-full border border-border px-5 text-sm font-semibold text-foreground hover:bg-accent"
        >
          Back to home
        </Link>
      </div>
    </main>
  );
}
