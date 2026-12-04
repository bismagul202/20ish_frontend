import type { Metadata } from "next";

export type PageSeo = {
  title: string | null;
  description: string | null;
  keywords: string | null;
  ogTitle: string | null;
  ogDescription: string | null;
  ogImage: string | null;
  canonical: string | null;
  index: boolean;
  follow: boolean;
  sitemap: boolean;
  productStructuredData?: boolean;
};

export const publicPages = ["/", "/shop", "/about", "/contact", "/partner-with-us", "/faq", "/shipping", "/returns", "/privacy", "/terms"];
export const collectionGuides = ["/pages/our-handmade-story", "/pages/personalisation", "/pages/wedding-nikah"];

export function storefrontOrigin(value?: string) {
  return new URL(value || "http://localhost:3000").origin;
}

export function canonicalUrl(value: string | null, base: string) {
  if (!value) return undefined;
  try {
    const url = new URL(value, base);
    if (["http:", "https:"].includes(url.protocol) && !url.username && !url.password) return url;
  } catch {
    return undefined;
  }
}

export function pageSeo(metadata: Metadata, settings?: PageSeo, url?: string, defaultImage?: string): Metadata {
  if (!settings) return metadata;
  const base = storefrontOrigin(url);
  const canonical = canonicalUrl(settings.canonical, base);
  return {
    ...metadata,
    title: settings.title ?? metadata.title,
    description: settings.description ?? metadata.description,
    ...(settings.keywords && { keywords: settings.keywords }),
    ...(canonical && { alternates: { ...metadata.alternates, canonical } }),
    ...((settings.ogTitle || settings.ogDescription || settings.ogImage) && (() => {
      const title = settings.ogTitle ?? settings.title ?? (typeof metadata.title === "string" ? metadata.title : undefined);
      const description = settings.ogDescription ?? settings.description ?? metadata.description ?? undefined;
      const image = settings.ogImage || defaultImage;
      const images = image ? [{ url: new URL(image, base) }] : undefined;
      return {
        openGraph: { title, description, images },
        twitter: { card: images ? "summary_large_image" as const : "summary" as const, title, description, images },
      };
    })()),
    robots: { index: settings.index, follow: settings.follow },
  };
}
