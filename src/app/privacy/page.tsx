import type { Metadata } from "next";
import Link from "next/link";
import { ShieldCheck } from "lucide-react";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "What information Bechedaw collects, why we collect it, and how it is protected.",
};

const SECTIONS = [
  {
    title: "1. Information we collect",
    body: "Account details you provide when signing up (name, email address, password hash, optional profile photo, and — for sellers — business name and description). Profile details you add later such as phone number and address. Marketplace activity including listings, orders, payments, reviews, wishlists and notifications. Messages you send to the Bechedaw Assistant. Seller verification documents you upload (image of your NID or supporting document).",
  },
  {
    title: "2. How we use it",
    body: "To run your account and sign you in, to process and verify orders and payments, to review seller applications and listings, to show reviews and seller ratings, to send you order and account notifications, and to answer questions through the Bechedaw Assistant.",
  },
  {
    title: "3. Payments",
    body: "Payments are handled by Stripe. When you start checkout you are redirected to Stripe Checkout, and Bechedaw receives confirmation details such as the payment status, amount, currency and transaction identifier. We never receive or store your full card number.",
  },
  {
    title: "4. Service providers",
    body: "We rely on a small number of providers to operate Bechedaw: MongoDB Atlas for the database, Better Auth (running inside our Next.js app) for authentication, Stripe for payments, ImgBB for image hosting, and Google Gemini to generate assistant replies from approved listings. Each provider processes only the data needed for its function.",
  },
  {
    title: "5. The Bechedaw Assistant",
    body: "When you chat with the assistant, your message is sent to our Express API, which retrieves relevant approved listings and forwards the request to Google Gemini. We do not sell your conversations. Avoid sharing sensitive personal, financial or password information in chat.",
  },
  {
    title: "6. Security and retention",
    body: "Passwords are stored as hashes by Better Auth. Access to the Bechedaw API requires a short-lived signed token issued by our authentication server, and roles and ban status are checked against the database on each request. Seller documents are only accessible to the seller who uploaded them and to administrators. Data is retained while your account is active and as needed to meet legal or accounting obligations.",
  },
  {
    title: "7. Your choices",
    body: "You can update your profile details from your dashboard, remove items from your wishlist, and contact us to request access to or correction of your personal data. To close your account or ask a privacy question, email hello@bechedaw.com.",
  },
];

export default function PrivacyPage() {
  return (
    <>
      <section className="hero-mesh border-b border-border/70">
        <div className="container-page py-12 lg:py-16">
          <span className="inline-flex size-11 items-center justify-center rounded-2xl bg-primary/10 text-primary">
            <ShieldCheck className="size-5" aria-hidden="true" />
          </span>
          <p className="mt-4 text-xs font-semibold tracking-[0.16em] text-marigold-strong uppercase">
            Legal
          </p>
          <h1 className="mt-2 font-heading text-3xl font-semibold text-foreground sm:text-4xl">
            Privacy Policy
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-muted-foreground">
            Your trust matters. This policy explains what Bechedaw collects, why, and how it is
            protected.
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
            <Link href="/terms" className="font-semibold text-primary hover:underline">
              Terms of Service
            </Link>
            . Privacy questions?{" "}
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
