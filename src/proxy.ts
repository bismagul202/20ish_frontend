import { NextResponse, type NextRequest } from "next/server";

function escapeHtml(value: string) {
  const entities: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;" };
  return value.replace(/[&<>]/g, (character) => entities[character]);
}

export async function proxy(request: NextRequest) {
  const { pathname, searchParams } = request.nextUrl;
  const preview = searchParams.getAll("preview");
  const headers = new Headers(request.headers);
  headers.delete("x-20ish-admin-preview");
  headers.delete("x-20ish-appearance-preview");
  headers.delete("x-20ish-page-preview");
  headers.delete("x-20ish-storefront-builder");
  headers.delete("x-20ish-preview-state");
  const page = pathname === "/shop" && searchParams.get("sort") === "new" ? "new-in" : /^\/pages\/([a-z0-9_-]+)$/.exec(pathname)?.[1]
    ?? /^\/(shop|about|contact|partner-with-us|faq|shipping|returns|privacy|terms|checkout)$/.exec(pathname)?.[1];
  if (preview.length === 1 && preview[0] === "builder" && page) {
    headers.set("x-20ish-page-preview", page);
    const token = searchParams.get("state");
    if (token && /^[A-Za-z0-9]{40}$/.test(token)) headers.set("x-20ish-preview-state", token);
    const response = NextResponse.next({ request: { headers } });
    response.headers.set("X-Robots-Tag", "noindex, nofollow");
    response.headers.set("Cache-Control", "private, no-store");
    return response;
  }
  if (preview.length === 1 && preview[0] === "appearance" && pathname === "/") {
    headers.set("x-20ish-appearance-preview", "1");
    const token = searchParams.get("state");
    if (token && /^[A-Za-z0-9]{40}$/.test(token)) headers.set("x-20ish-preview-state", token);
    const response = NextResponse.next({ request: { headers } });
    response.headers.set("X-Robots-Tag", "noindex, nofollow");
    response.headers.set("Cache-Control", "private, no-store");
    return response;
  }
  const storefrontBuilder = preview.length === 1 && pathname === "/"
    ? /^storefront-(navigation|header|footer)$/.exec(preview[0])?.[1]
    : undefined;
  if (storefrontBuilder) {
    headers.set("x-20ish-storefront-builder", storefrontBuilder);
    const token = searchParams.get("state");
    if (token && /^[A-Za-z0-9]{40}$/.test(token)) headers.set("x-20ish-preview-state", token);
    const response = NextResponse.next({ request: { headers } });
    response.headers.set("X-Robots-Tag", "noindex, nofollow");
    response.headers.set("Cache-Control", "private, no-store");
    return response;
  }
  if (preview.length === 1 && pathname === "/" && preview[0] === "website") {
    headers.set("x-20ish-admin-preview", "website");
    return NextResponse.next({ request: { headers } });
  }
  const forward = () => NextResponse.next({ request: { headers } });
  if (preview.length === 1 && ((pathname === "/" && preview[0] === "homepage")
    || (/^\/pages\/[a-z0-9_-]+$/.test(pathname) && preview[0] === "page"))) {
    const response = forward();
    response.headers.set("X-Robots-Tag", "noindex, nofollow");
    response.headers.set("Cache-Control", "private, no-store");
    return response;
  }

  const origin = process.env.LARAVEL_ORIGIN || "http://localhost:8000";
  try {
    const availability = new URL("/api/availability", origin);
    availability.searchParams.set("path", pathname);
    const response = await fetch(availability, { cache: "no-store", signal: AbortSignal.timeout(1800) });
    if (!response.ok) return forward();

    const { maintenance, title, message, redirect, noindex } = await response.json();
    if (!maintenance) {
      if (redirect && [301, 302].includes(redirect.status) && /^\/(?![\/\\])/.test(redirect.target)) {
        const target = new URL(redirect.target, request.url);
        if (target.origin === request.nextUrl.origin && target.pathname !== pathname) {
          return NextResponse.redirect(target, { status: redirect.status, headers: { "Cache-Control": "no-store" } });
        }
      }
      const result = forward();
      if (noindex || /^\/(checkout|account)(?:\/|$)/.test(pathname)) result.headers.set("X-Robots-Tag", "noindex, nofollow");
      return result;
    }
    const heading = escapeHtml(title);
    const description = escapeHtml(message);
    return new NextResponse(
      `<!doctype html><html lang="en-GB"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${heading}</title><style>body{margin:0;background:#fcf8f2;color:#381c26;font:1rem/1.6 system-ui}main{max-width:40rem;margin:18vh auto;padding:1.5rem}h1{font:400 clamp(2.5rem,8vw,5rem)/1.1 Georgia,serif}p{white-space:pre-line}</style></head><body><main><h1>${heading}</h1><p>${description}</p></main></body></html>`,
      { status: 503, headers: { "Content-Type": "text/html; charset=utf-8", "Retry-After": "300", "Cache-Control": "no-store" } },
    );
  } catch {
    return forward();
  }
}

export const config = {
  matcher: ["/((?!api/|admin(?:/|$)|_next/|storage/|.*\\..*).*)"],
};
