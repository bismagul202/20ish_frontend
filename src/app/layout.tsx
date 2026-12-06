import { formatStorefrontCopy } from "@/features/storefront/copy-text";
import { storefrontBrand, whatsappHref } from "@/features/storefront/brand";
import { headers } from "next/headers";
import { getCmsPreview } from "@/features/storefront/cms-preview";
import { builderWording, type StorefrontBuilderItem, type StorefrontBuilderModule } from "@/features/storefront/storefront-builders";
import type { WebsiteSettings } from "@/features/storefront/website-settings";
import { Suspense, type CSSProperties } from "react";
import { StorefrontCopyProvider } from "@/features/storefront/StorefrontCopy";
import { bannerImage, getPublishedStorefront, getStorefront } from "@/features/storefront/cms";
import type { Metadata } from "next";
import { Geist } from "next/font/google";
import { SiteFooter } from "@/components/storefront/SiteFooter";
import { Icon } from "@/components/storefront/Icon";
import { SiteHeader } from "@/components/storefront/SiteHeader";
import { RouteSkeleton } from "@/components/storefront/RouteSkeleton";
import { StorefrontProvider } from "@/features/storefront/StorefrontProvider";
import { RouteShell } from "@/components/storefront/RouteShell";
import { connection } from "next/server";
import "./globals.css";
import "./storefront-design.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

async function RequestTimeMetadata() {
  await connection();
  return null;
}

export async function generateMetadata(): Promise<Metadata> {
  const { copy, banners, websiteSettings, storefrontBuilders, globalSettings, storefrontUrl } = await getPublishedStorefront().catch(() => ({
    copy: {}, banners: [], websiteSettings: null, storefrontBuilders: undefined, globalSettings: undefined, storefrontUrl: undefined,
  }));
  const header = storefrontBuilders?.header?.find(({ type }) => type === "native-header");
  const footer = storefrontBuilders?.footer?.find(({ type }) => type === "native-footer");
  const hasManagedFavicon = Object.hasOwn(websiteSettings ?? {}, "favicon");
  const icon = hasManagedFavicon ? websiteSettings?.favicon ?? undefined : header?.favicon ?? bannerImage(banners, "site-icon");
  const text = (id: string, fallback: string) => formatStorefrontCopy(copy, id, fallback);
  const managedName = header?.name ?? websiteSettings?.name;
  const tagline = footer?.tagline ?? websiteSettings?.tagline;
  const name = managedName ?? storefrontBrand.name;
  return {
    ...(icon && { icons: { icon } }),
    ...(globalSettings?.social_image && {
      openGraph: { images: [new URL(globalSettings.social_image, storefrontUrl ?? "http://localhost:3000")] },
      twitter: { card: "summary_large_image", images: [new URL(globalSettings.social_image, storefrontUrl ?? "http://localhost:3000")] },
    }),
    title: {
      default: websiteSettings?.seo_title ?? (managedName || tagline
        ? `${name} | ${tagline ?? storefrontBrand.primaryTagline.join(" ")}`
        : text("site.seo-title", `${name} | ${storefrontBrand.primaryTagline.join(" ")}`)),
      template: managedName ? `%s | ${name}` : text("site.seo-template", `%s | ${name}`),
    },
    description: websiteSettings?.seo_description ?? text("site.seo-description", "Discover fashion, home, beauty, gadgets and more. Find the good stuff, all for under £20."),
  };
}

