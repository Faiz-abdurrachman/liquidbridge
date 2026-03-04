"use client";

import { usePool } from "@/hooks/usePool";
import { useNAV } from "@/hooks/useNAV";
import { formatUSDC, formatRWA, formatNAV, cn } from "@/lib/utils";
import { NAVChart } from "./NAVChart";
import { Activity, DollarSign, BarChart3, Shield, AlertTriangle } from "lucide-react";

// ─── Shared card shell ────────────────────────────────────────────────────────

const card =
  "bg-gradient-to-b from-white to-[#FAFCFD] rounded-[12px] border border-[#D1DCE4] shadow-[0_2px_8px_rgba(10,18,25,0.09),0_1px_2px_rgba(10,18,25,0.05)]";

// ─── Stat card ────────────────────────────────────────────────────────────────

function StatCard({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className={cn(card, "p-5")}>
      <div className="w-10 h-10 rounded-[10px] bg-[#EAF7F3] text-[#1AB5B0] flex items-center justify-center mb-4">
        {icon}
      </div>
      <p className="text-[11px] font-semibold uppercase tracking-[0.07em] text-[#8498A6] mb-2">
        {label}
      </p>
      <p className="font-mono text-[28px] font-bold tracking-[-0.030em] text-[#0A1219] leading-none">
        {value}
      </p>
    </div>
  );
}

// ─── Price row ────────────────────────────────────────────────────────────────

function PriceRow({
  label,
  value,
  valueColor = "text-[#0A1219]",
}: {
  label: string;
  value: string;
  valueColor?: string;
}) {
  return (
    <div className="flex justify-between items-center">
      <span className="text-[12px] text-[#5E7282]">{label}</span>
      <span className={cn("font-mono text-[13px] font-semibold", valueColor)}>
        {value}
      </span>
    </div>
  );
}

// ─── Main component ───────────────────────────────────────────────────────────

export function PoolDashboard() {
  const { poolState, totalVolume, totalFees, swapCount, currentFee, impliedPrice } = usePool();
  const { nav, reserveRatio, isStale, history } = useNAV();

  const navPrice = nav ? Number(nav) / 1e6 : 0;
  const marketPrice = impliedPrice ? Number(impliedPrice) / 1e6 : 0;
  const deviation = navPrice > 0 ? ((marketPrice - navPrice) / navPrice) * 100 : 0;
  const reservePercent = reserveRatio ? Number(reserveRatio) / 100 : 0;
  const feePercent = currentFee ? Number(currentFee) / 100 : 0;

  const tvl = poolState
    ? Number(poolState.reserveUSDC) / 1e6 +
      (Number(poolState.reserveRWA) / 1e18) * navPrice
    : 0;

  const devAbs = Math.abs(deviation);
  const devColor =
    devAbs < 0.1
      ? "text-[#0A7A58]"
      : devAbs < 0.3
      ? "text-[#92620D]"
      : "text-[#9B1C28]";

  const resVariant =
    reservePercent >= 99 ? "healthy" : reservePercent >= 97 ? "warning" : "danger";
  const resFillColor =
    resVariant === "healthy" ? "#0A7A58" : resVariant === "warning" ? "#C47F0F" : "#C4273A";
  const resTextColor =
    resVariant === "healthy"
      ? "text-[#0A7A58]"
      : resVariant === "warning"
      ? "text-[#92620D]"
      : "text-[#9B1C28]";

  return (
    <div className="space-y-6">
      {/* Circuit Breaker Alert */}
      {poolState?.circuitBreakerActive && (
        <div className="flex items-center gap-3 px-4 py-3.5 rounded-[10px] bg-[#FDEEF0] border border-[#F5C2C7] text-[#9B1C28] text-[13px] font-medium animate-breaker-glow">
          <AlertTriangle size={15} strokeWidth={2} className="flex-shrink-0" />
          <div>
            <span className="font-semibold">Circuit Breaker Active — </span>
            Trading is paused due to reserve ratio falling below 98%
          </div>
        </div>
      )}

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          icon={<DollarSign size={17} strokeWidth={1.8} />}
          label="Total Value Locked"
          value={`$${tvl.toLocaleString("en-US", { maximumFractionDigits: 0 })}`}
        />
        <StatCard
          icon={<Activity size={17} strokeWidth={1.8} />}
          label="24h Volume"
          value={`$${totalVolume ? formatUSDC(totalVolume) : "0.00"}`}
        />
        <StatCard
          icon={<BarChart3 size={17} strokeWidth={1.8} />}
          label="Total Swaps"
          value={swapCount?.toString() || "0"}
        />
        <StatCard
          icon={<Shield size={17} strokeWidth={1.8} />}
          label="Total Fees"
          value={`$${totalFees ? formatUSDC(totalFees) : "0.00"}`}
        />
      </div>

      {/* NAV Chart + Side Info */}
      <div className="grid lg:grid-cols-3 gap-5">

        {/* Chart */}
        <div className={cn(card, "lg:col-span-2 p-6")}>
          <h3 className="text-[13px] font-semibold text-[#162028] mb-5">
            NAV vs Market Price
          </h3>
          <NAVChart history={history} />
        </div>

        {/* Side panels */}
        <div className="space-y-4">

          {/* Price Information */}
          <div className={cn(card, "p-5")}>
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.07em] text-[#8498A6] mb-4">
              Price Information
            </h3>
            <div className="space-y-3">
              <PriceRow label="Oracle NAV" value={formatNAV(nav || BigInt(0))} />
              <PriceRow
                label="Market Price"
                value={`$${marketPrice.toFixed(2)}`}
              />
              <PriceRow
                label="Deviation"
                value={`${deviation >= 0 ? "+" : ""}${deviation.toFixed(3)}%`}
                valueColor={devColor}
              />
              <PriceRow
                label="Dynamic Fee"
                value={`${feePercent.toFixed(2)}%`}
              />
              <div className="border-t border-[#EBF0F4] pt-4 space-y-3">
                <PriceRow
                  label="Upper Bound"
                  value={poolState ? formatNAV(poolState.upperBound) : "—"}
                />
                <PriceRow
                  label="Lower Bound"
                  value={poolState ? formatNAV(poolState.lowerBound) : "—"}
                />
              </div>
            </div>
          </div>

          {/* Proof of Reserve */}
          <div className={cn(card, "p-5")}>
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.07em] text-[#8498A6] mb-4">
              Proof of Reserve
            </h3>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-[12px] text-[#5E7282]">Reserve Ratio</span>
                <span className={cn("font-mono text-[13px] font-semibold", resTextColor)}>
                  {reservePercent.toFixed(1)}%
                </span>
              </div>
              <div className="w-full h-[4px] bg-[#EBF0F4] rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-500"
                  style={{
                    width: `${Math.min(reservePercent, 100)}%`,
                    backgroundColor: resFillColor,
                  }}
                />
              </div>
              {isStale && (
                <p className="text-[10px] text-[#92620D]">⚠ Oracle data stale</p>
              )}
            </div>
          </div>

          {/* Pool Reserves */}
          <div className={cn(card, "p-5")}>
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.07em] text-[#8498A6] mb-4">
              Pool Reserves
            </h3>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-[12px] text-[#5E7282]">mBUILD</span>
                <span className="font-mono text-[12px] font-medium text-[#0A1219]">
                  {poolState ? formatRWA(poolState.reserveRWA) : "0"}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-[12px] text-[#5E7282]">USDC</span>
                <span className="font-mono text-[12px] font-medium text-[#0A1219]">
                  {poolState ? formatUSDC(poolState.reserveUSDC) : "0"}
                </span>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
