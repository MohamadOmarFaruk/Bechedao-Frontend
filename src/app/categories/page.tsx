import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  Bike,
  BookOpen,
  Camera,
  Gamepad2,
  Headphones,
  Home,
  Laptop,
  Shirt,
  Sofa,
  Sparkles,
  Store,
  Tags,
} from "lucide-react";
import EmptyState from "@/components/EmptyState";
import AskAssistantButton from "@/components/AskAssistantButton";
import { serverApiGet } from "@/lib/server-api";
import type { Category } from "@/lib/bechedaw";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Categories",
  description:
    "Explore Bechedaw categories — electronics, fashion, home and living, books, sports and more pre-owned goods.",
};

const CATEGORY_ICONS = [Laptop, Shirt, Sofa, Bike, BookOpen, Gamepad2, Camera, Headphones, Home, Sparkles];

export default async function CategoriesPage() {
  const res = await serverApiGet<{ data: Category[] }>("/api/categories", { data: [] });
  const categories = (Array.isArray(res.data) ? res.data : []).filter((item) => item.isActive !== false);
  const totalListings = categories.reduce((sum, item) => sum + (item.listingCount || 0), 0);

  return (
    <>
      <section className="hero-mesh border-b border-border/70">
        <div className="container-page py-12 lg:py-16">
          <p className="text-xs font-semibold tracking-[0.16em] text-marigold-strong uppercase">
            Explore the marketplace
          </p>
          <div className="mt-3 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <h1 className="font-heading text-3xl font-semibold text-foreground sm:text-4xl lg:text-5xl">
                Shop by category
              </h1>
              <p className="mt-3 text-base leading-relaxed text-muted-foreground">
                From laptops and bicycles to books and furniture — find the corner of Bechedaw that
                matches what you&apos;re looking for.{" "}
                {categories.length > 0 && (
                  <>
                    <span className="font-semibold text-foreground">{categories.length}</span>{" "}
                    categor{categories.length === 1 ? "y" : "ies"} ·{" "}
                    <span className="font-semibold text-foreground">{totalListings}</span> live
                    listing{totalListings === 1 ? "" : "s"}.
                  </>
                )}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <AskAssistantButton variant="outline" label="Describe what you need" />
              <Link
                href="/browse-listings"
                className="inline-flex h-11 items-center gap-2 rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground shadow-sm transition hover:bg-primary/90"
              >
                Browse everything
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="container-page py-10 lg:py-14">
        {categories.length === 0 ? (
          <EmptyState
            icon={Tags}
            title="No categories yet"
            description="An administrator hasn't set up categories so far. Please check back shortly — new categories and listings are added regularly."
            action={
              <Link
                href="/become-seller"
                className="inline-flex h-10 items-center gap-2 rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground"
              >
                <Store className="size-4" aria-hidden="true" />
                Become a seller
              </Link>
            }
          />
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((category, index) => {
              const Icon = CATEGORY_ICONS[index % CATEGORY_ICONS.length];
              return (
                <Link
                  key={category.id}
                  href={`/categories/${category.id}`}
                  className="group card-surface overflow-hidden transition duration-300 hover:-translate-y-1 hover:shadow-[0_20px_45px_-28px_rgba(15,59,44,0.5)]"
                >
                  <div className="relative flex aspect-[16/8] items-end overflow-hidden bg-secondary p-5">
                    {category.image ? (
                      <>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={category.image}
                          alt={category.name}
                          className="absolute inset-0 size-full object-cover transition duration-500 group-hover:scale-105"
                          loading="lazy"
                        />
                        <span className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
                      </>
                    ) : (
                      <>
                        <span className="dot-grid absolute inset-0 opacity-40" aria-hidden="true" />
                        <span className="absolute -top-8 -right-8 size-36 rounded-full bg-marigold/25 blur-2xl" aria-hidden="true" />
                      </>
                    )}
                    <span
                      className={`relative inline-flex size-12 items-center justify-center rounded-2xl shadow-sm ${
                        category.image
                          ? "bg-card/90 text-primary backdrop-blur-sm"
                          : "bg-card text-primary"
                      }`}
                    >
                      <Icon className="size-5" aria-hidden="true" />
                    </span>
                    <span
                      className={`price-tag relative ml-auto px-3 py-1.5 text-xs font-semibold shadow-sm ${
                        category.image
                          ? "bg-marigold text-[#1d1403]"
                          : "bg-forest text-marigold"
                      }`}
                    >
                      {category.listingCount} live
                    </span>
                  </div>
                  <div className="p-5">
                    <h2 className="text-xl font-semibold text-foreground group-hover:text-primary">
                      {category.name}
                    </h2>
                    <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-muted-foreground">
                      {category.description || "Pre-owned items in this category, reviewed by our team."}
                    </p>
                    <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-primary">
                      Explore {category.name}
                      <ArrowRight className="size-4 transition group-hover:translate-x-1" aria-hidden="true" />
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </section>
    </>
  );
}
