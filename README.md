# Remote Job Agent — Phase 1

A starter for a daily remote-job discovery pipeline:
- Fetches public listings from Remotive and Remote OK.
- Keeps listings posted in the last 7 days.
- Explicitly classifies India/worldwide eligibility; unknown is not treated as eligible.
- Uses OpenAI Structured Outputs to score fit against `lib/profile.ts`.
- Upserts results into Supabase (deduplicated by source + external ID).
- Emails an HTML digest through Resend.
- Provides a private, Supabase-authenticated Next.js dashboard.
- Runs daily from GitHub Actions at approximately 08:00 India time, plus manual dispatch.

## 1. Create the services

1. Create a Supabase project: https://supabase.com/
2. In Supabase SQL Editor, run `supabase/schema.sql`.
3. In Supabase Authentication → Users, create your dashboard login.
4. Create an OpenAI API key: https://platform.openai.com/api-keys
5. Create a Resend account and API key: https://resend.com/
6. Verify a sending domain in Resend. Use a sender address on that verified domain.

## 2. Configure locally

```bash
cp .env.example .env.local
npm install
```

Fill `.env.local`:
- `OPENAI_API_KEY`: your OpenAI API key (API billing is separate from ChatGPT subscription).
- `OPENAI_MODEL`: a model available to your API account that supports Responses API Structured Outputs. Default is `gpt-6.2-astra`; set this to another Structured Outputs-compatible model enabled for your API project if needed.
- `NEXT_PUBLIC_SUPABASE_URL`: Supabase project URL.
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`: Supabase anon/public key.
- `SUPABASE_SERVICE_ROLE_KEY`: service role key; server/CI only, never commit or expose to browser.

Run:
```bash
npm run jobs:run
npm run dev
```
Open http://localhost:3000 and sign in with the Supabase user created above.

## 3. GitHub Actions

1. Create a private GitHub repository and push this project.
2. In repository Settings → Secrets and variables → Actions, add repository secrets:
   - `OPENAI_API_KEY`
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `SUPABASE_SERVICE_ROLE_KEY`
3. Optionally add repository variable `OPENAI_MODEL`.
4. Go to Actions → Daily remote job discovery → Run workflow to test.
5. Enable Actions if GitHub prompts you.

The cron is `30 2 * * *` UTC (08:00 Asia/Kolkata). GitHub may start scheduled workflows later during high load; it is not an exact-time SLA.

## 4. Deploy dashboard

Deploy the repository to Vercel (or another Next.js host). Set:
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`

Do NOT set the Supabase service role key in client-visible variables. The dashboard reads through the anon key and Supabase RLS; only authenticated users can select jobs.

After deployment, sign in using the Supabase Auth user you created.

## How the eligibility filter works

The first version only treats clear `Worldwide`, `Anywhere`, `India`, or `APAC` labels as eligible. A region-specific label such as `Europe only` is excluded. Missing or ambiguous location information is marked `unknown` and does not enter the strong-match email. This is deliberately conservative; validate the employer's own application page before applying.

## Phase 1 limitations

- Remotive's public API is not a real-time feed; listings can be delayed and source terms/attribution should be respected.
- Public board feeds do not guarantee every employer's current application status. This version stores the source posting URL and the date it was checked; it does not claim an opening is verified active on the employer ATS.
- It starts with two public feeds. Phase 1.1 should add direct employer ATS feeds (Greenhouse/Lever/Ashby) for the target-company list.
- No automated applications are submitted.
- No resume PDF is uploaded to OpenAI; the profile is represented in `lib/profile.ts`.

## Useful links

- OpenAI Structured Outputs: https://developers.openai.com/api/docs/guides/structured-outputs
- Remotive API: https://github.com/remotive-com/remote-jobs-api
- Supabase: https://supabase.com/docs
- Resend: https://resend.com/docs
- GitHub Actions: https://docs.github.com/actions
