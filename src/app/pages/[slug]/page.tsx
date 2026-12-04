import { formatStorefrontCopy } from "@/features/storefront/copy-text";
import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound, permanentRedirect, redirect } from "next/navigation";
import Link from "next/link";
import { PageBlocks, PublishedPage } from "@/components/storefront/ContentPage";
import { PageComposition, nativeSection } from "@/components/storefront/PageComposition";
import { SectionCardLinks } from "@/components/storefront/SectionCardLinks";
import { Icon } from "@/components/storefront/Icon";
import { ImageCanvas } from "@/components/storefront/ImageCanvas";
import { ShopListing } from "@/components/storefront/ShopListing";
import { RouteSkeleton } from "@/components/storefront/RouteSkeleton";
import { getCmsPreview } from "@/features/storefront/cms-preview";
import { bannerMedia, getStorefront, managedMetadata, type CmsPage } from "@/features/storefront/cms";
import { categoryBranch, filterCatalogue } from "@/features/storefront/catalogue";
import { publicPages } from "@/features/storefront/seo";
import { StorefrontText } from "@/features/storefront/StorefrontCopy";
import { getSupportGuide, supportGuides } from "@/features/storefront/support-guides";
import "./guide.css";

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<{ preview?: string | string[] }> };

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const { slug } = await params;
  if ((await searchParams).preview === "page") return { robots: { index: false, follow: false } };
  const guide = getSupportGuide(slug);
  if (guide) return managedMetadata(slug, { title: guide.title, description: guide.intro });
  return managedMetadata(slug, {});
}