async function StorefrontShell({ children }: { children: React.ReactNode }) {
  const requestHeaders = await headers();
  const preview = requestHeaders.get("x-20ish-admin-preview") === "website";
  const builderModule = requestHeaders.get("x-20ish-storefront-builder") as StorefrontBuilderModule | null;
  const state = requestHeaders.get("x-20ish-preview-state");
  const appearancePreview = requestHeaders.get("x-20ish-appearance-preview") === "1";
  const [storefront, draft, builderDraft, themeDraft] = await Promise.all([
    getStorefront().catch(() => null),
    preview ? getCmsPreview<WebsiteSettings | null>("/admin/website/preview-data") : null,
    builderModule ? getCmsPreview<StorefrontBuilderItem[]>(`/admin/storefront-builder/${builderModule}/preview-data${state ? `?state=${state}` : ""}`) : null,
    appearancePreview ? getCmsPreview<Record<string, string>>(`/admin/website/appearance/preview-data${state ? `?state=${state}` : ""}`) : null,
  ]);
  const { categories = [], pages = [], copy = {}, products = [], banners = [], previewCatalog } = storefront ?? {};
  const websiteSettings = preview ? draft : storefront?.websiteSettings;
  const builders = preview ? {} : { ...storefront?.storefrontBuilders };
  if (builderModule && builderDraft) builders[builderModule] = builderDraft;
  const header = builders.header?.find(({ type }) => type === "native-header");
  const footer = builders.footer?.find(({ type }) => type === "native-footer");
  const shellCopy = { ...copy, ...builderWording(header), ...builderWording(footer) };
  const announcement = pages.find((page) => page.slug === "site-announcement");
  const logo = bannerImage(banners, "site-logo");
  const headerLogo = Object.hasOwn(websiteSettings ?? {}, "header_logo")
    ? websiteSettings?.header_logo ?? ""
    : header?.logo ?? logo;

  const paymentIcons = [1, 2, 3, 4].flatMap((position) =>
    banners.find(({ placement }) => placement === `footer-payment-${position}`) ?? [],
  );
  const footerLogo = Object.hasOwn(websiteSettings ?? {}, "footer_logo")
    ? websiteSettings?.footer_logo ?? ""
    : footer?.logo ?? (bannerImage(banners, "footer-logo") || logo);
  const style = {
    "--burgundy": websiteSettings?.primary_color ?? undefined,
    "--blue": websiteSettings?.secondary_color ?? undefined,
    "--body-face": websiteSettings?.font === "serif" ? "Georgia, serif"
      : websiteSettings?.font === "system" ? "system-ui, sans-serif" : undefined,
    ...(themeDraft ?? storefront?.appearance),
  } as CSSProperties;

  return (
    <div className="managed-website-style" style={style}
      data-hide-wishlist={Number(storefront?.globalSettings?.hide_wishlist) === 1 || undefined}>
      <StorefrontCopyProvider copy={shellCopy}>
        <StorefrontProvider>
          {appearancePreview && <aside className="home-preview-notice">Appearance preview <a href="/admin/website/appearance">Back to customizer</a></aside>}
          {preview && <aside className="home-preview-notice">Website settings preview <a href="/admin/website">Back to website settings</a></aside>}
          {builderModule && <aside className="home-preview-notice">Draft storefront preview <a href={`/admin/storefront-builder/${builderModule}`}>Back to builder</a></aside>}
          <SiteHeader
            announcement={announcement}
            settings={websiteSettings}
            logo={headerLogo}
            builder={header}
            navigation={builders.navigation}
            promotions={builders.header?.filter(({ type }) => type === "promotion")}
            categories={categories.map(({ name, slug, parentSlug }) => ({ name, slug, parentSlug }))}
            hasUpcomingCategories={Boolean(storefront?.upcomingCategories?.length)}
            shoppingProducts={previewCatalog ? [] : products.map(({ slug, name, image, price, variants }) => ({
              slug, name, image, price, variants,
            }))}
          />
          <main id="main-content" className="site-main" tabIndex={-1}>{children}</main>
          <SiteFooter pages={pages} categories={categories} copy={shellCopy} logo={footerLogo} settings={{ ...websiteSettings, email: storefront?.businessEmails?.hello }} paymentIcons={paymentIcons} builder={footer ? { ...footer, email: storefront?.businessEmails?.hello } : undefined} builderItems={builders.footer} />
          <a className="whatsapp-float" href={whatsappHref(copy)}
            aria-label={formatStorefrontCopy(copy, "contact.whatsapp-floating", "Chat with 20ISH on WhatsApp")}
            target="_blank" rel="noopener noreferrer">
            <Icon name="whatsapp" size={30} />
          </a>
        </StorefrontProvider>
      </StorefrontCopyProvider>
    </div>
  );
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang={storefrontBrand.locale}
      className={`${geistSans.variable} h-full antialiased`}
      data-scroll-behavior="smooth"
    >
      <body className="min-h-full flex flex-col">
        <Suspense fallback={null}><RequestTimeMetadata /></Suspense>
        <Suspense fallback={<main id="main-content" className="site-main" tabIndex={-1}><RouteSkeleton /></main>}>
          <RouteShell storefront={<StorefrontShell>{children}</StorefrontShell>}>{children}</RouteShell>
        </Suspense>
      </body>
    </html>
  );
}
