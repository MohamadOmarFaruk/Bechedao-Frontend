import type { Metadata } from "next";
import Link from "next/link";
import { Clock3, HelpCircle, Mail, MessageCircle, ShieldAlert, Store } from "lucide-react";
import ContactForm from "@/components/contact/ContactForm";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "Get in touch with the Bechedaw team about buying, selling, payments or your account.",
};

const TOPICS = [
  {
    icon: HelpCircle,
    title: "Buying & orders",
    description: "Questions about a listing, payment verification or delivery status.",
  },
  {
    icon: Store,
    title: "Selling & payouts",
    description: "Help with your seller application, listings or a sale that needs attention.",
  },
  {
    icon: ShieldAlert,
    title: "Safety & reports",
    description: "Report a suspicious listing, message or account to our admin team.",
  },
];

export default function ContactPage() {
  return (
    <>
      <section className="hero-mesh border-b border-border/70">
        <div className="container-page py-12 lg:py-16">
          <p className="text-xs font-semibold tracking-[0.16em] text-marigold-strong uppercase">
            Contact
          </p>
          <h1 className="mt-3 font-heading text-3xl font-semibold text-foreground sm:text-4xl">
            We&apos;d love to hear from you
          </h1>
          <p className="mt-3 max-w-2xl text-base leading-relaxed text-muted-foreground">
            Whether you are buying your first item or running a shop on Bechedaw, our team is here
            to help.
          </p>
        </div>
      </section>

      <section className="container-page py-10 lg:py-14">
        <div className="grid gap-8 lg:grid-cols-[0.85fr_1.15fr]">
          <div className="space-y-4">
            <a
              href="mailto:hello@bechedaw.com"
              className="card-surface flex items-start gap-4 p-5 transition hover:border-primary/40"
            >
              <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                <Mail className="size-5" aria-hidden="true" />
              </span>
              <div>
                <h2 className="text-base font-semibold text-foreground">Email us</h2>
                <p className="mt-1 text-sm text-primary">hello@bechedaw.com</p>
                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                  The best way to reach us. We reply to every genuine message.
                </p>
              </div>
            </a>

            <div className="card-surface flex items-start gap-4 p-5">
              <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-2xl bg-marigold/20 text-marigold-strong">
                <Clock3 className="size-5" aria-hidden="true" />
              </span>
              <div>
                <h2 className="text-base font-semibold text-foreground">Response time</h2>
                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                  We usually respond within 1–2 business days. Include your order number for faster
                  help with a purchase.
                </p>
              </div>
            </div>

            <div className="card-surface flex items-start gap-4 p-5">
              <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-2xl bg-sky-500/12 text-sky-700 dark:text-sky-300">
                <MessageCircle className="size-5" aria-hidden="true" />
              </span>
              <div>
                <h2 className="text-base font-semibold text-foreground">Quick answers</h2>
                <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                  Try the Bechedaw Assistant in the corner for help finding items, or read our{" "}
                  <Link href="/terms" className="font-medium text-primary hover:underline">
                    terms
                  </Link>{" "}
                  and{" "}
                  <Link href="/privacy" className="font-medium text-primary hover:underline">
                    privacy policy
                  </Link>
                  .
                </p>
              </div>
            </div>
          </div>

          <div>
            <ContactForm />
            <div className="mt-6 grid gap-4 sm:grid-cols-3">
              {TOPICS.map((topic) => {
                const Icon = topic.icon;
                return (
                  <div key={topic.title} className="rounded-2xl border border-border bg-card/60 p-4">
                    <Icon className="size-4 text-primary" aria-hidden="true" />
                    <h3 className="mt-2 text-sm font-semibold text-foreground">{topic.title}</h3>
                    <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                      {topic.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
