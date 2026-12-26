"use client";

import { useId } from "react";
import { cn } from "@/lib/utils";

export const CHART_COLORS = [
  "#1b5e43",
  "#e9a23b",
  "#3b82f6",
  "#8b5cf6",
  "#ef6b5b",
  "#14b8a6",
  "#64748b",
  "#ec4899",
];

export type ChartDatum = { label: string; value: number; color?: string };

function niceMax(value: number) {
  if (!Number.isFinite(value) || value <= 0) return 4;
  const exponent = Math.floor(Math.log10(value));
  const fraction = value / 10 ** exponent;
  const nice = fraction <= 1 ? 1 : fraction <= 2 ? 2 : fraction <= 5 ? 5 : 10;
  return nice * 10 ** exponent;
}

function compact(value: number) {
  const abs = Math.abs(value);
  if (abs >= 10_000_000) return `${(value / 10_000_000).toFixed(1)}Cr`;
  if (abs >= 100_000) return `${(value / 100_000).toFixed(1)}L`;
  if (abs >= 1_000) return `${(value / 1_000).toFixed(abs >= 10_000 ? 0 : 1)}k`;
  return `${Math.round(value * 100) / 100}`;
}

function truncate(label: string, max = 10) {
  return label.length > max ? `${label.slice(0, max - 1)}…` : label;
}

export function BarChart({
  data,
  height = 230,
  color = CHART_COLORS[0],
  formatValue = compact,
  emptyLabel = "No data for this period yet.",
  className,
}: {
  data: ChartDatum[];
  height?: number;
  color?: string;
  formatValue?: (value: number) => string;
  emptyLabel?: string;
  className?: string;
}) {
  const width = 680;
  const left = 46;
  const right = 14;
  const top = 18;
  const bottom = 36;
  const plotW = width - left - right;
  const plotH = height - top - bottom;

  if (!data.length || data.every((item) => !item.value)) {
    return (
      <div
        className={cn(
          "flex items-center justify-center rounded-xl border border-dashed border-border text-sm text-muted-foreground",
          className,
        )}
        style={{ height }}
      >
        {emptyLabel}
      </div>
    );
  }

  const max = niceMax(Math.max(...data.map((item) => item.value), 0));
  const ticks = [0, 0.25, 0.5, 0.75, 1];
  const band = plotW / data.length;
  const barWidth = Math.max(6, Math.min(40, band * 0.55));
  const labelEvery = data.length > 12 ? Math.ceil(data.length / 8) : 1;

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className={cn("h-auto w-full", className)}
      role="img"
      aria-label="Bar chart"
      preserveAspectRatio="xMidYMid meet"
    >
      {ticks.map((tick) => {
        const y = top + plotH - tick * plotH;
        return (
          <g key={tick} className="text-muted-foreground">
            <line
              x1={left}
              x2={width - right}
              y1={y}
              y2={y}
              stroke="currentColor"
              strokeOpacity={tick === 0 ? 0.3 : 0.12}
              strokeDasharray={tick === 0 ? undefined : "4 5"}
            />
            <text x={left - 8} y={y + 4} textAnchor="end" fontSize="11" fill="currentColor">
              {formatValue(max * tick)}
            </text>
          </g>
        );
      })}

      {data.map((item, index) => {
        const barH = max > 0 ? (Math.max(0, item.value) / max) * plotH : 0;
        const x = left + band * index + (band - barWidth) / 2;
        const y = top + plotH - barH;
        const showLabel =
          index % labelEvery === 0 || index === data.length - 1;
        return (
          <g key={`${item.label}-${index}`}>
            <rect
              x={x}
              y={y}
              width={barWidth}
              height={Math.max(barH, item.value > 0 ? 2 : 0)}
              rx={5}
              fill={item.color || color}
              className="transition-opacity hover:opacity-80"
            >
              <title>{`${item.label}: ${formatValue(item.value)}`}</title>
            </rect>
            {showLabel && (
              <text
                x={left + band * index + band / 2}
                y={height - 12}
                textAnchor="middle"
                fontSize="11"
                fill="currentColor"
                className="text-muted-foreground"
              >
                {truncate(item.label)}
              </text>
            )}
          </g>
        );
      })}
    </svg>
  );
}

