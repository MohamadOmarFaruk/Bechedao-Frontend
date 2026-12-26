"use client";

import { authClient } from "@/lib/auth-client";
import { API_URL } from "@/lib/api-url";

export { API_URL };
export { money, compactMoney, formatNumber, formatDate, formatDateTime, timeAgo, monthLabel } from "@/lib/format";

/* --------------------------------- Types --------------------------------- */

export type Role = "admin" | "user" | "seller";
export type SellerStatus = "pending" | "approved" | "rejected";
export type ListingStatus = "pending" | "approved" | "rejected" | "sold" | "active";
export type ListingCondition = "new" | "like-new" | "used" | "refurbished";
export type OrderStatus =
  | "pending"
  | "confirmed"
  | "shipped"
  | "delivered"
  | "cancelled"
  | "refunded";
export type PaymentStatus = "pending" | "paid" | "failed" | "refunded";
export type OrderPaymentStatus = "unpaid" | "paid" | "refunded";

export type Pagination = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
};

export type Paged<T> = {
  success: boolean;
  data: T[];
  pagination: Pagination;
};

export type User = {
  id: string;
  name: string;
  email: string;
  image: string;
  role: Role;
  sellerStatus: SellerStatus | null;
  businessName: string;
  businessDescription: string;
  phone: string;
  address: string;
  isBanned: boolean;
  wishlist: string[];
  createdAt: string | null;
  updatedAt?: string | null;
  emailVerified?: boolean;
};

export type PublicUser = {
  id: string;
  name: string;
  image: string;
  role: Role;
  sellerStatus: SellerStatus | null;
  businessName: string;
  businessDescription: string;
  createdAt: string | null;
  rating: { average: number; count: number };
  listingsCount: number;
};

export type Category = {
  id: string;
  name: string;
  description: string;
  image: string;
  isActive: boolean;
  listingCount: number;
  createdAt: string | null;
  updatedAt: string | null;
};

export type ListingSeller = {
  id: string;
  name: string;
  image: string;
  businessName: string;
  createdAt: string | null;
};

export type Listing = {
  id: string;
  title: string;
  description: string;
  images: string[];
  price: number;
  categoryId: string | null;
  category: { id: string; name: string } | null;
  condition: ListingCondition;
  location: string;
  sellerId: string | null;
  seller: ListingSeller | null;
  sellerRating: { average: number; count: number };
  status: ListingStatus;
  isFeatured: boolean;
  views: number;
  rejectionReason: string;
  createdAt: string | null;
  updatedAt: string | null;
};

export type ListingReviewItem = {
  id: string;
  rating: number;
  comment: string;
  createdAt: string | null;
  reviewer: { id: string | null; name: string; image: string };
};

export type ListingDetails = Listing & {
  reviews: ListingReviewItem[];
  related: Listing[];
};

export type Review = {
  id: string;
  orderId: string | null;
  orderNumber: string;
  listingId: string | null;
  listingTitle: string;
  sellerId: string | null;
  seller?: { id: string; name: string; businessName: string } | null;
  reviewerId: string | null;
  reviewer: { id: string | null; name: string; image: string };
  rating: number;
  comment: string;
  createdAt: string | null;
  updatedAt: string | null;
};

export type SellerRatingSummary = {
  average: number;
  count: number;
  distribution: Record<string, number>;
};

export type OrderListingSnapshot = {
  title: string;
  price: number;
  image: string;
  condition: string;
  location: string;
  categoryName: string;
};

export type OrderPersonSnapshot = {
  name: string;
  email: string;
  phone?: string;
  address?: string;
  businessName?: string;
};

export type OrderStatusEntry = { status: string; note: string; at: string | null };

export type LatestPayment = {
  id: string;
  status: PaymentStatus;
  transactionId: string | null;
  sessionUrl: string;
  amount: number;
  createdAt: string | null;
};

