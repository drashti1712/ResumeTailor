import { z } from "zod";

export const TailoringStyle = z.enum(["faang", "startup", "frontend", "platform"]);
export type TailoringStyle = z.infer<typeof TailoringStyle>;

export const Severity = z.enum(["critical", "major", "minor"]);
export const SkillStatus = z.enum(["exact", "synonym", "missing"]);

const ScoreComponent = z.object({
  score: z.number().min(0).max(100).describe("0–100 score for this component"),
  weight: z.number().min(0).max(1).describe("weight in the composite total, 0..1"),
});

export const ATSScoreSchema = z.object({
  total: z.number().min(0).max(100).describe("composite ATS score, 0–100"),
  components: z.object({
    keyword_match: ScoreComponent.extend({
      missing: z.array(z.string()).describe("JD must-have keywords absent from the resume"),
    }),
    skill_coverage: ScoreComponent.extend({
      uncovered: z.array(z.string()).describe("JD responsibilities with no supporting bullet"),
    }),
    action_verb: ScoreComponent.describe("share of bullets starting with strong action verbs"),
    quantification: ScoreComponent.extend({
      flagged_bullets: z.array(z.string()).describe("bullet excerpts that lack metrics"),
    }),
    format_safety: ScoreComponent.extend({
      issues: z.array(z.string()).describe("format/parser red flags"),
    }),
  }),
});

export const KeywordMatchSchema = z.object({
  keyword: z.string(),
  status: SkillStatus,
  evidence: z.string().nullable().describe("short quote from the resume that supports this match, or null if missing"),
});

export const CritiqueIssueSchema = z.object({
  severity: Severity,
  issue: z.string().describe("what is wrong, specific and concrete"),
  suggestion: z.string().describe("concrete fix the user can apply"),
  bullet_excerpt: z.string().nullable().describe("short quote of the offending bullet, or null if not bullet-specific"),
});

export const CritiqueSchema = z.object({
  overall: z.string().describe("two-sentence overall verdict in a recruiter's voice"),
  strengths: z.array(z.string()).describe("3–5 things the candidate is already doing well"),
  issues: z.array(CritiqueIssueSchema).describe("3–8 issues, sorted critical → minor"),
  red_flags: z.array(z.string()).describe("gaps, frequent short stints, etc. Empty array if none."),
});

export const MatchAnalysisSchema = z.object({
  ats: ATSScoreSchema,
  keywords: z.array(KeywordMatchSchema).describe("union of JD must-haves and nice-to-haves with their match status"),
  critique: CritiqueSchema,
});

export type MatchAnalysis = z.infer<typeof MatchAnalysisSchema>;
export type ATSScore = z.infer<typeof ATSScoreSchema>;
export type KeywordMatch = z.infer<typeof KeywordMatchSchema>;
export type Critique = z.infer<typeof CritiqueSchema>;
