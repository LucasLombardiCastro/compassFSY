"use client";

import { motion } from "framer-motion";

import { cn } from "@/lib/utils";

export function progressColor(pct: number) {
  return pct >= 100
    ? "#6DB344"
    : pct >= 50
      ? "#01B6D1"
      : pct >= 25
        ? "#F68D2E"
        : "#E10F54";
}

interface ProgressRingProps {
  value: number;
  color?: string;
  size?: number;
  stroke?: number;
  className?: string;
}

export function ProgressRing({
  value,
  color,
  size = 58,
  stroke = 6,
  className,
}: ProgressRingProps) {
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const resolved = color ?? progressColor(value);

  return (
    <div
      className={cn("relative shrink-0", className)}
      style={{ width: size, height: size }}
    >
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="hsl(var(--muted))"
          strokeWidth={stroke}
        />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={resolved}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: circumference * (1 - value / 100) }}
          transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
        />
      </svg>
      <span
        className="absolute inset-0 flex items-center justify-center text-sm font-extrabold tabular-nums"
        style={{ color: resolved }}
      >
        {value}%
      </span>
    </div>
  );
}