export function LineChart({
  data,
  height = 230,
  color = CHART_COLORS[0],
  formatValue = compact,
  emptyLabel = "No data for this period yet.",
  className,
}: {
  data: ChartDatum[];
  height?: number;
  color?: string;
  formatValue?: (value: number) => string;
  emptyLabel?: string;
  className?: string;
}) {
  const gradientId = useId().replace(/:/g, "");
  const width = 680;
  const left = 46;
  const right = 16;
  const top = 18;
  const bottom = 36;
  const plotW = width - left - right;
  const plotH = height - top - bottom;

  if (!data.length || data.every((item) => !item.value)) {
    return (
      <div
        className={cn(
          "flex items-center justify-center rounded-xl border border-dashed border-border text-sm text-muted-foreground",
          className,
        )}
        style={{ height }}
      >
        {emptyLabel}
      </div>
    );
  }

  const max = niceMax(Math.max(...data.map((item) => item.value), 0));
  const ticks = [0, 0.25, 0.5, 0.75, 1];
  const stepX = data.length > 1 ? plotW / (data.length - 1) : 0;
  const xFor = (index: number) => (data.length > 1 ? left + stepX * index : left + plotW / 2);
  const yFor = (value: number) => top + plotH - (Math.max(0, value) / max) * plotH;
  const points = data.map((item, index) => `${xFor(index)},${yFor(item.value)}`);
  const linePath = `M ${points.join(" L ")}`;
  const areaPath = `${linePath} L ${xFor(data.length - 1)},${top + plotH} L ${xFor(0)},${top + plotH} Z`;
  const labelEvery = data.length > 12 ? Math.ceil(data.length / 8) : 1;

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className={cn("h-auto w-full", className)}
      role="img"
      aria-label="Line chart"
      preserveAspectRatio="xMidYMid meet"
    >
      <defs>
        <linearGradient id={gradientId} x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.28" />
          <stop offset="100%" stopColor={color} stopOpacity="0.02" />
        </linearGradient>
      </defs>

      {ticks.map((tick) => {
        const y = top + plotH - tick * plotH;
        return (
          <g key={tick} className="text-muted-foreground">
            <line
              x1={left}
              x2={width - right}
              y1={y}
              y2={y}
              stroke="currentColor"
              strokeOpacity={tick === 0 ? 0.3 : 0.12}
              strokeDasharray={tick === 0 ? undefined : "4 5"}
            />
            <text x={left - 8} y={y + 4} textAnchor="end" fontSize="11" fill="currentColor">
              {formatValue(max * tick)}
            </text>
          </g>
        );
      })}

      <path d={areaPath} fill={`url(#${gradientId})`} />
      <path d={linePath} fill="none" stroke={color} strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />

      {data.map((item, index) => (
        <g key={`${item.label}-${index}`}>
          <circle cx={xFor(index)} cy={yFor(item.value)} r="5.5" fill="transparent">
            <title>{`${item.label}: ${formatValue(item.value)}`}</title>
          </circle>
          <circle
            cx={xFor(index)}
            cy={yFor(item.value)}
            r="3.5"
            fill={color}
            stroke="var(--card)"
            strokeWidth="1.5"
            pointerEvents="none"
          />
          {(index % labelEvery === 0 || index === data.length - 1) && (
            <text
              x={xFor(index)}
              y={height - 12}
              textAnchor="middle"
              fontSize="11"
              fill="currentColor"
              className="text-muted-foreground"
            >
              {truncate(item.label)}
            </text>
          )}
        </g>
      ))}
    </svg>
  );
}

