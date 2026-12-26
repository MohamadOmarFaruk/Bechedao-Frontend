import type { Metadata } from "next";
import { Figtree, Fraunces } from "next/font/google";
import "./globals.css";
import { Toaster } from "react-hot-toast";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import AssistantWidget from "@/components/assistant/AssistantWidget";

const display = Fraunces({
  variable: "--font-display",
  subsets: ["latin"],
  display: "swap",
});

const body = Figtree({
  variable: "--font-body",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Bechedaw — Buy & sell pre-owned goods in Bangladesh",
    template: "%s | Bechedaw",
  },
  description:
    "Bechedaw.com is a community buy and sell marketplace for pre-owned goods. Discover verified listings, pay securely in BDT via Stripe, and give products a second life.",
  keywords: [
    "Bechedaw",
    "marketplace Bangladesh",
    "buy and sell used goods",
    "pre-owned products",
    "second hand Dhaka",
  ],
};

const themeScript = `(function(){try{var t=localStorage.getItem('bechedaw-theme');var d=t?t==='dark':window.matchMedia('(prefers-color-scheme: dark)').matches;if(d)document.documentElement.classList.add('dark');}catch(e){}})();`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${display.variable} ${body.variable} h-full antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="flex min-h-full flex-col">
        <Navbar />
        <div className="flex-1">{children}</div>
        <Footer />
        <AssistantWidget />
        <Toaster
          position="top-center"
          toastOptions={{
            className:
              "rounded-xl border border-border bg-card px-4 py-3 text-sm text-card-foreground shadow-xl",
            duration: 3200,
          }}
        />
      </body>
    </html>
  );
}
