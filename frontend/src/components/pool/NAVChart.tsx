"use client";

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
} from "recharts";

interface NAVHistoryPoint {
  nav: number;
  timestamp: number;
  reserveRatio: number;
}

export function NAVChart({ history }: { history: NAVHistoryPoint[] }) {
  if (history.length === 0) {
    return (
      <div className="h-64 flex items-center justify-center text-[#8498A6] text-[13px]">
        Waiting for NAV data…
      </div>
    );
  }

  const latestNAV = history[history.length - 1]?.nav || 100;
  const upperBound = latestNAV * 1.005;
  const lowerBound = latestNAV * 0.995;

  const chartData = history.map((point, i) => ({
    index: i,
    time: new Date(point.timestamp * 1000).toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
    }),
    nav: point.nav,
  }));

  const minY = Math.min(...history.map((p) => p.nav)) * 0.998;
  const maxY = Math.max(...history.map((p) => p.nav)) * 1.002;

  return (
    <div className="h-64">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" stroke="#EBF0F4" />
          <XAxis
            dataKey="time"
            stroke="#B0C0CB"
            tick={{ fill: "#8498A6", fontSize: 11 }}
            tickLine={false}
            axisLine={false}
          />
          <YAxis
            domain={[minY, maxY]}
            stroke="#B0C0CB"
            tick={{ fill: "#8498A6", fontSize: 11 }}
            tickLine={false}
            axisLine={false}
            tickFormatter={(v) => `$${v.toFixed(2)}`}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: "#ffffff",
              border: "1px solid #D1DCE4",
              borderRadius: "8px",
              fontSize: 12,
              boxShadow: "0 4px 12px rgba(10,18,25,0.08)",
            }}
            formatter={(value) => [`$${Number(value).toFixed(4)}`, "NAV"]}
            labelStyle={{ color: "#5E7282" }}
          />
          <ReferenceLine
            y={upperBound}
            stroke="#D1DCE4"
            strokeDasharray="4 4"
            label={{
              value: "Upper",
              position: "right",
              fill: "#8498A6",
              fontSize: 10,
            }}
          />
          <ReferenceLine
            y={lowerBound}
            stroke="#D1DCE4"
            strokeDasharray="4 4"
            label={{
              value: "Lower",
              position: "right",
              fill: "#8498A6",
              fontSize: 10,
            }}
          />
          <Line
            type="monotone"
            dataKey="nav"
            stroke="#1AB5B0"
            strokeWidth={2}
            dot={false}
            name="NAV Price"
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
