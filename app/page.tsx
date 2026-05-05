"use client";

import { useEffect, useRef, useState } from "react";
import { experimental_useObject as useObject } from "@ai-sdk/react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, ChevronDown, ChevronUp, RotateCcw, Code2 } from "lucide-react";
import { InputPanel } from "@/components/inputs/InputPanel";
import { AnalysisPanel } from "@/components/analysis/AnalysisPanel";
import { GridPattern } from "@/components/ui/GridPattern";
import { Button } from "@/components/ui/Button";
import { DemoBanner } from "@/components/DemoBanner";
import { MatchAnalysisSchema, type TailoringStyle } from "@/lib/ai/schemas";
import { cn } from "@/lib/utils";

const STYLE_LABEL: Record<TailoringStyle, string> = {
  faang: "FAANG",
  startup: "Startup",
  frontend: "Frontend",
  platform: "Platform",
};

export default function Home() {
  const [resumeText, setResumeText] = useState("");
  const [jdText, setJdText] = useState("");
  const [style, setStyle] = useState<TailoringStyle>("faang");
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [inputsOpen, setInputsOpen] = useState(true);
  const [demoMode, setDemoMode] = useState<boolean | null>(null);
  const analysisRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/health")
      .then((r) => (r.ok ? r.json() : null))
      .then((data: { hasApiKey?: boolean } | null) => {
        if (cancelled || !data) return;
        setDemoMode(!data.hasApiKey);
      })
      .catch(() => {
        if (!cancelled) setDemoMode(null);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const { object, submit, isLoading, error, stop } = useObject({
    api: "/api/analyze",
    schema: MatchAnalysisSchema,
    onError: (err) => {
      console.error("[useObject:onError]", err);
    },
  });

  const onAnalyze = () => {
    setHasSubmitted(true);
    setInputsOpen(false);
    submit({ resumeText, jdText, style });
  };

  const onReset = () => {
    stop();
    setHasSubmitted(false);
    setInputsOpen(true);
  };

  useEffect(() => {
    if (hasSubmitted && analysisRef.current && !error) {
      requestAnimationFrame(() => {
        analysisRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    }
  }, [hasSubmitted, error]);

  const showInputs = inputsOpen || !!error;

  return (
    <div className="relative min-h-screen">
      {demoMode === true && <DemoBanner />}
      <Header
        hasSubmitted={hasSubmitted}
        style={style}
        isLoading={isLoading}
        onReset={onReset}
        onToggleInputs={() => setInputsOpen((v) => !v)}
        inputsOpen={showInputs}
      />

      <main className="mx-auto w-full max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
        {!hasSubmitted && <Hero />}

        <AnimatePresence initial={false}>
          {showInputs && (
            <motion.section
              key="inputs"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
              className="overflow-hidden"
            >
              <div className={cn(hasSubmitted ? "pb-8" : "pb-12")}>
                <InputPanel
                  resumeText={resumeText}
                  jdText={jdText}
                  style={style}
                  onResumeChange={setResumeText}
                  onJdChange={setJdText}
                  onStyleChange={(s) => {
                    setStyle(s);
                    if (hasSubmitted) stop();
                  }}
                  onAnalyze={onAnalyze}
                  isLoading={isLoading}
                  error={error?.message ?? null}
                />
              </div>
            </motion.section>
          )}
        </AnimatePresence>

        {hasSubmitted && !error && (
          <section ref={analysisRef} className="scroll-mt-24">
            <AnalysisPanel data={object} isLoading={isLoading} />
          </section>
        )}

        {!hasSubmitted && <Examples />}
      </main>

      <Footer />
    </div>
  );
}

function Header({
  hasSubmitted,
  style,
  isLoading,
  onReset,
  onToggleInputs,
  inputsOpen,
}: {
  hasSubmitted: boolean;
  style: TailoringStyle;
  isLoading: boolean;
  onReset: () => void;
  onToggleInputs: () => void;
  inputsOpen: boolean;
}) {
  return (
    <header className="sticky top-0 z-30 border-b border-zinc-200/60 bg-white/70 backdrop-blur-md dark:border-zinc-800/60 dark:bg-zinc-950/60">
      <div className="mx-auto flex h-14 w-full max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Logo />
        <div className="flex items-center gap-2">
          {hasSubmitted && (
            <>
              <span className="hidden items-center gap-1.5 rounded-full bg-zinc-100 px-2.5 py-1 text-[11px] font-medium text-zinc-700 sm:inline-flex dark:bg-zinc-900 dark:text-zinc-300">
                <span
                  className={cn(
                    "h-1.5 w-1.5 rounded-full",
                    isLoading ? "animate-pulse bg-indigo-500" : "bg-emerald-500",
                  )}
                />
                {STYLE_LABEL[style]} {isLoading ? "· streaming" : "· ready"}
              </span>
              <Button variant="outline" size="sm" onClick={onToggleInputs}>
                {inputsOpen ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                {inputsOpen ? "Hide inputs" : "Edit inputs"}
              </Button>
              <Button variant="ghost" size="sm" onClick={onReset}>
                <RotateCcw className="h-4 w-4" />
                <span className="hidden sm:inline">Start over</span>
              </Button>
            </>
          )}
        </div>
      </div>
    </header>
  );
}

function Logo() {
  return (
    <Link href="/" className="group flex items-center gap-2.5">
      <div className="relative flex h-8 w-8 items-center justify-center overflow-hidden rounded-xl bg-gradient-to-br from-indigo-500 via-violet-500 to-fuchsia-500 text-white shadow-md shadow-indigo-500/25">
        <Sparkles className="relative h-4 w-4" />
      </div>
      <div className="leading-tight">
        <div className="text-sm font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">TailorIQ</div>
        <div className="text-[10px] font-medium uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
          AI resume tailoring
        </div>
      </div>
    </Link>
  );
}

function Hero() {
  return (
    <section className="relative overflow-hidden pt-12 pb-16 sm:pt-16 sm:pb-20">
      <div className="absolute inset-0 -z-10">
        <GridPattern />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
        className="mx-auto max-w-3xl text-center"
      >
        <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-zinc-200/80 bg-white/70 px-3 py-1 text-xs font-medium text-zinc-600 backdrop-blur-sm dark:border-zinc-800/80 dark:bg-zinc-950/60 dark:text-zinc-400">
          <span className="inline-flex h-1.5 w-1.5 rounded-full bg-emerald-500" />
          Powered by Claude Sonnet 4.6 · Streaming structured outputs
        </div>
        <h1 className="text-4xl font-semibold tracking-tight text-zinc-900 sm:text-5xl md:text-6xl dark:text-zinc-50">
          Tailor your resume to <br className="hidden sm:block" />
          <span className="gradient-text">any job</span> in seconds.
        </h1>
        <p className="mx-auto mt-5 max-w-xl text-base leading-7 text-zinc-600 sm:text-lg dark:text-zinc-400">
          Paste your resume and a job description. Get an{" "}
          <span className="font-medium text-zinc-900 dark:text-zinc-100">ATS score</span>, missing keywords, and
          recruiter-grade feedback — engineered for software engineers.
        </p>
      </motion.div>
    </section>
  );
}

function Examples() {
  const items = [
    { kicker: "01", title: "Paste two things", body: "Your resume and the JD you're targeting. No upload, no signup." },
    { kicker: "02", title: "AI analyzes both", body: "Claude scores ATS fit, finds missing keywords, and critiques in a recruiter's voice." },
    { kicker: "03", title: "Tailor and ship", body: "Switch styles for FAANG, startup, frontend, or platform roles." },
  ];
  return (
    <section className="mt-12 grid grid-cols-1 gap-4 sm:grid-cols-3">
      {items.map((it, i) => (
        <motion.div
          key={it.kicker}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 + i * 0.06 }}
          className="rounded-2xl border border-zinc-200/70 bg-white/40 p-5 backdrop-blur-sm dark:border-zinc-800/70 dark:bg-zinc-950/40"
        >
          <div className="mb-3 font-mono text-[11px] font-semibold uppercase tracking-wider text-indigo-500">
            {it.kicker}
          </div>
          <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-100">{it.title}</h3>
          <p className="mt-1 text-sm leading-6 text-zinc-600 dark:text-zinc-400">{it.body}</p>
        </motion.div>
      ))}
    </section>
  );
}

function Footer() {
  return (
    <footer className="border-t border-zinc-200/60 dark:border-zinc-800/60">
      <div className="mx-auto flex w-full max-w-7xl flex-col items-center justify-between gap-2 px-4 py-6 text-xs text-zinc-500 sm:flex-row sm:px-6 lg:px-8 dark:text-zinc-400">
        <div>TailorIQ · built for engineers, by an engineer</div>
        <span className="inline-flex items-center gap-1.5">
          <Code2 className="h-3.5 w-3.5" />
          Next.js · Claude · Tailwind v4
        </span>
      </div>
    </footer>
  );
}
