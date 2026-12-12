import type { RawJob, Eligibility } from "./types";

const DAYS_BACK = 7;
const cutoff = () => Date.now() - DAYS_BACK * 24 * 60 * 60 * 1000;

function eligibilityFrom(location: string): Eligibility {
  const value = location.toLowerCase();
  if (/\b(worldwide|anywhere|india|india only|asia pacific|apac)\b/.test(value)) {
    return "india_or_worldwide";
  }
  if (/\b(us only|usa only|united states only|canada only|europe only|uk only|eu only)\b/.test(value)) {
    return "not_india_eligible";
  }
  return "unknown";
}

function cleanHtml(input = "") {
  return input.replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&").replace(/\s+/g, " ").trim().slice(0, 12000);
}

async function getJson(url: string) {
  const response = await fetch(url, {
    headers: { "User-Agent": "RemoteJobAgent/1.0 (personal job discovery)" },
    signal: AbortSignal.timeout(25000),
    cache: "no-store"
  });
  if (!response.ok) throw new Error(`Source request failed (${response.status}): ${url}`);
  return response.json();
}

export async function fetchRemotive(): Promise<RawJob[]> {
  const data = await getJson("https://remotive.com/api/remote-jobs?category=software-dev");
  return (data.jobs ?? []).map((j: any) => {
    const location = String(j.candidate_required_location ?? "Unknown");
    return {
      source: "remotive",
      external_id: String(j.id),
      title: String(j.title ?? ""),
      company: String(j.company_name ?? "Unknown company"),
      location_text: location,
      eligibility: eligibilityFrom(location),
      employment_type: String(j.job_type ?? "Not stated"),
      salary_text: String(j.salary ?? "Not disclosed"),
      posted_at: j.publication_date ?? null,
      url: String(j.url ?? ""),
      description_text: cleanHtml(j.description ?? "")
    };
  }).filter((j: RawJob) => j.url && j.title && j.posted_at && Date.parse(j.posted_at) >= cutoff());
}

export async function fetchRemoteOK(): Promise<RawJob[]> {
  const data = await getJson("https://remoteok.com/api?tags=front end");
  return (Array.isArray(data) ? data : []).filter((j: any) => j.id && j.position).map((j: any) => {
    const location = String(j.location ?? j.location_text ?? "Not stated");
    return {
      source: "remoteok",
      external_id: String(j.id),
      title: String(j.position ?? ""),
      company: String(j.company ?? "Unknown company"),
      location_text: location,
      eligibility: eligibilityFrom(location),
      employment_type: String(j.job_type ?? "Not stated"),
      salary_text: [j.salary_min, j.salary_max].filter(Boolean).join(" - ") || "Not disclosed",
      posted_at: j.date ?? null,
      url: String(j.url ?? (j.slug ? `https://remoteok.com/remote-jobs/${j.slug}` : "")),
      description_text: cleanHtml(j.description ?? "")
    };
  }).filter((j: RawJob) => j.url && j.title && j.posted_at && Date.parse(j.posted_at) >= cutoff());
}

export async function fetchRemoteOKFullStack(): Promise<RawJob[]> {
  const data = await getJson("https://remoteok.com/api?tags=full-stack");
  return (Array.isArray(data) ? data : []).filter((j: any) => j.id && j.position).map((j: any) => {
    const location = String(j.location ?? j.location_text ?? "Not stated");
    return {
      source: "remoteok",
      external_id: String(j.id),
      title: String(j.position ?? ""),
      company: String(j.company ?? "Unknown company"),
      location_text: location,
      eligibility: eligibilityFrom(location),
      employment_type: String(j.job_type ?? "Not stated"),
      salary_text: [j.salary_min, j.salary_max].filter(Boolean).join(" - ") || "Not disclosed",
      posted_at: j.date ?? null,
      url: String(j.url ?? (j.slug ? `https://remoteok.com/remote-jobs/${j.slug}` : "")),
      description_text: cleanHtml(j.description ?? "")
    };
  }).filter((j: RawJob) => j.url && j.title && j.posted_at && Date.parse(j.posted_at) >= cutoff());
}

export async function fetchAllJobs(): Promise<RawJob[]> {
  const settled = await Promise.allSettled([fetchRemotive(), fetchRemoteOK(), fetchRemoteOKFullStack()]);
  const jobs: RawJob[] = [];
  for (const result of settled) {
    if (result.status === "fulfilled") jobs.push(...result.value);
    else console.error("A job source failed:", result.reason);
  }
  const unique = new Map<string, RawJob>();
  for (const job of jobs) unique.set(`${job.source}:${job.external_id}`, job);
  return [...unique.values()].sort((a, b) => Date.parse(b.posted_at ?? "") - Date.parse(a.posted_at ?? ""));
}