export type Order = {
  id: string;
  orderNumber: string;
  listingId: string | null;
  listing: OrderListingSnapshot | null;
  buyerId: string | null;
  buyer: OrderPersonSnapshot | null;
  sellerId: string | null;
  seller: OrderPersonSnapshot | null;
  amount: number;
  currency: string;
  status: OrderStatus;
  paymentStatus: OrderPaymentStatus;
  active: boolean;
  paymentId: string | null;
  transactionId: string | null;
  statusHistory: OrderStatusEntry[];
  cancelReason: string;
  refundReason: string;
  createdAt: string | null;
  updatedAt: string | null;
  paidAt: string | null;
  shippedAt: string | null;
  deliveredAt: string | null;
  cancelledAt: string | null;
  refundedAt: string | null;
  latestPayment?: LatestPayment | null;
};

export type OrderPaymentInfo = {
  id: string;
  status: PaymentStatus;
  transactionId: string | null;
  amount: number;
  currency: string;
  paidAt: string | null;
  refundedAt: string | null;
  sessionId?: string;
  sessionUrl?: string;
  createdAt: string | null;
};

export type OrderDetail = Order & {
  payment: OrderPaymentInfo | null;
  review: { id: string; rating: number; comment: string; createdAt: string | null } | null;
};

export type PaymentRecord = {
  id: string;
  orderId: string | null;
  orderNumber: string;
  listingId: string | null;
  listingTitle: string;
  buyerId: string | null;
  sellerId: string | null;
  amount: number;
  currency: string;
  amountSmallestUnit: number;
  provider: string;
  method: string;
  status: PaymentStatus;
  sessionId: string | null;
  sessionUrl: string;
  transactionId: string | null;
  paidAt: string | null;
  refundId: string | null;
  refundedAt: string | null;
  refundReason: string;
  refundAmount: number | null;
  createdAt: string | null;
  updatedAt: string | null;
  buyer?: { id: string; name: string; email: string } | null;
  seller?: { id: string; name: string; email: string; businessName: string } | null;
  order?: { id: string; status: string; paymentStatus: string; active: boolean } | null;
};

export type NotificationItem = {
  id: string;
  type: string;
  title: string;
  message: string;
  relatedId: string | null;
  isRead: boolean;
  createdAt: string | null;
};

export type SellerApplication = {
  id: string;
  userId: string;
  businessName: string;
  businessDescription: string;
  status: "pending" | "approved" | "rejected";
  reviewedBy: string | null;
  reviewedAt: string | null;
  rejectionReason: string;
  createdAt: string | null;
  updatedAt: string | null;
  nidOrDocument?: string;
  autoCreated?: boolean;
  user?: {
    id: string | null;
    name: string;
    email: string;
    image: string;
    phone?: string;
    address?: string;
    role: Role;
    sellerStatus: SellerStatus | null;
    createdAt?: string | null;
  } | null;
};

export type TrendPoint = { month: string; [key: string]: number | string };

export type RecentOrderRow = {
  _id?: string;
  orderNumber: string;
  status: OrderStatus;
  paymentStatus: string;
  amount: number;
  currency: string;
  listingTitle: string;
  listingImage?: string;
  buyerName?: string;
  sellerName?: string;
  createdAt: string | null;
};

export type UserAnalytics = {
  totalOrders: number;
  activeOrders: number;
  totalSpent: number;
  paidOrders: number;
  ordersByStatus: Record<string, number>;
  spendingByMonth: TrendPoint[];
  recentOrders: RecentOrderRow[];
  unreadNotifications: number;
  reviewsWritten: number;
  wishlistCount: number;
};

export type TopViewedListing = {
  _id: string;
  title: string;
  price: number;
  status: ListingStatus;
  views: number;
  images: string[];
  createdAt: string | null;
};

export type SellerAnalytics = {
  listings: {
    total: number;
    byStatus: Record<string, number>;
    approved: number;
    pending: number;
    rejected: number;
    sold: number;
    totalViews: number;
    topViewed: TopViewedListing[];
  };
  orders: {
    total: number;
    byStatus: Record<string, number>;
    awaitingPayment: number;
    toShip: number;
  };
  sales: { totalSales: number; totalRevenue: number; averageOrderValue: number };
  rating: { average: number; count: number };
  revenueByMonth: TrendPoint[];
  recentOrders: RecentOrderRow[];
  unreadNotifications: number;
};

