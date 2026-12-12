import OpenAI from "openai";
import { candidateProfile } from "./profile";
import type { RawJob, Job } from "./types";

const schema = {
  type: "object",
  additionalProperties: false,
  properties: {
    score: { type: "integer" },
    match_summary: { type: "string" },
    strengths: { type: "array", items: { type: "string" } },
    gaps: { type: "array", items: { type: "string" } },
    recommendation: { type: "string", enum: ["apply", "review", "skip"] }
  },
  required: ["score", "match_summary", "strengths", "gaps", "recommendation"]
} as const;

export async function scoreJob(job: RawJob): Promise<Pick<Job,
  "score" | "match_summary" | "strengths" | "gaps" | "recommendation"
>> {
  const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  const response = await client.responses.create({
    model: process.env.OPENAI_MODEL || "gpt-6.2-astra",
    instructions: [
      "You are a careful technical recruiter evaluating job fit.",
      "Only use facts present in the candidate profile and job description.",
      "Do not assume a skill, salary, location eligibility or qualification.",
      "Score technical fit and seniority fit, not the candidate's personal traits.",
      "If the job explicitly excludes India, recommend skip regardless of technical fit.",
      "If India eligibility is unknown, do not recommend apply; use review.",
      "A high score does not override location eligibility.",
      "Do not infer salary when not disclosed.",
      "The Applicant is a front-end developer with 3 years of experience with Mobile and Web Frontend",
      "The applicant is well versed with Typescript, Javascript, React JS, React Native, React Js and Next JS",
      "He has worked on web vitals improvement",
      "He is good with system design, he has worked with companies like MakeMyTrip, Zee5 and Games24x7",
      "Knows state management tools like Redux, Zustand, React Query",
      "The candidate also know backend architectures and eligible for full-stack roles, he is well versde with Nodes JS",
      "He has worked on server-side and client-sid erendering.",
      "The applicant is looking for a remote job worlwide, the candidate is from India"
    ].join(" "),
    input: JSON.stringify({ candidate: candidateProfile, job }),
    text: {
      format: {
        type: "json_schema",
        name: "job_match",
        strict: true,
        schema
      }
    },
    max_output_tokens: 700
  });

  const parsed = JSON.parse(response.output_text) as {
    score: number; match_summary: string; strengths: string[];
    gaps: string[]; recommendation: "apply" | "review" | "skip";
  };
  return {
    score: Math.max(0, Math.min(100, parsed.score)),
    match_summary: parsed.match_summary,
    strengths: parsed.strengths,
    gaps: parsed.gaps,
    recommendation: job.eligibility === "not_india_eligible" ? "skip" :
      job.eligibility === "unknown" && parsed.recommendation === "apply" ? "review" :
      parsed.recommendation
  };
}
