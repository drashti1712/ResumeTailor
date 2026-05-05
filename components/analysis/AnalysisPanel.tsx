"use client";

import type { DeepPartial } from "ai";
import { motion } from "framer-motion";
import { Sparkles } from "lucide-react";
import type { MatchAnalysis } from "@/lib/ai/schemas";
import { Card, CardSubtitle, CardTitle } from "@/components/ui/Card";
import { ATSScoreGauge } from "./ATSScoreGauge";
import { ScoreBreakdown } from "./ScoreBreakdown";
import { KeywordChips } from "./KeywordChips";
import { RecruiterFeedback } from "./RecruiterFeedback";

interface Props {
  data: DeepPartial<MatchAnalysis> | undefined;
  isLoading: boolean;
}

const fadeUp = {
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.4, ease: [0.16, 1, 0.3, 1] as [number, number, number, number] },
};

export function AnalysisPanel({ data, isLoading }: Props) {
  const ats = data?.ats;
  const total = typeof ats?.total === "number" ? ats.total : undefined;
  const keywords = data?.keywords as MatchAnalysis["keywords"] | undefined;
  const critique = data?.critique;

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
      <motion.div {...fadeUp} className="lg:col-span-2">
        <Card className="overflow-hidden">
          <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-indigo-500/40 to-transparent" />
          <div className="flex items-start justify-between">
            <div>
              <CardTitle>Match analysis</CardTitle>
              <CardSubtitle>Composite ATS score with component breakdown</CardSubtitle>
            </div>
            {isLoading && (
              <div className="inline-flex items-center gap-1.5 rounded-full bg-indigo-500/10 px-2.5 py-1 text-[11px] font-medium text-indigo-600 dark:text-indigo-400">
                <Sparkles className="h-3 w-3" />
                streaming
              </div>
            )}
          </div>

          <div className="mt-6 grid grid-cols-1 items-center gap-8 md:grid-cols-[auto_1fr]">
            <ATSScoreGauge value={total} isStreaming={isLoading && total === undefined} />
            <div className="min-w-0">
              <ScoreBreakdown ats={ats as MatchAnalysis["ats"] | undefined} />
              {!ats && isLoading && (
                <div className="space-y-3" aria-hidden>
                  {[0, 1, 2, 3, 4].map((i) => (
                    <div
                      key={i}
                      className="h-2 animate-pulse rounded-full bg-zinc-200/70 dark:bg-zinc-800/70"
                      style={{ animationDelay: `${i * 80}ms` }}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>
        </Card>
      </motion.div>

      <motion.div {...fadeUp} transition={{ ...fadeUp.transition, delay: 0.05 }}>
        <Card className="h-full">
          <CardTitle>Recruiter feedback</CardTitle>
          <CardSubtitle>Critique in a senior recruiter&rsquo;s voice</CardSubtitle>
          <div className="mt-4">
            <RecruiterFeedback critique={critique as Partial<MatchAnalysis["critique"]> | undefined} />
          </div>
        </Card>
      </motion.div>

      <motion.div {...fadeUp} transition={{ ...fadeUp.transition, delay: 0.1 }} className="lg:col-span-3">
        <Card>
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div>
              <CardTitle>Keyword coverage</CardTitle>
              <CardSubtitle>How well your resume mirrors the JD vocabulary</CardSubtitle>
            </div>
            <div className="flex items-center gap-3 text-[11px] text-zinc-500 dark:text-zinc-400">
              <Legend dotClass="bg-emerald-500" label="exact" />
              <Legend dotClass="bg-amber-500" label="synonym" />
              <Legend dotClass="bg-rose-500" label="missing" />
            </div>
          </div>
          <div className="mt-4">
            <KeywordChips keywords={keywords} />
          </div>
        </Card>
      </motion.div>
    </div>
  );
}

function Legend({ dotClass, label }: { dotClass: string; label: string }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <span className={`inline-block h-1.5 w-1.5 rounded-full ${dotClass}`} />
      {label}
    </span>
  );
}