export type AdminRecentUser = {
  _id: string;
  name: string;
  email: string;
  image: string;
  role: Role;
  sellerStatus: SellerStatus | null;
  isBanned: boolean;
  createdAt: string | null;
};

export type AdminAnalytics = {
  users: {
    total: number;
    buyers: number;
    sellers: number;
    admins: number;
    sellersByStatus: Record<string, number>;
    banned: number;
    pendingApplications: number;
    recent: AdminRecentUser[];
  };
  listings: {
    total: number;
    byStatus: Record<string, number>;
    pending: number;
    featured: number;
  };
  orders: {
    total: number;
    byStatus: Record<string, number>;
    byPaymentStatus: Record<string, number>;
    active: number;
    recent: RecentOrderRow[];
  };
  revenue: {
    gross: number;
    refunded: number;
    net: number;
    transactions: number;
    paidTransactions: number;
    refundedTransactions: number;
  };
  reviews: { count: number; average: number };
  categoriesCount: number;
  monthlyTrend: TrendPoint[];
};

export type ListingsAnalytics = {
  byCategory: {
    categoryId: string | null;
    categoryName: string;
    count: number;
    approved: number;
    pending: number;
    rejected: number;
    sold: number;
    totalValue: number;
    averagePrice: number;
  }[];
  byStatus: Record<string, number>;
  byCondition: Record<string, number>;
  priceStats: {
    averagePrice: number;
    minPrice: number;
    maxPrice: number;
    totalViews: number;
  };
  topViewed: TopViewedListing[];
  monthly: TrendPoint[];
};

export type OrdersAnalytics = {
  totalOrders: number;
  byStatus: Record<string, number>;
  byPaymentStatus: Record<string, number>;
  paidOrders: number;
  paidRevenue: number;
  averageOrderValue: number;
  paidRate: number;
  deliveredRate: number;
  cancellationRate: number;
  refundedOrders: number;
  monthly: TrendPoint[];
  topBuyers: { buyerId: string; name?: string; email?: string; image?: string; orders: number; spent: number }[];
  topSellers: { sellerId: string; name?: string; businessName?: string; image?: string; orders: number; revenue: number }[];
};

export type RevenueAnalytics = {
  totals: {
    gross: number;
    refunded: number;
    net: number;
    paidNow: number;
    paidTransactions: number;
    refundedTransactions: number;
    pendingTransactions: number;
    failedTransactions: number;
    averageTransaction: number;
  };
  byStatus: { status: string; count: number; amount: number }[];
  monthly: TrendPoint[];
  byCategory: { categoryName: string; revenue: number; orders: number }[];
  topSellers: { sellerId: string; name?: string; businessName?: string; image?: string; revenue: number; gross: number; refunded: number; transactions: number }[];
  recentRefunds: { id: string; orderNumber: string; listingTitle: string; amount: number; refundReason: string; refundedAt: string; refundId: string | null }[];
};

export type AiListing = {
  id: string;
  title: string;
  price: number;
  currency: string;
  condition: string;
  location: string;
  category: string;
  seller: string;
  image: string;
};

export type AiChatResponse = {
  success: boolean;
  data: {
    reply: string;
    listings: AiListing[];
    filters: {
      intent: string;
      keywords: string[];
      category: string | null;
      minPrice: number | null;
      maxPrice: number | null;
      condition: string | null;
      location: string | null;
      sort: string | null;
    };
    meta: { model: string; retrieved: number; relaxed: boolean; generatedAt: string };
  };
};

export type UploadResult = { url: string; displayUrl: string; thumb: string; deleteUrl: string };

export type ReceiptResponse = {
  success: boolean;
  data: { order: Order; payment: PaymentRecord; relisted?: boolean; refund?: { id: string; status: string; amount: number; currency: string } };
  message?: string;
};

/* ------------------------------ Error + API ------------------------------ */

export class ApiError extends Error {
  status: number;
  code?: string;

  constructor(message: string, status: number, code?: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
  }
}

type TokenCache = { value: string; expiresAt: number } | null;
let cachedToken: TokenCache = null;
let tokenRequest: Promise<string | null> | null = null;

