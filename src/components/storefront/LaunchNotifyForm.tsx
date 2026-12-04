"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { apiUrlFor } from "@/lib/api";
import { Icon } from "./Icon";

export function LaunchNotifyForm({ slug, name }: { slug: string; name: string }) {
  const [status, setStatus] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [manageUrl, setManageUrl] = useState<string>();

  async function subscribe(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === "sending") return;
    const data = Object.fromEntries(new FormData(event.currentTarget));
    setStatus("sending");
    try {
      const response = await fetch(apiUrlFor(`categories/${encodeURIComponent(slug)}/notify`), {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(data),
        signal: AbortSignal.timeout(10000),
      });
      const result = response.ok ? await response.json() : null;
      if (result?.subscribed !== true) {
        setStatus("error");
        return;
      }
      if (typeof result.manageUrl === "string" && /^\/api\/category-launch\/unsubscribe\/[a-f0-9]{64}$/.test(result.manageUrl)) {
        setManageUrl(result.manageUrl);
      }
      setStatus("done");
    } catch {
      setStatus("error");
    }
  }

  if (status === "done") return <div role="status">
    <p>You’re on the list for {name} launch updates.</p>
    {manageUrl && <p><a className="text-link" href={manageUrl}>Manage this subscription</a></p>}
  </div>;

  return (
    <form className="launch-form" onSubmit={subscribe} aria-busy={status === "sending"}>
      <label>Your email address <input name="email" type="email" maxLength={254} autoComplete="email" required /></label>
      <label className="launch-consent"><input type="checkbox" name="consent" value="1" required /> <span>Email me when {name} launches. I can unsubscribe at any time.</span></label>
      <Link className="text-link launch-privacy" href="/privacy">Privacy policy</Link>
      <div hidden aria-hidden="true"><input name="website" tabIndex={-1} autoComplete="off" /></div>
      <button className="button button-dark" disabled={status === "sending"}>{status === "sending" ? "Signing up…" : "Notify me when available"}<Icon name="arrow-right" size={16} /></button>
      {status === "error" && <p role="alert">We couldn’t save your request. Check your email address and try again in a moment.</p>}
    </form>
  );
}
