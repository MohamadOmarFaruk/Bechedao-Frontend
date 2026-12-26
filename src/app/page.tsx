import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  Bike,
  BookOpen,
  Camera,
  Gamepad2,
  Headphones,
  Home,
  Laptop,
  LockKeyhole,
  MessageSquareQuote,
  PackageCheck,
  Search,
  SearchCheck,
  Shirt,
  ShieldCheck,
  Sofa,
  Sparkles,
  Star,
  Store,
  Truck,
  Wallet,
} from "lucide-react";
import ListingCard from "@/components/ListingCard";
import AskAssistantButton from "@/components/AskAssistantButton";
import StarRating from "@/components/StarRating";
import EmptyState from "@/components/EmptyState";
import { money, formatDate } from "@/lib/format";
import { serverApiGet } from "@/lib/server-api";
import type { Category, Listing, Paged, Review } from "@/lib/bechedaw";
import { cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

const CATEGORY_ICONS = [Laptop, Shirt, Sofa, Bike, BookOpen, Gamepad2, Camera, Headphones, Home, Sparkles];

const STEPS = [
  {
    number: "01",
    title: "Discover something worth keeping",
    description:
      "Filter by category, condition, area and budget — or ask the Bechedaw Assistant in plain language. Every live listing has been checked by our team.",
    icon: SearchCheck,
  },
  {
    number: "02",
    title: "Pay safely in Bangladeshi Taka",
    description:
      "Check out through Stripe. The amount is locked to the listing price, verified on our server, and your order confirms the moment payment clears.",
    icon: Wallet,
  },
  {
    number: "03",
    title: "Receive it, confirm, review",
    description:
      "Track the order from confirmed to shipped. Once it arrives, confirm delivery and leave a rating so the community knows what to expect.",
    icon: PackageCheck,
  },
];

const TRUST_POINTS = [
  {
    icon: BadgeCheck,
    title: "People you can trust",
    text: "Seller applications are personally reviewed by admins. Listings go live only after approval, and banned accounts are blocked from every protected action.",
  },
  {
    icon: LockKeyhole,
    title: "Payments that protect buyers",
    text: "Stripe Checkout in BDT with server-side verification. Prices come from the database — never from the browser — and verified payments can be refunded by an admin.",
  },
  {
    icon: Sparkles,
    title: "An assistant that knows the stock",
    text: "Bechedaw Assistant searches real approved listings before answering. No invented products, no made-up prices — just what's actually available right now.",
  },
];

export default async function HomePage() {
  const [featuredRes, latestRes, categoriesRes, reviewsRes] = await Promise.all([
    serverApiGet<{ data: Listing[] }>("/api/listings/featured?limit=8", { data: [] }),
    serverApiGet<Paged<Listing>>("/api/listings?limit=4&sort=newest", {
      success: false,
      data: [],
      pagination: { page: 1, limit: 4, total: 0, totalPages: 1 },
    }),
    serverApiGet<{ data: Category[] }>("/api/categories", { data: [] }),
    serverApiGet<{ data: Review[] }>("/api/reviews/recent?limit=3", { data: [] }),
  ]);

  const featured = Array.isArray(featuredRes.data) ? featuredRes.data : [];
  const latest = Array.isArray(latestRes.data) ? latestRes.data : [];
  const categories = Array.isArray(categoriesRes.data) ? categoriesRes.data : [];
  const reviews = (Array.isArray(reviewsRes.data) ? reviewsRes.data : []).filter(
    (review) => review.rating > 0 && review.reviewer?.name,
  );
  const heroItems = (featured.length ? featured : latest).slice(0, 3);
  const freshItems = latest.filter((item) => !featured.some((f) => f.id === item.id)).slice(0, 4);
  const totalLive = latestRes.pagination?.total || 0;

  return (
    <>
      {/* ------------------------------- Hero ------------------------------- */}
      <section className="hero-mesh relative overflow-hidden border-b border-border/70">
        <div className="container-page relative grid gap-14 py-14 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:py-20">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-card/85 px-3.5 py-1.5 text-xs font-semibold tracking-wide text-primary shadow-sm">
              <span className="relative flex size-2">
                <span className="absolute inline-flex size-full animate-ping rounded-full bg-marigold opacity-70" />
                <span className="relative inline-flex size-2 rounded-full bg-marigold" />
              </span>
              Bechedaw.com · Bangladesh&apos;s community marketplace
            </span>

            <h1 className="mt-6 font-heading text-4xl leading-[1.05] font-semibold tracking-tight text-foreground sm:text-5xl lg:text-[3.85rem]">
              Give pre-owned products a{" "}
              <span className="relative inline-block text-primary">
                new home
                <svg
                  className="absolute -bottom-2 left-0 h-3 w-full text-marigold"
                  viewBox="0 0 200 12"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                >
                  <path
                    d="M2 9C40 3 80 2 120 6s55 4 78 1"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="4"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
              .
            </h1>

            <p className="mt-6 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
              Buy and sell quality second-hand goods with people nearby. Every listing is reviewed by
              our team, every seller is verified, and payments are secured by Stripe in Bangladeshi
              Taka.
            </p>

            <form
              action="/browse-listings"
              method="get"
              role="search"
              className="mt-8 flex max-w-xl flex-col gap-2 rounded-2xl border border-border bg-card/95 p-2 shadow-[0_20px_50px_-30px_rgba(15,59,44,0.55)] sm:flex-row"
            >
              <div className="relative flex-1">
                <Search
                  className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground"
                  aria-hidden="true"
                />
                <label htmlFor="hero-search" className="sr-only">
                  Search listings
                </label>
                <input
                  id="hero-search"
                  name="search"
                  type="search"
                  placeholder="What are you looking for? e.g. laptop, bicycle…"
                  className="h-11 w-full rounded-xl bg-transparent pr-3 pl-10 text-sm text-foreground placeholder:text-muted-foreground/80 focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="inline-flex h-11 items-center justify-center gap-2 rounded-xl bg-primary px-5 text-sm font-semibold text-primary-foreground shadow-sm transition hover:bg-primary/90"
              >
                Search listings
                <ArrowRight className="size-4" aria-hidden="true" />
              </button>
            </form>

            <div className="mt-5 flex flex-wrap items-center gap-2">
              <span className="text-xs font-medium text-muted-foreground">Popular:</span>
              {categories.length > 0 ? (
                categories.slice(0, 4).map((category) => (
                  <Link
                    key={category.id}
                    href={`/browse-listings?category=${category.id}`}
                    className="rounded-full border border-border bg-card/70 px-3 py-1 text-xs font-medium text-foreground transition hover:border-primary/40 hover:bg-accent"
                  >
                    {category.name}
                  </Link>
                ))
              ) : (
                ["Laptop", "Phone", "Bicycle", "Books"].map((term) => (
                  <Link
                    key={term}
                    href={`/browse-listings?search=${encodeURIComponent(term)}`}
                    className="rounded-full border border-border bg-card/70 px-3 py-1 text-xs font-medium text-foreground transition hover:border-primary/40 hover:bg-accent"
                  >
                    {term}
                  </Link>
                ))
              )}
            </div>

            <div className="mt-8 flex flex-wrap gap-x-6 gap-y-3 text-sm text-muted-foreground">
              <span className="inline-flex items-center gap-2">
                <ShieldCheck className="size-4 text-primary" aria-hidden="true" />
                Admin-reviewed listings
              </span>
              <span className="inline-flex items-center gap-2">
                <LockKeyhole className="size-4 text-primary" aria-hidden="true" />
                Stripe checkout in BDT
              </span>
              <span className="inline-flex items-center gap-2">
                <BadgeCheck className="size-4 text-primary" aria-hidden="true" />
                Verified sellers
              </span>
            </div>
          </div>

          {/* Tag collage */}
          <div className="relative mx-auto hidden h-[430px] w-full max-w-md lg:block" aria-label="Marketplace highlights">
            <div className="dot-grid absolute inset-8 rounded-[2.75rem] border border-border/80 bg-card/40" />
            <div className="absolute -top-4 right-6 size-40 rounded-full bg-marigold/30 blur-2xl" aria-hidden="true" />
            <div className="absolute bottom-2 left-0 size-44 rounded-full bg-primary/20 blur-2xl" aria-hidden="true" />

            {heroItems.length > 0 ? (
              heroItems.map((item, index) => {
                const positions = [
                  "left-2 top-8 -rotate-6 z-20 w-[15rem]",
                  "right-0 top-24 rotate-3 z-10 w-[14rem]",
                  "left-14 bottom-4 rotate-2 z-30 w-[15.5rem]",
                ];
                return (
                  <Link
                    key={item.id}
                    href={`/listings/${item.id}`}
                    className={cn(
                      "price-tag group absolute overflow-hidden border border-border bg-card shadow-[0_24px_50px_-24px_rgba(15,59,44,0.55)] transition duration-300 hover:-translate-y-1 hover:rotate-0",
                      positions[index],
                    )}
                  >
                    <div className="aspect-[4/3] overflow-hidden bg-secondary">
                      {item.images?.[0] ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={item.images[0]}
                          alt={item.title}
                          className="size-full object-cover transition duration-500 group-hover:scale-105"
                        />
                      ) : (
                        <div className="flex size-full items-center justify-center text-muted-foreground">
                          <Store className="size-8" aria-hidden="true" />
                        </div>
                      )}
                    </div>
                    <div className="flex items-center justify-between gap-3 p-3.5">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-foreground">{item.title}</p>
                        <p className="mt-0.5 truncate text-xs text-muted-foreground">
                          {item.location || item.category?.name || "Bangladesh"}
                        </p>
                      </div>
                      <span className="shrink-0 font-heading text-base font-semibold text-primary">
                        {money(item.price)}
                      </span>
                    </div>
                  </Link>
                );
              })
            ) : (
              <>
                <div className="price-tag absolute top-10 left-2 z-20 w-[15rem] -rotate-6 border border-border bg-card p-5 shadow-xl">
                  <span className="inline-flex size-11 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                    <Laptop className="size-5" aria-hidden="true" />
                  </span>
                  <p className="mt-4 font-heading text-xl font-semibold">Electronics</p>
                  <p className="mt-1 text-sm text-muted-foreground">Laptops, phones & cameras</p>
                  <Link href="/browse-listings" className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-primary">
                    Browse now <ArrowRight className="size-4" aria-hidden="true" />
                  </Link>
                </div>
                <div className="price-tag absolute top-28 right-0 z-10 w-[14rem] rotate-3 border border-border bg-card p-5 shadow-xl">
                  <span className="inline-flex size-11 items-center justify-center rounded-2xl bg-marigold/25 text-marigold-strong">
                    <Sofa className="size-5" aria-hidden="true" />
                  </span>
                  <p className="mt-4 font-heading text-xl font-semibold">Home &amp; living</p>
                  <p className="mt-1 text-sm text-muted-foreground">Furniture, decor & kitchen</p>
                  <Link href="/browse-listings" className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-primary">
                    Browse now <ArrowRight className="size-4" aria-hidden="true" />
                  </Link>
                </div>
                <div className="price-tag absolute bottom-6 left-16 z-30 w-[15.5rem] rotate-2 border border-border bg-card p-5 shadow-xl">
                  <span className="inline-flex size-11 items-center justify-center rounded-2xl bg-sky-500/12 text-sky-700 dark:text-sky-300">
                    <Shirt className="size-5" aria-hidden="true" />
                  </span>
                  <p className="mt-4 font-heading text-xl font-semibold">Fashion &amp; more</p>
                  <p className="mt-1 text-sm text-muted-foreground">Clothing, books & sports gear</p>
                  <Link href="/browse-listings" className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-primary">
                    Browse now <ArrowRight className="size-4" aria-hidden="true" />
                  </Link>
                </div>
              </>
            )}

            <span className="price-tag absolute top-0 left-1/2 z-40 inline-flex -translate-x-1/2 items-center gap-1.5 bg-forest px-4 py-2.5 text-xs font-semibold text-marigold shadow-lg">
              <Sparkles className="size-3.5" aria-hidden="true" />
              {totalLive > 0 ? `${totalLive} item${totalLive === 1 ? "" : "s"} live now` : "Fresh finds daily"}
            </span>
          </div>
        </div>
      </section>

      {/* ----------------------------- Categories ---------------------------- */}
      <section className="container-page py-14 lg:py-16">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold tracking-[0.16em] text-marigold-strong uppercase">
              Browse by category
            </p>
            <h2 className="mt-2 text-3xl font-semibold text-foreground">Find your corner of the market</h2>
          </div>
          <Link
            href="/categories"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
          >
            View all categories
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </div>

        {categories.length > 0 ? (
          <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {categories.slice(0, 8).map((category, index) => {
              const Icon = CATEGORY_ICONS[index % CATEGORY_ICONS.length];
              return (
                <Link
                  key={category.id}
                  href={`/categories/${category.id}`}
                  className="group card-surface flex items-center gap-4 p-4 transition hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-md"
                >
                  <span className="relative inline-flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-secondary text-primary">
                    {category.image ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={category.image}
                        alt={category.name}
                        className="size-full object-cover transition duration-300 group-hover:scale-105"
                        loading="lazy"
                      />
                    ) : (
                      <Icon className="size-6" aria-hidden="true" />
                    )}
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-semibold text-foreground">
                      {category.name}
                    </span>
                    <span className="mt-0.5 block text-xs text-muted-foreground">
                      {category.listingCount} listing{category.listingCount === 1 ? "" : "s"}
                    </span>
                  </span>
                </Link>
              );
            })}
          </div>
        ) : (
          <EmptyState
            className="mt-8"
            icon={Store}
            title="Categories are on their way"
            description="Once an administrator creates categories and sellers start listing, they'll appear right here for everyone to browse."
            action={
              <Link
                href="/become-seller"
                className="inline-flex h-10 items-center gap-2 rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground"
              >
                Become a seller
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            }
          />
        )}
      </section>

      {/* ------------------------------ Featured ----------------------------- */}
      <section className="border-y border-border/70 bg-secondary/40 py-14 lg:py-16">
        <div className="container-page">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold tracking-[0.16em] text-marigold-strong uppercase">
                Hand-picked
              </p>
              <h2 className="mt-2 text-3xl font-semibold text-foreground">Featured finds</h2>
              <p className="mt-2 max-w-xl text-sm text-muted-foreground">
                Stand-out items from verified sellers, chosen by the Bechedaw team.
              </p>
            </div>
            <Link
              href="/browse-listings"
              className="inline-flex h-10 items-center gap-2 rounded-full border border-border bg-card px-4 text-sm font-semibold text-foreground transition hover:border-primary/40 hover:bg-accent"
            >
              Browse all listings
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </div>

          {featured.length > 0 ? (
            <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {featured.slice(0, 8).map((listing) => (
                <ListingCard key={listing.id} listing={listing} />
              ))}
            </div>
          ) : (
            <EmptyState
              className="mt-8"
              icon={Sparkles}
              title="No featured listings yet"
              description="Admins feature standout items here as sellers publish them. Check back soon, or browse everything that's live right now."
              action={
                <Link
                  href="/browse-listings"
                  className="inline-flex h-10 items-center gap-2 rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground"
                >
                  Explore listings
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
              }
            />
          )}
        </div>
      </section>

      {/* ---------------------------- Fresh listings ------------------------- */}
      {freshItems.length > 0 && (
        <section className="container-page py-14 lg:py-16">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold tracking-[0.16em] text-marigold-strong uppercase">
                Just listed
              </p>
              <h2 className="mt-2 text-3xl font-semibold text-foreground">Fresh on Bechedaw</h2>
            </div>
            <Link
              href="/browse-listings?sort=newest"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline"
            >
              See what&apos;s new
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
          <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {freshItems.map((listing) => (
              <ListingCard key={listing.id} listing={listing} />
            ))}
          </div>
        </section>
      )}

      {/* ----------------------------- How it works -------------------------- */}
      <section id="how-it-works" className="container-page scroll-mt-24 py-12 lg:py-16">
        <div className="flex flex-col items-start justify-between gap-4 lg:flex-row lg:items-end">
          <div>
            <p className="text-xs font-semibold tracking-[0.16em] text-marigold-strong uppercase">
              How Bechedaw works
            </p>
            <h2 className="mt-2 max-w-2xl text-3xl font-semibold text-foreground sm:text-4xl">
              Old things, new stories — in three simple steps
            </h2>
          </div>
          <AskAssistantButton label="Not sure what you need? Ask the assistant" variant="outline" />
        </div>

        <ol className="mt-10 grid gap-5 md:grid-cols-3">
          {STEPS.map((step, index) => {
            const Icon = step.icon;
            return (
              <li
                key={step.number}
                className={cn(
                  "card-surface relative overflow-hidden p-6",
                  index === 1 && "md:-translate-y-3",
                )}
              >
                <span className="absolute top-4 right-5 font-heading text-5xl leading-none font-semibold text-marigold/25 select-none">
                  {step.number}
                </span>
                <span className="inline-flex size-12 items-center justify-center rounded-2xl bg-primary text-primary-foreground">
                  <Icon className="size-5" aria-hidden="true" />
                </span>
                <h3 className="mt-5 text-xl leading-snug font-semibold text-foreground">
                  {step.title}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">
                  {step.description}
                </p>
              </li>
            );
          })}
        </ol>
      </section>

      {/* ------------------------------- Trust ------------------------------- */}
      <section className="container-page py-6 lg:py-10">
        <div className="grid gap-5 lg:grid-cols-3">
          {TRUST_POINTS.map((point) => {
            const Icon = point.icon;
            return (
              <div key={point.title} className="rounded-3xl border border-border bg-card p-6">
                <span className="inline-flex size-11 items-center justify-center rounded-2xl bg-accent text-accent-foreground">
                  <Icon className="size-5" aria-hidden="true" />
                </span>
                <h3 className="mt-4 text-lg font-semibold text-foreground">{point.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{point.text}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* --------------------------- Recent reviews -------------------------- */}
      {reviews.length > 0 && (
        <section className="container-page py-14 lg:py-16">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold tracking-[0.16em] text-marigold-strong uppercase">
                From the community
              </p>
              <h2 className="mt-2 text-3xl font-semibold text-foreground">What buyers are saying</h2>
            </div>
            <Link href="/browse-listings" className="text-sm font-semibold text-primary hover:underline">
              Find something to love →
            </Link>
          </div>

          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {reviews.map((review) => (
              <figure key={review.id} className="card-surface flex h-full flex-col p-6">
                <MessageSquareQuote className="size-6 text-marigold-strong" aria-hidden="true" />
                <StarRating value={review.rating} className="mt-4" showValue />
                <blockquote className="mt-3 flex-1 text-sm leading-relaxed text-foreground">
                  “{review.comment}”
                </blockquote>
                <figcaption className="mt-5 border-t border-border pt-4">
                  <p className="text-sm font-semibold text-foreground">
                    {review.reviewer?.name || "Bechedaw buyer"}
                  </p>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {review.listingTitle ? `Bought “${review.listingTitle}”` : "Verified purchase"}
                    {review.createdAt ? ` · ${formatDate(review.createdAt)}` : ""}
                  </p>
                </figcaption>
              </figure>
            ))}
          </div>
        </section>
      )}

      {/* ------------------------------ Seller CTA --------------------------- */}
      <section className="container-page pt-4 pb-6 lg:pt-8 lg:pb-10">
        <div className="relative overflow-hidden rounded-[2rem] bg-forest px-6 py-12 text-[#f4f6ef] sm:px-12 lg:px-16 lg:py-16">
          <div className="dot-grid pointer-events-none absolute inset-0 opacity-[0.08]" aria-hidden="true" />
          <div className="pointer-events-none absolute -top-24 -right-16 size-72 rounded-full bg-marigold/25 blur-3xl" aria-hidden="true" />
          <div className="pointer-events-none absolute -bottom-28 -left-10 size-72 rounded-full bg-primary/40 blur-3xl" aria-hidden="true" />

          <div className="relative grid gap-10 lg:grid-cols-[1.2fr_0.8fr] lg:items-center">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 py-1.5 text-xs font-semibold tracking-wide text-marigold">
                <Store className="size-3.5" aria-hidden="true" />
                For sellers
              </span>
              <h2 className="mt-5 font-heading text-3xl leading-tight font-semibold sm:text-4xl">
                Got things gathering dust? Turn them into taka.
              </h2>
              <p className="mt-4 max-w-xl text-sm leading-relaxed text-[#c3d5ca] sm:text-base">
                Apply for a seller account, get verified by our team, and list up to five photos per
                item. When a buyer pays, you&apos;ll know immediately — and you can ship with
                confidence.
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                <Link
                  href="/become-seller"
                  className="inline-flex h-11 items-center gap-2 rounded-full bg-marigold px-6 text-sm font-semibold text-[#1d1403] shadow-sm transition hover:bg-[#f3b658]"
                >
                  Become a seller
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
                <Link
                  href="/register"
                  className="inline-flex h-11 items-center gap-2 rounded-full border border-white/20 px-6 text-sm font-semibold text-[#f4f6ef] transition hover:bg-white/10"
                >
                  Create an account
                </Link>
              </div>
            </div>

            <ul className="space-y-3">
              {[
                { icon: ShieldCheck, text: "Admin-approved listings build buyer trust" },
                { icon: Truck, text: "Mark orders shipped and track every step" },
                { icon: Star, text: "Earn reviews that help you sell faster" },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <li
                    key={item.text}
                    className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.07] px-4 py-3.5 text-sm font-medium"
                  >
                    <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-marigold/20 text-marigold">
                      <Icon className="size-4" aria-hidden="true" />
                    </span>
                    {item.text}
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </section>

      {/* ----------------------------- Assistant ----------------------------- */}
      <section className="container-page py-8 lg:py-12">
        <div className="card-surface flex flex-col items-start justify-between gap-6 p-6 sm:flex-row sm:items-center sm:p-8">
          <div className="flex items-start gap-4">
            <span className="inline-flex size-12 shrink-0 items-center justify-center rounded-2xl bg-forest text-marigold dark:bg-primary dark:text-primary-foreground">
              <Sparkles className="size-5" aria-hidden="true" />
            </span>
            <div>
              <h2 className="text-xl font-semibold text-foreground">Shopping with a helper</h2>
              <p className="mt-1 max-w-xl text-sm leading-relaxed text-muted-foreground">
                Tell the Bechedaw Assistant your budget, category or area and it will pull matching
                approved listings straight from the marketplace.
              </p>
            </div>
          </div>
          <AskAssistantButton />
        </div>
      </section>
    </>
  );
}
