"use client";

import { useAccount, useWriteContract, useWaitForTransactionReceipt } from "wagmi";
import { CONTRACTS, ABIS } from "@/lib/contracts";
import { useTokenBalances } from "@/hooks/useTokenBalances";
import { useCompliance } from "@/hooks/useCompliance";
import { useNAV } from "@/hooks/useNAV";
import { formatUSDC, formatRWA, formatNAV, cn } from "@/lib/utils";
import { Droplets, ShieldCheck, ShieldAlert, Wallet, Loader2 } from "lucide-react";

// ─── Shared card shell ─────────────────────────────────────────────────────────

const card =
  "bg-gradient-to-b from-white to-[#FAFCFD] rounded-[12px] border border-[#D1DCE4] shadow-[0_2px_8px_rgba(10,18,25,0.09),0_1px_2px_rgba(10,18,25,0.05)]";

// ─── Token row ─────────────────────────────────────────────────────────────────

function TokenRow({
  symbol,
  name,
  balance,
  value,
  icon,
  iconBg,
}: {
  symbol: string;
  name: string;
  balance: string;
  value: string;
  icon: string;
  iconBg: string;
}) {
  return (
    <div className="flex items-center justify-between px-5 py-4">
      <div className="flex items-center gap-3">
        <div
          className={cn(
            "w-9 h-9 rounded-full flex items-center justify-center text-white text-[11px] font-bold flex-shrink-0",
            iconBg,
          )}
        >
          {icon}
        </div>
        <div>
          <p className="text-[13px] font-semibold text-[#162028]">{symbol}</p>
          <p className="text-[11px] text-[#8498A6]">{name}</p>
        </div>
      </div>
      <div className="text-right">
        <p className="font-mono text-[13px] font-medium text-[#0A1219]">{balance}</p>
        <p className="font-mono text-[11px] text-[#8498A6]">{value}</p>
      </div>
    </div>
  );
}

// ─── Main component ─────────────────────────────────────────────────────────────

