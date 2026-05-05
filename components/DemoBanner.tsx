"use client";

import { motion } from "framer-motion";
import { FlaskConical, KeyRound, X } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";

interface Props {
  className?: string;
}

export function DemoBanner({ className }: Props) {
  const [dismissed, setDismissed] = useState(false);
  if (dismissed) return null;
  return (
    <motion.div
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className={cn(
        "relative overflow-hidden border-b border-amber-300/40 bg-gradient-to-r from-amber-50 via-amber-50/80 to-orange-50/80 backdrop-blur-md",
        "dark:border-amber-800/40 dark:from-amber-950/40 dark:via-amber-950/30 dark:to-orange-950/30",
        className,
      )}
      role="status"
    >
      <div className="mx-auto flex w-full max-w-7xl items-center gap-3 px-4 py-2.5 text-sm sm:px-6 lg:px-8">
        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-amber-500/15 text-amber-700 dark:text-amber-300">
          <FlaskConical className="h-3.5 w-3.5" />
        </span>
        <p className="min-w-0 text-amber-900 dark:text-amber-200">
          <span className="font-semibold">Demo mode</span>
          <span className="ml-2 hidden text-amber-700/90 sm:inline dark:text-amber-300/80">
            No <code className="font-mono text-[12px]">ANTHROPIC_API_KEY</code> set — analyses return realistic mock data so you can preview the full flow.
          </span>
          <span className="ml-2 inline text-amber-700/90 sm:hidden dark:text-amber-300/80">
            Returning mock results — set an API key to enable real analysis.
          </span>
        </p>
        <a
          href="https://console.anthropic.com/settings/keys"
          target="_blank"
          rel="noopener noreferrer"
          className="ml-auto hidden shrink-0 items-center gap-1 rounded-md border border-amber-300/60 bg-white/70 px-2 py-1 text-xs font-medium text-amber-800 hover:bg-white sm:inline-flex dark:border-amber-700/60 dark:bg-zinc-950/40 dark:text-amber-200 dark:hover:bg-zinc-950/70"
        >
          <KeyRound className="h-3 w-3" />
          Get a key
        </a>
        <button
          aria-label="Dismiss demo mode banner"
          onClick={() => setDismissed(true)}
          className="shrink-0 rounded-md p-1 text-amber-700/70 hover:bg-amber-500/10 hover:text-amber-900 dark:text-amber-300/70 dark:hover:text-amber-100"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
    </motion.div>
  );
}
