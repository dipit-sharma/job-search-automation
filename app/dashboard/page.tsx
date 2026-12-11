 "use client";

import { useEffect, useMemo, useState } from "react";
import { createBrowserClient } from "@/lib/supabase-browser";

type Job = {
  id:number; title:string; company:string; location_text:string; eligibility:string;
  employment_type:string; salary_text:string; posted_at:string|null; url:string;
  score:number; match_summary:string; strengths:string[]; gaps:string[];
  recommendation:string; source:string;
};

export default function Dashboard() {
  const supabase = useMemo(() => createBrowserClient(), []);
  const [jobs,setJobs] = useState<Job[]>([]);
  const [loading,setLoading] = useState(true);
  const [filter,setFilter] = useState("all");
  const [query,setQuery] = useState("");
  const [email,setEmail] = useState("");

  useEffect(() => {
    let alive = true;
    (async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) { window.location.href="/"; return; }
      setEmail(user.email ?? "");
      const { data, error } = await supabase.from("jobs").select("*").order("score",{ascending:false}).order("posted_at",{ascending:false}).limit(500);
      if (!alive) return;
      if (error) console.error(error); else setJobs((data ?? []) as Job[]);
      setLoading(false);
    })();
    return () => { alive=false; };
  },[supabase]);

  async function logout() { await supabase.auth.signOut(); window.location.href="/"; }

  const visible = jobs.filter(j => {
    const matchesFilter = filter==="all" || (filter==="eligible" && j.eligibility==="india_or_worldwide") || (filter==="unknown" && j.eligibility==="unknown") || (filter==="apply" && j.recommendation==="apply");
    const q = query.toLowerCase();
    return matchesFilter && (!q || `${j.title} ${j.company} ${j.location_text}`.toLowerCase().includes(q));
  });

  return <main className="shell">
    <header style={{display:"flex",justifyContent:"space-between",gap:12,alignItems:"center",flexWrap:"wrap",marginBottom:24}}>
      <div><h1 style={{marginBottom:5}}>Remote Job Agent</h1><div className="muted">AI-ranked openings · Signed in as {email}</div></div>
      <button className="secondary" onClick={logout}>Sign out</button>
    </header>
    <section className="grid" style={{marginBottom:18}}>
      <div className="panel"><div className="muted">Jobs in database</div><div className="stat">{jobs.length}</div></div>
      <div className="panel"><div className="muted">India / worldwide eligible</div><div className="stat">{jobs.filter(j=>j.eligibility==="india_or_worldwide").length}</div></div>
      <div className="panel"><div className="muted">Recommended to apply</div><div className="stat">{jobs.filter(j=>j.recommendation==="apply" && j.eligibility==="india_or_worldwide").length}</div></div>
    </section>
    <section className="panel">
      <div style={{display:"flex",gap:12,justifyContent:"space-between",flexWrap:"wrap",marginBottom:16}}>
        <input placeholder="Search title, company or location..." value={query} onChange={e=>setQuery(e.target.value)} />
        <select value={filter} onChange={e=>setFilter(e.target.value)} style={{padding:10,border:"1px solid #cbd5e1",borderRadius:9}}>
          <option value="all">All jobs</option><option value="eligible">India / worldwide eligible</option><option value="unknown">Eligibility unknown</option><option value="apply">Recommended to apply</option>
        </select>
      </div>
      {loading ? <p className="muted">Loading jobs...</p> : visible.length===0 ? <p className="muted">No jobs match this filter yet. Run the GitHub Actions workflow to collect listings.</p> :
        visible.map(j=><article className="job" key={j.id}>
          <div style={{display:"flex",justifyContent:"space-between",gap:12,flexWrap:"wrap"}}>
            <div><h3 style={{margin:"0 0 5px"}}>{j.title}</h3><strong>{j.company}</strong></div>
            <div style={{textAlign:"right"}}><span className="pill">{j.score}/100 match</span><div className="muted" style={{fontSize:12,marginTop:6}}>{j.recommendation}</div></div>
          </div>
          <p className="muted" style={{fontSize:13}}>{j.location_text} · {j.employment_type} · {j.salary_text} · {j.source}</p>
          <p>{j.match_summary}</p>
          <div style={{display:"flex",gap:8,flexWrap:"wrap",marginBottom:10}}>
            <span className={j.eligibility==="india_or_worldwide"?"pill":j.eligibility==="unknown"?"pill amber":"pill gray"}>{j.eligibility.replaceAll("_"," ")}</span>
            {j.posted_at && <span className="pill gray">Posted {new Date(j.posted_at).toLocaleDateString()}</span>}
          </div>
          {j.gaps?.length>0 && <p className="muted" style={{fontSize:13}}>Potential gaps: {j.gaps.join(" · ")}</p>}
          <a href={j.url} target="_blank" rel="noreferrer">View original job posting ↗</a>
        </article>)
      }
    </section>
  </main>;
}
