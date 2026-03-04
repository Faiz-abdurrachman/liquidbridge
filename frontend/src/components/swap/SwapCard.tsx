"use client";

import { useState, useEffect } from "react";
import {
  useAccount,
  useReadContract,
  useWriteContract,
  useWaitForTransactionReceipt,
} from "wagmi";
import { parseUnits, formatUnits } from "viem";
import { CONTRACTS, ABIS } from "@/lib/contracts";
import { cn } from "@/lib/utils";
import { usePool } from "@/hooks/usePool";
import { useNAV } from "@/hooks/useNAV";
import { useTokenBalances } from "@/hooks/useTokenBalances";
import { useCompliance } from "@/hooks/useCompliance";
import {
  AlertTriangle,
  Loader2,
  CheckCircle2,
  ShieldCheck,
  ShieldAlert,
  ArrowDown,
} from "lucide-react";

type Tab = "buy" | "sell";

// ─── Chainlink hex icon ──────────────────────────────────────────────────────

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

// ─── Section divider ─────────────────────────────────────────────────────────

function SectionDivider({ label }: { label: string }) {
  return (
    <div className="flex items-center gap-3 my-5">
      <div className="flex-1 h-px bg-[#EBF0F4]" />
      <span className="text-[10px] font-semibold uppercase tracking-[0.08em] text-[#B0C0CB]">
        {label}
      </span>
      <div className="flex-1 h-px bg-[#EBF0F4]" />
    </div>
  );
}

// ─── Compliance badge ─────────────────────────────────────────────────────────

