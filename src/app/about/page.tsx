import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  HeartHandshake,
  Leaf,
  Search,
  ShieldCheck,
  Sparkles,
  Store,
  Wallet,
} from "lucide-react";

export const metadata: Metadata = {
  title: "About",
  description:
    "Bechedaw.com is a community buy and sell marketplace for pre-owned goods in Bangladesh — giving quality items a second life and keeping value in local hands.",
};

const VALUES = [
  {
    icon: Leaf,
    title: "Second life, less waste",
    description:
      "Every pre-owned item sold keeps useful things in circulation and out of landfill. Good for your wallet, better for the planet.",
  },
  {
    icon: HeartHandshake,
    title: "Community first",
    description:
      "Bechedaw connects neighbours and small shops across Bangladesh. Buyers can see who they are buying from, and sellers build a real reputation.",
  },
  {
    icon: ShieldCheck,
    title: "Reviewed and verified",
    description:
      "Admins review seller applications and new listings before they go live, and every payment is verified server-side.",
  },
  {
    icon: Wallet,
    title: "Transparent BDT pricing",
    description:
      "Prices are shown in Bangladeshi Taka and checkout runs through Stripe in BDT — no surprise currency conversions.",
  },
];

const FLOW = [
  {
    icon: Search,
    title: "Discover",
    description:
      "Search, filter and ask the Bechedaw Assistant to find items from real approved listings.",
  },
  {
    icon: Sparkles,
    title: "Reserve",
    description: "Place an order on a listing you love. Only one active order can hold an item.",
  },
  {
    icon: ShieldCheck,
    title: "Pay in BDT",
    description:
      "Complete payment on Stripe Checkout. We verify the session with Stripe before confirming your order.",
  },
  {
    icon: BadgeCheck,
    title: "Receive & review",
    description:
      "The seller ships, you confirm delivery, then leave a review to help the next buyer.",
  },
];

export default function AboutPage() {
  return (
    <>
      <section className="hero-mesh border-b border-border/70">
        <div className="container-page py-14 lg:py-20">
          <div className="max-w-3xl">
            <p className="text-xs font-semibold tracking-[0.16em] text-marigold-strong uppercase">
              About Bechedaw
            </p>
            <h1 className="mt-3 font-heading text-3xl font-semibold text-foreground sm:text-4xl lg:text-5xl">
              A trusted{" "}
              <span className="text-primary">bechedaw</span> for pre-owned goods in Bangladesh
            </h1>
            <p className="mt-5 text-base leading-relaxed text-muted-foreground sm:text-lg">
              Bechedaw.com is a community buy and sell marketplace for pre-owned goods. We built it
              so people can pass on quality things they no longer use — and find great items at fair
              prices — from a marketplace they can actually trust.
            </p>
            <div className="mt-7 flex flex-wrap gap-2">
              <Link
                href="/browse-listings"
                className="inline-flex h-11 items-center gap-2 rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground shadow-sm transition hover:bg-primary/90"
              >
                Browse listings
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
              <Link
                href="/become-seller"
                className="inline-flex h-11 items-center gap-2 rounded-full border border-border bg-card px-5 text-sm font-semibold text-foreground transition hover:bg-accent"
              >
                <Store className="size-4" aria-hidden="true" />
                Become a seller
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="container-page py-12 lg:py-16">
        <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr]">
          <div>
            <p className="text-xs font-semibold tracking-[0.16em] text-marigold-strong uppercase">
              What we stand for
            </p>
            <h2 className="mt-2 font-heading text-2xl font-semibold text-foreground sm:text-3xl">
              Built for trust, designed for community
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
              Buying second-hand online should not feel like a gamble. Bechedaw puts verified
              sellers, reviewed listings and secure BDT payments at the centre of the experience.
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {VALUES.map((value) => {
              const Icon = value.icon;
              return (
                <div key={value.title} className="card-surface p-5">
                  <span className="inline-flex size-10 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                    <Icon className="size-5" aria-hidden="true" />
                  </span>
                  <h3 className="mt-3 text-base font-semibold text-foreground">{value.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                    {value.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="border-y border-border/70 bg-card">
        <div className="container-page py-12 lg:py-16">
          <p className="text-xs font-semibold tracking-[0.16em] text-marigold-strong uppercase">
            How it works
          </p>
          <h2 className="mt-2 font-heading text-2xl font-semibold text-foreground sm:text-3xl">
            A simple, safe journey from browsing to review
          </h2>
          <ol className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {FLOW.map((item, index) => {
              const Icon = item.icon;
              return (
                <li key={item.title} className="rounded-2xl border border-border bg-background/60 p-5">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex size-10 items-center justify-center rounded-2xl bg-marigold/20 text-marigold-strong">
                      <Icon className="size-5" aria-hidden="true" />
                    </span>
                    <span className="font-heading text-2xl font-semibold text-muted-foreground/50">
                      0{index + 1}
                    </span>
                  </div>
                  <h3 className="mt-4 text-base font-semibold text-foreground">{item.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                    {item.description}
                  </p>
                </li>
              );
            })}
          </ol>
        </div>
      </section>

      <section className="container-page py-12 lg:py-16">
        <div className="card-surface relative overflow-hidden p-7 sm:p-10">
          <span className="dot-grid absolute inset-0 opacity-30" aria-hidden="true" />
          <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="max-w-xl">
              <h2 className="font-heading text-2xl font-semibold text-foreground">
                Have something to sell?
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                Open a verified shop in a few minutes and reach buyers across Bangladesh.
              </p>
            </div>
            <Link
              href="/become-seller"
              className="inline-flex h-11 shrink-0 items-center gap-2 rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground shadow-sm transition hover:bg-primary/90"
            >
              Start selling
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
