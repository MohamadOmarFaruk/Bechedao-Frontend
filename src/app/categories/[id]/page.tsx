import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight, PackageSearch, Store } from "lucide-react";
import ListingCard from "@/components/ListingCard";
import EmptyState from "@/components/EmptyState";
import PaginationLinks from "@/components/PaginationLinks";
import { serverApiGet } from "@/lib/server-api";
import type { Category, Listing, Paged } from "@/lib/bechedaw";

export const dynamic = "force-dynamic";

const PAGE_SIZE = 12;

async function getCategory(id: string): Promise<Category | null> {
  const res = await serverApiGet<{ data?: Category }>(`/api/categories/${encodeURIComponent(id)}`, {});
  return res.data || null;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const category = await getCategory(id);
  if (!category) return { title: "Category not found" };
  return {
    title: `${category.name} listings`,
    description:
      category.description ||
      `Browse admin-approved pre-owned ${category.name} listings on Bechedaw.`,
  };
}

export default async function CategoryDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ page?: string }>;
}) {
  const { id } = await params;
  const { page: pageParam } = await searchParams;
  const category = await getCategory(id);
  if (!category) notFound();

  const page = Math.max(1, Number.parseInt(pageParam || "1", 10) || 1);
  const [listingsRes, totalRes] = await Promise.all([
    serverApiGet<Paged<Listing>>(
      `/api/listings?category=${encodeURIComponent(id)}&limit=${PAGE_SIZE}&page=${page}`,
      {
        success: false,
        data: [],
        pagination: { page, limit: PAGE_SIZE, total: 0, totalPages: 1 },
      },
    ),
    serverApiGet<{ data: Listing[] }>("/api/listings/featured?limit=4", { data: [] }),
  ]);

  const listings = Array.isArray(listingsRes.data) ? listingsRes.data : [];
  const pagination = listingsRes.pagination || { page, limit: PAGE_SIZE, total: 0, totalPages: 1 };
  const featuredElsewhere = (Array.isArray(totalRes.data) ? totalRes.data : [])
    .filter((item) => item.categoryId !== id)
    .slice(0, 4);

  return (
    <>
      <section className="hero-mesh border-b border-border/70">
        <div className="container-page py-10 lg:py-14">
          <Link
            href="/categories"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition hover:text-foreground"
          >
            <ArrowLeft className="size-4" aria-hidden="true" />
            All categories
          </Link>

          <div className="mt-6 flex flex-col gap-7 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
              <span className="relative block h-36 w-full shrink-0 overflow-hidden rounded-3xl border border-border bg-secondary shadow-sm sm:w-52">
                {category.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={category.image}
                    alt={category.name}
                    className="size-full object-cover"
                  />
                ) : (
                  <>
                    <span className="dot-grid absolute inset-0 opacity-50" aria-hidden="true" />
                    <span className="absolute inset-0 flex items-center justify-center text-primary">
                      <PackageSearch className="size-10" aria-hidden="true" />
                    </span>
                  </>
                )}
              </span>
              <div className="min-w-0">
                <p className="text-xs font-semibold tracking-[0.16em] text-marigold-strong uppercase">
                  Category
                </p>
                <h1 className="mt-1.5 font-heading text-3xl font-semibold text-foreground sm:text-4xl">
                  {category.name}
                </h1>
                <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
                  {category.description ||
                    `Quality pre-owned ${category.name.toLowerCase()} from verified Bechedaw sellers.`}
                </p>
                <p className="mt-3 inline-flex items-center gap-2 rounded-full bg-card px-3 py-1 text-xs font-semibold text-foreground shadow-sm">
                  <span className="size-1.5 rounded-full bg-marigold" aria-hidden="true" />
                  {category.listingCount} live listing{category.listingCount === 1 ? "" : "s"}
                </p>
              </div>
            </div>

            <Link
              href={`/browse-listings?category=${id}`}
              className="inline-flex h-11 shrink-0 items-center justify-center gap-2 self-start rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground shadow-sm transition hover:bg-primary/90 lg:self-center"
            >
              Filter &amp; sort in browse
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      <section className="container-page py-10 lg:py-12">
        {listings.length === 0 ? (
          <EmptyState
            icon={PackageSearch}
            title={`No live ${category.name.toLowerCase()} listings yet`}
            description="Nothing in this category has been approved for sale at the moment. Be the first to list something here, or explore other categories."
            action={
              <div className="flex flex-wrap justify-center gap-2">
                <Link
                  href="/browse-listings"
                  className="inline-flex h-10 items-center gap-2 rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground"
                >
                  Browse all listings
                </Link>
                <Link
                  href="/become-seller"
                  className="inline-flex h-10 items-center gap-2 rounded-full border border-border px-5 text-sm font-medium text-foreground hover:bg-muted"
                >
                  <Store className="size-4" aria-hidden="true" />
                  Become a seller
                </Link>
              </div>
            }
          />
        ) : (
          <>
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <h2 className="text-2xl font-semibold text-foreground">
                  Latest in {category.name}
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  Page {pagination.page} of {pagination.totalPages} · {pagination.total} listing
                  {pagination.total === 1 ? "" : "s"}
                </p>
              </div>
              <Link
                href={`/browse-listings?category=${id}&sort=price_asc`}
                className="text-sm font-semibold text-primary hover:underline"
              >
                Sort by lowest price →
              </Link>
            </div>

            <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {listings.map((listing) => (
                <ListingCard key={listing.id} listing={listing} />
              ))}
            </div>

            <PaginationLinks
              className="mt-10"
              page={pagination.page}
              totalPages={pagination.totalPages}
              total={pagination.total}
              buildHref={(nextPage) =>
                nextPage > 1
                  ? `/categories/${id}?page=${nextPage}`
                  : `/categories/${id}`
              }
            />
          </>
        )}
      </section>

      {featuredElsewhere.length > 0 && (
        <section className="border-t border-border/70 bg-secondary/40 py-12">
          <div className="container-page">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <h2 className="text-2xl font-semibold text-foreground">Featured in other categories</h2>
              <Link href="/browse-listings" className="text-sm font-semibold text-primary hover:underline">
                See all listings →
              </Link>
            </div>
            <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {featuredElsewhere.map((listing) => (
                <ListingCard key={listing.id} listing={listing} />
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
