import type { MetadataRoute } from "next";
import { getPublishedStorefront } from "@/features/storefront/cms";
import { storefrontOrigin } from "@/features/storefront/seo";

export default async function robots(): Promise<MetadataRoute.Robots> {
  const { storefrontUrl, globalSettings } = await getPublishedStorefront();
  return {
    rules: { userAgent: "*", disallow: ["/admin", "/api", "/checkout", "/account", ...(globalSettings?.robots_disallow?.split("\n") ?? [])] },
    sitemap: `${storefrontOrigin(storefrontUrl)}/sitemap.xml`,
  };
}
