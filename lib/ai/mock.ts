import type { MatchAnalysis, TailoringStyle } from "./schemas";

const STYLE_TWIST: Record<TailoringStyle, { extraKeywords: string[]; toneNote: string }> = {
  faang: {
    extraKeywords: ["distributed systems", "design docs", "on-call", "OKRs"],
    toneNote: "FAANG hiring bars expect quantified scope and cross-team leadership.",
  },
  startup: {
    extraKeywords: ["zero-to-one", "shipping velocity", "customer interviews"],
    toneNote: "Startups want owners. Bullets should sound less like “contributed to” and more like “shipped end-to-end.”",
  },
  frontend: {
    extraKeywords: ["Core Web Vitals", "design system", "accessibility (WCAG 2.2)"],
    toneNote: "Frontend leads scan for perf wins (LCP/INP/CLS) and design-system contributions, not just framework lists.",
  },
  platform: {
    extraKeywords: ["SLOs", "p99 latency", "developer productivity"],
    toneNote: "Platform interviewers want reliability numbers and infra-cost wins, not generic devops buzzwords.",
  },
};

export function buildMockAnalysis(style: TailoringStyle, resumeText: string, jdText: string): MatchAnalysis {
  const seed = (resumeText.length + jdText.length) % 13;
  const total = 68 + seed;
  const twist = STYLE_TWIST[style];

  const baseExact = ["TypeScript", "React", "Node.js", "REST APIs", "Git"];
  const baseSynonym = [
    { keyword: "Kubernetes", evidence: "Deployed services on K8s clusters across 3 regions" },
    { keyword: "PostgreSQL", evidence: "Built data layer on Postgres with read replicas" },
  ];
  const baseMissing = ["GraphQL", "gRPC", "Terraform", ...twist.extraKeywords].slice(0, 6);

  return {
    ats: {
      total,
      components: {
        keyword_match: {
          score: Math.max(0, total - 8),
          weight: 0.3,
          missing: baseMissing.slice(0, 3),
        },
        skill_coverage: {
          score: Math.max(0, total - 4),
          weight: 0.25,
          uncovered: ["Lead a multi-quarter platform migration", "Mentor 2+ engineers"],
        },
        action_verb: {
          score: 84,
          weight: 0.1,
        },
        quantification: {
          score: 62,
          weight: 0.2,
          flagged_bullets: [
            "Improved performance of the search service",
            "Worked on internal tooling used by the org",
          ],
        },
        format_safety: {
          score: 92,
          weight: 0.15,
          issues: ["Inconsistent date format between roles"],
        },
      },
    },
    keywords: [
      ...baseExact.map((k) => ({ keyword: k, status: "exact" as const, evidence: `Listed in skills section` })),
      ...baseSynonym.map((m) => ({ keyword: m.keyword, status: "synonym" as const, evidence: m.evidence })),
      ...baseMissing.map((k) => ({ keyword: k, status: "missing" as const, evidence: null })),
    ],
    critique: {
      overall: `${twist.toneNote} The overall narrative is solid, but a recruiter scanning in 8 seconds will miss the impact because the bullets emphasize activity over outcomes.`,
      strengths: [
        "Clear progression of titles across 3 roles in the last 5 years",
        "Strong technical breadth: backend services, data layer, and frontend shipped to production",
        "One genuine quantified win in the most recent role makes it credible",
      ],
      issues: [
        {
          severity: "critical",
          issue: "Two of your top-three bullets describe activity (“worked on”, “helped with”) instead of outcomes a hiring manager can compare.",
          suggestion: "Rewrite each as: <Strong verb> <what shipped> <metric/scope> <business impact>. E.g., “Shipped checkout v2 to 100% of users; cut p95 from 800ms to 220ms, increasing conversion 4.1%.”",
          bullet_excerpt: "Worked on internal tooling used by the org",
        },
        {
          severity: "major",
          issue: `Missing keywords from the JD: ${baseMissing.slice(0, 3).join(", ")}.`,
          suggestion: "If you have any exposure (even side projects), add a single bullet under the most relevant role. If not, weave the closest synonym from your existing experience.",
          bullet_excerpt: null,
        },
        {
          severity: "major",
          issue: "Skills section reads as a buzzword list rather than evidence-backed expertise.",
          suggestion: "Group into Languages / Frameworks / Tools, and only include items with at least one supporting bullet in your experience.",
          bullet_excerpt: null,
        },
        {
          severity: "minor",
          issue: "Inconsistent date format between roles (“May 2022” vs “2021-08”).",
          suggestion: "Normalize to “Mon YYYY” across the entire resume; ATS parsers occasionally drop one of the formats.",
          bullet_excerpt: null,
        },
        {
          severity: "minor",
          issue: "Education section is below projects; for someone with > 3 years of experience, projects can sometimes be cut to keep the resume to one page.",
          suggestion: "If you keep projects, prune to your two strongest with quantified outcomes. Otherwise drop and lift Education up.",
          bullet_excerpt: null,
        },
      ],
      red_flags: [],
    },
  };
}

export function streamMockAnalysis(analysis: MatchAnalysis): Response {
  const json = JSON.stringify(analysis);
  const encoder = new TextEncoder();
  const totalDurationMs = 2400;
  const chunkSize = 24;
  const chunkCount = Math.ceil(json.length / chunkSize);
  const delayMs = Math.max(8, Math.floor(totalDurationMs / chunkCount));

  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      try {
        for (let i = 0; i < json.length; i += chunkSize) {
          controller.enqueue(encoder.encode(json.slice(i, i + chunkSize)));
          await new Promise((r) => setTimeout(r, delayMs));
        }
        controller.close();
      } catch (err) {
        controller.error(err);
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "X-Demo-Mode": "1",
      "Cache-Control": "no-store",
    },
  });
}