function decodeExpiry(token: string) {
  try {
    const part = token.split(".")[1];
    if (!part) return null;
    const payload = JSON.parse(
      atob(part.replace(/-/g, "+").replace(/_/g, "/").padEnd(Math.ceil(part.length / 4) * 4, "=")),
    ) as { exp?: number };
    return typeof payload.exp === "number" ? payload.exp * 1000 : null;
  } catch {
    return null;
  }
}

async function requestToken(force = false): Promise<string | null> {
  if (!force && cachedToken && Date.now() < cachedToken.expiresAt - 30_000) {
    return cachedToken.value;
  }
  if (!force && tokenRequest) return tokenRequest;
  tokenRequest = (async () => {
    try {
      const { data } = await authClient.$fetch<{ token: string }>("/token", {
        method: "GET",
      });
      const token = data?.token || null;
      if (token) {
        cachedToken = {
          value: token,
          expiresAt: decodeExpiry(token) ?? Date.now() + 10 * 60 * 1000,
        };
      } else {
        cachedToken = null;
      }
      return token;
    } catch {
      cachedToken = null;
      return null;
    } finally {
      tokenRequest = null;
    }
  })();
  return tokenRequest;
}

/** Clears the cached JWT (call on sign-in / sign-out). */
export function clearTokenCache() {
  cachedToken = null;
  tokenRequest = null;
}

/** Returns the current Better Auth JWT for the Express API, or null when signed out. */
export async function getApiToken(force = false) {
  return requestToken(force);
}

async function performRequest(
  path: string,
  init: RequestInit,
  token: string | null,
): Promise<{ response: Response; payload: unknown }> {
  const isForm = typeof FormData !== "undefined" && init.body instanceof FormData;
  const response = await fetch(`${API_URL}${path}`, {
    ...init,
    headers: {
      ...(init.body && !isForm ? { "Content-Type": "application/json" } : {}),
      ...(init.headers || {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    cache: "no-store",
  });
  const payload = await response.json().catch(() => null);
  return { response, payload };
}

/**
 * Typed fetch wrapper for the Bechedaw Express API. Attaches the Better Auth
 * JWT, retries once with a fresh token on 401, and throws ApiError on failure.
 */
export async function api<T>(path: string, init: RequestInit = {}): Promise<T> {
  let token = await requestToken();
  let { response, payload } = await performRequest(path, init, token);

  if (response.status === 401 && token) {
    cachedToken = null;
    token = await requestToken(true);
    if (token) {
      ({ response, payload } = await performRequest(path, init, token));
    }
  }

  if (!response.ok) {
    const body = payload as { message?: string; code?: string } | null;
    throw new ApiError(
      body?.message || `Request failed (${response.status})`,
      response.status,
      body?.code,
    );
  }

  return payload as T;
}

export function errorMessage(error: unknown, fallback = "Something went wrong. Please try again.") {
  if (error instanceof Error && error.message) return error.message;
  return fallback;
}

/** Fired whenever the signed-in user saves or removes a wishlist item. */
export const WISHLIST_EVENT = "bechedaw:wishlist-updated";

export function notifyWishlistUpdated() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(WISHLIST_EVENT));
  }
}

/** Role-aware landing page for the "orders" quick links. */
export function ordersHrefForRole(role?: string | null) {
  if (role === "admin") return "/dashboard/admin/orders";
  if (role === "seller") return "/dashboard/seller/purchases";
  return "/dashboard/user/orders";
}

/** Fired whenever the cart (pending unpaid orders) changes. */
export const CART_EVENT = "bechedaw:cart-updated";

export function notifyCartUpdated() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(CART_EVENT));
  }
}

/* ------------------------------- Helpers -------------------------------- */

function readAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("Could not read that file."));
    reader.readAsDataURL(file);
  });
}

async function uploadFile(file: File, endpoint: "/api/uploads/image" | "/api/uploads/document") {
  if (!file.type.startsWith("image/")) {
    throw new Error("Only JPEG, PNG, WEBP or GIF images are supported.");
  }
  if (file.size > 5 * 1024 * 1024) {
    throw new Error("Image must be 5 MB or smaller.");
  }
  const dataUrl = await readAsDataUrl(file);
  const result = await api<{ success: boolean; data: UploadResult }>(endpoint, {
    method: "POST",
    body: JSON.stringify({ image: dataUrl, name: file.name.replace(/\.[^.]+$/, "") }),
  });
  return result.data.url;
}

