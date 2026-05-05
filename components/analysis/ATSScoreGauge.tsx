"use client";

import { motion, useMotionValue, useTransform, animate } from "framer-motion";
import { useEffect, useId } from "react";
import { cn } from "@/lib/utils";

const RADIUS = 80;
const STROKE = 12;
const SIZE = (RADIUS + STROKE) * 2;
const CIRC = 2 * Math.PI * RADIUS;

interface Props {
  value: number | undefined;
  label?: string;
  className?: string;
  isStreaming?: boolean;
}

function bandColors(v: number | null): { from: string; to: string; tag: string } {
  if (v === null) return { from: "#a1a1aa", to: "#71717a", tag: "Calculating" };
  if (v >= 80) return { from: "#10b981", to: "#34d399", tag: "Strong match" };
  if (v >= 60) return { from: "#f59e0b", to: "#fbbf24", tag: "Needs work" };
  return { from: "#f43f5e", to: "#fb7185", tag: "Misaligned" };
}

export function ATSScoreGauge({ value, label = "ATS Score", className, isStreaming }: Props) {
  const v = typeof value === "number" ? Math.max(0, Math.min(100, Math.round(value))) : null;
  const progress = useMotionValue(0);
  const display = useTransform(progress, (p) => Math.round(p));
  const dashOffset = useTransform(progress, (p) => CIRC * (1 - p / 100));
  const gradientId = useId();

  useEffect(() => {
    if (v === null) return;
    const controls = animate(progress, v, { type: "spring", stiffness: 80, damping: 18 });
    return () => controls.stop();
  }, [v, progress]);

  const colors = bandColors(v);

  return (
    <div className={cn("flex flex-col items-center gap-3", className)}>
      <div className="relative">
        <svg
          width={SIZE}
          height={SIZE}
          viewBox={`0 0 ${SIZE} ${SIZE}`}
          aria-label={`${label}: ${v ?? "calculating"} out of 100`}
          role="img"
        >
          <defs>
            <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={colors.from} />
              <stop offset="100%" stopColor={colors.to} />
            </linearGradient>
          </defs>

          <circle
            cx={SIZE / 2}
            cy={SIZE / 2}
            r={RADIUS}
            fill="none"
            strokeWidth={STROKE}
            className="stroke-zinc-200/70 dark:stroke-zinc-800"
          />

          {isStreaming && v === null && (
            <circle
              cx={SIZE / 2}
              cy={SIZE / 2}
              r={RADIUS}
              fill="none"
              strokeWidth={STROKE}
              strokeDasharray={`${CIRC * 0.18} ${CIRC * 0.82}`}
              stroke={`url(#${gradientId})`}
              strokeLinecap="round"
              transform={`rotate(-90 ${SIZE / 2} ${SIZE / 2})`}
              className="origin-center animate-spin [animation-duration:1.6s]"
            />
          )}

          <motion.circle
            cx={SIZE / 2}
            cy={SIZE / 2}
            r={RADIUS}
            fill="none"
            strokeWidth={STROKE}
            strokeLinecap="round"
            strokeDasharray={CIRC}
            stroke={`url(#${gradientId})`}
            style={{ strokeDashoffset: dashOffset }}
            transform={`rotate(-90 ${SIZE / 2} ${SIZE / 2})`}
          />
        </svg>

        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
          <motion.span className="font-mono text-5xl font-semibold tabular-nums text-zinc-900 dark:text-zinc-50">
            {v === null ? "—" : display}
          </motion.span>
          <span className="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400">{label}</span>
        </div>
      </div>

      <div
        className="rounded-full px-3 py-0.5 text-[11px] font-medium tracking-wide uppercase"
        style={{
          color: colors.from,
          backgroundColor: `${colors.from}1a`,
        }}
      >
        {colors.tag}
      </div>
    </div>
  );
}
