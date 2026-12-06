import { pageSeo, publicPages, type PageSeo } from "./seo";
import type { StorefrontBuilders } from "./storefront-builders";
import type { WebsiteSettings } from "./website-settings";
import type { HomepageSection } from "./homepage-layout";
import { formatStorefrontCopy } from "./copy-text";
import type { Metadata } from "next";
import { headers } from "next/headers";
import { getCmsPreview } from "./cms-preview";
import { cache } from "react";
import { cacheLife } from "next/cache";
import { categories, products, type StoreCategory, type StoreProduct } from "./data";
import type { UpcomingCategory } from "./category-launch";

export type CmsTestimonial = { id: number; name: string; content: string; rating: number; image: string };

export type CmsPageBlock = Partial<HomepageSection> & { id: string; body?: string | null };

export type CmsPage = {
  slug: string;
  title: string;
  content: string | null;
  metaTitle: string | null;
  metaDescription: string | null;
  layout?: "standard" | "wide" | null;
  blocks?: CmsPageBlock[];
};

export type CmsBanner = {
  title: string;
  image: string;
  href: string | null;
  alt?: string | null;
  mobileImage?: string;
  description?: string | null;
  buttonLabel?: string | null;
  placement: string;
};

export function bannerImage(banners: CmsBanner[], placement: string) {
  return banners.find((banner) => banner.placement === placement)?.image ?? "";
}

export function bannerMedia(banners: CmsBanner[], placement: string, section?: Pick<HomepageSection, "image" | "mobileImage" | "alt">) {
  const banner = banners.find((item) => item.placement === placement);
  return {
    src: section?.image || banner?.image || "",
    mobileSrc: section?.mobileImage || (section?.image ? undefined : banner?.mobileImage),
    alt: section?.alt ?? (section?.image ? "" : banner?.alt ?? ""),
  };
}

export type GlobalWebsiteSettings = {
  business_name?: string;
  social_image?: string;
  catalogue_sort?: string;
  catalogue_message?: string;
  timezone?: string;
  hide_wishlist?: boolean | "0" | "1";
  hide_social_sharing?: boolean | "0" | "1";
  noindex?: boolean | "0" | "1";
  robots_disallow?: string;
};

type Storefront = {
  appearance?: Record<string, string>;
  businessEmails?: Partial<Record<"hello" | "support" | "orders" | "partnerships", string>>;
  globalSettings?: GlobalWebsiteSettings;
  categories: StoreCategory[];
  upcomingCategories?: UpcomingCategory[];
  products: StoreProduct[];
  banners: CmsBanner[];
  pages: CmsPage[];
  copy: Record<string, string>;
  copyOverrides?: string[];
  storefrontUrl?: string;
  pageMetadata?: Record<string, PageSeo>;
  storefrontBuilders?: StorefrontBuilders;
  websiteSettings?: WebsiteSettings | null;
  faqs?: { id: number; category: string; question: string; answer: string }[];
  testimonials?: CmsTestimonial[];
  homepageSections?: HomepageSection[] | null;
  previewCatalog?: boolean;
  publishedCategorySlugs?: string[];
};

export const getPublishedStorefront = cache(async (): Promise<Storefront> => {
  "use cache";
  cacheLife("minutes");

  const laravelOrigin = process.env.LARAVEL_ORIGIN || "http://localhost:8000";
  const endpoint = process.env.STOREFRONT_CMS_URL
    || new URL("/api", laravelOrigin).href;

  let storefront: Storefront;
  try {
    const response = await fetch(new URL("storefront", endpoint.replace(/\/?$/, "/")), {
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) throw new Error("The storefront CMS is unavailable.");
    storefront = await response.json();
  } catch (error) {
    console.error("Unable to load the storefront CMS", error);
    storefront = {
      categories: [],
      products: [],
      banners: [],
      pages: [],
      copy: {},
    };
  }
  if (process.env.STOREFRONT_PREVIEW_CATALOG !== "true" || storefront.products.length) {
    return storefront;
  }

  const publishedCategorySlugs = new Set(storefront.categories.map((category) => category.slug));
  const sampleCategories = storefront.upcomingCategories === undefined
    ? categories.filter((category) => !publishedCategorySlugs.has(category.slug))
    : [];
  return {
    ...storefront,
    previewCatalog: true,
    publishedCategorySlugs: [...publishedCategorySlugs],
    categories: [...storefront.categories, ...sampleCategories],
    products: products.filter((product) => product.collections.includes("new") && (storefront.upcomingCategories === undefined || publishedCategorySlugs.has(product.categorySlug))).slice(0, 6).map((product) => ({
      ...product,
      compareAt: undefined,
      label: "Sample",
      rating: 0,
      reviewCount: 0,
      collections: ["new"],
    })),
  };
});

export const getStorefront = cache(async (): Promise<Storefront> => {
  const requestHeaders = await headers();
  const draftSlug = requestHeaders.get("x-20ish-page-preview");
  const published = await getPublishedStorefront();
  if (!draftSlug) return published;

  const token = requestHeaders.get("x-20ish-preview-state");
  const query = token ? `?state=${encodeURIComponent(token)}` : "";
  const draft = await getCmsPreview<CmsPage | null>(`/admin/page-builder/preview/${encodeURIComponent(draftSlug)}${query}`);
  return draft
    ? { ...published, pages: [...published.pages.filter(({ slug }) => slug !== draftSlug), draft] }
    : published;
});

export async function getCmsPage(slug: string) {
  return (await getStorefront()).pages.find((page) => page.slug === slug);
}

export async function managedMetadata(slug: string, fallback: Metadata, pathOverride?: string): Promise<Metadata> {
  const { pages, copy, pageMetadata, storefrontUrl, globalSettings } = await getPublishedStorefront();
  const page = pages.find((item) => item.slug === slug);
  const title = typeof fallback.title === "string"
    ? formatStorefrontCopy(copy, `${slug}.seo-title`, fallback.title)
    : fallback.title;
  const description = typeof fallback.description === "string"
    ? formatStorefrontCopy(copy, `${slug}.seo-description`, fallback.description)
    : fallback.description;
  const managedTitle = page?.metaTitle ?? page?.title ?? title;
  const managedDescription = page?.metaDescription ?? description;
  const metadata: Metadata = {
    ...fallback,
    ...(managedTitle !== undefined && { title: managedTitle }),
    ...(managedDescription !== undefined && { description: managedDescription }),
  };
  if (slug === "checkout") return { ...metadata, robots: { index: false, follow: false } };
  if (fallback.robots) return metadata;
  const path = pathOverride ?? (slug === "homepage" ? "/" : slug === "new-in" ? "/shop?sort=new" : publicPages.includes(`/${slug}`) ? `/${slug}` : `/pages/${slug}`);
  return pageSeo(metadata, pageMetadata?.[path], storefrontUrl, globalSettings?.social_image);
}
