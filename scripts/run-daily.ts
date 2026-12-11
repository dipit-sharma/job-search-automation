import { fetchAllJobs } from "../lib/sources";
import { scoreJob } from "../lib/matcher";
import { createAdminClient } from "../lib/supabase-admin";
import { sendDigest } from "../lib/email";
import type { Job, RawJob } from "../lib/types";

async function main() {
  const supabase = createAdminClient();
  const rawJobs = await fetchAllJobs();
  const maxToScore = Number(process.env.MAX_JOBS_TO_SCORE || 50);
  const candidates = rawJobs.slice(0, maxToScore);
  const scored: Job[] = [];

  for (const raw of candidates) {
    try {
      const match = await scoreJob(raw);
      const job: Job = { ...raw, ...match, verified_at: new Date().toISOString() };
      const { error } = await supabase.from("jobs").upsert(job, {
        onConflict: "source,external_id"
      });
      if (error) throw error;
      scored.push(job);
    } catch (error) {
      console.error(`Could not score/store ${raw.source}:${raw.external_id}`, error);
    }
  }

  const threshold = Number(process.env.MIN_MATCH_SCORE || 70);
  const digestJobs = scored.filter(j =>
    j.eligibility === "india_or_worldwide" && j.score >= threshold
  );
  // await sendDigest(digestJobs, rawJobs.length);
  // console.log(JSON.stringify({
  //   discovered: rawJobs.length, evaluated: candidates.length,
  //   stored: scored.length, emailed: digestJobs.length
  // }, null, 2));
}

main().catch(error => {
  console.error(error);
  process.exit(1);
});
