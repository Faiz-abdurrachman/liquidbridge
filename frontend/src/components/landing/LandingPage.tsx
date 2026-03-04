"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  ExternalLink,
  TrendingDown,
  AlertTriangle,
  Lock,
  BarChart3,
  Zap,
  Shield,
  CheckCircle2,
} from "lucide-react";
import { usePool } from "@/hooks/usePool";
import { useNAV } from "@/hooks/useNAV";
import { cn } from "@/lib/utils";

// ─── Motion config ────────────────────────────────────────────────────────────

const ease = [0.16, 1, 0.3, 1] as const;

// Scroll-triggered fade-up wrapper
function FadeUp({
  children,
  delay = 0,
  className,
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 32 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.7, ease, delay }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

// ─── Chainlink hex icon ───────────────────────────────────────────────────────

function ChainlinkHex({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" fill="currentColor" className={className} aria-label="Chainlink">
      <path d="M16 0L8 4.62v22.76L16 32l8-4.62V4.62L16 0zm5.54 23.32L16 26.54l-5.54-3.22V8.68L16 5.46l5.54 3.22v14.64z" />
    </svg>
  );
}

// ─── Floating logo with layered glow ─────────────────────────────────────────

function AnimatedLogo() {
  return (
    <div className="relative flex items-center justify-center mb-10">
      {/* Outermost atmospheric halo */}
      <motion.div
        className="absolute rounded-full pointer-events-none"
        style={{
          width: 320,
          height: 320,
          background:
            "radial-gradient(circle, rgba(26,181,176,0.07) 0%, transparent 65%)",
        }}
        animate={{ scale: [1, 1.12, 1], opacity: [0.7, 1, 0.7] }}
        transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
      />
      {/* Mid glow ring */}
      <motion.div
        className="absolute rounded-full pointer-events-none"
        style={{
          width: 180,
          height: 180,
          background:
            "radial-gradient(circle, rgba(26,181,176,0.14) 0%, transparent 65%)",
        }}
        animate={{ scale: [1, 1.08, 1], opacity: [0.8, 1, 0.8] }}
        transition={{ duration: 3.5, repeat: Infinity, ease: "easeInOut", delay: 0.6 }}
      />

      {/* Floating logo container */}
      <motion.div
        animate={{ y: [0, -14, 0] }}
        transition={{ duration: 4.5, repeat: Infinity, ease: "easeInOut" }}
        className="relative z-10"
        style={{ width: 100, height: 100 }}
      >
        {/* Close glow — attached to logo */}
        <motion.div
          className="absolute rounded-full pointer-events-none"
          style={{
            inset: -20,
            background:
              "radial-gradient(circle, rgba(26,181,176,0.22) 0%, transparent 65%)",
            filter: "blur(14px)",
          }}
          animate={{ opacity: [0.5, 1, 0.5] }}
          transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
        />
        <Image
          src="/LogoLiquidBridgeTransparan.png"
          alt="LiquidBridge"
          fill
          className="object-contain relative z-10 drop-shadow-[0_0_18px_rgba(26,181,176,0.5)]"
          priority
        />
      </motion.div>
    </div>
  );
}

// ─── Hero dark stat card ──────────────────────────────────────────────────────

function HeroStat({
  label,
  value,
  sub,
  valueColor = "text-white",
  loading,
}: {
  label: string;
  value: string;
  sub?: string;
  valueColor?: string;
  loading?: boolean;
}) {
  return (
    <div className="bg-white/[0.04] backdrop-blur-sm border border-white/[0.08] rounded-[14px] px-5 py-5 text-center">
      <p className="text-[9px] font-semibold uppercase tracking-[0.1em] text-white/35 mb-3">
        {label}
      </p>
      {loading ? (
        <div className="h-[30px] w-20 mx-auto rounded-[4px] bg-white/[0.06] animate-pulse mb-2" />
      ) : (
        <motion.p
          key={value}
          initial={{ opacity: 0.4, y: 2 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, ease }}
          className={cn(
            "font-mono text-[24px] font-bold tracking-[-0.035em] leading-none mb-1.5",
            valueColor
          )}
        >
          {value}
        </motion.p>
      )}
      {sub && (
        <p className="text-[10px] text-white/25 font-medium">{sub}</p>
      )}
    </div>
  );
}

// ─── SECTION 1: HERO ─────────────────────────────────────────────────────────

function HeroSection() {
  const { poolState, impliedPrice, isLoading } = usePool();
  const { nav, reserveRatio } = useNAV();

  const navPrice = nav ? Number(nav) / 1e6 : 0;
  const marketPrice = impliedPrice ? Number(impliedPrice) / 1e6 : 0;
  const deviation = navPrice > 0 ? ((marketPrice - navPrice) / navPrice) * 100 : 0;
  const reservePct = reserveRatio ? Number(reserveRatio) / 100 : 0;
  const tvl = poolState
    ? Number(poolState.reserveUSDC) / 1e6 + (Number(poolState.reserveRWA) / 1e18) * navPrice
    : 0;

  const tvlStr =
    isLoading || tvl === 0
      ? "—"
      : tvl >= 1_000_000
      ? `$${(tvl / 1_000_000).toFixed(2)}M`
      : `$${tvl.toLocaleString("en-US", { maximumFractionDigits: 0 })}`;

  const resStr = reservePct > 0 ? `${reservePct.toFixed(1)}%` : "—";
  const devStr =
    navPrice > 0
      ? `${deviation >= 0 ? "+" : ""}${deviation.toFixed(3)}%`
      : "—";

  const devAbs = Math.abs(deviation);
  const devColor =
    navPrice > 0
      ? devAbs < 1
        ? "text-[#1AB5B0]"
        : devAbs < 2
        ? "text-amber-400"
        : "text-red-400"
      : "text-white";
  const resColor =
    reservePct > 0
      ? reservePct >= 99
        ? "text-[#1AB5B0]"
        : reservePct >= 97
        ? "text-amber-400"
        : "text-red-400"
      : "text-white";

  return (
    <section className="relative min-h-screen bg-[#070C11] flex flex-col items-center justify-center overflow-hidden px-6 pt-28 pb-20">
      {/* Top teal radial light source */}
      <div
        aria-hidden
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse 75% 45% at 50% 0%, rgba(26,181,176,0.09) 0%, transparent 58%)",
        }}
      />
      {/* Subtle grid texture */}
      <div
        aria-hidden
        className="absolute inset-0 pointer-events-none"
        style={{
          opacity: 0.025,
          backgroundImage:
            "linear-gradient(rgba(255,255,255,1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,1) 1px, transparent 1px)",
          backgroundSize: "72px 72px",
        }}
      />
      {/* Vignette edges */}
      <div
        aria-hidden
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse 100% 100% at 50% 50%, transparent 40%, rgba(7,12,17,0.7) 100%)",
        }}
      />

      {/* Content */}
      <div className="relative max-w-[860px] w-full mx-auto text-center">

        {/* Logo */}
        <motion.div
          initial={{ opacity: 0, scale: 0.85 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.9, ease }}
        >
          <AnimatedLogo />
        </motion.div>

        {/* Status pill */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.15, ease }}
          className="flex justify-center mb-8"
        >
          <div className="inline-flex items-stretch border border-white/[0.1] rounded-[7px] overflow-hidden text-[9.5px] font-semibold uppercase tracking-[0.08em] bg-white/[0.03]">
            <div className="flex items-center gap-2 px-3.5 py-2 border-r border-white/[0.1]">
              <span className="relative flex h-[5px] w-[5px] flex-shrink-0">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#1AB5B0] opacity-70" />
                <span className="relative inline-flex h-[5px] w-[5px] rounded-full bg-[#1AB5B0]" />
              </span>
              <span className="text-white/40">Base Sepolia</span>
            </div>
            <div className="flex items-center gap-1.5 px-3.5 py-2 border-r border-white/[0.1]">
              <ChainlinkHex className="w-[9px] h-[9px] text-[#375BD2] flex-shrink-0" />
              <span className="text-white/40">Chainlink Oracle</span>
            </div>
            <div className="flex items-center px-3.5 py-2">
              <span className="text-white/40">NAV-Anchored AMM</span>
            </div>
          </div>
        </motion.div>

        {/* Headline */}
        <motion.h1
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.75, delay: 0.25, ease }}
          className="font-bold text-white leading-[1.04] tracking-[-0.038em] mb-6"
          style={{ fontSize: "clamp(38px, 6.5vw, 74px)" }}
        >
          Trade Tokenized Securities
          <br />
          <span className="text-[#1AB5B0]">at NAV Precision.</span>
        </motion.h1>

        {/* Sub */}
        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.35, ease }}
          className="text-white/45 max-w-[500px] mx-auto mb-10 leading-[1.74]"
          style={{ fontSize: "clamp(15px, 1.8vw, 18px)" }}
        >
          Every swap is anchored to the asset&apos;s verified Net Asset Value
          via Chainlink oracles, enforced by dynamic fee scaling and on-chain
          circuit breakers.
        </motion.p>

        {/* CTAs */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.45, ease }}
          className="flex items-center justify-center gap-3 mb-[4.5rem] flex-wrap"
        >
          <Link
            href="/app/trade"
            className="inline-flex items-center gap-2 px-7 py-3.5 rounded-[8px] bg-[#1AB5B0] text-white text-[14px] font-semibold tracking-[-0.01em] shadow-[0_0_28px_rgba(26,181,176,0.38),0_2px_8px_rgba(26,181,176,0.2)] hover:bg-[#13928D] hover:shadow-[0_0_40px_rgba(26,181,176,0.5),0_2px_8px_rgba(26,181,176,0.25)] transition-all duration-200 ease-out"
          >
            Launch App
            <ArrowRight size={14} strokeWidth={2.2} />
          </Link>
          <Link
            href="/pool"
            className="inline-flex items-center gap-2 px-7 py-3.5 rounded-[8px] border border-white/[0.14] text-white/60 text-[14px] font-medium hover:border-white/30 hover:text-white hover:bg-white/[0.05] transition-all duration-200 ease-out"
          >
            View Markets
            <ExternalLink size={13} strokeWidth={1.8} />
          </Link>
        </motion.div>

        {/* Live stat row */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.55, ease }}
          className="grid grid-cols-3 gap-3 max-w-[580px] mx-auto"
        >
          <HeroStat
            label="Total Value Locked"
            value={tvlStr}
            sub="Protocol reserves"
            loading={isLoading}
          />
          <HeroStat
            label="Reserve Ratio"
            value={resStr}
            sub="Chainlink PoR"
            valueColor={resColor}
            loading={isLoading}
          />
          <HeroStat
            label="NAV Deviation"
            value={devStr}
            sub="±2% tolerance"
            valueColor={devColor}
            loading={isLoading}
          />
        </motion.div>
      </div>

      {/* Fade into next section */}
      <div
        aria-hidden
        className="absolute bottom-0 inset-x-0 h-28 pointer-events-none"
        style={{
          background: "linear-gradient(to top, #F5F8FA 0%, transparent 100%)",
        }}
      />
    </section>
  );
}