async function PageContent({ params, searchParams }: Props) {
  const { slug } = await params;
  if ((await searchParams).preview === "page") {
    const page = await getCmsPreview<CmsPage>(`/admin/pages/preview-data/${encodeURIComponent(slug)}`);
    return <><aside className="home-preview-notice">Saved page preview <Link href="/admin/pages">Back to pages</Link></aside><PublishedPage page={page} /></>;
  }
  if (["homepage", "site-announcement", "site-footer"].includes(slug)) notFound();
  const { pages, categories, upcomingCategories = [], products, banners, copy, previewCatalog, publishedCategorySlugs } = await getStorefront();
  const page = pages.find((item) => item.slug === slug);
  const guide = getSupportGuide(slug);
  if (!guide) {
    if (slug === "checkout" && page?.blocks?.some(({ type }) => type === "native-checkout-content")) {
      permanentRedirect("/checkout");
    }
    if (slug === "new-in" && page?.blocks?.some(({ type }) => type === "native-hero")) {
      permanentRedirect("/shop?sort=new");
    }
    if (page?.blocks?.some(({ type }) => type?.startsWith("native-")) && publicPages.includes(`/${slug}`)) {
      permanentRedirect(`/${slug}`);
    }
    if (page) return <PublishedPage page={page} />;
    notFound();
  }
  const upcoming = upcomingCategories.find((item) => guide.categorySlugs.some((candidate) => candidate === item.slug));
  const hero = nativeSection(page, "hero");
  const catalogue = nativeSection(page, "catalogue");
  const body = nativeSection(page, "body");
  const related = nativeSection(page, "related");
  const title = hero?.title ?? (page && (!hero || page.content) ? page.title : null) ?? <StorefrontText id={`${slug}.title`} fallback={guide.title} />;
  const category = categories.find(({ slug }) =>
    guide.categorySlugs.some((candidate) => candidate === slug) && (!publishedCategorySlugs || publishedCategorySlugs.includes(slug)),
  );
  if (!category && (await searchParams).preview !== "builder") {
    if (upcoming) redirect(`/categories/${upcoming.slug}`);
    notFound();
  }
  const branch = category && categoryBranch(categories, category.slug);
  const collection = previewCatalog ? [] : products.filter((product) => branch?.has(product.categorySlug));
  if (!branch && !previewCatalog) {
    const matching = new Set(guide.searchTerms.flatMap((query) => filterCatalogue(products, categories, {
      query, category: "all", budget: "all", sort: "featured", dealsOnly: false,
    })).map(({ slug }) => slug));
    collection.push(...products.filter((product) => matching.has(product.slug)));
  }
  const browseHref = category ? `/categories/${category.slug}` : guide.browseHref;
  const enquiryHref = `/contact?collection=${slug}#contact-message-title`;
  const collectionCategories = new Set(collection.map((product) => product.categorySlug));
  const filterCategories = categories.filter(({ slug }) => branch ? branch.has(slug) : collectionCategories.has(slug));
  const configuredTopics = page?.blocks?.filter(({ type }) => type?.startsWith("native-policy-"));
  const topics = configuredTopics?.length
    ? configuredTopics.flatMap((item) => {
      const index = Number(item.type?.split("-").at(-1)) - 1;
      const source = guide.sections[index];
      return item.enabled === false || !source ? [] : [{ ...source, title: item.title || source.title, body: item.description || source.body, key: item.id, managed: true }];
    })
    : guide.sections.map((item, index) => ({ ...item, key: `native-policy-${index + 1}`, managed: false }));
  const bodyContent = <>
    {body?.title && <h2>{body.title}</h2>}
    {body?.description || page && (!hero || page.content) ? <p className="cms-page-copy">{body?.description ?? page?.content}</p> : topics.map(({ id, title: heading, body: text, key, managed }) => (
      <section className="collection-guide-topic" data-cms-section={key} key={key}>
        <h2>{managed ? heading : <StorefrontText id={`${slug}.${id}-title`} fallback={heading} />}</h2>
        <p>{managed ? text : <StorefrontText id={`${slug}.${id}-body`} fallback={text} />}</p>
      </section>
    ))}
  </>;
  const relatedLinks = (
    <nav className="collection-guide-related" aria-label={formatStorefrontCopy(copy, "content.more-collections-navigation", "Explore more collections")}>
      <h2>{related?.title ?? <StorefrontText id="content.explore-more-collections" fallback="Explore more collections" />}</h2>
      {related?.description && <p className="cms-page-copy">{related.description}</p>}
      {related?.cards ? <SectionCardLinks cards={related.cards} className="text-link" /> : supportGuides.filter((item) => item.slug !== slug).map((item) => (
        <Link key={item.slug} href={`/pages/${item.slug}`} className="text-link">
          <StorefrontText id={`about.guide-${item.slug}`} fallback={item.title} />
          <Icon name="arrow-right" size={16} />
        </Link>
      ))}
    </nav>
  );
  return (
    <article className={`collection-guide collection-guide--${slug}`}>
      <PageComposition page={page} slots={{ hero: <header className="collection-guide-hero">
        <div className="collection-guide-intro">
          <nav className="content-page-topline" aria-label={formatStorefrontCopy(copy, "content.breadcrumb", "Breadcrumb")}>
            <Link href="/"><StorefrontText id="content.home" fallback="Home" /></Link>
            <span aria-hidden="true">/</span><span aria-current="page">{title}</span>
          </nav>
          <h1>{title}</h1>
          {(!page || hero && !page.content) && <p>{hero?.description ?? <StorefrontText id={`${slug}.intro`} fallback={guide.intro} />}</p>}
          <div className="collection-guide-actions">
            {hero?.button_link_type !== "none" && <Link href={hero?.button_url ?? browseHref} className="button button-light">
              {hero?.button_label ?? <StorefrontText id={`${slug}.browse`} fallback={guide.browseLabel} />}
              <Icon name="arrow-right" size={16} />
            </Link>}
            {hero?.secondary_link_type !== "none" && <Link href={hero?.secondary_url ?? enquiryHref} className="text-link">
              {hero?.secondary_label ?? <StorefrontText id={`${slug}.ask`} fallback="Ask about this collection" />}
            </Link>}
          </div>
        </div>
        <ImageCanvas className="collection-guide-hero-image" {...bannerMedia(banners, slug, hero)} sizes="(max-width: 720px) 100vw, 52vw" />
      </header>, catalogue: <section className="collection-guide-shop" aria-label={formatStorefrontCopy(copy, "content.collection-shop-navigation", "Shop the collection")}>
        <nav className="collection-guide-filters container-shell" aria-label={formatStorefrontCopy(copy, "content.collection-type-navigation", "Browse by item type")}>
          {catalogue?.cards ? <SectionCardLinks cards={catalogue.cards} /> : guide.browseOptions.map((option) => {
            const query = !category && "fallbackQuery" in option ? option.fallbackQuery : option.query;
            const params = new URLSearchParams({ q: query });
            if (category) params.set("category", category.slug);
            return (
              <Link key={option.query} href={`/shop?${params}`}>
                <StorefrontText id={`${slug}.browse-${option.query.replaceAll(" ", "-")}`} fallback={option.label} />
                <Icon name="arrow-right" size={15} />
              </Link>
            );
          })}
        </nav>
        {catalogue?.description && <p className="container-shell cms-page-copy">{catalogue.description}</p>}
        <ShopListing
          key={slug}
          categories={filterCategories}
          products={collection}
          collection
          heading={catalogue?.title ?? <StorefrontText id={`${slug}.shop-title`} fallback="Shop the collection" />}
          emptyState={{
            title: <StorefrontText id={`${slug}.empty-title`} fallback="No items published yet" />,
            message: <Link href={enquiryHref} className="text-link"><StorefrontText id={`${slug}.empty-message`} fallback="Ask us about something you have in mind" /><Icon name="arrow-right" size={16} /></Link>,
          }}
        />
      </section>,
      body: <div className="collection-guide-body container-shell">
        {bodyContent}
        {!hero && <><PageBlocks page={page} />{relatedLinks}</>}
      </div>,
      related: hero && <div className="collection-guide-body container-shell">{relatedLinks}</div>,
      }} appendLegacyBlocks={false} />

    </article>
  );
}

export default function CmsPageRoute(props: Props) {
  return <Suspense fallback={<RouteSkeleton />}><PageContent {...props} /></Suspense>;
}
