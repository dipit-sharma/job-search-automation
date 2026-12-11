 "use client";

import { useState } from "react";
import { createBrowserClient } from "@/lib/supabase-browser";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const supabase = createBrowserClient();

  async function signIn(e: React.FormEvent) {
    e.preventDefault(); setMessage("Signing in...");
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) { setMessage(error.message); return; }
    window.location.href = "/dashboard";
  }

  return <main className="shell" style={{maxWidth:480,paddingTop:90}}>
    <section className="panel">
      <h1>Remote Job Agent</h1>
      <p className="muted">Sign in to view your AI-ranked job shortlist.</p>
      <form onSubmit={signIn} style={{display:"grid",gap:12}}>
        <input type="email" placeholder="Email" value={email} onChange={e=>setEmail(e.target.value)} required />
        <input type="password" placeholder="Password" value={password} onChange={e=>setPassword(e.target.value)} required />
        <button type="submit">Sign in</button>
      </form>
      <p className="muted" style={{fontSize:13}}>{message}</p>
      <p className="muted" style={{fontSize:12}}>Create your dashboard user in Supabase Authentication → Users.</p>
    </section>
  </main>;
}