/** Uploads a listing image to ImgBB through the Express API. */
export function uploadImage(file: File) {
  return uploadFile(file, "/api/uploads/image");
}

/** Uploads a seller verification document (image) through the Express API. */
export function uploadDocument(file: File) {
  return uploadFile(file, "/api/uploads/document");
}

/** Creates a Stripe Checkout session for an order and redirects the browser. */
export async function startCheckout(orderId: string): Promise<void> {
  const result = await api<{
    success: boolean;
    data: { sessionUrl: string; sessionId: string; orderId: string };
  }>("/api/payments/create", {
    method: "POST",
    body: JSON.stringify({ orderId }),
  });
  if (!result.data?.sessionUrl) throw new Error("Stripe did not return a checkout URL.");
  window.location.assign(result.data.sessionUrl);
}

/** Downloads the PDF receipt for a paid order using the current JWT. */
export async function downloadReceipt(orderId: string, orderNumber: string) {
  const token = await requestToken();
  const response = await fetch(`${API_URL}/api/orders/${orderId}/receipt`, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
    cache: "no-store",
  });
  if (!response.ok) {
    const payload = await response.json().catch(() => null);
    throw new ApiError(
      payload?.message || "Could not download the receipt.",
      response.status,
      payload?.code,
    );
  }
  const blob = await response.blob();
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = `bechedaw-receipt-${orderNumber || orderId}.pdf`;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}

/* ----------------------------- Label metadata ---------------------------- */

export type Tone = "green" | "amber" | "red" | "blue" | "slate" | "violet";

export const CONDITION_LABELS: Record<string, string> = {
  new: "New",
  "like-new": "Like new",
  used: "Used",
  refurbished: "Refurbished",
};

export const LISTING_STATUS_META: Record<string, { label: string; tone: Tone }> = {
  pending: { label: "Pending review", tone: "amber" },
  approved: { label: "Live", tone: "green" },
  active: { label: "Live", tone: "green" },
  rejected: { label: "Rejected", tone: "red" },
  sold: { label: "Sold", tone: "slate" },
};

export const ORDER_STATUS_META: Record<string, { label: string; tone: Tone }> = {
  pending: { label: "Awaiting payment", tone: "amber" },
  confirmed: { label: "Confirmed", tone: "blue" },
  shipped: { label: "Shipped", tone: "violet" },
  delivered: { label: "Delivered", tone: "green" },
  cancelled: { label: "Cancelled", tone: "slate" },
  refunded: { label: "Refunded", tone: "red" },
};

export const PAYMENT_STATUS_META: Record<string, { label: string; tone: Tone }> = {
  pending: { label: "Pending", tone: "amber" },
  paid: { label: "Paid", tone: "green" },
  failed: { label: "Failed", tone: "red" },
  refunded: { label: "Refunded", tone: "violet" },
  unpaid: { label: "Unpaid", tone: "amber" },
};

export const SELLER_STATUS_META: Record<string, { label: string; tone: Tone }> = {
  pending: { label: "Pending approval", tone: "amber" },
  approved: { label: "Approved", tone: "green" },
  rejected: { label: "Rejected", tone: "red" },
};

export const ROLE_LABEL: Record<string, string> = {
  admin: "Admin",
  seller: "Seller",
  user: "Buyer",
};

export const LISTING_CONDITIONS: ListingCondition[] = ["new", "like-new", "used", "refurbished"];

export const DHAKA_LOCATIONS = [
  "Dhanmondi, Dhaka",
  "Gulshan, Dhaka",
  "Banani, Dhaka",
  "Uttara, Dhaka",
  "Mirpur, Dhaka",
  "Mohammadpur, Dhaka",
  "Bashundhara, Dhaka",
  "Chattogram",
  "Sylhet",
  "Khulna",
  "Rajshahi",
  "Cumilla",
];