// ─── SECTION 2: TRUST BAR ────────────────────────────────────────────────────

function TrustBar() {
  return (
    <div className="bg-white border-y border-[#D1DCE4]/70 py-5">
      <div className="max-w-[1200px] mx-auto px-6">
        <div className="flex items-center justify-center flex-wrap gap-x-10 gap-y-4">
          <span className="text-[9.5px] font-bold uppercase tracking-[0.12em] text-[#B0C0CB]">
            Secured by
          </span>
          <div className="w-px h-4 bg-[#D1DCE4] hidden sm:block" />
          <div className="flex items-center gap-2">
            <ChainlinkHex className="w-[18px] h-[18px] text-[#375BD2]" />
            <span className="text-[12px] font-semibold text-[#5E7282]">Chainlink Oracle</span>
          </div>
          <div className="w-px h-4 bg-[#D1DCE4] hidden sm:block" />
          <div className="flex items-center gap-2">
            <div className="w-[18px] h-[18px] rounded-full bg-[#0052FF] flex items-center justify-center flex-shrink-0">
              <span className="text-white text-[8px] font-bold leading-none">B</span>
            </div>
            <span className="text-[12px] font-semibold text-[#5E7282]">Base Network</span>
          </div>
          <div className="w-px h-4 bg-[#D1DCE4] hidden sm:block" />
          <div className="flex items-center gap-2">
            <Shield size={16} strokeWidth={1.8} className="text-[#1AB5B0]" />
            <span className="text-[12px] font-semibold text-[#5E7282]">Proof of Reserve</span>
          </div>
          <div className="w-px h-4 bg-[#D1DCE4] hidden sm:block" />
          <div className="flex items-center gap-2">
            <CheckCircle2 size={16} strokeWidth={1.8} className="text-[#0A7A58]" />
            <span className="text-[12px] font-semibold text-[#5E7282]">On-chain Audit</span>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── SECTION 3: WHY AMMs FAIL ────────────────────────────────────────────────

const problems = [
  {
    Icon: TrendingDown,
    title: "Price Discovery Failure",
    body: "Constant-product curves set price from reserve ratios alone. As NAV drifts, market price diverges — creating persistent mispricing arbitrageurs exploit at LP expense.",
  },
  {
    Icon: AlertTriangle,
    title: "Arbitrage Value Drain",
    body: "Uniform fee structures cannot discourage speculative arbitrage. When price diverges, bots extract value from the protocol — pushing effective costs higher for every legitimate trader.",
  },
  {
    Icon: Lock,
    title: "No Compliance Layer",
    body: "Anonymous pools cannot enforce the KYC and AML requirements mandated for securities trading under MiFID II and SEC Rule 15c2-11, making AMM-based tokenized markets legally untenable.",
  },
] as const;

function ProblemSection() {
  return (
    <section className="py-24 md:py-32 bg-[#F5F8FA]">
      <div className="max-w-[1200px] mx-auto px-6">
        <div className="grid lg:grid-cols-[1fr_1.7fr] gap-16 items-start">

          {/* Left — headline */}
          <FadeUp>
            <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#C4273A] mb-5">
              The Problem
            </p>
            <h2
              className="font-bold leading-[1.1] tracking-[-0.028em] text-[#0A1219] mb-5"
              style={{ fontSize: "clamp(26px, 3.2vw, 40px)" }}
            >
              Traditional AMMs were not built for regulated assets.
            </h2>
            <p className="text-[15px] leading-[1.74] text-[#5E7282]">
              General-purpose automated market makers optimize for fungible token
              liquidity. Tokenized securities demand a fundamentally different pricing
              primitive — one that is oracle-anchored, compliance-aware, and
              circuit-protected.
            </p>
          </FadeUp>

          {/* Right — problem cards (stacked) */}
          <div className="space-y-3">
            {problems.map(({ Icon, title, body }, i) => (
              <FadeUp key={title} delay={0.05 + i * 0.08}>
                <div className="bg-white rounded-[14px] border border-[#D1DCE4] p-6 shadow-[0_2px_10px_rgba(10,18,25,0.06)] hover:shadow-[0_4px_18px_rgba(10,18,25,0.09)] hover:-translate-y-[1px] transition-all duration-200">
                  <div className="flex items-start gap-4">
                    <div className="w-9 h-9 rounded-[9px] bg-[#FDEEF0] text-[#C4273A] flex items-center justify-center flex-shrink-0 mt-0.5">
                      <Icon size={17} strokeWidth={1.8} />
                    </div>
                    <div>
                      <h3 className="text-[14px] font-semibold text-[#0A1219] mb-1.5">
                        {title}
                      </h3>
                      <p className="text-[13px] leading-[1.68] text-[#5E7282]">{body}</p>
                    </div>
                  </div>
                </div>
              </FadeUp>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

// ─── SECTION 4: SOLUTION ─────────────────────────────────────────────────────

const solutions = [
  {
    Icon: BarChart3,
    label: "Pricing",
    title: "Oracle-Verified Price Discovery",
    body: "Every swap is priced against live NAV delivered by Chainlink. Market price cannot drift beyond ±2% of oracle NAV — enforced by exponential fee escalation that restores the peg.",
  },
  {
    Icon: Zap,
    label: "Fee Mechanism",
    title: "Dynamic Fee Scaling",
    body: "Base fee of 5 bps at peg. Fee rises sharply as deviation grows — reaching 200 bps at the ±2% boundary. Speculative arbitrage becomes structurally uneconomical before it can damage LP positions.",
  },
  {
    Icon: Shield,
    label: "Risk Management",
    title: "Circuit Breaker & Proof of Reserve",
    body: "Trading halts automatically if reserve ratio falls below 98%. Chainlink Proof of Reserve verifies full asset backing on every epoch — publicly auditable on-chain.",
  },
] as const;

function SolutionSection() {
  return (
    <section className="py-24 md:py-32 bg-white">
      <div className="max-w-[1200px] mx-auto px-6">

        <FadeUp className="text-center mb-16">
          <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#1AB5B0] mb-5">
            The Solution
          </p>
          <h2
            className="font-bold leading-[1.1] tracking-[-0.028em] text-[#0A1219] mb-5 max-w-[560px] mx-auto"
            style={{ fontSize: "clamp(26px, 3.2vw, 40px)" }}
          >
            NAV-anchored infrastructure for institutional-grade trading.
          </h2>
          <p className="text-[15px] leading-[1.74] text-[#5E7282] max-w-[460px] mx-auto">
            A new AMM primitive that replaces constant-product pricing with
            verified oracle data and adaptive fee mechanisms that actively
            defend the peg.
          </p>
        </FadeUp>

        <div className="grid sm:grid-cols-3 gap-5">
          {solutions.map(({ Icon, label, title, body }, i) => (
            <FadeUp key={title} delay={i * 0.1}>
              <div className="bg-gradient-to-b from-white to-[#FAFCFD] rounded-[16px] border border-[#D1DCE4] p-7 shadow-[0_2px_12px_rgba(10,18,25,0.07)] hover:shadow-[0_6px_24px_rgba(10,18,25,0.11)] hover:-translate-y-[2px] transition-all duration-200 h-full">
                <div className="w-11 h-11 rounded-[11px] bg-[#EAF7F3] text-[#1AB5B0] flex items-center justify-center mb-6">
                  <Icon size={18} strokeWidth={1.8} />
                </div>
                <p className="text-[9.5px] font-bold uppercase tracking-[0.1em] text-[#1AB5B0] mb-2.5">
                  {label}
                </p>
                <h3 className="text-[15px] font-semibold text-[#0A1219] mb-3">{title}</h3>
                <p className="text-[13px] leading-[1.68] text-[#5E7282]">{body}</p>
              </div>
            </FadeUp>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── SECTION 5: HOW IT WORKS ─────────────────────────────────────────────────

const steps = [
  {
    n: "01",
    title: "Oracle NAV Feed",
    body: "Chainlink delivers verified Net Asset Value on every block from a decentralized oracle network.",
  },
  {
    n: "02",
    title: "Price Boundary",
    body: "The AMM enforces a ±2% tolerance band around NAV. Swaps outside trigger fee escalation.",
  },
  {
    n: "03",
    title: "Dynamic Fee",
    body: "Fee calculated at 5–200 bps based on current deviation from oracle NAV at trade time.",
  },
  {
    n: "04",
    title: "Trade Executes",
    body: "Swap settles against the NAV-anchored curve. Minimum output enforced via slippage guard.",
  },
  {
    n: "05",
    title: "Reserve Verified",
    body: "Chainlink Proof of Reserve confirms full asset backing post-trade on every epoch.",
  },
] as const;

function HowItWorksSection() {
  return (
    <section className="py-24 md:py-32 bg-[#F5F8FA]">
      <div className="max-w-[1200px] mx-auto px-6">

        <FadeUp className="text-center mb-[4.5rem]">
          <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#8498A6] mb-5">
            How It Works
          </p>
          <h2
            className="font-bold leading-[1.1] tracking-[-0.028em] text-[#0A1219]"
            style={{ fontSize: "clamp(26px, 3.2vw, 40px)" }}
          >
            Five steps. Fully on-chain.
          </h2>
        </FadeUp>

        <div className="relative">
          {/* Connector line — desktop only */}
          <div className="hidden lg:block absolute top-7 left-[9%] right-[9%] h-px bg-[#D1DCE4]" />

          <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-8 lg:gap-6">
            {steps.map(({ n, title, body }, i) => (
              <FadeUp key={n} delay={i * 0.08}>
                <div className="flex flex-col items-center text-center">
                  {/* Step bubble */}
                  <div className="relative z-10 w-14 h-14 rounded-full bg-white border-2 border-[#D1DCE4] flex items-center justify-center mb-5 shadow-[0_2px_10px_rgba(10,18,25,0.08)]">
                    <span className="font-mono text-[11px] font-bold text-[#1AB5B0] tracking-wide">
                      {n}
                    </span>
                  </div>
                  <h3 className="text-[13px] font-semibold text-[#0A1219] mb-2 leading-tight">
                    {title}
                  </h3>
                  <p className="text-[12px] leading-[1.68] text-[#5E7282]">{body}</p>
                </div>
              </FadeUp>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

// ─── SECTION 6: INSTITUTIONAL TRANSPARENCY (dark) ────────────────────────────

const protocolParams = [
  { label: "Oracle Source", value: "Chainlink DON" },
  { label: "Update Frequency", value: "Every block" },
  { label: "Tolerance Band", value: "±2%" },
  { label: "Circuit Breaker", value: "< 98% ratio" },
  { label: "Fee Range", value: "5–200 bps" },
  { label: "Network", value: "Base Sepolia" },
] as const;

function TransparencySection() {
  const { reserveRatio, isStale } = useNAV();
  const reservePct = reserveRatio ? Number(reserveRatio) / 100 : 0;

  const resVariant =
    reservePct >= 99 ? "healthy" : reservePct >= 97 ? "warning" : "danger";
  const resFillColor =
    resVariant === "healthy"
      ? "#1AB5B0"
      : resVariant === "warning"
      ? "#C47F0F"
      : "#C4273A";
  const resTextColor =
    resVariant === "healthy"
      ? "text-[#1AB5B0]"
      : resVariant === "warning"
      ? "text-amber-400"
      : "text-red-400";
  const resLabel =
    resVariant === "healthy"
      ? "Healthy"
      : resVariant === "warning"
      ? "Monitor"
      : "Critical";

  return (
    <section className="py-24 md:py-32 bg-[#070C11] relative overflow-hidden">
      {/* Radial tint */}
      <div
        aria-hidden
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse 80% 60% at 50% 50%, rgba(26,181,176,0.04) 0%, transparent 65%)",
        }}
      />
      {/* Grid */}
      <div
        aria-hidden
        className="absolute inset-0 pointer-events-none"
        style={{
          opacity: 0.02,
          backgroundImage:
            "linear-gradient(rgba(255,255,255,1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,1) 1px, transparent 1px)",
          backgroundSize: "72px 72px",
        }}
      />

      <div className="relative max-w-[1200px] mx-auto px-6">
        <div className="grid lg:grid-cols-2 gap-16 items-center">

          {/* Left — copy */}
          <FadeUp>
            <div className="flex items-center gap-3 mb-7">
              <ChainlinkHex className="w-6 h-6 text-[#375BD2]" />
              <span className="text-[10px] font-bold uppercase tracking-[0.1em] text-[#375BD2]">
                Institutional Transparency
              </span>
            </div>
            <h2
              className="font-bold leading-[1.1] tracking-[-0.028em] text-white mb-5"
              style={{ fontSize: "clamp(26px, 3.2vw, 40px)" }}
            >
              Every position.
              <br />
              Every reserve.
              <br />
              <span className="text-[#1AB5B0]">Verified on-chain.</span>
            </h2>
            <p className="text-[15px] leading-[1.74] text-white/45 mb-8">
              LiquidBridge integrates Chainlink Proof of Reserve to provide
              continuous, cryptographically-verified confirmation that every
              tokenized unit is fully backed by the underlying security —
              published on-chain every epoch and auditable by anyone.
            </p>

            {/* Live reserve meter */}
            <div className="bg-white/[0.04] border border-white/[0.08] rounded-[14px] p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <ChainlinkHex className="w-[10px] h-[10px] text-[#375BD2]" />
                  <span className="text-[10px] text-white/35 uppercase tracking-[0.08em] font-semibold">
                    Live Reserve Ratio
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className={cn("text-[11px] font-semibold", resTextColor)}>
                    {resLabel}
                  </span>
                  {isStale && (
                    <span className="text-[9px] text-amber-400 font-medium">⚠ Stale</span>
                  )}
                </div>
              </div>
              <div className="flex items-end justify-between mb-4">
                <span
                  className={cn(
                    "font-mono text-[32px] font-bold tracking-[-0.035em] leading-none",
                    reservePct > 0 ? resTextColor : "text-white/30"
                  )}
                >
                  {reservePct > 0 ? `${reservePct.toFixed(1)}%` : "—"}
                </span>
                <span className="text-[11px] text-white/25 font-medium">Target ≥ 99%</span>
              </div>
              <div className="w-full h-[6px] bg-white/[0.08] rounded-full overflow-hidden">
                <motion.div
                  className="h-full rounded-full"
                  style={{ backgroundColor: resFillColor }}
                  initial={{ width: 0 }}
                  whileInView={{ width: `${Math.min(reservePct, 100)}%` }}
                  viewport={{ once: true }}
                  transition={{ duration: 1.4, ease: [0.16, 1, 0.3, 1], delay: 0.2 }}
                />
              </div>
            </div>
          </FadeUp>

          {/* Right — parameter grid */}
          <FadeUp delay={0.15}>
            <div className="bg-white/[0.04] border border-white/[0.08] rounded-[16px] overflow-hidden">
              <div className="px-6 py-4 border-b border-white/[0.07]">
                <p className="text-[10px] font-bold uppercase tracking-[0.1em] text-white/25">
                  Protocol Parameters
                </p>
              </div>
              <div className="divide-y divide-white/[0.05]">
                {protocolParams.map(({ label, value }) => (
                  <div
                    key={label}
                    className="flex items-center justify-between px-6 py-4 hover:bg-white/[0.02] transition-colors duration-150"
                  >
                    <span className="text-[13px] text-white/35">{label}</span>
                    <span className="font-mono text-[13px] font-medium text-white/75">
                      {value}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </FadeUp>
        </div>
      </div>
    </section>
  );
}

// ─── SECTION 7: FINAL CTA ────────────────────────────────────────────────────

function CTASection() {
  return (
    <section className="py-28 md:py-36 bg-[#070C11] border-t border-white/[0.05] relative overflow-hidden">
      {/* Bottom radial lift */}
      <div
        aria-hidden
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse 55% 55% at 50% 110%, rgba(26,181,176,0.07) 0%, transparent 60%)",
        }}
      />

      <FadeUp className="relative max-w-[560px] mx-auto px-6 text-center">
        <div className="inline-flex items-center gap-2 text-[9.5px] font-bold uppercase tracking-[0.12em] text-white/25 mb-8">
          <span className="relative flex h-[5px] w-[5px]">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#1AB5B0] opacity-70" />
            <span className="relative inline-flex h-[5px] w-[5px] rounded-full bg-[#1AB5B0]" />
          </span>
          Live on Base Sepolia
        </div>

        <h2
          className="font-bold leading-[1.04] tracking-[-0.038em] text-white mb-5"
          style={{ fontSize: "clamp(32px, 5vw, 58px)" }}
        >
          Trade at NAV precision.
        </h2>
        <p className="text-[15px] leading-[1.74] text-white/40 mb-10">
          Connect your wallet and trade mBUILD against USDC at oracle-verified
          prices with Chainlink Proof of Reserve protecting every position.
        </p>

        <Link
          href="/app/trade"
          className="inline-flex items-center gap-2.5 px-8 py-4 rounded-[8px] bg-[#1AB5B0] text-white text-[15px] font-semibold tracking-[-0.01em] shadow-[0_0_40px_rgba(26,181,176,0.32),0_2px_8px_rgba(26,181,176,0.18)] hover:bg-[#13928D] hover:shadow-[0_0_55px_rgba(26,181,176,0.45),0_2px_8px_rgba(26,181,176,0.22)] transition-all duration-200 ease-out"
        >
          Launch App
          <ArrowRight size={16} strokeWidth={2.2} />
        </Link>
      </FadeUp>
    </section>
  );
}

// ─── FOOTER ───────────────────────────────────────────────────────────────────

function Footer() {
  return (
    <footer className="bg-[#070C11] border-t border-white/[0.05] py-8">
      <div className="max-w-[1200px] mx-auto px-6 flex items-center justify-between flex-wrap gap-4">
        <div className="flex items-center gap-2.5">
          <Image
            src="/LogoLiquidBridgeTransparan.png"
            alt="LiquidBridge"
            width={22}
            height={22}
            className="object-contain"
          />
          <span className="text-[13px] font-semibold text-white/35">
            liquid<span className="text-[#1AB5B0]">bridge</span>
          </span>
          <span className="text-[11px] text-white/15 ml-0.5">· Base Sepolia Testnet</span>
        </div>
        <div className="flex items-center gap-1.5">
          <ChainlinkHex className="w-[10px] h-[10px] text-[#375BD2]" />
          <span className="text-[11px] text-white/25">Chainlink Verified</span>
        </div>
      </div>
    </footer>
  );
}

// ─── MAIN EXPORT ──────────────────────────────────────────────────────────────

export function LandingPage() {
  return (
    // -mx-4 -mt-8 cancels layout.tsx main's px-4 py-8 so sections go full-width
    <div className="-mx-4 -mt-8">
      <HeroSection />
      <TrustBar />
      <ProblemSection />
      <SolutionSection />
      <HowItWorksSection />
      <TransparencySection />
      <CTASection />
      <Footer />
    </div>
  );
}
