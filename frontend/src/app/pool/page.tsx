import { PoolDashboard } from "@/components/pool/PoolDashboard";

export default function PoolPage() {
  return (
    <div className="max-w-[1200px] mx-auto">
      <div className="mb-8">
        <h1 className="text-[28px] font-bold tracking-[-0.018em] text-[#162028] mb-1.5">
          Markets
        </h1>
        <p className="text-[14px] text-[#5E7282]">
          Live BUIDL price, fund health, and real-time analytics
        </p>
      </div>
      <PoolDashboard />
    </div>
  );
}
