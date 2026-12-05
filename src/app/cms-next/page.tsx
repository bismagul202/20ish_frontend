"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import "./style.css";

type Session = { csrf_token: string; user: { name: string; permissions: { staff: boolean } } | null };
type Dashboard = { metrics: Record<string, number | string>; days: number; trend: Record<string, number> };

export default function CmsPreview() {
  const [session, setSession] = useState<Session | null>(null);
  const [dashboard, setDashboard] = useState<Dashboard | null>(null);
  const [error, setError] = useState("");
  const [days, setDays] = useState(30);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/cms/session", { cache: "no-store" }).then(response => {
      if (!response.ok) throw new Error();
      return response.json();
    }).then(setSession).catch(() => setError("Unable to connect to the CMS.")).finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (session?.user?.permissions.staff) fetch(`/api/cms/dashboard?days=${days}`, { cache: "no-store", headers: { Accept: "application/json" } }).then(response => {
      if (!response.ok) throw new Error();
      return response.json();
    }).then(setDashboard).catch(() => setError("Unable to load dashboard data."));
  }, [session, days]);

  async function signIn(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!session) return;
    setError("");
    const form = new FormData(event.currentTarget);
    try {
      const response = await fetch("/api/cms/session", { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json", "X-CSRF-TOKEN": session.csrf_token }, body: JSON.stringify({ email: form.get("email"), password: form.get("password") }) });
      if (!response.ok) throw new Error();
      setSession(await response.json());
    } catch { setError("Unable to sign in. Please check your details and try again."); }
  }

  async function signOut() {
    if (!session) return;
    const response = await fetch("/api/cms/session", { method: "DELETE", headers: { Accept: "application/json", "X-CSRF-TOKEN": session.csrf_token } });
    if (response.ok) { setSession(await response.json()); setDashboard(null); }
    else setError("Unable to sign out.");
  }

  return <main className="cms-preview">
    {loading ? <p>Loading…</p> : !session?.user ? <section className="cms-login">
      <h1>20ISH</h1><h2>Owner sign in</h2><p>Manage the 20ISH shop, catalogue and website content.</p>
      {error && <p role="alert">{error}</p>}
      <form onSubmit={signIn}><label>Email<input name="email" type="email" required autoComplete="username" /></label><label>Password<input name="password" type="password" required autoComplete="current-password" /></label><button>Sign in</button></form>
    </section> : <div className="cms-shell">
      <aside><h2>20ISH</h2><p>Admin dashboard</p><a href="/cms-next">Dashboard</a><h3>Content management</h3><a href="/admin/homepage">Homepage builder</a><a href="/admin/pages">Pages</a><a href="/admin/banners">Banners</a><a href="/admin/media">Media Library</a><h3>Store management</h3><a href="/admin/products">Products</a><a href="/admin/categories">Categories</a><a href="/admin/orders">Orders</a></aside>
      <div className="cms-main"><header>Dashboard <span>{session.user.name} <button onClick={signOut}>Sign out</button></span></header>
        {error && <p role="alert">{error}</p>}
        {!session.user.permissions.staff ? <p>Your account can access its assigned sections in the <a href="/admin">CMS</a>.</p> : <>
          <section className="cms-hero"><h1>20ISH dashboard</h1><p>Manage orders, your catalogue,<br /> campaigns and website pages.</p><a href="/admin/products/edit">+ Add product</a> <a href="/admin/orders">View orders</a> <Link href="/">View 20ISH ↗</Link></section>
          <div className="cms-data-bar"><h2>Store performance</h2><label>Reporting period <select value={days} onChange={event => setDays(Number(event.target.value))}><option value={7}>Last 7 days</option><option value={30}>Last 30 days</option><option value={90}>Last 90 days</option></select></label></div>
          <div className="cms-metrics">{dashboard && Object.entries(dashboard.metrics).map(([label, value]) => <div key={label}><strong>{label}</strong><span>{typeof value === "number" ? value.toLocaleString("en-GB") : value}</span></div>)}</div>
        </>}
      </div>
    </div>}
  </main>;
}
