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

// ─── Constants ────────────────────────────────────────────────────────────────

const DARK = "#07080F";
const DARK_ALT = "#0C0F1C";
const ease = [0.16, 1, 0.3, 1] as const;

// ─── Scroll-triggered fade wrapper ───────────────────────────────────────────

function Reveal({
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
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-50px" }}
      transition={{ duration: 0.65, ease, delay }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

// ─── Chainlink hex icon ───────────────────────────────────────────────────────

function ChainlinkHex({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" fill="currentColor" className={className} aria-hidden>
      <path d="M16 0L8 4.62v22.76L16 32l8-4.62V4.62L16 0zm5.54 23.32L16 26.54l-5.54-3.22V8.68L16 5.46l5.54 3.22v14.64z" />
    </svg>
  );
}

// ─── Animated floating logo ───────────────────────────────────────────────────

function FloatingLogo() {
  return (
    <div className="relative w-[260px] h-[260px] flex items-center justify-center">
      {/* Outermost atmospheric halo */}
      <motion.div
        className="absolute rounded-full"
        style={{
          width: 260,
          height: 260,
          background: "radial-gradient(circle, rgba(26,181,176,0.06) 0%, transparent 65%)",
        }}
        animate={{ scale: [1, 1.12, 1] }}
        transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
      />
      {/* Mid glow ring */}
      <motion.div
        className="absolute rounded-full"
        style={{
          width: 168,
          height: 168,
          background: "radial-gradient(circle, rgba(26,181,176,0.1) 0%, transparent 65%)",
        }}
        animate={{ scale: [1, 1.08, 1], opacity: [0.6, 1, 0.6] }}
        transition={{ duration: 4, repeat: Infinity, ease: "easeInOut", delay: 0.8 }}
      />
      {/* Floating logo */}
      <motion.div
        animate={{ y: [0, -14, 0] }}
        transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
        className="relative w-[130px] h-[130px] z-10"
      >
        {/* Inner soft glow */}
        <motion.div
          className="absolute rounded-full"
          style={{
            inset: -20,
            background: "radial-gradient(circle, rgba(26,181,176,0.22) 0%, transparent 65%)",
            filter: "blur(18px)",
          }}
          animate={{ opacity: [0.35, 0.9, 0.35] }}
          transition={{ duration: 3.5, repeat: Infinity, ease: "easeInOut" }}
        />
        <Image
          src="/LogoLiquidBridgeTransparan.png"
          alt="LiquidBridge"
          fill
          priority
          className="object-contain relative z-10 drop-shadow-[0_0_22px_rgba(26,181,176,0.45)]"
        />
      </motion.div>
    </div>
  );
}

// ─── Hero stat card (glass) ───────────────────────────────────────────────────

function StatCard({
  label,
  value,
  hint,
  valueClass = "text-white",
  loading,
}: {
  label: string;
  value: string;
  hint?: string;
  valueClass?: string;
  loading?: boolean;
}) {
  return (
    <motion.div
      whileHover={{ y: -4, transition: { duration: 0.18 } }}
      className="relative rounded-2xl bg-white/[0.04] border border-white/[0.09] backdrop-blur-md px-7 py-7 overflow-hidden group cursor-default"
    >
      {/* Hover glow layer */}
      <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 bg-gradient-to-br from-[#1AB5B0]/[0.06] to-transparent rounded-2xl pointer-events-none" />
      {/* Subtle top accent line */}
      <div className="absolute top-0 inset-x-6 h-px bg-gradient-to-r from-transparent via-white/[0.08] to-transparent" />
      <div className="relative z-10">
        <p className="text-[9.5px] font-bold uppercase tracking-[0.15em] text-white/25 mb-4">{label}</p>
        {loading ? (
          <div className="h-10 w-28 rounded-lg bg-white/[0.06] animate-pulse mb-3" />
        ) : (
          <motion.p
            key={value}
            initial={{ opacity: 0.3, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className={cn("font-mono font-bold tracking-[-0.042em] leading-none mb-3", valueClass)}
            style={{ fontSize: "clamp(26px, 3vw, 38px)" }}
          >
            {value}
          </motion.p>
        )}
        {hint && <p className="text-[10.5px] text-white/22 font-medium">{hint}</p>}
      </div>
    </motion.div>
  );
}

// ─── SECTION 1: HERO ─────────────────────────────────────────────────────────

function HeroSection() {
  const { poolState, impliedPrice, isLoading } = usePool();
  const { nav, reserveRatio } = useNAV();

  const navPrice  = nav ? Number(nav) / 1e6 : 0;
  const mktPrice  = impliedPrice ? Number(impliedPrice) / 1e6 : 0;
  const deviation = navPrice > 0 ? ((mktPrice - navPrice) / navPrice) * 100 : 0;
  const resPct    = reserveRatio ? Number(reserveRatio) / 100 : 0;
  const tvl       = poolState
    ? Number(poolState.reserveUSDC) / 1e6 + (Number(poolState.reserveRWA) / 1e18) * navPrice
    : 0;

  const tvlStr = isLoading || tvl === 0 ? "—"
    : tvl >= 1e6 ? `$${(tvl / 1e6).toFixed(2)}M`
    : `$${tvl.toLocaleString("en-US", { maximumFractionDigits: 0 })}`;

  const resStr = resPct > 0 ? `${resPct.toFixed(1)}%` : "—";
  const devStr = navPrice > 0 ? `${deviation >= 0 ? "+" : ""}${deviation.toFixed(3)}%` : "—";
  const devAbs = Math.abs(deviation);

  const devClass = navPrice > 0
    ? devAbs < 1 ? "text-[#1AB5B0]" : devAbs < 2 ? "text-amber-400" : "text-red-400"
    : "text-white";
  const resClass = resPct > 0
    ? resPct >= 99 ? "text-[#1AB5B0]" : resPct >= 97 ? "text-amber-400" : "text-red-400"
    : "text-white";

  return (
    <section className="relative overflow-hidden" style={{ backgroundColor: DARK }}>
      {/* ── Layered background ─────────────────────────────────────── */}
      <div className="absolute inset-0 pointer-events-none">
        {/* Teal radial source — top center */}
        <div style={{
          position: "absolute", inset: 0,
          background: "radial-gradient(ellipse 72% 52% at 50% -2%, rgba(26,181,176,0.09) 0%, transparent 62%)",
        }} />
        {/* Very faint grid */}
        <div style={{
          position: "absolute", inset: 0, opacity: 0.022,
          backgroundImage:
            "linear-gradient(rgba(255,255,255,1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,1) 1px, transparent 1px)",
          backgroundSize: "60px 60px",
        }} />
        {/* Edge vignette */}
        <div style={{
          position: "absolute", inset: 0,
          background: "radial-gradient(ellipse 110% 110% at 50% 50%, transparent 36%, #07080F 88%)",
        }} />
      </div>

      {/* Teal accent line at very top */}
      <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-[#1AB5B0]/35 to-transparent" />

      <div className="relative max-w-7xl mx-auto px-6 pt-28 pb-20">

        {/* Animated logo */}
        <motion.div
          className="flex justify-center mb-6"
          initial={{ opacity: 0, scale: 0.82, y: 16 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.95, ease: [0.16, 1, 0.3, 1] }}
        >
          <FloatingLogo />
        </motion.div>

        {/* Live status pill */}
        <motion.div
          className="flex justify-center mb-8"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.2, ease }}
        >
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-[#1AB5B0]/25 bg-[#1AB5B0]/[0.08] text-[11px] font-semibold text-[#1AB5B0] tracking-[-0.01em]">
            <span className="relative flex h-1.5 w-1.5 flex-shrink-0">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#1AB5B0] opacity-75" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-[#1AB5B0]" />
            </span>
            Live on Base Sepolia
          </div>
        </motion.div>

        {/* Headline */}
        <motion.h1
          className="text-center font-bold text-white tracking-[-0.042em] leading-[1.02] mb-6"
          style={{ fontSize: "clamp(40px, 6.5vw, 84px)" }}
          initial={{ opacity: 0, y: 22 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.75, delay: 0.28, ease }}
        >
          Trade Tokenized Securities
          <br />
          <span className="text-[#1AB5B0]">at NAV Precision.</span>
        </motion.h1>

        {/* Subtext */}
        <motion.p
          className="text-center text-white/40 max-w-[490px] mx-auto mb-11 leading-[1.74]"
          style={{ fontSize: "clamp(15px, 1.5vw, 17px)" }}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 0.36, ease }}
        >
          Every swap anchored to verified Net Asset Value via Chainlink oracles.
          Dynamic fees and circuit breakers protect every position, every time.
        </motion.p>

        {/* CTA row */}
        <motion.div
          className="flex items-center justify-center gap-3 mb-20 flex-wrap"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.44, ease }}
        >
          <Link
            href="/app/trade"
            className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-xl bg-[#1AB5B0] text-white text-[14px] font-semibold tracking-tight shadow-[0_0_28px_rgba(26,181,176,0.38),0_2px_8px_rgba(0,0,0,0.3)] hover:bg-[#13928D] hover:shadow-[0_0_44px_rgba(26,181,176,0.52)] transition-all duration-200"
          >
            Launch App
            <ArrowRight size={14} strokeWidth={2.2} />
          </Link>
          <Link
            href="/pool"
            className="inline-flex items-center gap-2 px-7 py-3.5 rounded-xl border border-white/[0.14] text-white/55 text-[14px] font-medium hover:border-white/28 hover:text-white hover:bg-white/[0.05] transition-all duration-200"
          >
            View Markets
            <ExternalLink size={13} strokeWidth={1.8} />
          </Link>
        </motion.div>

        {/* Live protocol stats */}
        <motion.div
          className="grid sm:grid-cols-3 gap-4 max-w-[920px] mx-auto"
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.52, ease }}
        >
          <StatCard
            label="Total Value Locked"
            value={tvlStr}
            hint="Protocol reserves · live"
            loading={isLoading}
          />
          <StatCard
            label="Reserve Ratio"
            value={resStr}
            hint="Chainlink Proof of Reserve"
            valueClass={resClass}
            loading={isLoading}
          />
          <StatCard
            label="NAV Deviation"
            value={devStr}
            hint="Oracle tolerance ±2%"
            valueClass={devClass}
            loading={isLoading}
          />
        </motion.div>
      </div>

      {/* Bottom gradient transition */}
      <div
        className="absolute bottom-0 inset-x-0 h-24 pointer-events-none"
        style={{ background: `linear-gradient(to top, ${DARK}, transparent)` }}
      />
    </section>
  );
}

// ─── SECTION 2: TRUSTED INFRASTRUCTURE ───────────────────────────────────────

function TrustSection() {
  const items = [
    {
      node: <ChainlinkHex className="w-[18px] h-[18px] text-[#375BD2] flex-shrink-0" />,
      label: "Chainlink Data Feeds",
    },
    {
      node: <ChainlinkHex className="w-[18px] h-[18px] text-[#375BD2] flex-shrink-0" />,
      label: "Chainlink Proof of Reserve",
    },
    {
      node: (
        <div className="w-[18px] h-[18px] rounded-full bg-[#0052FF] flex items-center justify-center flex-shrink-0">
          <span className="text-white text-[7px] font-bold leading-none">B</span>
        </div>
      ),
      label: "Base Network",
    },
    {
      node: <Shield size={16} strokeWidth={1.8} className="text-[#1AB5B0] flex-shrink-0" />,
      label: "Proof of Reserve",
    },
    {
      node: <CheckCircle2 size={16} strokeWidth={1.8} className="text-[#0A7A58] flex-shrink-0" />,
      label: "On-chain Verified",
    },
  ] as const;

  return (
    <section style={{ backgroundColor: DARK }} className="border-t border-white/[0.05]">
      <div className="max-w-7xl mx-auto px-6 py-6">
        <div className="flex flex-wrap items-center justify-center gap-x-10 gap-y-4">
          <span className="text-[9.5px] font-bold uppercase tracking-[0.18em] text-white/18">
            Powered by
          </span>
          {items.map(({ node, label }, i) => (
            <div key={i} className="flex items-center gap-2.5">
              {node}
              <span className="text-[12px] font-medium text-white/38">{label}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── SECTION 3: WHY AMMS FAIL (editorial split — Lido-style) ─────────────────

const PROBLEMS = [
  {
    Icon: TrendingDown,
    title: "Price Discovery Failure",
    body: "Constant-product curves price assets from reserve ratios alone. As NAV drifts, market price diverges — creating persistent mispricing that arbitrageurs exploit at LP expense.",
  },
  {
    Icon: AlertTriangle,
    title: "Arbitrage Value Drain",
    body: "Flat fee structures cannot discourage speculative arbitrage. When price diverges, bots extract value systematically — raising effective costs for every legitimate participant.",
  },
  {
    Icon: Lock,
    title: "No Compliance Layer",
    body: "Anonymous pools cannot enforce the KYC and AML requirements mandated under MiFID II and SEC Rule 15c2-11 for securities trading, making them legally untenable for regulated assets.",
  },
] as const;

function ProblemSection() {
  return (
    <section
      className="py-28 md:py-36 border-t border-white/[0.05]"
      style={{ backgroundColor: DARK }}
    >
      <div className="max-w-7xl mx-auto px-6">
        <div className="grid lg:grid-cols-[2fr_3fr] gap-16 lg:gap-24 items-start">

          {/* Left — large editorial typographic statement */}
          <Reveal>
            <p className="text-[9.5px] font-bold uppercase tracking-[0.18em] text-white/22 mb-8">
              The Problem
            </p>
            <h2
              className="font-bold text-white leading-[0.96] tracking-[-0.042em]"
              style={{ fontSize: "clamp(44px, 5.5vw, 72px)" }}
            >
              Why
              <br />
              Traditional
              <br />
              <span className="text-white/20">AMMs</span>
              <br />
              Fail.
            </h2>
          </Reveal>

          {/* Right — intro paragraph + problem cards */}
          <div>
            <Reveal>
              <p className="text-[15px] leading-[1.76] text-white/40 mb-10 max-w-[540px]">
                General-purpose automated market makers optimize for fungible commodity
                liquidity. When applied to tokenized securities, three structural failures
                emerge that erode LP returns, drain protocol value, and expose participants
                to regulatory risk.
              </p>
            </Reveal>

            <div className="space-y-3">
              {PROBLEMS.map(({ Icon, title, body }, i) => (
                <Reveal key={title} delay={0.06 + i * 0.08}>
                  <div className="flex items-start gap-5 p-6 rounded-2xl bg-white/[0.03] border border-white/[0.07] hover:bg-white/[0.05] hover:border-white/[0.1] transition-all duration-250 group">
                    <div className="w-9 h-9 rounded-[10px] bg-[#C4273A]/[0.12] text-[#C4273A] flex items-center justify-center flex-shrink-0 mt-0.5 group-hover:bg-[#C4273A]/[0.18] transition-colors duration-200">
                      <Icon size={17} strokeWidth={1.8} />
                    </div>
                    <div>
                      <h3 className="text-[14px] font-semibold text-white/85 mb-2 leading-snug">
                        {title}
                      </h3>
                      <p className="text-[13px] leading-[1.68] text-white/38">{body}</p>
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

// ─── SECTION 4: SOLUTION ─────────────────────────────────────────────────────

const SOLUTIONS = [
  {
    Icon: BarChart3,
    label: "Pricing",
    title: "Oracle-Verified Price Discovery",
    body: "Every swap priced against live NAV from Chainlink. Market price bounded to ±2% of oracle NAV — enforced by exponential fee escalation that restores the peg.",
  },
  {
    Icon: Zap,
    label: "Fee Mechanism",
    title: "Dynamic Fee Scaling",
    body: "Base fee of 5 bps at peg. Rises sharply to 200 bps at the ±2% boundary. Speculative arbitrage becomes structurally uneconomical before it can damage LP positions.",
  },
  {
    Icon: Shield,
    label: "Risk Management",
    title: "Circuit Breaker & Proof of Reserve",
    body: "Trading halts if reserve ratio falls below 98%. Chainlink Proof of Reserve verifies full asset backing every epoch — publicly auditable on-chain.",
  },
] as const;

function SolutionSection() {
  return (
    <section
      className="py-28 md:py-36 border-t border-white/[0.05]"
      style={{ backgroundColor: DARK_ALT }}
    >
      <div className="max-w-7xl mx-auto px-6">

        <Reveal className="text-center mb-16">
          <p className="text-[9.5px] font-bold uppercase tracking-[0.18em] text-[#1AB5B0] mb-6">
            The Solution
          </p>
          <h2
            className="font-bold text-white tracking-[-0.036em] leading-[1.08] mb-5 max-w-[580px] mx-auto"
            style={{ fontSize: "clamp(30px, 3.5vw, 48px)" }}
          >
            NAV-anchored infrastructure for institutional-grade trading.
          </h2>
          <p className="text-[15px] leading-[1.74] text-white/38 max-w-[440px] mx-auto">
            A new AMM primitive that replaces constant-product pricing with verified oracle
            data and adaptive fee mechanisms that actively defend the peg.
          </p>
        </Reveal>

        <div className="grid sm:grid-cols-3 gap-5">
          {SOLUTIONS.map(({ Icon, label, title, body }, i) => (
            <Reveal key={title} delay={i * 0.09}>
              <div className="relative rounded-2xl bg-white/[0.04] border border-white/[0.08] p-8 hover:bg-white/[0.06] hover:border-white/[0.13] transition-all duration-250 group h-full overflow-hidden">
                {/* Teal top accent */}
                <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-[#1AB5B0]/30 to-transparent" />
                <div className="w-10 h-10 rounded-[11px] bg-[#1AB5B0]/[0.1] text-[#1AB5B0] flex items-center justify-center mb-6 group-hover:bg-[#1AB5B0]/[0.16] transition-colors duration-200">
                  <Icon size={18} strokeWidth={1.8} />
                </div>
                <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-[#1AB5B0] mb-3">{label}</p>
                <h3 className="text-[15px] font-semibold text-white/88 mb-3 leading-snug">{title}</h3>
                <p className="text-[13px] leading-[1.68] text-white/38">{body}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── SECTION 5: HOW IT WORKS ─────────────────────────────────────────────────

const STEPS = [
  {
    n: "01",
    title: "Oracle NAV Feed",
    body: "Chainlink delivers verified Net Asset Value on every block from a decentralized oracle network.",
  },
  {
    n: "02",
    title: "Price Boundary",
    body: "The AMM enforces a ±2% tolerance band. Swaps outside trigger exponential fee escalation.",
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
    body: "Chainlink PoR confirms full asset backing post-trade. Circuit breaker halts if ratio falls below 98%.",
  },
] as const;

function HowItWorksSection() {
  return (
    <section
      className="py-28 md:py-36 border-t border-white/[0.05]"
      style={{ backgroundColor: DARK }}
    >
      <div className="max-w-7xl mx-auto px-6">

        <Reveal className="text-center mb-20">
          <p className="text-[9.5px] font-bold uppercase tracking-[0.18em] text-white/22 mb-6">
            How It Works
          </p>
          <h2
            className="font-bold text-white tracking-[-0.036em] leading-[1.08]"
            style={{ fontSize: "clamp(30px, 3.5vw, 48px)" }}
          >
            Five steps. Fully on-chain.
          </h2>
        </Reveal>

        <div className="relative">
          {/* Connector line — desktop, runs through center of step circles */}
          <div
            className="hidden lg:block absolute pointer-events-none"
            style={{
              top: 27,
              left: "calc(10% + 28px)",
              right: "calc(10% + 28px)",
              height: 1,
              background:
                "linear-gradient(90deg, rgba(26,181,176,0.15) 0%, rgba(26,181,176,0.4) 50%, rgba(26,181,176,0.15) 100%)",
            }}
          />

          <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-10 lg:gap-6">
            {STEPS.map(({ n, title, body }, i) => (
              <Reveal key={n} delay={i * 0.07}>
                <div className="flex flex-col items-center text-center">
                  {/* Step bubble */}
                  <div className="relative z-10 w-14 h-14 rounded-full bg-[#07080F] border-2 border-[#1AB5B0]/30 flex items-center justify-center mb-5 shadow-[0_0_16px_rgba(26,181,176,0.12)]">
                    <span className="font-mono text-[11px] font-bold text-[#1AB5B0] tracking-wider">{n}</span>
                  </div>
                  <h3 className="text-[13px] font-semibold text-white/78 mb-2.5 leading-snug">{title}</h3>
                  <p className="text-[12px] leading-[1.7] text-white/35">{body}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

// ─── SECTION 6: INSTITUTIONAL TRANSPARENCY ───────────────────────────────────

const PARAMS = [
  { label: "Oracle Source",      value: "Chainlink DON"      },
  { label: "Update Frequency",   value: "Every block"        },
  { label: "Tolerance Band",     value: "±2%"                },
  { label: "Circuit Breaker",    value: "< 98% ratio"        },
  { label: "Fee Range",          value: "5–200 bps"          },
  { label: "Network",            value: "Base Sepolia"       },
] as const;

function TransparencySection() {
  const { reserveRatio, isStale } = useNAV();
  const resPct = reserveRatio ? Number(reserveRatio) / 100 : 0;

  const variant  = resPct >= 99 ? "healthy" : resPct >= 97 ? "warning" : "danger";
  const fillColor = variant === "healthy" ? "#1AB5B0" : variant === "warning" ? "#C47F0F" : "#C4273A";
  const textClass = variant === "healthy" ? "text-[#1AB5B0]" : variant === "warning" ? "text-amber-400" : "text-red-400";
  const statusLabel = variant === "healthy" ? "Healthy" : variant === "warning" ? "Monitor" : "Critical";

  return (
    <section
      className="py-28 md:py-36 border-t border-white/[0.05] relative overflow-hidden"
      style={{ backgroundColor: DARK_ALT }}
    >
      {/* Soft radial tint */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse 70% 55% at 50% 50%, rgba(26,181,176,0.03) 0%, transparent 65%)",
        }}
      />

      <div className="relative max-w-7xl mx-auto px-6">
        <div className="grid lg:grid-cols-2 gap-16 lg:gap-24 items-center">

          {/* Left — copy + live reserve meter */}
          <Reveal>
            <div className="flex items-center gap-3 mb-8">
              <ChainlinkHex className="w-6 h-6 text-[#375BD2]" />
              <span className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#375BD2]">
                Institutional Transparency
              </span>
            </div>
            <h2
              className="font-bold text-white tracking-[-0.036em] leading-[1.08] mb-6"
              style={{ fontSize: "clamp(28px, 3.2vw, 44px)" }}
            >
              Every position.
              <br />
              Every reserve.
              <br />
              <span className="text-[#1AB5B0]">Verified on-chain.</span>
            </h2>
            <p className="text-[15px] leading-[1.74] text-white/38 mb-9 max-w-[460px]">
              Chainlink Proof of Reserve provides continuous, cryptographically-verified
              confirmation that every tokenized unit is fully backed by the underlying
              security — published on-chain and auditable by anyone.
            </p>

            {/* Live reserve ratio card */}
            <div className="rounded-2xl bg-white/[0.04] border border-white/[0.08] p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <ChainlinkHex className="w-[10px] h-[10px] text-[#375BD2]" />
                  <span className="text-[10px] text-white/30 uppercase tracking-[0.1em] font-bold">
                    Live Reserve Ratio
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className={cn("text-[11px] font-semibold", textClass)}>{statusLabel}</span>
                  {isStale && <span className="text-[9.5px] text-amber-400 font-medium">⚠ Stale</span>}
                </div>
              </div>
              <div className="flex items-end justify-between mb-4">
                <span
                  className={cn("font-mono font-bold tracking-[-0.04em] leading-none", resPct > 0 ? textClass : "text-white/25")}
                  style={{ fontSize: "clamp(28px, 3.5vw, 38px)" }}
                >
                  {resPct > 0 ? `${resPct.toFixed(1)}%` : "—"}
                </span>
                <span className="text-[11px] text-white/22 font-medium">Target ≥ 99%</span>
              </div>
              <div className="w-full h-1.5 bg-white/[0.07] rounded-full overflow-hidden">
                <motion.div
                  className="h-full rounded-full"
                  style={{ backgroundColor: fillColor }}
                  initial={{ width: 0 }}
                  whileInView={{ width: `${Math.min(resPct, 100)}%` }}
                  viewport={{ once: true }}
                  transition={{ duration: 1.4, ease: [0.16, 1, 0.3, 1], delay: 0.2 }}
                />
              </div>
            </div>
          </Reveal>

          {/* Right — protocol parameters table */}
          <Reveal delay={0.12}>
            <div className="rounded-2xl bg-white/[0.04] border border-white/[0.08] overflow-hidden">
              <div className="px-6 py-4 border-b border-white/[0.06]">
                <p className="text-[9.5px] font-bold uppercase tracking-[0.16em] text-white/22">
                  Protocol Parameters
                </p>
              </div>
              <div className="divide-y divide-white/[0.05]">
                {PARAMS.map(({ label, value }) => (
                  <div
                    key={label}
                    className="flex items-center justify-between px-6 py-4 hover:bg-white/[0.02] transition-colors duration-150"
                  >
                    <span className="text-[13px] text-white/32">{label}</span>
                    <span className="font-mono text-[13px] font-medium text-white/72">{value}</span>
                  </div>
                ))}
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

// ─── SECTION 7: FINAL CTA ────────────────────────────────────────────────────

function CTASection() {
  return (
    <section
      className="py-28 md:py-36 border-t border-white/[0.05] relative overflow-hidden"
      style={{ backgroundColor: DARK }}
    >
      {/* Bottom radial lift — teal */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(ellipse 60% 55% at 50% 110%, rgba(26,181,176,0.07) 0%, transparent 62%)",
        }}
      />

      <Reveal className="relative max-w-[560px] mx-auto px-6 text-center">
        <div className="inline-flex items-center gap-2 text-[9.5px] font-bold uppercase tracking-[0.16em] text-white/20 mb-9">
          <span className="relative flex h-1.5 w-1.5">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#1AB5B0] opacity-75" />
            <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-[#1AB5B0]" />
          </span>
          Live on Base Sepolia
        </div>
        <h2
          className="font-bold text-white tracking-[-0.042em] leading-[1.02] mb-5"
          style={{ fontSize: "clamp(34px, 5vw, 60px)" }}
        >
          Start trading at<br />NAV precision.
        </h2>
        <p className="text-[15px] leading-[1.74] text-white/36 mb-10">
          Connect your wallet and trade mBUILD against USDC at oracle-verified prices
          with Chainlink Proof of Reserve protecting every position.
        </p>
        <Link
          href="/app/trade"
          className="inline-flex items-center gap-2.5 px-8 py-4 rounded-xl bg-[#1AB5B0] text-white text-[15px] font-semibold tracking-tight shadow-[0_0_38px_rgba(26,181,176,0.32),0_2px_8px_rgba(0,0,0,0.3)] hover:bg-[#13928D] hover:shadow-[0_0_54px_rgba(26,181,176,0.48)] transition-all duration-200"
        >
          Launch LiquidBridge
          <ArrowRight size={15} strokeWidth={2.2} />
        </Link>
      </Reveal>
    </section>
  );
}

// ─── FOOTER ───────────────────────────────────────────────────────────────────

function Footer() {
  return (
    <footer
      className="border-t border-white/[0.05] py-8"
      style={{ backgroundColor: DARK }}
    >
      <div className="max-w-7xl mx-auto px-6 flex items-center justify-between flex-wrap gap-4">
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
          <span className="text-[11px] text-white/14 ml-1">· Base Sepolia Testnet</span>
        </div>
        <div className="flex items-center gap-5">
          <Link href="/pool" className="text-[12px] text-white/28 hover:text-white/55 transition-colors duration-150">
            Markets
          </Link>
          <Link href="/app/trade" className="text-[12px] text-white/28 hover:text-white/55 transition-colors duration-150">
            Trade
          </Link>
          <div className="flex items-center gap-1.5 ml-2">
            <ChainlinkHex className="w-[10px] h-[10px] text-[#375BD2]" />
            <span className="text-[11px] text-white/22">Chainlink Verified</span>
          </div>
        </div>
      </div>
    </footer>
  );
}

// ─── MAIN EXPORT ──────────────────────────────────────────────────────────────

export function LandingPage() {
  // -mx-4 -mt-8 cancels layout.tsx main's px-4 py-8 → full-width sections
  return (
    <div className="-mx-4 -mt-8">
      <HeroSection />
      <TrustSection />
      <ProblemSection />
      <SolutionSection />
      <HowItWorksSection />
      <TransparencySection />
      <CTASection />
      <Footer />
    </div>
  );
}
