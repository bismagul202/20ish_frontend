import { formatStorefrontCopy } from "./copy-text";
import type { Metadata } from "next";
import { cache } from "react";
import { categories, products, type StoreCategory, type StoreProduct } from "./data";

export type CmsPage = {
  slug: string;
  title: string;
  content: string | null;
  metaTitle: string | null;
  metaDescription: string | null;
};

export type CmsBanner = {
  title: string;
  image: string;
  href: string | null;
  placement: string;
};

export function bannerImage(banners: CmsBanner[], placement: string, fallback: string) {
  return banners.find((banner) => banner.placement === placement)?.image || fallback;
}

type Storefront = {
  categories: StoreCategory[];
  products: StoreProduct[];
  banners: CmsBanner[];
  pages: CmsPage[];
  copy: Record<string, string>;
  copyOverrides?: string[];
  previewCatalog?: boolean;
  publishedCategorySlugs?: string[];
};

async function fetchStorefront(url: URL): Promise<Storefront> {
  const controller = new AbortController();
  const timeout = setTimeout(() => {
    // Next.js can annotate a regular Error when rendering fails.
    controller.abort(new Error("The storefront CMS request timed out."));
  }, 8000);

  try {
    const response = await fetch(url, {
      cache: "no-store",
      signal: controller.signal,
    });
    if (!response.ok) throw new Error("The storefront CMS is unavailable.");
    return await response.json();
  } catch (error) {
    if (controller.signal.aborted) throw controller.signal.reason;
    throw error;
  } finally {
    clearTimeout(timeout);
  }
}

export const getStorefront = cache(async (): Promise<Storefront> => {
  const laravelOrigin = process.env.LARAVEL_ORIGIN || "http://localhost:8000";
  const endpoint = process.env.STOREFRONT_CMS_URL
    || new URL("/api", laravelOrigin).href;
  const storefront = await fetchStorefront(new URL("storefront", endpoint.replace(/\/?$/, "/")));
  if (process.env.STOREFRONT_PREVIEW_CATALOG !== "true" || storefront.products.length) {
    return storefront;
  }

  const publishedCategorySlugs = new Set(storefront.categories.map((category) => category.slug));
  return {
    ...storefront,
    previewCatalog: true,
    publishedCategorySlugs: [...publishedCategorySlugs],
    categories: [...storefront.categories, ...categories.filter((category) => !publishedCategorySlugs.has(category.slug))],
    products: products.filter((product) => product.collections.includes("new")).slice(0, 6).map((product) => ({
      ...product,
      compareAt: undefined,
      label: "Sample",
      rating: 0,
      reviewCount: 0,
      collections: ["new"],
    })),
  };
});

export async function getCmsPage(slug: string) {
  return (await getStorefront()).pages.find((page) => page.slug === slug);
}

export async function managedMetadata(slug: string, fallback: Metadata): Promise<Metadata> {
  const { pages, copy } = await getStorefront();
  const page = pages.find((item) => item.slug === slug);
  const title = typeof fallback.title === "string"
    ? formatStorefrontCopy(copy, `${slug}.seo-title`, fallback.title)
    : fallback.title;
  const description = typeof fallback.description === "string"
    ? formatStorefrontCopy(copy, `${slug}.seo-description`, fallback.description)
    : fallback.description;
  const managedTitle = page?.metaTitle ?? page?.title ?? title;
  const managedDescription = page?.metaDescription ?? description;
  return {
    ...fallback,
    ...(managedTitle !== undefined && { title: managedTitle }),
    ...(managedDescription !== undefined && { description: managedDescription }),
  };
}
