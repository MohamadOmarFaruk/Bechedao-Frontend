import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  ClipboardCheck,
  HandCoins,
  MessageSquareHeart,
  ShieldCheck,
  Sparkles,
  Store,
  Truck,
} from "lucide-react";
import SellerApplyPanel from "@/components/become-seller/SellerApplyPanel";

export const metadata: Metadata = {
  title: "Become a seller",
  description:
    "Open your shop on Bechedaw. Reach buyers across Bangladesh, get paid securely in BDT via Stripe, and sell pre-owned goods with confidence.",
};

const BENEFITS = [
  {
    icon: HandCoins,
    title: "Secure BDT payouts",
    description:
      "Buyers pay through Stripe Checkout in Bangladeshi Taka. Payments are verified server-side before an order is confirmed.",
  },
  {
    icon: ShieldCheck,
    title: "Verified community",
    description:
      "Every shop is reviewed by a Bechedaw admin before going live, so buyers trust the listings they browse.",
  },
  {
    icon: Truck,
    title: "You control fulfilment",
    description:
      "Confirm an order, mark it shipped, and the buyer confirms delivery — the status timeline is visible to both sides.",
  },
  {
    icon: MessageSquareHeart,
    title: "Build your reputation",
    description:
      "Real reviews from delivered orders show on your listings and help your shop stand out in search.",
  },
];

const STEPS = [
  {
    icon: Store,
    step: "01",
    title: "Create your shop account",
    description: "Register as a seller with your name, email and business name.",
  },
  {
    icon: ClipboardCheck,
    step: "02",
    title: "Complete the application",
    description:
      "Add a short description of what you sell and upload a clear photo of your NID or supporting document.",
  },
  {
    icon: BadgeCheck,
    step: "03",
    title: "Get admin approval",
    description: "An admin reviews your application and you get notified with the decision.",
  },
  {
    icon: Sparkles,
    step: "04",
    title: "List and sell",
    description:
      "Add listings with photos, price and condition. Listings go live once approved — then just ship and get reviewed.",
  },
];

export default function BecomeSellerPage() {
  return (
    <>
      <section className="hero-mesh border-b border-border/70">
        <div className="container-page py-12 lg:py-16">
          <div className="grid items-end gap-8 lg:grid-cols-[1.15fr_0.85fr]">
            <div>
              <p className="text-xs font-semibold tracking-[0.16em] text-marigold-strong uppercase">
                Sell on Bechedaw
              </p>
              <h1 className="mt-3 font-heading text-3xl font-semibold text-foreground sm:text-4xl lg:text-5xl">
                Turn things you no longer need into somebody&apos;s next find
              </h1>
              <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted-foreground">
                Bechedaw is a community marketplace for pre-owned goods across Bangladesh. Open a
                verified shop, list your items, and get paid securely in BDT.
              </p>
              <div className="mt-6 flex flex-wrap gap-2">
                <Link
                  href="/register?role=seller"
                  className="inline-flex h-11 items-center gap-2 rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground shadow-sm transition hover:bg-primary/90"
                >
                  Create a seller account
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
                <Link
                  href="/browse-listings"
                  className="inline-flex h-11 items-center rounded-full border border-border bg-card px-5 text-sm font-semibold text-foreground transition hover:bg-accent"
                >
                  See what&apos;s selling
                </Link>
              </div>
            </div>

            <div className="card-surface relative overflow-hidden p-6">
              <span className="dot-grid absolute inset-0 opacity-30" aria-hidden="true" />
              <div className="relative">
                <p className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
                  Seller checklist
                </p>
                <ul className="mt-4 space-y-3 text-sm">
                  {[
                    "Shop name and a short description of what you sell",
                    "A photo of your NID or supporting document",
                    "Clear photos and honest condition for each listing",
                    "Prices in BDT — between BDT 1 and BDT 1,00,00,000",
                  ].map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <BadgeCheck className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden="true" />
                      <span className="leading-relaxed text-foreground/85">{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="container-page py-10 lg:py-14">
        <div className="grid gap-8 lg:grid-cols-[1fr_1.1fr]">
          <div>
            <h2 className="font-heading text-2xl font-semibold text-foreground sm:text-3xl">
              Why sellers choose Bechedaw
            </h2>
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              {BENEFITS.map((benefit) => {
                const Icon = benefit.icon;
                return (
                  <div key={benefit.title} className="card-surface p-5">
                    <span className="inline-flex size-10 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                      <Icon className="size-5" aria-hidden="true" />
                    </span>
                    <h3 className="mt-3 text-base font-semibold text-foreground">{benefit.title}</h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                      {benefit.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          <div id="apply" className="scroll-mt-24">
            <h2 className="font-heading text-2xl font-semibold text-foreground sm:text-3xl">
              Apply to sell
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              Already signed in? Your application status and form appear below.
            </p>
            <div className="mt-5">
              <SellerApplyPanel />
            </div>
          </div>
        </div>
      </section>

      <section className="border-t border-border/70 bg-card">
        <div className="container-page py-10 lg:py-14">
          <h2 className="font-heading text-2xl font-semibold text-foreground sm:text-3xl">
            From application to first sale
          </h2>
          <ol className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((item) => {
              const Icon = item.icon;
              return (
                <li key={item.step} className="relative rounded-2xl border border-border bg-background/60 p-5">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex size-10 items-center justify-center rounded-2xl bg-marigold/20 text-marigold-strong">
                      <Icon className="size-5" aria-hidden="true" />
                    </span>
                    <span className="font-heading text-2xl font-semibold text-muted-foreground/50">
                      {item.step}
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
    </>
  );
}
