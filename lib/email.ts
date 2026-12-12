import { Resend } from "resend";
import type { Job } from "./types";

const escapeHtml = (s: string) => s.replace(/[&<>"']/g, c =>
  ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!)
);

export async function sendDigest(jobs: Job[], discovered: number) {
  const apiKey = process.env.RESEND_API_KEY;
  const to = process.env.EMAIL_TO;
  const from = process.env.EMAIL_FROM;
  if (!apiKey || !to || !from) throw new Error("Missing Resend/email environment variables.");

  const resend = new Resend(apiKey);
  const shortlisted = jobs.filter(j => j.eligibility === "india_or_worldwide" && j.score >= Number(process.env.MIN_MATCH_SCORE || 70))
    .sort((a, b) => b.score - a.score).slice(0, 20);

  const rows = shortlisted.map(j => `
    <tr>
      <td style="padding:16px 8px;border-bottom:1px solid #e5e7eb">
        <div style="font-weight:700">${escapeHtml(j.title)} · ${escapeHtml(j.company)}</div>
        <div style="color:#64748b;font-size:13px;margin:5px 0">${escapeHtml(j.location_text)} · ${escapeHtml(j.employment_type)} · Match ${j.score}/100</div>
        <div style="font-size:14px;margin:7px 0">${escapeHtml(j.match_summary)}</div>
        <a href="${escapeHtml(j.url)}" style="color:#2563eb">Open original job posting</a><div style="font-size:11px;color:#64748b;margin-top:4px">Source: ${escapeHtml(j.source)}</div>
      </td>
    </tr>`).join("");

  const html = `
  <div style="font-family:Arial,sans-serif;max-width:760px;margin:auto;color:#111827">
    <h1 style="font-size:24px">Your Remote Job Digest</h1>
    <p style="color:#64748b">${new Date().toLocaleDateString("en-IN")} · ${discovered} new listings evaluated · ${shortlisted.length} India/worldwide matches above threshold</p>
    ${shortlisted.length ? `<table style="width:100%;border-collapse:collapse">${rows}</table>` : `<p>No verified India/worldwide matches scored ${process.env.MIN_MATCH_SCORE || 70}+ today. The dashboard still contains reviewed listings.</p>`}
    <p style="font-size:12px;color:#64748b;margin-top:24px">Listings are leads, not guarantees. Confirm the live employer page, India eligibility, employment model and compensation before applying.</p>
  </div>`;

  const result = await resend.emails.send({
    from, to: [to], subject: `Remote job digest — ${shortlisted.length} strong matches`,
    html
  });
  if (result.error) throw new Error(result.error.message);
}
