import type { Metadata } from "next";
import Link from "next/link";
import { ScrollText } from "lucide-react";

export const metadata: Metadata = {
  title: "Terms of Service",
  description: "The rules for buying and selling pre-owned goods on Bechedaw.com.",
};

const SECTIONS = [
  {
    title: "1. About Bechedaw",
    body: "Bechedaw.com is a community buy and sell marketplace for pre-owned goods in Bangladesh. We provide the platform that connects buyers and verified sellers; the seller is responsible for the item they list and for fulfilling the order.",
  },
  {
    title: "2. Accounts and roles",
    body: "You must provide accurate information when creating an account and keep your login credentials private. Public sign-up creates a buyer account or a seller account pending approval. Sellers must complete an application and be approved by a Bechedaw administrator before their listings can go live. Only buyers and approved sellers may be created through public sign-up — administrator accounts are never self-assigned. We may suspend accounts that breach these terms, including through our ban tooling.",
  },
  {
    title: "3. Listings",
    body: "Listings must describe genuine pre-owned goods accurately, including condition, location and clear photos. Prohibited items include stolen goods, counterfeit products, weapons, drugs, wildlife products and anything illegal in Bangladesh. Every new or edited listing is reviewed by an administrator. Listings may be rejected with a reason, and repeated policy breaches may result in account suspension.",
  },
  {
    title: "4. Orders and payments",
    body: "Placing an order reserves a listing while you complete payment. Payments are processed by Stripe Checkout in Bangladeshi Taka (BDT). Amounts are calculated from the order stored on our server — never from data sent by your browser. A payment is confirmed only after Bechedaw verifies it directly with Stripe. Bechedaw does not store your card details.",
  },
  {
    title: "5. Delivery, cancellations and refunds",
    body: "After payment is verified, the seller confirms and ships the order, and the buyer confirms delivery. Buyers may cancel an unpaid pending order. If an order cannot be fulfilled or a paid order is not delivered, an administrator can issue a refund through Stripe. Only refunds confirmed as succeeded by Stripe are recorded as refunded.",
  },
  {
    title: "6. Reviews",
    body: "Only the buyer of a delivered order may leave a review, and each order may receive one review. Reviews must reflect your genuine experience. Administrators may remove reviews that are abusive, spam or unrelated to the transaction.",
  },
  {
    title: "7. Acceptable use",
    body: "Do not attempt to bypass role checks, access other people's orders or documents, scrape the platform excessively, send malicious content, or disrupt the service. The Bechedaw Assistant is provided for help finding items and may refuse or simplify requests that attempt to manipulate its behaviour.",
  },
  {
    title: "8. Changes and contact",
    body: "We may update these terms as the marketplace evolves; significant changes will be announced on this page. Questions about these terms can be sent to hello@bechedaw.com.",
  },
];

export default function TermsPage() {
  return (
    <>
      <section className="hero-mesh border-b border-border/70">
        <div className="container-page py-12 lg:py-16">
          <span className="inline-flex size-11 items-center justify-center rounded-2xl bg-primary/10 text-primary">
            <ScrollText className="size-5" aria-hidden="true" />
          </span>
          <p className="mt-4 text-xs font-semibold tracking-[0.16em] text-marigold-strong uppercase">
            Legal
          </p>
          <h1 className="mt-2 font-heading text-3xl font-semibold text-foreground sm:text-4xl">
            Terms of Service
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground">
            These terms explain how Bechedaw works and what we expect from buyers and sellers who
            use the marketplace.
          </p>
        </div>
      </section>

      <section className="container-page py-10 lg:py-14">
        <div className="mx-auto max-w-3xl space-y-6">
          {SECTIONS.map((section) => (
            <article key={section.title} className="card-surface p-6">
              <h2 className="font-heading text-xl font-semibold text-foreground">{section.title}</h2>
              <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground">{section.body}</p>
            </article>
          ))}
          <p className="text-center text-sm text-muted-foreground">
            Also read our{" "}
            <Link href="/privacy" className="font-semibold text-primary hover:underline">
              Privacy Policy
            </Link>
            . Questions?{" "}
            <Link href="/contact" className="font-semibold text-primary hover:underline">
              Contact us
            </Link>
            .
          </p>
        </div>
      </section>
    </>
  );
}
