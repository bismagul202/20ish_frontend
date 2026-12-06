import { CmsLink } from "@/components/storefront/CmsLink";
import { DepartmentCarousel } from "@/components/storefront/DepartmentCarousel";
import { storefrontBrand } from "@/features/storefront/brand";
import { formatStorefrontCopy } from "@/features/storefront/copy-text";
import { Fragment, Suspense, type ReactNode } from "react";
import { StorefrontCopyOverrides, StorefrontText } from "@/features/storefront/StorefrontCopy";
import { getStorefront, managedMetadata } from "@/features/storefront/cms";
import { RouteSkeleton } from "@/components/storefront/RouteSkeleton";
import Link from "next/link";
import { Icon, type IconName } from "@/components/storefront/Icon";
import { ImageCanvas } from "@/components/storefront/ImageCanvas";
import { SignatureCollections } from "@/components/storefront/SignatureCollections";
import type { StoreProduct } from "@/features/storefront/data";
import { departmentGroups, newIn } from "@/features/storefront/navigation";
import { getHomeDepartments } from "@/features/storefront/home-departments";
import { getCmsPreview } from "@/features/storefront/cms-preview";
import { sectionItems, sectionStyle, type HomepageSection } from "@/features/storefront/homepage-layout";
import { ManagedHomeSection, SectionProductDisplay, selectSectionProducts } from "@/components/storefront/ManagedHomeSection";
import { UpcomingCategories } from "@/components/storefront/UpcomingCategories";

const helpIcons: Record<string, IconName> = { delivery: "truck", returns: "refresh", support: "user" };

const personalisation = departmentGroups.flatMap(({ items }) => items)
  .find(({ id }) => id === "personalise");

function ProductSection({
  eyebrow,
  title,
  description,
  href,
  linkText,
  collection,
  emptyMessage,
  className = "",
  section,
  showExploreMore = false,
}: {
  eyebrow: ReactNode;
  title: ReactNode;
  description: ReactNode;
  href: string;
  linkText: ReactNode;
  collection: StoreProduct[];
  emptyMessage?: ReactNode;
  className?: string;
  section: HomepageSection;
  showExploreMore?: boolean;
}) {
  if (!collection.length && !emptyMessage) return null;

  return (
    <section className={`home-section container-shell ${className}`}>
      <div className="section-heading">
        <div>
          <span className="eyebrow">{section.subtitle ?? eyebrow}</span>
          <h2>{section.title ?? title}</h2>
          <p>{section.description ?? description}</p>
        </div>
        {!showExploreMore && section.button_link_type !== "none" && <Link href={section.button_url ?? href} className="text-link">
          {section.button_label ?? linkText} <Icon name="arrow-right" size={16} />
        </Link>}
      </div>
      {section.image && <ImageCanvas src={section.image} alt={section.alt ?? ""} className="managed-home-image" sizes="100vw" />}
      {collection.length > 0
        ? <SectionProductDisplay products={collection} carousel={section.display === "carousel"} />
        : <p className="home-collection-empty">{emptyMessage}</p>}
      {showExploreMore && section.button_link_type !== "none" && <Link href={section.button_url ?? href} className="button button-dark home-section-explore">
        <StorefrontText id="homepage.explore-more" fallback="Explore more" />
        <Icon name="arrow-right" size={16} />
      </Link>}
    </section>
  );
}

const defaultSections = ["hero", "services", "categories", "trending", "new-arrivals", "signature", "offers", "coming-soon"]
  .map((type): HomepageSection => ({ id: type, type, enabled: true }));

type HomeProps = { searchParams: Promise<{ preview?: string | string[]; state?: string | string[] }> };

export async function generateMetadata({ searchParams }: HomeProps) {
  const mode = (await searchParams).preview;
  const preview = mode === "homepage" || mode === "website";
  return managedMetadata("homepage", preview ? { robots: { index: false, follow: false } } : {});
}

export default function Home({ searchParams }: HomeProps) {
  return <Suspense fallback={<RouteSkeleton />}><HomeContent searchParams={searchParams} /></Suspense>;
}

