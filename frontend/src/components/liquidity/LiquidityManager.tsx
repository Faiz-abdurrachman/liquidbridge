"use client";

import { useState, useEffect } from "react";
import {
  useAccount,
  useWriteContract,
  useWaitForTransactionReceipt,
  useReadContract,
} from "wagmi";
import { parseUnits, maxUint256 } from "viem";
import { CONTRACTS, ABIS } from "@/lib/contracts";
import { useTokenBalances } from "@/hooks/useTokenBalances";
import { formatUSDC, formatRWA, cn } from "@/lib/utils";
import { Plus, Minus, Loader2, CheckCircle2, AlertTriangle } from "lucide-react";

export function LiquidityManager() {
  const { address } = useAccount();
  const [tab, setTab] = useState<"add" | "remove">("add");
  const [rwaAmount, setRwaAmount] = useState("");
  const [usdcAmount, setUsdcAmount] = useState("");
  const [removePercent, setRemovePercent] = useState(50);
  const [error, setError] = useState<string | null>(null);
  const { usdcBalance, rwaBalance, lpBalance, refetch } = useTokenBalances();

  const { data: rwaAllowance, refetch: refetchRwaAllowance } = useReadContract({
    address: CONTRACTS.mockRWAToken,
    abi: ABIS.rwaToken,
    functionName: "allowance",
    args: [address!, CONTRACTS.pool],
    query: { enabled: !!address },
  });

  const { data: usdcAllowance, refetch: refetchUsdcAllowance } = useReadContract({
    address: CONTRACTS.mockUSDC,
    abi: ABIS.usdc,
    functionName: "allowance",
    args: [address!, CONTRACTS.pool],
    query: { enabled: !!address },
  });

  const { writeContract: approveRwa, data: approveRwaHash, isPending: approvingRwa, error: approveRwaError } = useWriteContract();
  const { isLoading: confirmingApproveRwa, isSuccess: approveRwaSuccess } = useWaitForTransactionReceipt({ hash: approveRwaHash });

  const { writeContract: approveUsdc, data: approveUsdcHash, isPending: approvingUsdc, error: approveUsdcError } = useWriteContract();
  const { isLoading: confirmingApproveUsdc, isSuccess: approveUsdcSuccess } = useWaitForTransactionReceipt({ hash: approveUsdcHash });

  const { writeContract: addLiq, data: addLiqHash, isPending: addingLiq, error: addLiqError } = useWriteContract();
  const { isLoading: confirmingAddLiq, isSuccess: addLiqSuccess } = useWaitForTransactionReceipt({ hash: addLiqHash });

  const { writeContract: removeLiq, data: removeLiqHash, isPending: removingLiq, error: removeLiqError } = useWriteContract();
  const { isLoading: confirmingRemoveLiq, isSuccess: removeLiqSuccess } = useWaitForTransactionReceipt({ hash: removeLiqHash });

  const parsedRwa = rwaAmount ? parseUnits(rwaAmount, 18) : BigInt(0);
  const parsedUsdc = usdcAmount ? parseUnits(usdcAmount, 6) : BigInt(0);

  const needsRwaApproval = rwaAllowance !== undefined && parsedRwa > BigInt(0) && parsedRwa > (rwaAllowance as bigint);
  const needsUsdcApproval = usdcAllowance !== undefined && parsedUsdc > BigInt(0) && parsedUsdc > (usdcAllowance as bigint);

  useEffect(() => { if (approveRwaSuccess) refetchRwaAllowance(); }, [approveRwaSuccess, refetchRwaAllowance]);
  useEffect(() => { if (approveUsdcSuccess) refetchUsdcAllowance(); }, [approveUsdcSuccess, refetchUsdcAllowance]);

  useEffect(() => {
    if (addLiqSuccess || removeLiqSuccess) {
      refetch();
      if (addLiqSuccess) { setRwaAmount(""); setUsdcAmount(""); }
    }
  }, [addLiqSuccess, removeLiqSuccess, refetch]);

  useEffect(() => {
    const err = approveRwaError || approveUsdcError || addLiqError || removeLiqError;
    if (err) {
      const message = (err as Error).message || "Transaction failed";
      if (message.includes("User rejected")) setError("Transaction rejected.");
      else if (message.includes("insufficient") || message.includes("Insufficient")) setError("Insufficient balance.");
      else if (message.includes("not compliant")) setError("KYC verification required. Go to Portfolio to verify.");
      else setError(message.length > 100 ? message.slice(0, 100) + "…" : message);
    }
  }, [approveRwaError, approveUsdcError, addLiqError, removeLiqError]);

  const handleApproveRwa = () => { setError(null); approveRwa({ address: CONTRACTS.mockRWAToken, abi: ABIS.rwaToken, functionName: "approve", args: [CONTRACTS.pool, maxUint256] }); };
  const handleApproveUsdc = () => { setError(null); approveUsdc({ address: CONTRACTS.mockUSDC, abi: ABIS.usdc, functionName: "approve", args: [CONTRACTS.pool, maxUint256] }); };
  const handleAddLiquidity = () => { if (!rwaAmount || !usdcAmount) return; setError(null); addLiq({ address: CONTRACTS.pool, abi: ABIS.pool, functionName: "addLiquidity", args: [parsedRwa, parsedUsdc] }); };
  const handleRemoveLiquidity = () => { if (!lpBalance || lpBalance === BigInt(0)) return; setError(null); const amount = (lpBalance * BigInt(removePercent)) / BigInt(100); removeLiq({ address: CONTRACTS.pool, abi: ABIS.pool, functionName: "removeLiquidity", args: [amount] }); };

  const isLoading = approvingRwa || confirmingApproveRwa || approvingUsdc || confirmingApproveUsdc || addingLiq || confirmingAddLiq || removingLiq || confirmingRemoveLiq;

  // ── Shared class shorthands ────────────────────────────────────────────────

  const inputShell = cn(
    "bg-[#F5F8FA] rounded-[10px] px-4 py-3.5 border border-[#D1DCE4]",
    "transition-[border-color,background-color,box-shadow] duration-200 ease-out",
    "focus-within:border-[#1AB5B0] focus-within:bg-white",
    "focus-within:shadow-[0_0_0_3px_rgba(26,181,176,0.12)]",
  );

  const primaryBtn = cn(
    "w-full py-3.5 rounded-[8px]",
    "bg-[#1AB5B0] text-white text-[13px] font-semibold tracking-[-0.01em]",
    "hover:bg-[#13928D] transition-all duration-200 ease-out",
    "flex items-center justify-center gap-2",
    "disabled:opacity-50 disabled:cursor-not-allowed",
  );

  const renderAddButton = () => {
    if (!rwaAmount || !usdcAmount || parsedRwa === BigInt(0) || parsedUsdc === BigInt(0)) {
      return (
        <button disabled className="w-full py-3.5 rounded-[8px] bg-[#F5F8FA] border border-[#D1DCE4] text-[#8498A6] text-[13px] font-semibold">
          Enter amounts
        </button>
      );
    }
    if (needsRwaApproval && !approveRwaSuccess) {
      return (
        <button onClick={handleApproveRwa} disabled={isLoading} className={cn(primaryBtn, "bg-[#162028] hover:bg-[#0A1219]")}>
          {(approvingRwa || confirmingApproveRwa) && <Loader2 size={14} className="animate-spin" />}
          {approvingRwa ? "Approving…" : confirmingApproveRwa ? "Confirming…" : "Step 1 — Approve mBUILD"}
        </button>
      );
    }
    if (needsUsdcApproval && !approveUsdcSuccess) {
      return (
        <button onClick={handleApproveUsdc} disabled={isLoading} className={cn(primaryBtn, "bg-[#162028] hover:bg-[#0A1219]")}>
          {(approvingUsdc || confirmingApproveUsdc) && <Loader2 size={14} className="animate-spin" />}
          {approvingUsdc ? "Approving…" : confirmingApproveUsdc ? "Confirming…" : "Step 2 — Approve USDC"}
        </button>
      );
    }
    return (
      <button onClick={handleAddLiquidity} disabled={isLoading} className={primaryBtn}>
        {(addingLiq || confirmingAddLiq) && <Loader2 size={14} className="animate-spin" />}
        {addingLiq ? "Adding…" : confirmingAddLiq ? "Confirming…" : "Add Liquidity"}
      </button>
    );
  };

  return (
    <div className="max-w-md mx-auto">
      <div className="bg-gradient-to-b from-white to-[#FAFCFD] rounded-[16px] border border-[#D1DCE4] shadow-[0_4px_16px_rgba(10,18,25,0.10),0_1px_3px_rgba(10,18,25,0.07)] overflow-hidden">

        {/* Tabs */}
        <div className="flex border-b border-[#EBF0F4] px-6 pt-5">
          {(["add", "remove"] as const).map((t) => (
            <button
              key={t}
              onClick={() => { setTab(t); setError(null); }}
              className={cn(
                "relative pb-3 mr-5 text-[13.5px] font-semibold transition-all duration-200 ease-out",
                "after:content-[''] after:absolute after:bottom-0 after:inset-x-0 after:h-[2px] after:rounded-t-full",
                "after:transition-opacity after:duration-200",
                tab === t
                  ? t === "add"
                    ? "text-[#1AB5B0] after:bg-[#1AB5B0] after:opacity-100"
                    : "text-[#C4273A] after:bg-[#C4273A] after:opacity-100"
                  : "text-[#8498A6] hover:text-[#5E7282] after:opacity-0",
              )}
            >
              {t === "add" ? (
                <><Plus size={12} className="inline mr-1.5 mb-px" />Add Liquidity</>
              ) : (
                <><Minus size={12} className="inline mr-1.5 mb-px" />Remove</>
              )}
            </button>
          ))}
        </div>

        <div className="px-6 py-5 space-y-4">
          {/* Error */}
          {error && (
            <div className="flex items-center gap-2 px-3.5 py-3 rounded-[8px] bg-[#FDEEF0] border border-[#F5C2C7] text-[#9B1C28] text-[12px]">
              <AlertTriangle size={13} strokeWidth={2} className="flex-shrink-0" />
              <span className="flex-1">{error}</span>
              <button onClick={() => setError(null)} className="text-[#9B1C28]/60 hover:text-[#9B1C28] flex-shrink-0 transition-all duration-200 ease-out">✕</button>
            </div>
          )}

          {/* Success */}
          {addLiqSuccess && tab === "add" && (
            <div className="flex items-center gap-2 px-3.5 py-3 rounded-[8px] bg-[#EAF7F3] border border-[#A3D9C9] text-[#0A7A58] text-[12px]">
              <CheckCircle2 size={13} strokeWidth={2} />
              Liquidity added successfully.
            </div>
          )}
          {removeLiqSuccess && tab === "remove" && (
            <div className="flex items-center gap-2 px-3.5 py-3 rounded-[8px] bg-[#EAF7F3] border border-[#A3D9C9] text-[#0A7A58] text-[12px]">
              <CheckCircle2 size={13} strokeWidth={2} />
              Liquidity removed successfully.
            </div>
          )}

          {tab === "add" ? (
            <>
              {/* Approval status chips */}
              {rwaAmount && usdcAmount && parsedRwa > BigInt(0) && parsedUsdc > BigInt(0) && (
                <div className="flex gap-2">
                  {[
                    { label: "mBUILD", approved: !needsRwaApproval || approveRwaSuccess },
                    { label: "USDC", approved: !needsUsdcApproval || approveUsdcSuccess },
                  ].map(({ label, approved }) => (
                    <span
                      key={label}
                      className={cn(
                        "inline-flex items-center gap-1 px-2 py-[3px] rounded-[4px] text-[10px] font-semibold",
                        approved ? "bg-[#EAF7F3] text-[#0A7A58]" : "bg-[#F5F8FA] text-[#8498A6]",
                      )}
                    >
                      {approved && <CheckCircle2 size={9} strokeWidth={2.5} />}
                      {label} {approved ? "Approved" : "Pending"}
                    </span>
                  ))}
                </div>
              )}

              {/* mBUILD input */}
              <div className={inputShell}>
                <div className="flex justify-between mb-1.5">
                  <span className="text-[11px] font-semibold uppercase tracking-[0.07em] text-[#8498A6]">mBUILD</span>
                  <span className="text-[11px] text-[#B0C0CB]">
                    Balance: {rwaBalance ? formatRWA(rwaBalance) : "0"}
                  </span>
                </div>
                <input
                  type="number"
                  value={rwaAmount}
                  onChange={(e) => { setRwaAmount(e.target.value); setError(null); }}
                  placeholder="0.00"
                  className="w-full bg-transparent text-[20px] font-semibold text-[#0A1219] outline-none placeholder-[#C8D4DC] [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                />
              </div>

              {/* USDC input */}
              <div className={inputShell}>
                <div className="flex justify-between mb-1.5">
                  <span className="text-[11px] font-semibold uppercase tracking-[0.07em] text-[#8498A6]">USDC</span>
                  <span className="text-[11px] text-[#B0C0CB]">
                    Balance: {usdcBalance ? formatUSDC(usdcBalance) : "0"}
                  </span>
                </div>
                <input
                  type="number"
                  value={usdcAmount}
                  onChange={(e) => { setUsdcAmount(e.target.value); setError(null); }}
                  placeholder="0.00"
                  className="w-full bg-transparent text-[20px] font-semibold text-[#0A1219] outline-none placeholder-[#C8D4DC] [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                />
              </div>

              {renderAddButton()}
            </>
          ) : (
            <>
              {/* LP Balance */}
              <div className="text-center py-2">
                <p className="text-[11px] font-semibold uppercase tracking-[0.07em] text-[#8498A6] mb-1.5">
                  Your LP Balance
                </p>
                <p className="font-mono text-[32px] font-bold tracking-[-0.030em] text-[#0A1219]">
                  {lpBalance ? formatRWA(lpBalance) : "0.0000"}
                  <span className="text-[14px] font-medium text-[#8498A6] ml-1.5">lbLP</span>
                </p>
              </div>

              {/* Percentage slider */}
              <div>
                <div className="flex justify-between mb-2">
                  <span className="text-[12px] text-[#5E7282]">Remove Amount</span>
                  <span className="font-mono text-[12px] font-medium text-[#0A1219]">{removePercent}%</span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={100}
                  value={removePercent}
                  onChange={(e) => setRemovePercent(Number(e.target.value))}
                  className="w-full accent-[#C4273A]"
                />
                <div className="flex justify-between mt-2">
                  {[25, 50, 75, 100].map((pct) => (
                    <button
                      key={pct}
                      onClick={() => setRemovePercent(pct)}
                      className={cn(
                        "text-[11px] font-medium px-2 py-0.5 rounded-[4px] transition-all duration-200 ease-out",
                        removePercent === pct
                          ? "bg-[#FDEEF0] text-[#9B1C28]"
                          : "text-[#8498A6] hover:text-[#5E7282]",
                      )}
                    >
                      {pct}%
                    </button>
                  ))}
                </div>
              </div>

              <button
                onClick={handleRemoveLiquidity}
                disabled={!lpBalance || lpBalance === BigInt(0) || isLoading}
                className={cn(
                  "w-full py-3.5 rounded-[8px]",
                  "bg-[#C4273A] text-white text-[13px] font-semibold tracking-[-0.01em]",
                  "hover:bg-[#A31E2F] transition-all duration-200 ease-out",
                  "flex items-center justify-center gap-2",
                  "disabled:opacity-50 disabled:cursor-not-allowed",
                )}
              >
                {(removingLiq || confirmingRemoveLiq) && <Loader2 size={14} className="animate-spin" />}
                {removingLiq ? "Removing…" : confirmingRemoveLiq ? "Confirming…" : "Remove Liquidity"}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
