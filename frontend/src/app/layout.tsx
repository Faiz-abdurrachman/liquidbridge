import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Providers } from "./providers";
import { Header } from "@/components/layout/Header";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "LiquidBridge — Invest in Tokenized Funds",
  description:
    "Buy and sell BlackRock BUIDL tokens at the real price, instantly. Powered by Chainlink.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-[#F5F8FA] text-[#0A1219] min-h-screen`}
      >
        <Providers>
          <Header />
          <main className="px-4 py-8 pb-24 md:pb-8">{children}</main>
        </Providers>
      </body>
    </html>
  );
}
