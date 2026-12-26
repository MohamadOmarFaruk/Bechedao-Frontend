"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import { ArrowUpRight, Mail, MapPin, ShieldCheck } from "lucide-react";
import Logo from "@/components/Logo";

const columns = [
  {
    title: "Marketplace",
    links: [
      { label: "Browse listings", href: "/browse-listings" },
      { label: "Categories", href: "/categories" },
      { label: "Become a seller", href: "/become-seller" },
      { label: "How it works", href: "/#how-it-works" },
    ],
  },
  {
    title: "Bechedaw",
    links: [
      { label: "About us", href: "/about" },
      { label: "Contact", href: "/contact" },
      { label: "Terms of service", href: "/terms" },
      { label: "Privacy policy", href: "/privacy" },
    ],
  },
  {
    title: "Your account",
    links: [
      { label: "Log in", href: "/login" },
      { label: "Create an account", href: "/register" },
      { label: "Buyer dashboard", href: "/dashboard/user" },
      { label: "Seller dashboard", href: "/dashboard/seller" },
    ],
  },
];

function XLogo({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className} fill="currentColor">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231 5.451-6.231Zm-1.161 17.52h1.833L7.084 4.126H5.117l11.966 15.644Z" />
    </svg>
  );
}

export default function Footer() {
  const [email, setEmail] = useState("");

  const handleNewsletter = (event: FormEvent) => {
    event.preventDefault();
    const trimmed = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      toast.error("Enter a valid email address.");
      return;
    }
    // No newsletter service is connected yet: open the visitor's mail app with
    // a pre-filled subscription request so nothing is silently dropped.
    window.location.href = `mailto:hello@bechedaw.com?subject=${encodeURIComponent(
      "Subscribe me to Bechedaw updates",
    )}&body=${encodeURIComponent(`Please add ${trimmed} to the Bechedaw updates list.`)}`;
    toast.success("Opening your email app to confirm your subscription.");
    setEmail("");
  };

  return (
    <footer className="mt-24 bg-forest text-[#dfeae2]">
      <div className="container-page grid gap-12 py-14 lg:grid-cols-[1.15fr_1.6fr_1fr]">
        <div>
          <Logo light />
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-[#c3d5ca]">
            A community marketplace for pre-owned goods. Give the things you no
            longer use a second home — and find something worth keeping.
          </p>
          <div className="mt-5 space-y-2 text-sm text-[#c3d5ca]">
            <p className="flex items-center gap-2">
              <MapPin className="size-4 text-marigold" aria-hidden="true" />
              Dhaka, Bangladesh
            </p>
            <p className="flex items-center gap-2">
              <Mail className="size-4 text-marigold" aria-hidden="true" />
              hello@bechedaw.com
            </p>
            <p className="flex items-center gap-2">
              <ShieldCheck className="size-4 text-marigold" aria-hidden="true" />
              Payments secured by Stripe in BDT
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-8 sm:grid-cols-3">
          {columns.map((column) => (
            <div key={column.title}>
              <h3 className="font-sans text-xs font-semibold tracking-[0.14em] text-marigold uppercase">
                {column.title}
              </h3>
              <ul className="mt-4 space-y-2.5 text-sm">
                {column.links.map((link) => (
                  <li key={link.href + link.label}>
                    <Link
                      href={link.href}
                      className="text-[#d5e3d9] transition hover:text-marigold"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div>
          <h3 className="font-sans text-xs font-semibold tracking-[0.14em] text-marigold uppercase">
            Market notes
          </h3>
          <p className="mt-4 text-sm text-[#c3d5ca]">
            Occasional emails about new categories, seller tips and community
            stories. No spam.
          </p>
          <form onSubmit={handleNewsletter} className="mt-4 flex gap-2">
            <label htmlFor="footer-newsletter" className="sr-only">
              Email address
            </label>
            <input
              id="footer-newsletter"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="you@example.com"
              className="h-10 min-w-0 flex-1 rounded-lg border border-white/20 bg-white/10 px-3 text-sm text-white placeholder:text-[#9fb6a8] focus:border-marigold focus:outline-none"
            />
            <button
              type="submit"
              className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-lg bg-marigold px-3.5 text-sm font-semibold text-[#1d1403] transition hover:bg-[#f3b658]"
            >
              Join
              <ArrowUpRight className="size-4" aria-hidden="true" />
            </button>
          </form>
          <div className="mt-6 flex items-center gap-3">
            <a
              href="https://x.com/bechedaw"
              target="_blank"
              rel="noreferrer noopener"
              aria-label="Bechedaw on X"
              className="inline-flex size-9 items-center justify-center rounded-full border border-white/20 text-[#e6efe8] transition hover:border-marigold hover:bg-marigold hover:text-[#1d1403]"
            >
              <XLogo className="size-4" />
            </a>
            <a
              href="mailto:hello@bechedaw.com"
              aria-label="Email Bechedaw"
              className="inline-flex size-9 items-center justify-center rounded-full border border-white/20 text-[#e6efe8] transition hover:border-marigold hover:bg-marigold hover:text-[#1d1403]"
            >
              <Mail className="size-4" aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="container-page flex flex-col gap-2 py-5 text-xs text-[#9fb6a8] sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} Bechedaw.com — Community buy &amp; sell marketplace.</p>
          <p>Buyer · Seller · Admin dashboards — one trusted place for pre-owned goods.</p>
        </div>
      </div>
    </footer>
  );
}
