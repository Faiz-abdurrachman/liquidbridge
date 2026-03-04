"use client";

import Link from "next/link";
import { ArrowRight, ExternalLink } from "lucide-react";
import { usePool } from "@/hooks/usePool";
import { useNAV } from "@/hooks/useNAV";
import { cn } from "@/lib/utils";

// ─── Helpers ─────────────────────────────────────────────────────────────────

function formatCompactUSD(value: number): string {
  if (value >= 1_000_000) return `$${(value / 1_000_000).toFixed(2)}M`;
  if (value >= 1_000) return `$${(value / 1_000).toFixed(1)}K`;
  return `$${value.toLocaleString("en-US", { maximumFractionDigits: 0 })}`;
}

function formatDeviation(pct: number): string {
  const sign = pct > 0 ? "+" : "";
  return `${sign}${pct.toFixed(3)}%`;
}

// ─── Chainlink hex icon (inline, brand #375BD2) ──────────────────────────────

function ChainlinkHex({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="currentColor"
      className={className}
      aria-label="Chainlink"
    >
      <path d="M16 0L8 4.62v22.76L16 32l8-4.62V4.62L16 0zm5.54 23.32L16 26.54l-5.54-3.22V8.68L16 5.46l5.54 3.22v14.64z" />
    </svg>
  );
}

// ─── Skeleton pulse ───────────────────────────────────────────────────────────

function ValueSkeleton() {
  return (
    <div className="h-[44px] w-36 rounded-[4px] bg-[#EBF0F4] animate-pulse" />
  );
}

// ─── Stat card ───────────────────────────────────────────────────────────────

interface StatCardProps {
  label: string;
  loading: boolean;
  value: React.ReactNode;
  footer: React.ReactNode;
}

function StatCard({ label, loading, value, footer }: StatCardProps) {
  return (
    <div
      className={cn(
        "bg-gradient-to-b from-white to-[#FAFCFD] rounded-[12px]",
        "border border-[#D1DCE4]",
        "px-6 py-6",
        // Elevation 1 → lifts on hover
        "shadow-[0_2px_8px_rgba(10,18,25,0.09),0_1px_2px_rgba(10,18,25,0.05)]",
        "hover:shadow-[0_6px_20px_rgba(10,18,25,0.13),0_2px_4px_rgba(10,18,25,0.07)]",
        "hover:-translate-y-[2px]",
        "transition-[box-shadow,transform] duration-200 ease-out",
      )}
    >
      {/* Label */}
      <p className="text-[11px] font-semibold uppercase tracking-[0.07em] text-[#8498A6] mb-2">
        {label}
      </p>

      {/* Value */}
      <div className="mb-4 min-h-[44px] flex items-end">
        {loading ? (
          <ValueSkeleton />
        ) : (
          <span
            key={String(value)}
            className="animate-value-flash font-mono text-[36px] font-bold leading-none tracking-[-0.038em]"
          >
            {value}
          </span>
        )}
      </div>

      {/* Footer */}
      <div>{footer}</div>
    </div>
  );
}

// ─── Reserve bar ─────────────────────────────────────────────────────────────

function ReserveBar({ pct, color }: { pct: number; color: string }) {
  return (
    <div className="w-full h-[3px] bg-[#EBF0F4] rounded-full overflow-hidden">
      <div
        className={cn("h-full rounded-full transition-all duration-500", color)}
        style={{ width: `${Math.min(Math.max(pct, 0), 100)}%` }}
      />
    </div>
  );
}

// ─── Deviation badge ──────────────────────────────────────────────────────────

function DeviationBadge({
  label,
  variant,
}: {
  label: string;
  variant: "healthy" | "warning" | "danger";
}) {
  const styles = {
    healthy: "bg-[#EAF7F3] text-[#0A7A58]",
    warning: "bg-[#FEF6E8] text-[#92620D]",
    danger: "bg-[#FDEEF0] text-[#9B1C28]",
  };
  return (
    <span
      className={cn(
        "inline-flex items-center text-[10px] font-semibold",
        "px-[6px] py-[3px] rounded-[3px]",
        styles[variant],
      )}
    >
      {label}
    </span>
  );
}

// ─── Main component ───────────────────────────────────────────────────────────