function ComplianceBadge({
  isCompliant,
}: {
  isCompliant: boolean | undefined;
}) {
  if (isCompliant === undefined) {
    return (
      <div className="h-[22px] w-[110px] rounded-[4px] bg-[#EBF0F4] animate-pulse" />
    );
  }
  if (isCompliant) {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-[3px] rounded-[4px] bg-[#EAF7F3] text-[#0A7A58] text-[10px] font-semibold">
        <ShieldCheck size={10} strokeWidth={2.2} />
        KYC Verified
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 px-2 py-[3px] rounded-[4px] bg-[#FEF6E8] text-[#92620D] text-[10px] font-semibold">
      <ShieldAlert size={10} strokeWidth={2.2} />
      Unverified
    </span>
  );
}

// ─── NAV Band Indicator ───────────────────────────────────────────────────────
//
// Track shows ±5% circuit breaker range.
// Inner teal band marks the ±2% acceptable deviation zone.
// NAV tick = center anchor. Market price cursor floats within track.

function NAVBandIndicator({
  navPrice,
  marketPrice,
  upperBound,
  lowerBound,
}: {
  navPrice: number;
  marketPrice: number;
  upperBound: number;
  lowerBound: number;
}) {
  if (navPrice === 0) return null;

  // ±5% circuit breaker defines the full track range
  const trackMin = navPrice * 0.95;
  const trackMax = navPrice * 1.05;
  const trackRange = trackMax - trackMin;

  // Band edges (from contract upper/lower bounds, fallback ±2%)
  const bandLo = lowerBound > 0 ? lowerBound : navPrice * 0.98;
  const bandHi = upperBound > 0 ? upperBound : navPrice * 1.02;

  // Convert to percentages on track
  const toPC = (v: number) =>
    Math.min(Math.max(((v - trackMin) / trackRange) * 100, 0), 100);

  const navPC = toPC(navPrice);
  const bandLoPC = toPC(bandLo);
  const bandHiPC = toPC(bandHi);
  const marketPC = toPC(marketPrice > 0 ? marketPrice : navPrice);

  const bandWidth = bandHiPC - bandLoPC;

  // Is market price inside band?
  const inBand = marketPrice > 0 && marketPrice >= bandLo && marketPrice <= bandHi;
  const cursorColor = inBand
    ? "#1AB5B0"
    : Math.abs(marketPrice - navPrice) / navPrice < 0.04
    ? "#C47F0F"
    : "#C4273A";

  return (
    <div className="px-1">
      {/* Price labels row */}
      <div className="flex justify-between text-[11px] text-[#8498A6] mb-2.5">
        <span className="font-mono">−5%</span>
        <span className="font-mono font-bold text-[#1AB5B0] tracking-[-0.01em]">
          NAV ${navPrice.toFixed(2)}
        </span>
        <span className="font-mono">+5%</span>
      </div>

      {/* Track */}
      <div className="relative h-[8px] w-full rounded-full bg-[#EBF0F4]">
        {/* Teal band (±2% zone) */}
        <div
          className="absolute h-full rounded-full bg-[#9EDEDD]"
          style={{ left: `${bandLoPC}%`, width: `${bandWidth}%` }}
        />

        {/* NAV center tick — extends above and below the track */}
        <div
          className="absolute top-1/2 -translate-y-1/2 w-[2px] h-[14px] rounded-full bg-[#1AB5B0]"
          style={{ left: `calc(${navPC}% - 1px)` }}
        />

        {/* Market price cursor */}
        {marketPrice > 0 && (
          <div
            className="absolute top-1/2 -translate-y-1/2 w-3.5 h-3.5 rounded-full border-2 border-white shadow-sm transition-all duration-300"
            style={{
              left: `calc(${marketPC}% - 7px)`,
              backgroundColor: cursorColor,
            }}
          />
        )}
      </div>

      {/* Band label */}
      <div className="flex justify-center mt-2.5">
        <span className="text-[11px] text-[#8498A6]">
          ±2% tolerance band ·{" "}
          <span className="font-medium text-[#B0C0CB]">±5% circuit breaker</span>
        </span>
      </div>
    </div>
  );
}

// ─── Fee track ────────────────────────────────────────────────────────────────
//
// 3px horizontal track, 5–200 bps range.
// Cursor color: teal (low) → amber (mid) → red (high).

function FeeTrack({ feeBps }: { feeBps: number }) {
  const min = 5;
  const max = 200;
  const pct = Math.min(Math.max(((feeBps - min) / (max - min)) * 100, 0), 100);

  const color =
    pct < 30 ? "#1AB5B0" : pct < 65 ? "#C47F0F" : "#C4273A";

  const label =
    pct < 30 ? "Low" : pct < 65 ? "Elevated" : "High";

  return (
    <div className="flex items-center gap-2.5">
      {/* Track */}
      <div className="relative flex-1 h-[3px] rounded-full bg-[#EBF0F4]">
        <div
          className="absolute top-1/2 -translate-y-1/2 w-2 h-2 rounded-full border border-white shadow-sm"
          style={{ left: `calc(${pct}% - 4px)`, backgroundColor: color }}
        />
      </div>
      <span
        className="text-[10px] font-semibold w-[46px] text-right"
        style={{ color }}
      >
        {label}
      </span>
    </div>
  );
}

// ─── Reserve health bar ───────────────────────────────────────────────────────

function ReserveHealthBar({
  reservePct,
  isStale,
}: {
  reservePct: number;
  isStale: boolean;
}) {
  const variant =
    reservePct >= 99 ? "healthy" : reservePct >= 97 ? "warning" : "danger";

  const fillColor =
    variant === "healthy"
      ? "#0A7A58"
      : variant === "warning"
      ? "#C47F0F"
      : "#C4273A";

  const label =
    variant === "healthy"
      ? "Healthy"
      : variant === "warning"
      ? "Monitor"
      : "Critical";

  const labelColor =
    variant === "healthy"
      ? "text-[#0A7A58]"
      : variant === "warning"
      ? "text-[#92620D]"
      : "text-[#9B1C28]";

  // Threshold marker at 98%
  const thresholdPct = ((98 - 0) / 100) * 100;

  return (
    <div>
      {/* Header row */}
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-1.5">
          <ChainlinkHex className="w-[10px] h-[10px] text-[#375BD2]" />
          <span className="text-[11px] text-[#8498A6]">Chainlink PoR</span>
        </div>
        <div className="flex items-center gap-1.5">
          {isStale && (
            <span className="text-[10px] text-[#92620D]">⚠ Stale</span>
          )}
          <span className={cn("text-[10px] font-semibold", labelColor)}>
            {label}
          </span>
        </div>
      </div>

      {/* Bar */}
      <div className="relative w-full h-[4px] bg-[#EBF0F4] rounded-full overflow-visible">
        <div
          className="h-full rounded-full transition-all duration-500"
          style={{
            width: `${Math.min(Math.max(reservePct, 0), 100)}%`,
            backgroundColor: fillColor,
          }}
        />
        {/* 98% threshold marker */}
        <div
          className="absolute top-1/2 -translate-y-1/2 w-[1.5px] h-[8px] bg-[#D1DCE4] rounded-full"
          style={{ left: `${thresholdPct}%` }}
        />
      </div>

      {/* Value row */}
      <div className="flex justify-between mt-1.5">
        <span className="text-[10px] text-[#B0C0CB]">0%</span>
        <span className={cn("text-[10px] font-mono font-medium", labelColor)}>
          {reservePct > 0 ? `${reservePct.toFixed(1)}%` : "—"}
        </span>
        <span className="text-[10px] text-[#B0C0CB]">100%</span>
      </div>
    </div>
  );
}

// ─── Main component ───────────────────────────────────────────────────────────

export function SwapCard() {
  const { address, isConnected } = useAccount();
  const { poolState, currentFee, impliedPrice } = usePool();
  const { nav, reserveRatio, isStale } = useNAV();
  const { usdcBalance, rwaBalance, refetch: refetchBalances } = useTokenBalances();
  const { isCompliant, selfWhitelist, isWhitelisting } = useCompliance();

  const [tab, setTab] = useState<Tab>("buy");
  const [inputAmount, setInputAmount] = useState("");
  const [quoteResult, setQuoteResult] = useState<{
    amountOut: bigint;
    fee: bigint;
  } | null>(null);

  const isBuy = tab === "buy";
  const tokenIn = isBuy ? CONTRACTS.mockUSDC : CONTRACTS.mockRWAToken;
  const tokenInDecimals = isBuy ? 6 : 18;
  const tokenOutDecimals = isBuy ? 18 : 6;
  const balance = isBuy ? usdcBalance : rwaBalance;

  const parsedAmount = inputAmount
    ? parseUnits(inputAmount, tokenInDecimals)
    : BigInt(0);

  const { data: quote } = useReadContract({
    address: CONTRACTS.pool,
    abi: ABIS.pool,
    functionName: "getAmountOut",
    args: [tokenIn, parsedAmount],
    query: { enabled: parsedAmount > BigInt(0), refetchInterval: 5000 },
  });

  useEffect(() => {
    if (quote) {
      const [amountOut, fee] = quote as [bigint, bigint];
      setQuoteResult({ amountOut, fee });
    } else {
      setQuoteResult(null);
    }
  }, [quote]);

  const { data: allowance } = useReadContract({
    address: isBuy ? CONTRACTS.mockUSDC : CONTRACTS.mockRWAToken,
    abi: isBuy ? ABIS.usdc : ABIS.rwaToken,
    functionName: "allowance",
    args: [address!, CONTRACTS.pool],
    query: { enabled: !!address },
  });
  const needsApproval =
    allowance !== undefined && parsedAmount > (allowance as bigint);

  const {
    writeContract: approve,
    data: approveHash,
    isPending: isApproving,
  } = useWriteContract();
  const { isLoading: isApproveConfirming, isSuccess: approveSuccess } =
    useWaitForTransactionReceipt({ hash: approveHash });

  const {
    writeContract: swap,
    data: swapHash,
    isPending: isSwapping,
  } = useWriteContract();
  const { isLoading: isSwapConfirming, isSuccess: swapSuccess } =
    useWaitForTransactionReceipt({ hash: swapHash });

  useEffect(() => {
    if (swapSuccess) {
      setInputAmount("");
      refetchBalances();
    }
  }, [swapSuccess, refetchBalances]);

  const handleApprove = () => {
    approve({
      address: isBuy ? CONTRACTS.mockUSDC : CONTRACTS.mockRWAToken,
      abi: isBuy ? ABIS.usdc : ABIS.rwaToken,
      functionName: "approve",
      args: [CONTRACTS.pool, parsedAmount],
    });
  };

  const handleSwap = () => {
    if (!quoteResult || !address) return;
    const minOut = (quoteResult.amountOut * BigInt(995)) / BigInt(1000);
    swap({
      address: CONTRACTS.pool,
      abi: ABIS.pool,
      functionName: "swap",
      args: [tokenIn, parsedAmount, minOut, address],
    });
  };

  // ── Derived display values ─────────────────────────────────────────────────

  const navPrice = nav ? Number(nav) / 1e6 : 0;
  const marketPrice = impliedPrice ? Number(impliedPrice) / 1e6 : 0;
  const upperBound = poolState?.upperBound ? Number(poolState.upperBound) / 1e6 : 0;
  const lowerBound = poolState?.lowerBound ? Number(poolState.lowerBound) / 1e6 : 0;
  const currentFeeBps = currentFee ? Number(currentFee) : 5;
  const feePercent = currentFeeBps / 100;
  const reservePct = reserveRatio ? Number(reserveRatio) / 100 : 0;
  const isLoading =
    isApproving || isApproveConfirming || isSwapping || isSwapConfirming;

  const balanceFormatted =
    balance !== undefined
      ? Number(formatUnits(balance, tokenInDecimals)).toFixed(isBuy ? 2 : 4)
      : "—";

  const outputFormatted = quoteResult
    ? Number(
        formatUnits(quoteResult.amountOut, tokenOutDecimals)
      ).toFixed(isBuy ? 4 : 2)
    : "";

  const minReceived = quoteResult
    ? Number(
        formatUnits(
          (quoteResult.amountOut * BigInt(995)) / BigInt(1000),
          tokenOutDecimals
        )
      ).toFixed(isBuy ? 4 : 2)
    : "—";

  return (
    <div className="w-full">
      <div
        className={cn(
          "bg-gradient-to-b from-white to-[#FAFCFD] rounded-[16px]",
          "border border-[#D1DCE4]",
          "shadow-[0_4px_16px_rgba(10,18,25,0.10),0_1px_3px_rgba(10,18,25,0.07)]",
          "hover:shadow-[0_10px_28px_rgba(10,18,25,0.13),0_2px_6px_rgba(10,18,25,0.08)]",
          "hover:-translate-y-px",
          "transition-[box-shadow,transform] duration-200 ease-out",
          "overflow-hidden",
        )}
      >
        {/* ── Card header ────────────────────────────────────────────────── */}
        <div className="flex items-center justify-between px-6 pt-5 pb-0">
          <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#8498A6]">
            Swap
          </span>
          <ComplianceBadge isCompliant={isConnected ? isCompliant : undefined} />
        </div>

        {/* ── Buy / Sell tabs ─────────────────────────────────────────────── */}
        <div className="flex gap-0 px-6 pt-4 pb-0 border-b border-[#EBF0F4]">
          {(["buy", "sell"] as Tab[]).map((t) => (
            <button
              key={t}
              onClick={() => {
                setTab(t);
                setInputAmount("");
              }}
              className={cn(
                "relative pb-3 mr-5 text-[13.5px] font-semibold transition-all duration-200 ease-out",
                "after:content-[''] after:absolute after:bottom-0 after:inset-x-0 after:h-[2px] after:rounded-t-full",
                "after:transition-opacity after:duration-150",
                tab === t
                  ? t === "buy"
                    ? "text-[#1AB5B0] after:bg-[#1AB5B0] after:opacity-100"
                    : "text-[#C4273A] after:bg-[#C4273A] after:opacity-100"
                  : "text-[#8498A6] hover:text-[#5E7282] after:opacity-0",
              )}
            >
              {t === "buy" ? "Buy BUIDL" : "Sell BUIDL"}
            </button>
          ))}
        </div>

        <div className="px-6 pt-5 pb-6">
          {/* ── Alerts ───────────────────────────────────────────────────── */}
          {poolState?.circuitBreakerActive && (
            <div className="mb-4 flex items-center gap-2 px-3.5 py-3 rounded-[8px] bg-[#FDEEF0] border border-[#F5C2C7] text-[#9B1C28] text-[12px] font-medium animate-breaker-glow">
              <AlertTriangle size={13} strokeWidth={2} className="flex-shrink-0" />
              Circuit breaker active. Trading paused.
            </div>
          )}
          {isStale && !poolState?.circuitBreakerActive && (
            <div className="mb-4 flex items-center gap-2 px-3.5 py-3 rounded-[8px] bg-[#FEF6E8] border border-[#F5D08A] text-[#92620D] text-[12px] font-medium">
              <AlertTriangle size={13} strokeWidth={2} className="flex-shrink-0" />
              Oracle data is being refreshed.
            </div>
          )}

          {/* ── You Pay ──────────────────────────────────────────────────── */}
          <div>
            <div className="flex justify-between items-center mb-2">
              <span className="text-[11px] font-semibold uppercase tracking-[0.07em] text-[#8498A6]">
                You Pay
              </span>
              {balance !== undefined && (
                <button
                  onClick={() =>
                    setInputAmount(formatUnits(balance, tokenInDecimals))
                  }
                  className="text-[11px] text-[#1AB5B0] hover:text-[#13928D] font-medium transition-all duration-200 ease-out"
                >
                  Balance: {balanceFormatted}
                </button>
              )}
            </div>

            <div
              className={cn(
                "flex items-center gap-3 px-4 py-3.5 rounded-[10px]",
                "bg-[#F5F8FA] border",
                "transition-[border-color,background-color,box-shadow] duration-200 ease-out",
                "focus-within:border-[#1AB5B0] focus-within:bg-white",
                "focus-within:shadow-[0_0_0_3px_rgba(26,181,176,0.12)]",
                "border-[#D1DCE4]",
              )}
            >
              {/* Token icon */}
              <div
                className={cn(
                  "w-8 h-8 rounded-full flex items-center justify-center text-[12px] font-bold flex-shrink-0 text-white",
                  isBuy ? "bg-[#2775CA]" : "bg-[#162028]",
                )}
              >
                {isBuy ? "$" : "B"}
              </div>

              <input
                type="number"
                value={inputAmount}
                onChange={(e) => setInputAmount(e.target.value)}
                placeholder="0.00"
                className="flex-1 bg-transparent text-[25px] font-bold tracking-[-0.02em] text-[#0A1219] outline-none placeholder-[#C8D4DC] [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
              />

              <span className="text-[13px] font-semibold text-[#5E7282] flex-shrink-0">
                {isBuy ? "USDC" : "BUIDL"}
              </span>
            </div>
          </div>

          {/* ── Direction toggle ─────────────────────────────────────────── */}
          <div className="flex justify-center my-3">
            <div className="w-8 h-8 rounded-full bg-[#F5F8FA] border border-[#D1DCE4] flex items-center justify-center text-[#8498A6]">
              <ArrowDown size={14} strokeWidth={2} />
            </div>
          </div>

          {/* ── You Receive ──────────────────────────────────────────────── */}
          <div>
            <div className="flex justify-between items-center mb-2">
              <span className="text-[11px] font-semibold uppercase tracking-[0.07em] text-[#8498A6]">
                You Receive
              </span>
              <span className="text-[11px] text-[#B0C0CB]">Estimated</span>
            </div>

            <div className="flex items-center gap-3 px-4 py-3.5 rounded-[10px] bg-[#F5F8FA] border border-[#D1DCE4]">
              <div
                className={cn(
                  "w-8 h-8 rounded-full flex items-center justify-center text-[12px] font-bold flex-shrink-0 text-white",
                  isBuy ? "bg-[#162028]" : "bg-[#2775CA]",
                )}
              >
                {isBuy ? "B" : "$"}
              </div>

              <span className="flex-1 text-[25px] font-bold tracking-[-0.02em] text-[#0A1219]">
                {outputFormatted || (
                  <span className="text-[#C8D4DC]">0.00</span>
                )}
              </span>

              <span className="text-[13px] font-semibold text-[#5E7282] flex-shrink-0">
                {isBuy ? "BUIDL" : "USDC"}
              </span>
            </div>
          </div>

          {/* ── NAV Band ─────────────────────────────────────────────────── */}
          {navPrice > 0 && (
            <>
              <SectionDivider label="NAV Band" />
              <NAVBandIndicator
                navPrice={navPrice}
                marketPrice={marketPrice}
                upperBound={upperBound}
                lowerBound={lowerBound}
              />
            </>
          )}

          {/* ── Execution Details ─────────────────────────────────────────── */}
          {navPrice > 0 && (
            <>
              <SectionDivider label="Execution Details" />

              <div className="space-y-3">
                {/* NAV Price */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <ChainlinkHex className="w-[10px] h-[10px] text-[#375BD2]" />
                    <span className="text-[12px] text-[#5E7282]">NAV Price</span>
                  </div>
                  <span className="font-mono text-[13px] font-semibold text-[#0A1219]">
                    ${navPrice.toFixed(2)}
                  </span>
                </div>

                {/* Dynamic Fee */}
                <div className="flex items-center justify-between gap-4">
                  <span className="text-[12px] text-[#5E7282] flex-shrink-0">
                    Dynamic Fee
                  </span>
                  <div className="flex items-center gap-2 flex-1 min-w-0">
                    <span className="font-mono text-[13px] font-semibold text-[#0A1219] flex-shrink-0">
                      {feePercent.toFixed(2)}%
                    </span>
                    <div className="flex-1 min-w-[80px]">
                      <FeeTrack feeBps={currentFeeBps} />
                    </div>
                  </div>
                </div>

                {/* Min. Received */}
                <div className="flex items-center justify-between">
                  <span className="text-[12px] text-[#5E7282]">
                    Min. Received
                    <span className="ml-1 text-[#B0C0CB] text-[10px]">(0.5% slippage)</span>
                  </span>
                  <span className="font-mono text-[13px] font-semibold text-[#0A1219]">
                    {minReceived} {isBuy ? "BUIDL" : "USDC"}
                  </span>
                </div>
              </div>
            </>
          )}

          {/* ── Reserve Health ────────────────────────────────────────────── */}
          {reservePct > 0 && (
            <>
              <SectionDivider label="Reserve Health" />
              <ReserveHealthBar reservePct={reservePct} isStale={isStale} />
            </>
          )}

          {/* ── KYC block ─────────────────────────────────────────────────── */}
          {isConnected && isCompliant === false && (
            <div className="mt-5 p-4 rounded-[10px] bg-[#FEF6E8] border border-[#F5D08A]">
              <div className="flex items-start gap-2.5 mb-3">
                <ShieldAlert
                  size={14}
                  className="text-[#92620D] flex-shrink-0 mt-0.5"
                  strokeWidth={2}
                />
                <div>
                  <p className="text-[12px] font-semibold text-[#7A510B]">
                    Identity verification required
                  </p>
                  <p className="text-[11px] text-[#92620D] mt-0.5 leading-[1.5]">
                    Securities regulations require a one-time check before trading.
                  </p>
                </div>
              </div>
              <button
                onClick={selfWhitelist}
                disabled={isWhitelisting}
                className={cn(
                  "w-full py-2.5 rounded-[8px]",
                  "bg-[#C47F0F] text-white",
                  "text-[12px] font-semibold tracking-[-0.01em]",
                  "hover:bg-[#A86D0C] transition-all duration-200 ease-out",
                  "flex items-center justify-center gap-2",
                  "disabled:opacity-60 disabled:cursor-not-allowed",
                )}
              >
                {isWhitelisting && (
                  <Loader2 size={13} className="animate-spin" />
                )}
                {isWhitelisting ? "Verifying…" : "Verify Identity (Free)"}
              </button>
            </div>
          )}

          {/* ── Success banner ────────────────────────────────────────────── */}
          {swapSuccess && (
            <div className="mt-5 flex items-center gap-2 px-3.5 py-3 rounded-[8px] bg-[#EAF7F3] border border-[#A3D9C9] text-[#0A7A58] text-[12px] font-medium">
              <CheckCircle2 size={13} strokeWidth={2} className="flex-shrink-0" />
              {isBuy ? "Purchase" : "Sale"} complete. Balance updated.
            </div>
          )}

          {/* ── Action button ─────────────────────────────────────────────── */}
          <div className="mt-5">
            {!isConnected ? (
              <div className="w-full py-3.5 rounded-[8px] bg-[#F5F8FA] border border-[#D1DCE4] text-[#8498A6] text-[13px] font-semibold text-center">
                Connect wallet to trade
              </div>
            ) : isCompliant === false ? (
              <button
                disabled
                className="w-full py-3.5 rounded-[8px] bg-[#F5F8FA] border border-[#D1DCE4] text-[#8498A6] text-[13px] font-semibold"
              >
                Verify identity to continue
              </button>
            ) : poolState?.circuitBreakerActive ? (
              <button
                disabled
                className="w-full py-3.5 rounded-[8px] bg-[#FDEEF0] border border-[#F5C2C7] text-[#9B1C28] text-[13px] font-semibold"
              >
                Trading paused — circuit breaker active
              </button>
            ) : !inputAmount || parsedAmount === BigInt(0) ? (
              <button
                disabled
                className="w-full py-3.5 rounded-[8px] bg-[#F5F8FA] border border-[#D1DCE4] text-[#8498A6] text-[13px] font-semibold"
              >
                Enter an amount
              </button>
            ) : needsApproval && !approveSuccess ? (
              <button
                onClick={handleApprove}
                disabled={isLoading}
                className={cn(
                  "w-full py-3.5 rounded-[8px]",
                  "bg-[#162028] text-white",
                  "text-[13px] font-semibold tracking-[-0.01em]",
                  "shadow-[0_4px_14px_rgba(10,18,25,0.20)]",
                  "hover:bg-[#0A1219] hover:shadow-[0_6px_18px_rgba(10,18,25,0.26)] transition-all duration-200 ease-out",
                  "flex items-center justify-center gap-2",
                  "disabled:opacity-60 disabled:cursor-not-allowed",
                )}
              >
                {(isApproving || isApproveConfirming) && (
                  <Loader2 size={15} className="animate-spin" />
                )}
                {isApproving
                  ? "Waiting for approval…"
                  : isApproveConfirming
                  ? "Confirming approval…"
                  : `Approve ${isBuy ? "USDC" : "BUIDL"}`}
              </button>
            ) : (
              <button
                onClick={handleSwap}
                disabled={isLoading || !quoteResult}
                className={cn(
                  "w-full py-3.5 rounded-[8px]",
                  "text-white text-[13px] font-semibold tracking-[-0.01em]",
                  "flex items-center justify-center gap-2",
                  "transition-all duration-200 ease-out",
                  "disabled:opacity-60 disabled:cursor-not-allowed",
                  isBuy
                    ? "bg-[#1AB5B0] hover:bg-[#13928D] shadow-[0_4px_14px_rgba(26,181,176,0.28)] hover:shadow-[0_6px_18px_rgba(26,181,176,0.35)]"
                    : "bg-[#C4273A] hover:bg-[#A31E2F] shadow-[0_4px_14px_rgba(196,39,58,0.22)] hover:shadow-[0_6px_18px_rgba(196,39,58,0.28)]",
                )}
              >
                {(isSwapping || isSwapConfirming) && (
                  <Loader2 size={15} className="animate-spin" />
                )}
                {isSwapping
                  ? "Processing…"
                  : isSwapConfirming
                  ? "Confirming on-chain…"
                  : isBuy
                  ? "Buy BUIDL"
                  : "Sell BUIDL"}
              </button>
            )}
          </div>

          {/* ── Footer ───────────────────────────────────────────────────── */}
          <div className="flex items-center justify-center gap-1.5 mt-4">
            <ChainlinkHex className="w-[9px] h-[9px] text-[#375BD2]" />
            <p className="text-[10px] text-[#B0C0CB]">
              NAV updated every 60s by Chainlink · 0.5% slippage protection
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
