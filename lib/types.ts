export type Eligibility = "india_or_worldwide" | "not_india_eligible" | "unknown";
export type Recommendation = "apply" | "review" | "skip";

export type Job = {
  source: string;
  external_id: string;
  title: string;
  company: string;
  location_text: string;
  eligibility: Eligibility;
  employment_type: string;
  salary_text: string;
  posted_at: string | null;
  url: string;
  description_text: string;
  score: number;
  match_summary: string;
  strengths: string[];
  gaps: string[];
  recommendation: Recommendation;
  verified_at: string;
};

export type RawJob = Omit<Job,
  "score" | "match_summary" | "strengths" | "gaps" | "recommendation" | "verified_at"
>;