export function Portfolio() {
  const { isConnected } = useAccount();
  const { usdcBalance, rwaBalance, lpBalance, refetch } = useTokenBalances();
  const { isCompliant, selfWhitelist, isWhitelisting } = useCompliance();
  const { nav } = useNAV();

  const { writeContract: faucetUsdc, data: usdcHash, isPending: usdcPending } = useWriteContract();
  const { isLoading: usdcConfirming, isSuccess: usdcSuccess } = useWaitForTransactionReceipt({ hash: usdcHash });

  const { writeContract: faucetRwa, data: rwaHash, isPending: rwaPending } = useWriteContract();
  const { isLoading: rwaConfirming, isSuccess: rwaSuccess } = useWaitForTransactionReceipt({ hash: rwaHash });

  if (usdcSuccess || rwaSuccess) refetch();

  const navPrice = nav ? Number(nav) / 1e6 : 100;
  const usdcValue = usdcBalance ? Number(usdcBalance) / 1e6 : 0;
  const rwaValue = rwaBalance ? (Number(rwaBalance) / 1e18) * navPrice : 0;
  const totalValue = usdcValue + rwaValue;

  // ── Not connected ─────────────────────────────────────────────────────────────

  if (!isConnected) {
    return (
      <div className="max-w-2xl mx-auto">
        <div className={cn(card, "p-12 text-center")}>
          <div className="w-12 h-12 rounded-full bg-[#F5F8FA] border border-[#D1DCE4] flex items-center justify-center mx-auto mb-4">
            <Wallet size={20} className="text-[#8498A6]" strokeWidth={1.6} />
          </div>
          <h2 className="text-[17px] font-semibold text-[#162028] mb-1.5">
            Connect Your Wallet
          </h2>
          <p className="text-[13px] text-[#5E7282]">
            Connect your wallet to view your portfolio and get test tokens.
          </p>
        </div>
      </div>
    );
  }

  // ── Faucet button ─────────────────────────────────────────────────────────────

  const faucetBtn = (
    label: string,
    pending: boolean,
    confirming: boolean,
    onClick: () => void,
  ) => (
    <button
      onClick={onClick}
      disabled={pending || confirming}
      className={cn(
        "flex items-center justify-center gap-2 py-3 px-4 rounded-[8px]",
        "bg-[#F5F8FA] border border-[#D1DCE4] text-[#162028]",
        "text-[13px] font-medium",
        "hover:bg-[#EBF0F4] transition-all duration-200 ease-out",
        "disabled:opacity-50 disabled:cursor-not-allowed",
      )}
    >
      {(pending || confirming) ? (
        <Loader2 size={14} className="animate-spin text-[#8498A6]" />
      ) : null}
      {label}
    </button>
  );

  return (
    <div className="max-w-2xl mx-auto space-y-5">

      {/* ── Faucet ─────────────────────────────────────────────────────────── */}
      <div className={cn(card, "p-6")}>
        <div className="flex items-center gap-2 mb-1.5">
          <Droplets size={15} className="text-[#1AB5B0]" strokeWidth={2} />
          <h3 className="text-[14px] font-semibold text-[#162028]">Test Token Faucet</h3>
        </div>
        <p className="text-[12px] text-[#5E7282] mb-4">
          Get test tokens to try LiquidBridge. Each click gives 10,000 USDC or 100 mBUILD.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {faucetBtn(
            usdcPending ? "Minting…" : usdcConfirming ? "Confirming…" : "Get 10,000 USDC",
            usdcPending,
            usdcConfirming,
            () => faucetUsdc({ address: CONTRACTS.mockUSDC, abi: ABIS.usdc, functionName: "faucet" }),
          )}
          {faucetBtn(
            rwaPending ? "Minting…" : rwaConfirming ? "Confirming…" : "Get 100 mBUILD",
            rwaPending,
            rwaConfirming,
            () => faucetRwa({ address: CONTRACTS.mockRWAToken, abi: ABIS.rwaToken, functionName: "faucet" }),
          )}
        </div>

        {/* KYC row */}
        <div className="mt-4 pt-4 border-t border-[#EBF0F4]">
          {isCompliant ? (
            <div className="flex items-center gap-2 text-[12px] text-[#0A7A58]">
              <ShieldCheck size={13} strokeWidth={2} />
              KYC Verified — you can trade on LiquidBridge
            </div>
          ) : (
            <button
              onClick={selfWhitelist}
              disabled={isWhitelisting}
              className={cn(
                "w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-[8px]",
                "bg-[#FEF6E8] border border-[#F5D08A] text-[#92620D]",
                "text-[12px] font-medium",
                "hover:bg-[#FEF0D4] transition-all duration-200 ease-out",
                "disabled:opacity-50 disabled:cursor-not-allowed",
              )}
            >
              {isWhitelisting ? (
                <Loader2 size={13} className="animate-spin" />
              ) : (
                <ShieldAlert size={13} strokeWidth={2} />
              )}
              {isWhitelisting ? "Verifying…" : "Complete KYC Verification (Free)"}
            </button>
          )}
        </div>
      </div>

      {/* ── Portfolio Summary ───────────────────────────────────────────────── */}
      <div className={cn(card, "p-6")}>
        <p className="text-[11px] font-semibold uppercase tracking-[0.07em] text-[#8498A6] mb-1.5">
          Total Portfolio Value
        </p>
        <p className="font-mono text-[40px] font-bold tracking-[-0.04em] text-[#0A1219] leading-none">
          ${totalValue.toLocaleString("en-US", { maximumFractionDigits: 2 })}
        </p>
        {nav && (
          <p className="text-[11px] text-[#8498A6] mt-2">
            NAV: {formatNAV(nav)} per BUIDL
          </p>
        )}
      </div>

      {/* ── Token Balances ──────────────────────────────────────────────────── */}
      <div className={cn(card, "divide-y divide-[#EBF0F4] overflow-hidden")}>
        <TokenRow
          symbol="USDC"
          name="USD Coin"
          balance={usdcBalance ? formatUSDC(usdcBalance) : "0.00"}
          value={`$${usdcValue.toFixed(2)}`}
          icon="$"
          iconBg="bg-[#2775CA]"
        />
        <TokenRow
          symbol="mBUILD"
          name="Mock BUIDL Token"
          balance={rwaBalance ? formatRWA(rwaBalance) : "0.0000"}
          value={`$${rwaValue.toFixed(2)}`}
          icon="B"
          iconBg="bg-[#162028]"
        />
        <TokenRow
          symbol="lbLP"
          name="LP Token"
          balance={lpBalance ? formatRWA(lpBalance) : "0.0000"}
          value="—"
          icon="LP"
          iconBg="bg-[#8498A6]"
        />
      </div>

    </div>
  );
}
