"use client";

import { Sparkles, LoaderCircle, FileText, Briefcase } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Textarea } from "@/components/ui/Textarea";
import type { TailoringStyle } from "@/lib/ai/schemas";
import { cn } from "@/lib/utils";

const STYLES: Array<{ value: TailoringStyle; label: string; hint: string }> = [
  { value: "faang", label: "FAANG", hint: "scale, scope, OKRs" },
  { value: "startup", label: "Startup", hint: "ownership, velocity" },
  { value: "frontend", label: "Frontend", hint: "a11y, perf, design" },
  { value: "platform", label: "Platform", hint: "SLOs, infra, DX" },
];

interface Props {
  resumeText: string;
  jdText: string;
  style: TailoringStyle;
  onResumeChange: (v: string) => void;
  onJdChange: (v: string) => void;
  onStyleChange: (v: TailoringStyle) => void;
  onAnalyze: () => void;
  isLoading: boolean;
  error: string | null;
}

export function InputPanel({
  resumeText,
  jdText,
  style,
  onResumeChange,
  onJdChange,
  onStyleChange,
  onAnalyze,
  isLoading,
  error,
}: Props) {
  const canAnalyze = resumeText.trim().length >= 50 && jdText.trim().length >= 50 && !isLoading;
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <Field
          icon={<FileText className="h-3.5 w-3.5" />}
          label="Your resume"
          hint="paste plain text · PDF/DOCX coming soon"
        >
          <Textarea
            value={resumeText}
            onChange={(e) => onResumeChange(e.target.value)}
            placeholder="Paste the full text of your resume here…"
            rows={16}
            spellCheck={false}
          />
          <CharCount value={resumeText} min={50} />
        </Field>
        <Field
          icon={<Briefcase className="h-3.5 w-3.5" />}
          label="Job description"
          hint="paste the full posting"
        >
          <Textarea
            value={jdText}
            onChange={(e) => onJdChange(e.target.value)}
            placeholder="Paste the JD here…"
            rows={16}
            spellCheck={false}
          />
          <CharCount value={jdText} min={50} />
        </Field>
      </div>

      <div className="flex flex-col gap-4 rounded-2xl border border-zinc-200/70 bg-white/40 p-4 backdrop-blur-sm sm:flex-row sm:items-end sm:justify-between dark:border-zinc-800/70 dark:bg-zinc-950/40">
        <div>
          <div className="mb-2.5 text-[11px] font-semibold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
            Tailoring style
          </div>
          <div className="flex flex-wrap gap-2">
            {STYLES.map((s) => (
              <StyleChip
                key={s.value}
                active={style === s.value}
                onClick={() => onStyleChange(s.value)}
                label={s.label}
                hint={s.hint}
              />
            ))}
          </div>
        </div>
        <Button size="lg" onClick={onAnalyze} disabled={!canAnalyze} className="sm:min-w-[180px]">
          {isLoading ? (
            <>
              <LoaderCircle className="h-4 w-4 animate-spin" />
              Analyzing…
            </>
          ) : (
            <>
              <Sparkles className="h-4 w-4" />
              Analyze
            </>
          )}
        </Button>
      </div>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50/80 p-3 text-sm text-rose-700 backdrop-blur-sm dark:border-rose-900/60 dark:bg-rose-950/30 dark:text-rose-300">
          {error}
        </div>
      )}
    </div>
  );
}

function Field({
  icon,
  label,
  hint,
  children,
}: {
  icon: React.ReactNode;
  label: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <div className="mb-2 flex items-baseline justify-between">
        <label className="inline-flex items-center gap-1.5 text-sm font-medium text-zinc-900 dark:text-zinc-100">
          <span className="text-zinc-400 dark:text-zinc-500">{icon}</span>
          {label}
        </label>
        {hint && <span className="text-[11px] text-zinc-500 dark:text-zinc-400">{hint}</span>}
      </div>
      {children}
    </div>
  );
}

function CharCount({ value, min }: { value: string; min: number }) {
  const len = value.trim().length;
  const ok = len >= min;
  return (
    <div
      className={cn(
        "mt-1.5 text-right text-xs tabular-nums",
        ok ? "text-zinc-400 dark:text-zinc-600" : "text-amber-600 dark:text-amber-400",
      )}
    >
      {len.toLocaleString()} chars{!ok && ` · need ${min}+`}
    </div>
  );
}

function StyleChip({
  active,
  onClick,
  label,
  hint,
}: {
  active: boolean;
  onClick: () => void;
  label: string;
  hint: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "group rounded-xl border px-3.5 py-2 text-left transition-all duration-150",
        active
          ? "border-indigo-500/70 bg-gradient-to-br from-indigo-50 to-violet-50 shadow-sm dark:border-indigo-400/60 dark:from-indigo-950/40 dark:to-violet-950/30"
          : "border-zinc-200 bg-white/60 hover:border-zinc-300 hover:bg-white dark:border-zinc-800 dark:bg-zinc-950/40 dark:hover:border-zinc-700 dark:hover:bg-zinc-950",
      )}
    >
      <div
        className={cn(
          "text-sm font-medium leading-tight",
          active ? "text-indigo-700 dark:text-indigo-300" : "text-zinc-900 dark:text-zinc-100",
        )}
      >
        {label}
      </div>
      <div className="mt-0.5 text-[11px] text-zinc-500 dark:text-zinc-400">{hint}</div>
    </button>
  );
}
