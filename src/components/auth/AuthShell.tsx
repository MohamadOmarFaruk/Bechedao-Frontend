import type { ReactNode } from "react";
import Link from "next/link";
import { BadgeCheck, HeartHandshake, ShieldCheck, Sparkles } from "lucide-react";
import Logo from "@/components/Logo";

const HIGHLIGHTS = [
  {
    icon: BadgeCheck,
    title: "Reviewed listings & verified sellers",
    text: "Every shop and new listing is checked before it goes live.",
  },
  {
    icon: ShieldCheck,
    title: "Secure payments in BDT",
    text: "Stripe Checkout in Bangladeshi Taka, verified on our server.",
  },
  {
    icon: Sparkles,
    title: "Bechedaw Assistant",
    text: "Describe what you need and get matched to real approved listings.",
  },
];

export default function AuthShell({
  title,
  subtitle,
  children,
  footer,
}: {
  title: string;
  subtitle: string;
  children: ReactNode;
  footer?: ReactNode;
}) {
  return (
    <main className="hero-mesh min-h-[calc(100vh-4rem)]">
      <div className="container-page py-8 lg:py-14">
        <div className="mx-auto grid max-w-5xl overflow-hidden rounded-3xl border border-border bg-card shadow-[0_30px_80px_-48px_rgba(15,59,44,0.55)] lg:grid-cols-[0.95fr_1.05fr]">
          {/* Brand panel */}
          <aside className="relative hidden flex-col justify-between overflow-hidden bg-forest p-8 text-[#f3f7ee] lg:flex">
            <span className="dot-grid absolute inset-0 opacity-[0.18]" aria-hidden="true" />
            <span
              className="absolute -top-24 -right-16 size-72 rounded-full bg-marigold/30 blur-3xl"
              aria-hidden="true"
            />
            <div className="relative">
              <Link href="/" className="inline-flex items-center gap-2.5">
                <span className="inline-flex size-10 items-center justify-center rounded-2xl bg-marigold text-[#1d1403]">
                  <HeartHandshake className="size-5" aria-hidden="true" />
                </span>
                <span className="font-heading text-2xl font-semibold tracking-tight">
                  Bechedaw
                </span>
              </Link>
              <p className="mt-8 font-heading text-3xl leading-tight font-semibold">
                Give good things a second life.
              </p>
              <p className="mt-3 max-w-sm text-sm leading-relaxed text-[#cfe0d5]">
                Bangladesh&apos;s community marketplace for pre-owned goods — from laptops and
                bicycles to furniture and books.
              </p>
            </div>

            <ul className="relative mt-10 space-y-5">
              {HIGHLIGHTS.map((item) => {
                const Icon = item.icon;
                return (
                  <li key={item.title} className="flex items-start gap-3">
                    <span className="mt-0.5 inline-flex size-9 shrink-0 items-center justify-center rounded-xl bg-white/10 text-marigold">
                      <Icon className="size-4" aria-hidden="true" />
                    </span>
                    <div>
                      <p className="text-sm font-semibold">{item.title}</p>
                      <p className="mt-0.5 text-xs leading-relaxed text-[#b9cfc2]">{item.text}</p>
                    </div>
                  </li>
                );
              })}
            </ul>
          </aside>

          {/* Form panel */}
          <section className="p-6 sm:p-9">
            <div className="mb-6 lg:hidden">
              <Logo />
            </div>
            <h1 className="font-heading text-2xl font-semibold text-foreground sm:text-3xl">
              {title}
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{subtitle}</p>
            <div className="mt-7">{children}</div>
            {footer && <div className="mt-6 text-center text-sm text-muted-foreground">{footer}</div>}
          </section>
        </div>
      </div>
    </main>
  );
}
