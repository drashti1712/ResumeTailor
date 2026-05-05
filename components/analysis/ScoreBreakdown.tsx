"use client";

import { motion } from "framer-motion";
import type { ATSScore } from "@/lib/ai/schemas";
import { cn } from "@/lib/utils";

const COMPONENTS: Array<{ key: keyof ATSScore["components"]; label: string }> = [
  { key: "keyword_match", label: "Keyword match" },
  { key: "skill_coverage", label: "Skill coverage" },
  { key: "quantification", label: "Quantification" },
  { key: "action_verb", label: "Action verbs" },
  { key: "format_safety", label: "Format safety" },
];

function scoreColor(score: number) {
  if (score >= 80) return "bg-emerald-500";
  if (score >= 60) return "bg-amber-500";
  return "bg-rose-500";
}

interface Props {
  ats: Partial<ATSScore> | undefined;
}

export function ScoreBreakdown({ ats }: Props) {
  if (!ats?.components) {
    return null;
  }

  return (
    <div className="space-y-3">
      {COMPONENTS.map(({ key, label }) => {
        const c = ats.components?.[key] as { score?: number; weight?: number } | undefined;
        const score = typeof c?.score === "number" ? Math.max(0, Math.min(100, c.score)) : null;
        const weight = typeof c?.weight === "number" ? c.weight : null;
        return (
          <div key={key} className="grid grid-cols-[140px_1fr_56px] items-center gap-3 text-sm">
            <div className="text-zinc-700 dark:text-zinc-300">
              {label}
              {weight !== null && (
                <span className="ml-1.5 text-xs text-zinc-400 dark:text-zinc-500">
                  · {Math.round(weight * 100)}%
                </span>
              )}
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800">
              {score !== null && (
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${score}%` }}
                  transition={{ type: "spring", stiffness: 90, damping: 18 }}
                  className={cn("h-full rounded-full", scoreColor(score))}
                />
              )}
            </div>
            <div className="text-right font-mono tabular-nums text-zinc-900 dark:text-zinc-100">
              {score === null ? "—" : score}
            </div>
          </div>
        );
      })}
    </div>
  );
}
