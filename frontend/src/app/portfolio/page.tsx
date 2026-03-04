import { Portfolio } from "@/components/portfolio/Portfolio";

export default function PortfolioPage() {
  return (
    <div className="max-w-[1200px] mx-auto">
      <div className="mb-8">
        <h1 className="text-[28px] font-bold tracking-[-0.018em] text-[#162028] mb-1.5">
          Portfolio
        </h1>
        <p className="text-[14px] text-[#5E7282]">
          Your balances, positions, and test token faucet
        </p>
      </div>
      <Portfolio />
    </div>
  );
}
