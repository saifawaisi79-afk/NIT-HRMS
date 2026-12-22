"use client";

import React from "react";
import { useReducedMotion } from "framer-motion";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip as RechartsTooltip,
  CartesianGrid,
} from "recharts";

export interface GpaPoint {
  semester: string;
  sgpa: number;
  cgpa?: number;
}

export const CgpaSparkline: React.FC<{
  data?: GpaPoint[];
  height?: number;
  showAxes?: boolean;
}> = ({ data = [], height = 74, showAxes = false }) => {
  const prefersReduced = useReducedMotion();

  if (!data || data.length === 0) {
    return (
      <div
        className="w-full flex items-center justify-center rounded-[10px] border border-dashed border-neutral-200 bg-surface-subtle text-[11px] text-neutral-500 px-3 text-center"
        style={{ height }}
      >
        No published semester grades yet
      </div>
    );
  }

  return (
    <div style={{ width: "100%", height }}>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart
          data={data}
          margin={showAxes ? { top: 8, right: 8, left: -24, bottom: 0 } : { top: 6, right: 4, left: 4, bottom: 2 }}
        >
          <defs>
            <linearGradient id="cgpaAreaGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--brand-500)" stopOpacity={0.28} />
              <stop offset="100%" stopColor="var(--brand-500)" stopOpacity={0.0} />
            </linearGradient>
          </defs>
          {showAxes && (
            <>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--neutral-200)" />
              <XAxis
                dataKey="semester"
                tick={{ fontSize: 11, fill: "var(--neutral-500)" }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                domain={[0, 10]}
                tick={{ fontSize: 11, fill: "var(--neutral-500)" }}
                axisLine={false}
                tickLine={false}
              />
            </>
          )}
          <RechartsTooltip
            contentStyle={{
              backgroundColor: "var(--surface)",
              borderColor: "var(--neutral-200)",
              borderRadius: "8px",
              fontSize: "11px",
              boxShadow: "var(--shadow-popover)",
              color: "var(--neutral-900)",
            }}
          />
          <Area
            type="monotone"
            dataKey="sgpa"
            name="SGPA"
            stroke="var(--brand-600)"
            strokeWidth={2}
            fill="url(#cgpaAreaGrad)"
            isAnimationActive={!prefersReduced}
            animationDuration={680}
            animationEasing="ease-out"
            dot={{ r: 3, fill: "var(--surface)", stroke: "var(--brand-700)", strokeWidth: 1.75 }}
            activeDot={{ r: 4.5, fill: "var(--brand-700)" }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
};
