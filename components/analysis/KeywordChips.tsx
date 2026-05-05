"use client";

import { Check, CircleSlash, EqualApproximately } from "lucide-react";
import { motion } from "framer-motion";
import type { KeywordMatch } from "@/lib/ai/schemas";
import { cn } from "@/lib/utils";

const STATUS_STYLE = {
  exact: {
    cls: "bg-emerald-50 text-emerald-700 ring-emerald-600/20 dark:bg-emerald-950/40 dark:text-emerald-300 dark:ring-emerald-400/30",
    Icon: Check,
    aria: "matched exactly",
  },
  synonym: {
    cls: "bg-amber-50 text-amber-700 ring-amber-600/20 dark:bg-amber-950/40 dark:text-amber-300 dark:ring-amber-400/30",
    Icon: EqualApproximately,
    aria: "matched as a synonym",
  },
  missing: {
    cls: "bg-rose-50 text-rose-700 ring-rose-600/20 dark:bg-rose-950/40 dark:text-rose-300 dark:ring-rose-400/30",
    Icon: CircleSlash,
    aria: "missing from resume",
  },
} as const;

interface Props {
  keywords: Array<Partial<KeywordMatch>> | undefined;
}

export function KeywordChips({ keywords }: Props) {
  if (!keywords?.length) {
    return (
      <div className="text-sm text-zinc-500 dark:text-zinc-400">
        Keywords will appear here as the analysis streams in…
      </div>
    );
  }

  const valid = keywords.filter(
    (k): k is KeywordMatch & { evidence: string | null } =>
      typeof k.keyword === "string" && k.keyword.length > 0 && !!k.status,
  );

  return (
    <div className="flex flex-wrap gap-1.5">
      {valid.map((k, i) => {
        const style = STATUS_STYLE[k.status];
        const Icon = style.Icon;
        return (
          <motion.span
            key={`${k.keyword}-${i}`}
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.18, delay: Math.min(i * 0.02, 0.4) }}
            title={k.evidence ?? `Missing: ${k.keyword}`}
            className={cn(
              "inline-flex items-center gap-1 rounded-md px-2 py-1 font-mono text-xs ring-1 ring-inset",
              style.cls,
            )}
          >
            <Icon className="h-3 w-3" aria-hidden />
            <span className="sr-only">{style.aria}: </span>
            {k.keyword}
          </motion.span>
        );
      })}
    </div>
  );
}