async function HomeContent({ searchParams }: HomeProps) {
  const { preview: mode, state } = await searchParams;
  const preview = mode === "homepage";
  const query = typeof state === "string" && /^[A-Za-z0-9]{40}$/.test(state) ? `?state=${encodeURIComponent(state)}` : "";
  const [storefront, draft] = await Promise.all([getStorefront(), preview ? getCmsPreview<HomepageSection[]>(`/admin/homepage/preview-data${query}`) : null]);
  const { categories, upcomingCategories = [], products, banners, pages, copy, copyOverrides = Object.keys(copy), previewCatalog, publishedCategorySlugs, homepageSections, testimonials = [], faqs = [] } = storefront;
  const text = (id: string, fallback: string) => formatStorefrontCopy(copy, id, fallback);
  const categoriesBySlug = new Map(categories.map((category) => [category.slug, category]));
  const publishedSlugs = publishedCategorySlugs && new Set(publishedCategorySlugs);
  const displayCategories = getHomeDepartments(categories.filter(({ slug }) => !publishedSlugs || publishedSlugs.has(slug)));
  const hero = banners.find((banner) => ["homepage", "hero"].includes(banner.placement));
  const promotion = banners.find((banner) => banner.placement === "promotion");
  const home = pages.find((page) => page.slug === "homepage");
  const heroTitle = home?.title ?? (copyOverrides.includes("homepage.good-taste") ? copy["homepage.good-taste"] : hero?.title);
  const publishedProducts = previewCatalog ? [] : products;
  const trending = publishedProducts.filter(({ collections }) => collections.includes("trending"));
  const newArrivals = publishedProducts.filter(({ collections }) => collections.includes("new"));
  const personalisedSlug = personalisation?.slugs?.find((slug) => categoriesBySlug.has(slug));
  const personalisedHref = personalisedSlug ? `/categories/${personalisedSlug}` : personalisation?.href ?? "/shop?q=personalised";
  const hasLegacySecondaryCopy = !copyOverrides.includes("homepage.explore-personalised")
    && copyOverrides.includes("homepage.browse-categories");
  const deals = publishedProducts.filter((product) => product.compareAt !== undefined);

  function selectedProducts(section: HomepageSection, fallback: StoreProduct[], limit: number) {
    return selectSectionProducts(section, publishedProducts, categories, fallback, limit);
  }

  const sections = {
    hero: (section: HomepageSection) => (
      <section className="campaign-hero" style={sectionStyle(section)}>
        <div className="campaign-inner">
          <div className="campaign-hero-copy">
            <span className="campaign-eyebrow">{section.subtitle ?? <StorefrontText id="homepage.the-twentyfinds-edit" fallback="THE 20ISH EDIT" />}</span>
            <h1>
              <span>{section.title ?? heroTitle ?? <StorefrontText id="homepage.good-taste" fallback={storefrontBrand.primaryTagline[0]} />}</span>
              <em><StorefrontText id="homepage.under-20" fallback={storefrontBrand.primaryTagline[1]} /></em>
            </h1>
            <p>{section.description ?? home?.content ?? hero?.description ?? <StorefrontText id="homepage.discover-fashion-homeware-and-everyday-essentials-worth" fallback="Discover stylish everyday essentials, handcrafted creations, personalised gifts and little luxuries — all under £20." />}</p>
            <div className="campaign-actions">
              {section.button_link_type !== "none" && <Link href={section.button_url ?? hero?.href ?? "/shop"} className="campaign-shop">
                {section.button_label ?? hero?.buttonLabel ?? <StorefrontText id="homepage.shop-all-finds" fallback="Shop All Finds" />}
                <Icon name="arrow-right" size={18} />
              </Link>}
              {section.secondary_link_type !== "none" && <Link href={section.secondary_url ?? (hasLegacySecondaryCopy ? "#shop-by-category" : personalisedHref)} className="campaign-browse">
                {section.secondary_label ?? (hasLegacySecondaryCopy
                  ? <StorefrontText id="homepage.browse-categories" fallback="Browse categories" />
                  : <StorefrontText id="homepage.explore-personalised" fallback="Explore Personalised" />)}
                <Icon name={hasLegacySecondaryCopy ? "chevron-down" : "arrow-right"} size={15} />
              </Link>}
            </div>
          </div>
          <div className={section.image || hero?.image ? "campaign-visual" : "campaign-visual campaign-visual-departments"}>
            <ImageCanvas
              src={section.image || hero?.image || ""}
              mobileSrc={section.mobileImage || (section.image ? undefined : hero?.mobileImage)}
              alt={section.alt ?? (section.image ? "" : hero?.image ? hero.alt ?? text("homepage.hero-image-description", "Kitchenware, folded clothing, bags, stationery and wrapped gifts against a maroon backdrop") : "")}
              className="campaign-photo"
            />
          </div>
        </div>
      </section>
    ),
    services: (section: HomepageSection) => (
      section.display === "link-strip" ? (
        <nav className="home-service-links" aria-label={section.wording?.["homepage.shopping-help"] ?? text("homepage.shopping-help", "Shopping help")}>
          <div className="container-shell">
            {section.cards?.filter(({ enabled }) => enabled).map((card) => {
              const icon = helpIcons[card.id];
              const content = <>
                {icon && <Icon name={icon} size={19} />}
                {card.image && <ImageCanvas src={card.image} alt={card.alt ?? ""} sizes="120px" />}
                <span>{card.button_label || card.title}{card.description && <small>{card.description}</small>}</span>
              </>;
              return card.button_url ? <Link href={card.button_url} key={card.id}>{content}</Link>
                : <span key={card.id}>{content}</span>;
            })}
          </div>
        </nav>
      ) : (section.items || section.cards) ? <ManagedHomeSection section={section} products={[]} categories={[]} testimonials={[]} /> : <>
        {(section.title || section.subtitle || section.description || section.image || section.button_url) && (
          <ManagedHomeSection section={section} products={[]} categories={[]} testimonials={[]} />
        )}
        <nav className="home-service-links" aria-label={text("homepage.shopping-help", "Shopping help")}>
          <div className="container-shell">
            <CmsLink linkId="home-delivery" href="/shipping"><Icon name="truck" size={19} />{text("homepage.delivery-label", "UK delivery")}</CmsLink>
            <CmsLink linkId="home-returns" href="/returns"><Icon name="refresh" size={19} />{text("homepage.returns-label", "Returns information")}</CmsLink>
            <CmsLink linkId="home-support" href="/contact"><Icon name="user" size={19} />{text("homepage.support-label", "Customer support")}</CmsLink>
          </div>
        </nav>
      </>
    ),
    categories: (section: HomepageSection) => {
      const names = new Map(sectionItems(section.category_labels).map(({ title, text }) => [title, text]));
      const tiles = (section.categories?.length
        ? section.categories.flatMap((slug) => {
          const category = categoriesBySlug.get(slug);
          return category && (!publishedSlugs || publishedSlugs.has(slug))
            ? [{ id: slug, name: category.name, href: `/categories/${slug}`, image: category.image }]
            : [];
        })
        : displayCategories).slice(0, section.limit ?? displayCategories.length).map((category) => (
          <li key={category.id}>
            <Link className="department-tile" href={category.href}>
              <div className="department-media">
                <ImageCanvas src={section.categoryImages?.[category.id] ?? category.image} alt="" className="department-image" sizes="(max-width: 450px) 44vw, 196px" />
              </div>
              <span className="department-caption"><span className="department-name">{names.get(category.id) ?? category.name}</span></span>
            </Link>
          </li>
        ));
      return (
      <section className="category-section departments-section" id={section.id === "categories" ? "shop-by-category" : `home-categories-${section.id}`} aria-labelledby={`departments-title-${section.id}`}>
        <h2 id={`departments-title-${section.id}`} className="departments-heading">
          {section.title ?? <StorefrontText id="homepage.shop-by-category" fallback="Shop by category" />}
        </h2>
        {section.subtitle && <p className="container-shell">{section.subtitle}</p>}
        {section.description && <p className="container-shell">{section.description}</p>}
        {section.image && <ImageCanvas src={section.image} alt={section.alt ?? ""} className="managed-home-image container-shell" sizes="100vw" />}
        {tiles.length > 0 && (section.display === "grid"
          ? <ul className="managed-home-categories container-shell">{tiles}</ul>
          : <DepartmentCarousel>{tiles}</DepartmentCarousel>)}
        {section.button_url && section.button_label && <Link className="container-shell text-link" href={section.button_url}>{section.button_label}</Link>}
      </section>
      );
    },
    trending: (section: HomepageSection) => (
      <ProductSection
        section={section}
        eyebrow={<StorefrontText id="homepage.in-the-spotlight" fallback="In the spotlight" />}
        title={<StorefrontText id="homepage.trending-finds" fallback="Trending finds" />}
        description={<StorefrontText id="homepage.trending-description" fallback="A selection of standout finds from across the shop." />}
        href="/shop"
        linkText={<StorefrontText id="homepage.browse-all-finds" fallback="Browse all finds" />}
        collection={selectedProducts(section, trending, 3).slice(0, 3)}
        emptyMessage={<StorefrontText id="homepage.trending-empty" fallback="There are no trending finds to show yet." />}
        className="home-trending"
        showExploreMore
      />
    ),
    "new-arrivals": (section: HomepageSection) => (
      <ProductSection
        section={section}
        eyebrow={<StorefrontText id="homepage.just-arrived" fallback="Just arrived" />}
        title={<StorefrontText id="homepage.new-arrivals" fallback="New arrivals" />}
        description={<StorefrontText id="homepage.fresh-finds-for-your-home-your-plans" fallback="Fresh finds for your home, your plans and all the in-between." />}
        href={newIn.href}
        linkText={<StorefrontText id="homepage.shop-new-arrivals" fallback="Shop new arrivals" />}
        collection={selectedProducts(section, newArrivals, 3).slice(0, 3)}
        emptyMessage={<StorefrontText id="homepage.new-arrivals-empty" fallback="There are no new arrivals to show yet." />}
        className="home-new-arrivals"
        showExploreMore
      />
    ),
    signature: (section: HomepageSection) => (
      <SignatureCollections categorySlugs={categories.map(({ slug }) => slug)} banners={banners} section={section} />
    ),
    offers: (section: HomepageSection) => deals.length > 0 && promotion && !section.products?.length && !section.categories?.length && !section.collection && !section.limit && !section.display ? (
        <section className="editorial-campaign container-shell">
          <div className="editorial-campaign-copy">
            <span className="eyebrow">{section.subtitle ?? <StorefrontText id="homepage.a-little-more-for-a-little-less" fallback="A little more for a little less" />}</span>
            <h2>{section.title ?? promotion.title}</h2>
            <p>{section.description ?? promotion.description ?? <StorefrontText id="homepage.explore-everyday-favourites-without-stretching-your-budget" fallback="Explore everyday favourites without stretching your budget. A thoughtful mix for you, your home and everyone you love." />}</p>
            {section.button_link_type !== "none" && <Link href={section.button_url ?? promotion.href ?? "/shop?deals=1"} className="button button-light">{section.button_label ?? promotion.buttonLabel ?? <StorefrontText id="homepage.explore-deals" fallback="EXPLORE DEALS" />}<Icon name="arrow-right" size={16} />
            </Link>}
            <span className="editorial-campaign-footnote"><StorefrontText id="homepage.prices-shown-in-gbp" fallback="Prices shown in GBP." /></span>
          </div>
          <div className="editorial-campaign-image-wrap">
            <ImageCanvas
              src={section.image || promotion.image}
              mobileSrc={section.mobileImage || (section.image ? undefined : promotion.mobileImage)}
              alt={section.alt ?? promotion.alt ?? promotion.title}
              className="editorial-campaign-image"
            />
            <span className="editorial-image-caption"><StorefrontText id="homepage.the-everyday-edit-twentyfinds" fallback="The everyday edit · 20ISH" /></span>
          </div>
        </section>
      ) : (
        <ProductSection
          section={section}
          eyebrow={<StorefrontText id="homepage.a-little-something-for-less" fallback="A little something for less" />}
          title={<StorefrontText id="homepage.special-offers" fallback="Special offers" />}
          description={<StorefrontText id="homepage.selected-finds-with-an-even-lovelier-price" fallback="Selected finds with an even lovelier price." />}
          href="/shop?deals=1"
          linkText={<StorefrontText id="homepage.view-all-offers" fallback="View all offers" />}
          collection={selectedProducts(section, deals, 4)}
          className="offer-section"
        />
      ),
  } satisfies Record<string, (section: HomepageSection) => ReactNode>;

  const layout = draft ?? homepageSections ?? defaultSections;

  return (
    <>
      {preview && (
        <aside className="home-preview-notice">
          <span>Homepage draft preview</span> <Link href="/admin/homepage">Back to builder</Link>
        </aside>
      )}
      {layout.filter((section) => section.enabled).map((section) => {
        const render = sections[section.type as keyof typeof sections];
        const rendered = render
          ? render(section)
          : <ManagedHomeSection section={section} products={publishedProducts} categories={categories} upcomingCategories={upcomingCategories} testimonials={testimonials} faqs={faqs} />;
        const content = <StorefrontCopyOverrides overrides={section.wording ?? {}}>{rendered}</StorefrontCopyOverrides>;
        if (preview) return <div key={section.id} data-cms-section={section.id}
          style={sectionStyle(section)} className={section.background ? `managed-home-background managed-home-background--${section.background}` : undefined}>{content}</div>;
        const customStyle = section.background_color || section.text_color || section.alignment || section.image_position;
        return section.background || customStyle
          ? <div key={section.id} style={sectionStyle(section)} className={`managed-home-background${section.background ? ` managed-home-background--${section.background}` : ""}`}>{content}</div>
          : <Fragment key={section.id}>{content}</Fragment>;
      })}
      {!preview && !layout.some(({ type }) => type === "coming-soon") && <UpcomingCategories categories={upcomingCategories.filter(({ parentSlug }) => !parentSlug)} />}
    </>
  );
}
