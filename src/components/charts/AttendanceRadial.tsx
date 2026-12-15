"use client";

import React from "react";
import { motion, useReducedMotion } from "framer-motion";
import { TOKENS } from "@/lib/tokens";
import { CountUpNumber } from "@/components/ui/Motion";

export interface AttendanceRadialProps {
  percentage: number;
  attended: number;
  held: number;
  size?: number;
  strokeWidth?: number;
  label?: string;
}

export const AttendanceRadial: React.FC<AttendanceRadialProps> = ({
  percentage,
  attended,
  held,
  size = 148,
  strokeWidth = 10,
  label = "Overall Attendance",
}) => {
  const prefersReduced = useReducedMotion();
  const cutoff = TOKENS.thresholds.attendance.cutoff;
  const healthy = TOKENS.thresholds.attendance.healthy;

  const radius = (size - strokeWidth * 2) / 2;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.max(0, Math.min(100, percentage));
  const strokeDashoffset = circumference - (clamped / 100) * circumference;

  const strokeColor =
    clamped < cutoff
      ? "var(--danger-solid)"
      : clamped < healthy
        ? "var(--warning-solid)"
        : "var(--brand-600)";

  // 75% cutoff notch coordinates around perimeter (starting at 12 o'clock)
  const cutoffAngleRad = ((cutoff / 100) * 360 - 90) * (Math.PI / 180);
  const cx = size / 2;
  const cy = size / 2;
  const innerR = radius - strokeWidth / 2 - 2;
  const outerR = radius + strokeWidth / 2 + 2;
  const x1 = cx + innerR * Math.cos(cutoffAngleRad);
  const y1 = cy + innerR * Math.sin(cutoffAngleRad);
  const x2 = cx + outerR * Math.cos(cutoffAngleRad);
  const y2 = cy + outerR * Math.sin(cutoffAngleRad);

  return (
    <div className="relative inline-flex items-center justify-center shrink-0" style={{ width: size, height: size }}>
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        role="img"
        aria-label={`${label}: ${percentage.toFixed(1)}% (${attended} of ${held} classes)`}
      >
        {/* Background track */}
        <circle
          cx={cx}
          cy={cy}
          r={radius}
          fill="none"
          stroke="var(--neutral-200)"
          strokeWidth={strokeWidth}
        />

        {/* Animated progress arc (rotated -90deg so 0% is top 12 o'clock) */}
        <g transform={`rotate(-90 ${cx} ${cy})`}>
          {prefersReduced ? (
            <circle
              cx={cx}
              cy={cy}
              r={radius}
              fill="none"
              stroke={strokeColor}
              strokeWidth={strokeWidth}
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
            />
          ) : (
            <motion.circle
              cx={cx}
              cy={cy}
              r={radius}
              fill="none"
              stroke={strokeColor}
              strokeWidth={strokeWidth}
              strokeLinecap="round"
              strokeDasharray={circumference}
              initial={{ strokeDashoffset: circumference }}
              animate={{ strokeDashoffset }}
              transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
            />
          )}
        </g>

        {/* 75% cutoff benchmark tick */}
        <line
          x1={x1}
          y1={y1}
          x2={x2}
          y2={y2}
          stroke="var(--neutral-700)"
          strokeWidth={1.75}
          strokeLinecap="round"
        >
          <title>75% Mandatory AICTE Cutoff</title>
        </line>
      </svg>

      {/* Center Display */}
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none px-3">
        <span
          className={`font-serif font-medium tracking-tight text-neutral-900 tabular-nums leading-none ${
            size < 160 ? "text-2xl" : "text-3xl"
          }`}
        >
          <CountUpNumber value={percentage} decimals={1} suffix="%" />
        </span>
        <span
          className={`font-mono text-neutral-500 mt-1 tabular-nums ${
            size < 160 ? "text-[10px]" : "text-[11px]"
          }`}
        >
          {size < 160 ? `${attended}/${held}` : `${attended}/${held} classes`}
        </span>
      </div>
    </div>
  );
};
