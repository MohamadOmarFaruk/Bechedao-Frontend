// Formatting helpers shared by server and client components.
// Bechedaw prices are always in Bangladeshi Taka (BDT).

export const money = (value: number) => {
  const amount = Number(value) || 0;
  const formatted = amount.toLocaleString("en-US", {
    minimumFractionDigits: Number.isInteger(amount) ? 0 : 2,
    maximumFractionDigits: 2,
  });
  return `BDT ${formatted}`;
};

export const formatNumber = (value: number) =>
  (Number(value) || 0).toLocaleString("en-US");

export const compactMoney = (value: number) => {
  const amount = Number(value) || 0;
  if (Math.abs(amount) >= 1_000_000) return `BDT ${(amount / 1_000_000).toFixed(1)}M`;
  if (Math.abs(amount) >= 10_000) return `BDT ${(amount / 1_000).toFixed(1)}k`;
  return money(amount);
};

export const formatDate = (value?: string | Date | null) =>
  value
    ? new Date(value).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
      })
    : "—";

export const formatDateTime = (value?: string | Date | null) =>
  value
    ? new Date(value).toLocaleString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
        hour: "numeric",
        minute: "2-digit",
      })
    : "—";

export const timeAgo = (value?: string | Date | null) => {
  if (!value) return "";
  const time = new Date(value).getTime();
  if (Number.isNaN(time)) return "";
  const seconds = Math.max(0, Math.floor((Date.now() - time) / 1000));
  if (seconds < 60) return "just now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days}d ago`;
  return formatDate(value);
};

export const monthLabel = (month: string) => {
  const [year, monthNumber] = month.split("-").map(Number);
  if (!year || !monthNumber) return month;
  return new Date(Date.UTC(year, monthNumber - 1, 1)).toLocaleDateString("en-US", {
    month: "short",
    year: "2-digit",
  });
};
