"use client";

import { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import toast from "react-hot-toast";
import { ArrowLeft, CreditCard, Loader2, ShoppingBag, XCircle } from "lucide-react";
import { errorMessage, startCheckout } from "@/lib/bechedaw";
import { primaryButtonClass, secondaryButtonClass } from "@/components/form-styles";

export default function PaymentCancelPage() {
  return (
    <Suspense
      fallback={
        <main className="container-page flex min-h-[60vh] items-center justify-center py-16">
          <Loader2 className="size-6 animate-spin text-primary" aria-hidden="true" />
        </main>
      }
    >
      <PaymentCancelContent />
    </Suspense>
  );
}

function PaymentCancelContent() {
  const params = useSearchParams();
  const orderId = (params.get("orderId") || "").trim();
  const [paying, setPaying] = useState(false);

  const retry = async () => {
    if (!orderId || paying) return;
    setPaying(true);
    try {
      await startCheckout(orderId);
    } catch (err) {
      toast.error(errorMessage(err, "Could not restart checkout. Open the order to try again."));
      setPaying(false);
    }
  };

  return (
    <main className="hero-mesh min-h-[70vh]">
      <div className="container-page flex justify-center py-14 lg:py-20">
        <div className="card-surface w-full max-w-lg p-7 text-center sm:p-9">
          <span className="mx-auto inline-flex size-16 items-center justify-center rounded-full bg-marigold/20 text-marigold-strong">
            <XCircle className="size-8" aria-hidden="true" />
          </span>
          <p className="mt-5 text-xs font-semibold tracking-[0.16em] text-marigold-strong uppercase">
            Checkout cancelled
          </p>
          <h1 className="mt-2 font-heading text-2xl font-semibold text-foreground">
            No payment was taken
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
            You left Stripe Checkout before finishing, so nothing was charged. Your order is still
            waiting for payment and the item is reserved for you while it stays active.
          </p>
          <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
            Changed your mind about the item? You can cancel an unpaid order from its order page.
          </p>

          <div className="mt-7 flex flex-wrap justify-center gap-2">
            {orderId ? (
              <>
                <button
                  type="button"
                  onClick={() => void retry()}
                  disabled={paying}
                  className={primaryButtonClass}
                >
                  {paying ? (
                    <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                  ) : (
                    <CreditCard className="size-4" aria-hidden="true" />
                  )}
                  {paying ? "Opening Stripe Checkout…" : "Try payment again"}
                </button>
                <Link href={`/dashboard/user/orders/${orderId}`} className={secondaryButtonClass}>
                  <ArrowLeft className="size-4" aria-hidden="true" />
                  Back to order
                </Link>
              </>
            ) : (
              <Link href="/dashboard/user/orders" className={primaryButtonClass}>
                Go to my orders
              </Link>
            )}
            <Link href="/browse-listings" className={secondaryButtonClass}>
              <ShoppingBag className="size-4" aria-hidden="true" />
              Browse listings
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