export function DonutChart({
  data,
  size = 180,
  thickness = 22,
  centerLabel,
  centerValue,
  formatValue = compact,
  className,
}: {
  data: ChartDatum[];
  size?: number;
  thickness?: number;
  centerLabel?: string;
  centerValue?: string;
  formatValue?: (value: number) => string;
  className?: string;
}) {
  const items = data.filter((item) => item.value > 0);
  const total = items.reduce((sum, item) => sum + item.value, 0);
  const radius = (size - thickness) / 2;
  const circumference = 2 * Math.PI * radius;

  if (!items.length || total <= 0) {
    return (
      <div className={cn("flex flex-col items-center gap-3", className)}>
        <div
          className="flex items-center justify-center rounded-full border border-dashed border-border text-xs text-muted-foreground"
          style={{ width: size, height: size }}
        >
          No data yet
        </div>
      </div>
    );
  }

  // Pre-compute each slice's arc so the JSX below stays a pure map.
  const segments: { item: (typeof items)[number]; fraction: number; dash: number; offset: number }[] = [];
  let runningFraction = 0;
  for (const item of items) {
    const fraction = item.value / total;
    segments.push({
      item,
      fraction,
      dash: fraction * circumference,
      offset: runningFraction * circumference,
    });
    runningFraction += fraction;
  }

  return (
    <div className={cn("flex flex-col items-center gap-5 sm:flex-row sm:items-center", className)}>
      <div className="relative shrink-0" style={{ width: size, height: size }}>
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} role="img" aria-label="Donut chart">
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="var(--muted)"
            strokeWidth={thickness}
          />
          <g transform={`rotate(-90 ${size / 2} ${size / 2})`}>
            {segments.map(({ item, fraction, dash, offset }, index) => (
              <circle
                key={`${item.label}-${index}`}
                cx={size / 2}
                cy={size / 2}
                r={radius}
                fill="none"
                stroke={item.color || CHART_COLORS[index % CHART_COLORS.length]}
                strokeWidth={thickness}
                strokeDasharray={`${Math.max(dash - 2, 1)} ${circumference}`}
                strokeDashoffset={-offset}
                strokeLinecap="butt"
              >
                <title>{`${item.label}: ${formatValue(item.value)} (${Math.round(fraction * 100)}%)`}</title>
              </circle>
            ))}
          </g>
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="font-heading text-2xl leading-none font-semibold text-foreground">
            {centerValue ?? formatValue(total)}
          </span>
          {centerLabel && (
            <span className="mt-1 text-[0.68rem] font-semibold tracking-wide text-muted-foreground uppercase">
              {centerLabel}
            </span>
          )}
        </div>
      </div>

      <ul className="w-full min-w-0 flex-1 space-y-2">
        {items.map((item, index) => (
          <li key={`${item.label}-${index}`} className="flex items-center justify-between gap-3 text-sm">
            <span className="flex min-w-0 items-center gap-2">
              <span
                className="size-2.5 shrink-0 rounded-full"
                style={{ background: item.color || CHART_COLORS[index % CHART_COLORS.length] }}
                aria-hidden="true"
              />
              <span className="truncate text-foreground">{item.label}</span>
            </span>
            <span className="shrink-0 text-xs text-muted-foreground">
              {formatValue(item.value)} · {Math.round((item.value / total) * 100)}%
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function ProgressBar({
  value,
  max = 100,
  color = CHART_COLORS[0],
  label,
  className,
}: {
  value: number;
  max?: number;
  color?: string;
  label?: string;
  className?: string;
}) {
  const pct = max > 0 ? Math.min(100, Math.max(0, (value / max) * 100)) : 0;
  return (
    <div className={cn("space-y-1.5", className)}>
      {label && <p className="text-xs text-muted-foreground">{label}</p>}
      <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
        <div
          className="h-full rounded-full transition-all duration-500"
          style={{ width: `${pct}%`, background: color }}
        />
      </div>
    </div>
  );
}
