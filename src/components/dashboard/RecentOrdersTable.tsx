import Link from "next/link";
import { ArrowUpRight, ImageOff, PackageOpen } from "lucide-react";
import StatusBadge, { orderStatusBadge, paymentStatusBadge } from "@/components/StatusBadge";
import { formatDate, money, type RecentOrderRow } from "@/lib/bechedaw";

export default function RecentOrdersTable({
  orders,
  hrefBase,
  party = "buyer",
  emptyText = "No orders yet.",
}: {
  orders: RecentOrderRow[];
  hrefBase: string;
  /** Which party name to show: "buyer" or "seller". */
  party?: "buyer" | "seller";
  emptyText?: string;
}) {
  if (!orders.length) {
    return (
      <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border px-4 py-10 text-center">
        <PackageOpen className="size-6 text-muted-foreground" aria-hidden="true" />
        <p className="mt-2 text-sm text-muted-foreground">{emptyText}</p>
      </div>
    );
  }

  return (
    <div className="-mx-1 overflow-x-auto">
      <table className="w-full min-w-[680px] text-left text-sm">
        <thead>
          <tr className="border-b border-border text-[0.68rem] font-semibold tracking-wide text-muted-foreground uppercase">
            <th className="px-2 py-2.5">Order</th>
            <th className="px-2 py-2.5">{party === "buyer" ? "Buyer" : "Seller"}</th>
            <th className="px-2 py-2.5 text-right">Amount</th>
            <th className="px-2 py-2.5">Payment</th>
            <th className="px-2 py-2.5">Status</th>
            <th className="px-2 py-2.5">Date</th>
            <th className="px-2 py-2.5" aria-label="Open" />
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {orders.map((order) => {
            const id = order._id;
            const status = orderStatusBadge(order.status);
            const payment = paymentStatusBadge(order.paymentStatus);
            const partyName = party === "buyer" ? order.buyerName : order.sellerName;
            return (
              <tr key={id || order.orderNumber} className="transition hover:bg-muted/40">
                <td className="px-2 py-3">
                  <div className="flex items-center gap-3">
                    <span className="relative size-10 shrink-0 overflow-hidden rounded-lg bg-secondary">
                      {order.listingImage ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={order.listingImage}
                          alt=""
                          className="size-full object-cover"
                          loading="lazy"
                        />
                      ) : (
                        <span className="flex size-full items-center justify-center text-muted-foreground">
                          <ImageOff className="size-4" aria-hidden="true" />
                        </span>
                      )}
                    </span>
                    <div className="min-w-0">
                      {id ? (
                        <Link
                          href={`${hrefBase}/${id}`}
                          className="block max-w-[16rem] truncate font-semibold text-foreground hover:text-primary"
                        >
                          {order.listingTitle || "Listing"}
                        </Link>
                      ) : (
                        <p className="max-w-[16rem] truncate font-semibold text-foreground">
                          {order.listingTitle || "Listing"}
                        </p>
                      )}
                      <p className="text-xs text-muted-foreground">{order.orderNumber}</p>
                    </div>
                  </div>
                </td>
                <td className="max-w-[10rem] truncate px-2 py-3 text-muted-foreground">
                  {partyName || "—"}
                </td>
                <td className="px-2 py-3 text-right font-semibold whitespace-nowrap text-foreground">
                  {money(order.amount)}
                </td>
                <td className="px-2 py-3">
                  <StatusBadge label={payment.label} tone={payment.tone} />
                </td>
                <td className="px-2 py-3">
                  <StatusBadge label={status.label} tone={status.tone} />
                </td>
                <td className="px-2 py-3 text-xs whitespace-nowrap text-muted-foreground">
                  {formatDate(order.createdAt)}
                </td>
                <td className="px-2 py-3 text-right">
                  {id && (
                    <Link
                      href={`${hrefBase}/${id}`}
                      aria-label={`Open order ${order.orderNumber}`}
                      className="inline-flex size-7 items-center justify-center rounded-lg text-muted-foreground transition hover:bg-accent hover:text-primary"
                    >
                      <ArrowUpRight className="size-4" aria-hidden="true" />
                    </Link>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
