import "server-only";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";

export async function getCmsPreview<T>(path: string): Promise<T> {
  const origin = process.env.LARAVEL_ORIGIN || "http://localhost:8000";
  const cookie = (await cookies()).toString();
  if (!cookie) notFound();

  const response = await fetch(new URL(path, origin), {
    headers: { Accept: "application/json", Cookie: cookie },
    redirect: "manual",
    cache: "no-store",
    signal: AbortSignal.timeout(8000),
  });
  if (response.status === 401 || response.status === 403 || response.status === 302 || response.status === 404) notFound();
  if (!response.ok) throw new Error("The CMS preview is unavailable.");

  return response.json();
}
