import type { MetadataRoute } from "next";
import { getPublishedStorefront } from "@/features/storefront/cms";
import { canonicalUrl, collectionGuides, publicPages, storefrontOrigin } from "@/features/storefront/seo";
import { supportGuides } from "@/features/storefront/support-guides";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { categories, upcomingCategories = [], products, pages, pageMetadata, storefrontUrl, globalSettings, previewCatalog, publishedCategorySlugs } = await getPublishedStorefront();
  if (Number(globalSettings?.noindex) === 1) return [];
  const excluded = new Set(["homepage", "site-announcement", "site-footer", "checkout", ...publicPages.slice(1).map((path) => path.slice(1))]);
  const published = publishedCategorySlugs && new Set(publishedCategorySlugs);
  const activeSlugs = new Set(categories.filter(({ slug }) => !published || published.has(slug)).map(({ slug }) => slug));
  const unpublishedGuides = new Set<string>(supportGuides.filter((guide) => !guide.categorySlugs.some((slug) => activeSlugs.has(slug))).map(({ slug }) => slug));
  const paths = new Set([
    ...publicPages,
    ...collectionGuides.filter((path) => !unpublishedGuides.has(path.split("/").at(-1) ?? "")),
    ...(upcomingCategories.length ? ["/coming-soon"] : []),
    "/shop?sort=new", "/shop?sort=bestsellers", "/shop?sort=trending", "/shop?deals=1",
    ...pages.filter(({ slug }) => !excluded.has(slug) && !unpublishedGuides.has(slug)).map(({ slug, blocks }) =>
      slug === "new-in" && blocks?.some(({ type }) => type === "native-hero") ? "/shop?sort=new" : `/pages/${slug}`),
    ...categories.filter(({ slug }) => !published || published.has(slug)).map(({ slug }) => `/categories/${slug}`),
    ...upcomingCategories.filter(({ indexable }) => indexable).map(({ slug }) => `/categories/${slug}`),
    ...(!previewCatalog ? products.map(({ slug }) => `/products/${slug}`) : []),
  ]);
  const base = storefrontOrigin(storefrontUrl);
  const blocked = globalSettings?.robots_disallow?.split("\n").filter(Boolean) ?? [];
  return [...paths].flatMap((path) => {
    const seo = pageMetadata?.[path];
    if (seo && (!seo.index || !seo.sitemap)) return [];
    const url = new URL(path, base);
    if (blocked.some((prefix) => url.pathname.startsWith(prefix))) return [];
    const canonical = canonicalUrl(seo?.canonical ?? null, base);
    if (canonical && canonical.href !== url.href) return [];
    return [{ url: url.href }];
  });
}
