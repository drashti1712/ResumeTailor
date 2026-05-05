"use client";

import { motion } from "framer-motion";
import { TriangleAlert, Info, Zap } from "lucide-react";
import type { Critique } from "@/lib/ai/schemas";
import { cn } from "@/lib/utils";

const SEVERITY = {
  critical: {
    cls: "border-rose-200 bg-rose-50/60 dark:border-rose-900/60 dark:bg-rose-950/20",
    pillCls: "bg-rose-100 text-rose-700 dark:bg-rose-900/40 dark:text-rose-300",
    Icon: Zap,
    label: "Critical",
  },
  major: {
    cls: "border-amber-200 bg-amber-50/60 dark:border-amber-900/60 dark:bg-amber-950/20",
    pillCls: "bg-amber-100 text-amber-700 dark:bg-amber-900/40 dark:text-amber-300",
    Icon: TriangleAlert,
    label: "Major",
  },
  minor: {
    cls: "border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950",
    pillCls: "bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300",
    Icon: Info,
    label: "Minor",
  },
} as const;

interface Props {
  critique: Partial<Critique> | undefined;
}

export function RecruiterFeedback({ critique }: Props) {
  if (!critique) {
    return (
      <div className="text-sm text-zinc-500 dark:text-zinc-400">
        Recruiter feedback will appear here as it streams in…
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {critique.overall && (
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-sm leading-6 text-zinc-700 dark:text-zinc-300"
        >
          {critique.overall}
        </motion.p>
      )}

      {!!critique.strengths?.length && (
        <div>
          <div className="mb-2 text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
            Strengths
          </div>
          <ul className="space-y-1.5">
            {critique.strengths
              .filter((s): s is string => typeof s === "string" && s.length > 0)
              .map((s, i) => (
                <motion.li
                  key={i}
                  initial={{ opacity: 0, x: -4 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.04 }}
                  className="flex gap-2 text-sm text-zinc-700 dark:text-zinc-300"
                >
                  <span className="mt-2 inline-block h-1 w-1 shrink-0 rounded-full bg-emerald-500" />
                  {s}
                </motion.li>
              ))}
          </ul>
        </div>
      )}

      {!!critique.issues?.length && (
        <div>
          <div className="mb-2 text-xs font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
            Issues
          </div>
          <div className="space-y-2">
            {critique.issues
              .filter(
                (i): i is { severity: keyof typeof SEVERITY; issue: string; suggestion: string; bullet_excerpt: string | null } =>
                  !!i?.severity && !!i?.issue && !!i?.suggestion,
              )
              .map((issue, i) => {
                const sev = SEVERITY[issue.severity];
                const Icon = sev.Icon;
                return (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.04 }}
                    className={cn("rounded-lg border p-3", sev.cls)}
                  >
                    <div className="mb-1.5 flex items-center gap-2">
                      <span
                        className={cn(
                          "inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-xs font-medium",
                          sev.pillCls,
                        )}
                      >
                        <Icon className="h-3 w-3" aria-hidden />
                        {sev.label}
                      </span>
                    </div>
                    <p className="text-sm text-zinc-900 dark:text-zinc-100">{issue.issue}</p>
                    {issue.bullet_excerpt && (
                      <p className="mt-1 font-mono text-xs italic text-zinc-500 dark:text-zinc-400">
                        “{issue.bullet_excerpt}”
                      </p>
                    )}
                    <p className="mt-1.5 text-sm text-zinc-600 dark:text-zinc-400">
                      <span className="font-medium text-zinc-700 dark:text-zinc-300">Fix:</span>{" "}
                      {issue.suggestion}
                    </p>
                  </motion.div>
                );
              })}
          </div>
        </div>
      )}

      {!!critique.red_flags?.length && (
        <div>
          <div className="mb-2 text-xs font-semibold uppercase tracking-wider text-rose-600 dark:text-rose-400">
            Red flags
          </div>
          <ul className="space-y-1.5">
            {critique.red_flags
              .filter((f): f is string => typeof f === "string" && f.length > 0)
              .map((f, i) => (
                <li key={i} className="flex gap-2 text-sm text-zinc-700 dark:text-zinc-300">
                  <span className="mt-2 inline-block h-1 w-1 shrink-0 rounded-full bg-rose-500" />
                  {f}
                </li>
              ))}
          </ul>
        </div>
      )}
    </div>
  );
}
