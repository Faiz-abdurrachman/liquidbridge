import { LiquidityManager } from "@/components/liquidity/LiquidityManager";

export default function LiquidityPage() {
  return (
    <div className="max-w-[1200px] mx-auto">
      <div className="mb-8">
        <h1 className="text-[28px] font-bold tracking-[-0.018em] text-[#162028] mb-1.5">
          Earn
        </h1>
        <p className="text-[14px] text-[#5E7282]">
          Provide liquidity to the BUIDL/USDC pool and earn platform fees
        </p>
      </div>
      <LiquidityManager />
    </div>
  );
}
