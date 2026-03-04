"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { ConnectButton } from "@rainbow-me/rainbowkit";
import { ArrowLeftRight, BarChart2, Droplets, Briefcase, ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { useState, useEffect } from "react";

// ─── Route definitions ────────────────────────────────────────────────────────

const NAV_LINKS = [
  { href: "/app/trade",  label: "Trade",    Icon: ArrowLeftRight },
  { href: "/pool",       label: "Markets",  Icon: BarChart2      },
  { href: "/liquidity",  label: "Earn",     Icon: Droplets       },
  { href: "/portfolio",  label: "Portfolio",Icon: Briefcase      },
] as const;

// ─── Component ────────────────────────────────────────────────────────────────

export function Header() {
  const pathname = usePathname();
  // Gate ConnectButton.Custom to client-only — it calls RainbowKit hooks
  // that require RainbowKitProvider, which providers.tsx withholds during SSR.
  const [clientReady, setClientReady] = useState(false);
  useEffect(() => { setClientReady(true); }, []);

  return (
    <>
      {/* ── Desktop / tablet header ─────────────────────────────────────── */}
      <header className="sticky top-0 z-50 w-full">
        {/*
          Layered backdrop:
          1. Translucent white fill  →  bg-white/80
          2. Blur layer              →  backdrop-blur-md
          Both on an absolute element so the blur doesn't clip nav children.
        */}
        <div className="absolute inset-0 bg-white/80 backdrop-blur-md" />

        {/* 1px translucent bottom border */}
        <div className="absolute inset-x-0 bottom-0 h-px bg-[#D1DCE4]/70" />

        {/* Content — max 1280px, 3-zone flex */}
        <div className="relative max-w-7xl mx-auto px-6 h-[72px] flex items-center">

          {/* ── Zone 1: Logo (flex-1, left-anchored) ─────────────────── */}
          <div className="flex-1 flex items-center">
            <Link href="/" className="inline-flex items-center gap-2.5 group">
              <Image
                src="/LogoLiquidBridgeTransparan.png"
                alt="LiquidBridge"
                width={30}
                height={30}
                className="object-contain"
                priority
              />
              {/* Wordmark — mirrors logo's teal/neutral split */}
              <span className="hidden sm:block text-[15px] font-semibold tracking-[-0.014em] text-[#162028]">
                liquid<span className="text-[#1AB5B0]">bridge</span>
              </span>
            </Link>
          </div>

          {/* ── Zone 2: Nav (shrink-0, true center) ──────────────────── */}
          <nav className="hidden md:flex items-center gap-0.5" aria-label="Main navigation">
            {NAV_LINKS.map(({ href, label }) => {
              const active = pathname === href;
              return (
                <Link
                  key={href}
                  href={href}
                  className={cn(
                    // Layout & shape
                    "relative px-3.5 py-1.5 rounded-[6px]",
                    // Typography
                    "text-[13.5px] font-medium",
                    // Color transition
                    "transition-colors duration-100",
                    // ── Underline pseudo-element ──────────────────────
                    // Positioned flush below text content, inside the px-3.5 padding
                    "after:content-[''] after:absolute after:bottom-0",
                    "after:left-3.5 after:right-3.5 after:h-[1.5px]",
                    "after:rounded-full after:bg-[#1AB5B0]",
                    // Animate via scaleX from left → right
                    "after:origin-left",
                    "after:transition-transform after:duration-[150ms] after:ease-out",
                    // ── State variants ────────────────────────────────
                    active
                      ? "text-[#1AB5B0] after:scale-x-100"
                      : "text-[#5E7282] hover:text-[#162028] hover:bg-[#F5F8FA] after:scale-x-0 hover:after:scale-x-100",
                  )}
                  aria-current={active ? "page" : undefined}
                >
                  {label}
                </Link>
              );
            })}
          </nav>

          {/* ── Zone 3: Launch App + Wallet (flex-1, right-anchored) ─── */}
          <div className="flex-1 flex items-center justify-end gap-2">
            {/* Primary CTA */}
            <Link
              href="/app/trade"
              className="hidden md:inline-flex items-center gap-1.5 px-4 py-2 rounded-[8px] bg-[#1AB5B0] text-white text-[13px] font-semibold tracking-[-0.01em] hover:bg-[#13928D] transition-colors duration-150"
            >
              Launch App
              <ArrowRight size={12} strokeWidth={2.5} />
            </Link>
            {clientReady ? (
              <ConnectButton.Custom>
                {({ account, chain, openAccountModal, openChainModal, openConnectModal, mounted }) => {
                  const ready = mounted;
                  const connected = ready && account && chain;

                  return (
                    <div
                      {...(!ready && {
                        "aria-hidden": true,
                        style: { opacity: 0, pointerEvents: "none", userSelect: "none" },
                      })}
                      className="flex items-center gap-2"
                    >
                      {/* Network chip — visible only when connected */}
                      {connected && (
                        <button
                          onClick={openChainModal}
                          title="Switch network"
                          className={cn(
                            "hidden sm:flex items-center gap-1.5",
                            "px-2.5 py-[5px] rounded-[6px]",
                            "bg-[#F5F8FA] border border-[#D1DCE4]",
                            "text-[11px] font-medium text-[#5E7282]",
                            "hover:bg-[#EBF0F4] transition-colors duration-100",
                          )}
                        >
                          {/* Live pulse dot */}
                          <span className="relative flex h-1.5 w-1.5 flex-shrink-0">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#0A7A58] opacity-60" />
                            <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-[#0A7A58]" />
                          </span>
                          {chain.name}
                        </button>
                      )}

                      {/* Wallet button */}
                      {connected ? (
                        <button
                          onClick={openAccountModal}
                          title="Account options"
                          className={cn(
                            "flex items-center gap-2",
                            "px-3 py-[6px] rounded-[8px]",
                            "bg-white border border-[#D1DCE4]",
                            "text-[13px] font-medium text-[#162028]",
                            "hover:bg-[#F5F8FA] transition-colors duration-100",
                          )}
                        >
                          <span className="w-1.5 h-1.5 rounded-full bg-[#1AB5B0] flex-shrink-0" />
                          <span className="font-mono text-[12px] tracking-tight">
                            {account.displayName}
                          </span>
                        </button>
                      ) : (
                        <button
                          onClick={openConnectModal}
                          className={cn(
                            "px-4 py-[7px] rounded-[8px]",
                            "bg-[#1AB5B0] text-white",
                            "text-[13px] font-semibold tracking-[-0.01em]",
                            "hover:bg-[#13928D] transition-colors duration-100",
                          )}
                        >
                          Connect Wallet
                        </button>
                      )}
                    </div>
                  );
                }}
              </ConnectButton.Custom>
            ) : (
              /* SSR / pre-hydration skeleton — same dimensions as Connect button */
              <div className="h-[34px] w-[130px] rounded-[8px] bg-[#F5F8FA] border border-[#D1DCE4]" />
            )}
          </div>
        </div>
      </header>

      {/* ── Mobile bottom nav ───────────────────────────────────────────── */}
      {/*
        Fixed to bottom. Uses the same backdrop stack as the header.
        Icons from lucide-react, active state uses a top indicator line.
        Note: add `pb-16 md:pb-0` to <main> in layout.tsx to prevent
        content from being obscured on mobile.
      */}
      <div className="md:hidden fixed bottom-0 inset-x-0 z-50">
        {/* Backdrop layers */}
        <div className="absolute inset-0 bg-white/90 backdrop-blur-md" />
        {/* Top border */}
        <div className="absolute inset-x-0 top-0 h-px bg-[#D1DCE4]/70" />

        <nav
          className="relative grid grid-cols-4"
          aria-label="Mobile navigation"
        >
          {NAV_LINKS.map(({ href, label, Icon }) => {
            const active = pathname === href;
            return (
              <Link
                key={href}
                href={href}
                className={cn(
                  "relative flex flex-col items-center gap-[3px]",
                  "pt-3 pb-4",
                  "text-[10px] font-medium tracking-[0.01em]",
                  "transition-colors duration-100",
                  active ? "text-[#1AB5B0]" : "text-[#8498A6]",
                )}
                aria-current={active ? "page" : undefined}
              >
                {/* Active indicator — top edge of nav item */}
                <span
                  className={cn(
                    "absolute inset-x-4 top-0 h-[2px] rounded-b-full bg-[#1AB5B0]",
                    "transition-opacity duration-150",
                    active ? "opacity-100" : "opacity-0",
                  )}
                />
                <Icon
                  size={17}
                  strokeWidth={active ? 2.2 : 1.6}
                  className="transition-all duration-100"
                />
                {label}
              </Link>
            );
          })}
        </nav>
      </div>
    </>
  );
}
