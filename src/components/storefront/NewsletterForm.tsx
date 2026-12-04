"use client";

import { useState, type FormEvent } from "react";
import { StorefrontText, useStorefrontCopy } from "@/features/storefront/StorefrontCopy";
import { apiUrlFor } from "@/lib/api";

export function NewsletterForm() {
  const [status, setStatus] = useState<"idle" | "sending" | "success" | "invalid" | "error">("idle");

  async function subscribe(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === "sending") return;
    const form = event.currentTarget;
    const email = new FormData(form).get("email");
    setStatus("sending");

    try {
      const response = await fetch(apiUrlFor("newsletter"), {
        method: "POST",
        headers: { Accept: "application/json", "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      if (response.ok) {
        form.reset();
        setStatus("success");
      } else {
        setStatus(response.status === 422 ? "invalid" : "error");
      }
    } catch {
      setStatus("error");
    }
  }

  return (
    <form className="newsletter-form" onSubmit={subscribe}>
      <label>
        <span className="sr-only"><StorefrontText id="newsletter.email-address" fallback="Email address" /></span>
        <NewsletterEmail />
      </label>
      <button className="button" disabled={status === "sending"}>
        {status === "sending"
          ? <StorefrontText id="newsletter.sending" fallback="Subscribing…" />
          : <StorefrontText id="newsletter.count-me-in" fallback="Subscribe" />}
      </button>
      <p role="status" className="newsletter-status">
        {status === "success" && <StorefrontText id="newsletter.success" fallback="Thanks for subscribing." />}
        {status === "invalid" && <StorefrontText id="newsletter.invalid-email" fallback="Enter a valid email address." />}
        {status === "error" && <StorefrontText id="newsletter.unavailable" fallback="Newsletter sign-up is currently unavailable." />}
      </p>
    </form>
  );
}

function NewsletterEmail() {
  const copy = useStorefrontCopy();
  return <input name="email" type="email" autoComplete="email" maxLength={254} required
    placeholder={copy("newsletter.your-email-address", "Your email address")} />;
}