export function HeroSection() {
  const { poolState, impliedPrice, isLoading: poolLoading } = usePool();
  const { nav, reserveRatio, isStale } = useNAV();

  // Treat as loading until both data sources have responded
  const loading = poolLoading || nav === undefined;

  // Derived values
  const navPrice = nav ? Number(nav) / 1e6 : 0;
  const marketPrice = impliedPrice ? Number(impliedPrice) / 1e6 : 0;
  const deviation = navPrice > 0 ? ((marketPrice - navPrice) / navPrice) * 100 : 0;
  const reservePct = reserveRatio ? Number(reserveRatio) / 100 : 0;

  const tvl = poolState
    ? Number(poolState.reserveUSDC) / 1e6 +
      (Number(poolState.reserveRWA) / 1e18) * navPrice
    : 0;

  // Status thresholds
  const devAbs = Math.abs(deviation);
  const devVariant =
    devAbs < 1 ? "healthy" : devAbs < 2 ? "warning" : "danger";

  const resVariant =
    reservePct >= 99 ? "healthy" : reservePct >= 97 ? "warning" : "danger";

  const resColor =
    resVariant === "healthy"
      ? "bg-[#0A7A58]"
      : resVariant === "warning"
      ? "bg-[#C47F0F]"
      : "bg-[#C4273A]";

  const devColor =
    devVariant === "healthy"
      ? "text-[#0A7A58]"
      : devVariant === "warning"
      ? "text-[#92620D]"
      : "text-[#9B1C28]";

  const resTextColor =
    resVariant === "healthy"
      ? "text-[#0A7A58]"
      : resVariant === "warning"
      ? "text-[#92620D]"
      : "text-[#9B1C28]";

  const resStatusLabel =
    resVariant === "healthy"
      ? "Healthy"
      : resVariant === "warning"
      ? "Monitor"
      : "Critical";

  const devLabel =
    devVariant === "healthy"
      ? "Within band"
      : devVariant === "warning"
      ? "Approaching limit"
      : "Near breaker";

  return (
    <section className="relative overflow-hidden pt-16 pb-14 md:pt-20 md:pb-16">
      {/*
        Radial teal halo — single light source at the very top center.
        Barely perceptible: 7% opacity at most. No neon, no glow rings.
        Designed to feel like ambient studio lighting, not a crypto banner.
      */}
      <div
        aria-hidden
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse 110% 40% at 50% -8%, rgba(26,181,176,0.09) 0%, transparent 58%)",
        }}
      />


      <div className="relative max-w-[1200px] mx-auto px-6">

        {/* ── Status chip bar ─────────────────────────────────────────── */}
        {/*
          Segmented pill — reads like a data terminal status bar.
          Three segments: network | product type | oracle source.
          This replaces decorative marketing eyebrows with factual metadata.
        */}
        <div className="flex justify-center mb-9">
          <div className="inline-flex items-stretch border border-[#D1DCE4] rounded-[8px] overflow-hidden bg-[#F5F8FA] text-[11px] font-medium uppercase tracking-[0.06em]">

            {/* Network */}
            <div className="flex items-center gap-2 px-3.5 py-2 border-r border-[#D1DCE4]">
              <span className="relative flex h-[7px] w-[7px] flex-shrink-0">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#0A7A58] opacity-50" />
                <span className="relative inline-flex rounded-full h-[7px] w-[7px] bg-[#0A7A58]" />
              </span>
              <span className="text-[#5E7282]">Base Sepolia</span>
            </div>

            {/* Product type */}
            <div className="flex items-center px-3.5 py-2 border-r border-[#D1DCE4]">
              <span className="text-[#5E7282]">NAV-Anchored AMM</span>
            </div>

            {/* Oracle */}
            <div className="flex items-center gap-1.5 px-3.5 py-2">
              <ChainlinkHex className="w-[11px] h-[11px] text-[#375BD2] flex-shrink-0" />
              <span className="text-[#5E7282]">Chainlink Verified</span>
            </div>

          </div>
        </div>

        {/* ── Headline ────────────────────────────────────────────────── */}
        {/*
          Two lines. Line 1 is neutral — describes the action.
          Line 2 is brand teal — names the differentiator.
          Weight 700 at near-display size. Tight tracking.
        */}
        <h1 className="text-center font-bold leading-[1.05] tracking-[-0.032em] text-[#0A1219] mb-5 max-w-[760px] mx-auto text-[44px] sm:text-[56px] lg:text-[64px]">
          Trade Tokenized Securities{" "}
          <br className="hidden sm:block" />
          <span className="text-[#1AB5B0]">at NAV Precision.</span>
        </h1>

        {/* ── Subtext ─────────────────────────────────────────────────── */}
        {/*
          Three distinct facts in one paragraph — oracle verification,
          circuit protection, on-chain auditability.
          No superlatives. No exclamation marks. Institutional register.
        */}
        <p className="text-center leading-[1.72] text-[#5E7282] max-w-[540px] mx-auto mb-10 text-[16px] sm:text-[18px]">
          Every trade is anchored to the asset&apos;s verified Net Asset Value
          via Chainlink oracles, enforced by dynamic fee scaling and circuit
          breakers, and audited on-chain through Proof of Reserve.
        </p>

        {/* ── CTAs ────────────────────────────────────────────────────── */}
        {/*
          Primary: solid teal fill — one clear action.
          Secondary: outlined — lower hierarchy, opens architecture view.
          Both 8px radius per design system. No pill, no rounded-full.
          No hover scale — stable, financial UI.
        */}
        <div className="flex items-center justify-center gap-3 mb-14 flex-wrap">
          <Link
            href="/app/trade"
            className={cn(
              "inline-flex items-center gap-2",
              "px-7 py-3.5 rounded-[8px]",
              "bg-[#1AB5B0] text-white",
              "text-[14px] font-semibold tracking-[-0.01em]",
              "shadow-[0_4px_14px_rgba(26,181,176,0.30),0_1px_3px_rgba(10,18,25,0.10)]",
              "hover:bg-[#13928D] hover:shadow-[0_6px_18px_rgba(26,181,176,0.36),0_1px_3px_rgba(10,18,25,0.10)]",
              "transition-all duration-200 ease-out",
            )}
          >
            Launch App
            <ArrowRight size={14} strokeWidth={2.2} />
          </Link>

          <Link
            href="/pool"
            className={cn(
              "inline-flex items-center gap-2",
              "px-7 py-3.5 rounded-[8px]",
              "bg-white border border-[#D1DCE4] text-[#0A1219]",
              "text-[14px] font-medium",
              "shadow-[0_1px_4px_rgba(10,18,25,0.08)]",
              "hover:bg-[#F5F8FA] hover:shadow-[0_2px_8px_rgba(10,18,25,0.10)] transition-all duration-200 ease-out",
            )}
          >
            View Architecture
            <ExternalLink size={13} strokeWidth={1.8} className="text-[#8498A6]" />
          </Link>
        </div>

        {/* ── Live stat cards ──────────────────────────────────────────── */}
        {/*
          Three cards, each pulling from a distinct data source.
          Values update every 10s (wagmi refetchInterval in usePool/useNAV).
          Numbers use DM Mono (via font-mono, which Geist Mono serves here).
          Loading state shows dimensionally accurate skeleton — no layout shift.
        */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">

          {/* ── Card 1: TVL ──────────────────────────── */}
          <StatCard
            label="Total Value Locked"
            loading={loading}
            value={
              <span className="text-[#0A1219]">{formatCompactUSD(tvl)}</span>
            }
            footer={
              <div className="flex items-center gap-1.5">
                <svg
                  width="11"
                  height="11"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="text-[#8498A6]"
                >
                  <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
                </svg>
                <span className="text-[11px] text-[#8498A6]">
                  Protocol reserves · live
                </span>
              </div>
            }
          />

          {/* ── Card 2: Reserve Ratio ────────────────── */}
          <StatCard
            label="Reserve Ratio"
            loading={loading}
            value={
              <span className={resTextColor}>
                {reservePct > 0 ? `${reservePct.toFixed(1)}%` : "—"}
              </span>
            }
            footer={
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <ChainlinkHex className="w-[10px] h-[10px] text-[#375BD2]" />
                    <span className="text-[11px] text-[#8498A6]">
                      Chainlink PoR
                    </span>
                  </div>
                  <span
                    className={cn(
                      "text-[10px] font-semibold",
                      resTextColor,
                    )}
                  >
                    {loading ? "—" : resStatusLabel}
                  </span>
                </div>
                <ReserveBar pct={reservePct} color={resColor} />
                {isStale && !loading && (
                  <p className="text-[10px] text-[#92620D]">
                    ⚠ Oracle data stale
                  </p>
                )}
              </div>
            }
          />

          {/* ── Card 3: NAV Deviation ────────────────── */}
          <StatCard
            label="NAV Deviation"
            loading={loading}
            value={
              <span className={devColor}>
                {navPrice > 0 ? formatDeviation(deviation) : "—"}
              </span>
            }
            footer={
              <div className="flex items-center gap-2 flex-wrap">
                {!loading && navPrice > 0 && (
                  <DeviationBadge label={devLabel} variant={devVariant} />
                )}
                <span className="text-[11px] text-[#B0C0CB]">±2% band</span>
              </div>
            }
          />
        </div>

        {/* ── Bottom rule ──────────────────────────────────────────────── */}
        {/*
          A hairline separator below the stat cards signals the transition
          from marketing context to the operational application (SwapCard).
          Same treatment as the nav bottom border: translucent, not solid.
        */}
        <div className="mt-14 h-px bg-[#D1DCE4]/60" />
      </div>
    </section>
  );
}
