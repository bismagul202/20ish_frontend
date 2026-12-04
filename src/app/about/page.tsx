import { formatStorefrontCopy } from "@/features/storefront/copy-text";
import { CmsLink } from "@/components/storefront/CmsLink";
import { Fragment, Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { markSection, nativeSection, PageComposition } from "@/components/storefront/PageComposition";
import { StorefrontText } from "@/features/storefront/StorefrontCopy";
import { bannerMedia, getStorefront, managedMetadata } from "@/features/storefront/cms";
import { supportGuides } from "@/features/storefront/support-guides";
import { ImageCanvas } from "@/components/storefront/ImageCanvas";
import { SectionCardLinks } from "@/components/storefront/SectionCardLinks";
import { Icon } from "@/components/storefront/Icon";
import { RouteSkeleton } from "@/components/storefront/RouteSkeleton";
import "./about.css";

const shopLinks = [
  { id: "fashion", label: "Fashion", href: "/shop?q=fashion" },
  { id: "jewellery", label: "Jewellery", href: "/shop?q=jewellery" },
  { id: "stationery", label: "Stationery", href: "/shop?q=stationery" },
  { id: "personalised", label: "Personalised gifts", href: "/shop?q=personalised" },
];

export function generateMetadata(): Promise<Metadata> {
  return managedMetadata("about", {
    title: "About 20ISH",
    description: "Meet the team behind 20ISH and explore fashion, jewellery, stationery and personalised gifts under £20.",
  });
}

export default function AboutPage() {
  return <Suspense fallback={<RouteSkeleton />}><AboutContent /></Suspense>;
}

async function AboutContent() {
  const { banners, pages, copy, categories } = await getStorefront();
  const page = pages.find(({ slug }) => slug === "about");
  const hero = nativeSection(page, "hero");
  const body = nativeSection(page, "story") ?? nativeSection(page, "body");
  const collections = nativeSection(page, "collections");
  const guides = nativeSection(page, "guides");
  const activeGuides = supportGuides.filter((guide) => categories.some(({ slug }) => guide.categorySlugs.some((candidate) => candidate === slug)));
  const note = nativeSection(page, "about-note");
  const title = hero?.title ?? (page && (!hero || page.content) ? page.title : null) ?? <StorefrontText id="about.good-things-should-feel-good" fallback="For the little things that mean more" />;

  const heroContent = (
      <header className="about-hero">
        <div className="about-hero-copy">
          <nav className="content-page-topline" aria-label={formatStorefrontCopy(copy, "content.breadcrumb", "Breadcrumb")}>
            <Link href="/"><StorefrontText id="content.home" fallback="Home" /></Link>
            <span aria-hidden="true">/</span><span aria-current="page"><StorefrontText id="about.breadcrumb" fallback="About 20ISH" /></span>
          </nav>
          <h1>{title}</h1>
          <p className="cms-page-copy">{hero?.description ?? page?.content ?? <StorefrontText id="about.twentyfinds-is-a-new-kind-of-happy" fallback="Our team brings together fashion, jewellery, stationery and personalised gifts, all under £20." />}</p>
          {hero?.button_link_type === "none" ? null : hero?.button_url && hero.button_label
            ? <Link href={hero.button_url} className="button button-light">{hero.button_label}<Icon name="arrow-right" size={17} /></Link>
            : <CmsLink linkId="about-shop" href="/shop" className="button button-light">
            <StorefrontText id="content.shop-all" fallback="Shop all" /><Icon name="arrow-right" size={17} />
          </CmsLink>}
        </div>
        <ImageCanvas {...bannerMedia(banners, "about", hero)} className="about-hero-image" sizes="100vw" />
      </header>
  );
  const storyContent = (
          <section className="about-story" aria-labelledby="about-story-title">
            <h2 id="about-story-title">{body?.title ?? <StorefrontText id="about.family-story-title" fallback="Why we built 20ISH" />}</h2>
            <div className="about-story-copy">
              {body?.image && <ImageCanvas src={body.image} mobileSrc={body.mobileImage} alt={body.alt ?? ""} className="managed-home-image" sizes="(max-width: 720px) 90vw, 640px" />}
              {body?.description ? body.description.split(/\n\s*\n/).map((paragraph, index) => <p className="cms-page-copy" key={index}>{paragraph}</p>) : <>
              <p><StorefrontText id="about.family-story-opening" fallback="Some things earn a place in your everyday life. The earrings you put on without thinking. The notebook you carry everywhere. The accessory that makes an old outfit feel new again. We built 20ISH to make those small finds easier to come by." /></p>
              <p><StorefrontText id="about.family-story-business" fallback="Our team chooses the everyday finds and makes the personalised pieces. We want it to be just as easy to find something for yourself as it is to pick a gift that says, ‘I thought of you.’" /></p>
              </>}
            </div>
          </section>
  );
  const collectionContent = (
          <section className="about-edit" aria-labelledby="about-edit-title">
            <div className="about-edit-images">
              {collections?.display === "collage-cards" ? collections.cards?.filter((card) => card.enabled && card.role === "collage").map((card, index) => {
                const image = <ImageCanvas src={card.image ?? ""} mobileSrc={card.mobileImage} alt={card.alt ?? ""}
                  className={index % 2 === 0 ? "about-edit-fashion" : "about-edit-stationery"} sizes="(max-width: 720px) 54vw, 400px" />;
                return <Fragment key={card.id}>
                  {card.button_url ? <Link href={card.button_url} aria-label={card.button_label || card.title}>{image}</Link> : image}
                  {card.description && <p>{card.description}</p>}
                </Fragment>;
              }) : <>
              <ImageCanvas {...bannerMedia(banners, "about-fashion", collections)} className="about-edit-fashion" sizes="(max-width: 720px) 54vw, 400px" />
              <ImageCanvas {...(collections?.gallery?.[0]
                ? { src: collections.gallery[0].image, alt: collections.secondary_alt ?? collections.gallery[0].alt ?? "" }
                : bannerMedia(banners, "about-stationery"))} className="about-edit-stationery" sizes="(max-width: 720px) 34vw, 230px" />
              </>}
            </div>
            <div className="about-edit-copy">
              <h2 id="about-edit-title">{collections?.title ?? <StorefrontText id="about.a-whole-lot-of-everything" fallback="What are you in the mood for?" />}</h2>
              <p>{collections?.description ?? <StorefrontText id="about.we-re-building-a-multi-category-store" fallback="An accessory to go with an outfit you already love. A fresh notebook for a new idea. Or a gift with their name on it. Pick what you’re looking for and start there." />}</p>
              <nav className="about-shop-links" aria-label={collections?.wording?.["about.collections-navigation"] ?? formatStorefrontCopy(copy, "about.collections-navigation", "Shop collections")}>
                {collections?.cards ? <SectionCardLinks cards={collections.cards.filter(({ role }) => role !== "collage")} className="text-link" /> : shopLinks.map(({ id, label, href }) => (
                  <Link href={href} key={id} className="text-link">
                    <StorefrontText id={`about.shop-${id}`} fallback={label} /><Icon name="arrow-right" size={16} />
                  </Link>
                ))}
              </nav>
            </div>
          </section>
  );
  const guidesContent = (
          <section className="about-guides" aria-labelledby="about-guides-title">
            <h2 id="about-guides-title">{guides?.title ?? <StorefrontText id="about.explore-our-collections" fallback="A closer look at our collections" />}</h2>
            {guides?.description && <p>{guides.description}</p>}
            <div className="about-guide-links">
              {guides?.cards ? <SectionCardLinks cards={guides.cards.filter(({ button_url }) => !supportGuides.some(({ slug }) => button_url === `/pages/${slug}`) || activeGuides.some(({ slug }) => button_url === `/pages/${slug}`))} className="about-guide" /> : activeGuides.map(({ slug, title }) => (
                <Link className="about-guide" href={`/pages/${slug}`} key={slug}>
                  <StorefrontText id={`about.guide-${slug}`} fallback={title} />
                  <Icon name="arrow-right" size={17} />
                </Link>
              ))}
            </div>
          </section>
  );
  const noteContent = (
          <aside className="about-preview">
            <h2>{note?.title ?? <StorefrontText id="about.still-getting-ready" fallback="Still getting ready" />}</h2>
            <p>{note?.description ?? <><StorefrontText id="about.twentyfinds-is-currently-a-storefront-preview-product" fallback="Browse the collections and add your favourites to your bag." />{" "}<StorefrontText id="about.this-is-a-demo-storefront-no-orders" fallback="You can check out as a guest." /></>}</p>
          </aside>
  );
  const groupedContent = <div className="about-body container-shell">
    {markSection(storyContent, "native-story")}
    {markSection(collectionContent, "native-collections")}
    {markSection(guidesContent, "native-guides")}
    {markSection(noteContent, "native-about-note")}
  </div>;

  return <article className="about-page">
    <PageComposition page={page}
      defaultContent={<>{markSection(heroContent, "native-hero")}{!page && groupedContent}</>}
      group={{ members: ["story", "collections", "guides", "about-note"], render: (nodes) => <div className="about-body container-shell">{nodes}</div> }}
      slots={{
        hero: heroContent, body: groupedContent,
        story: storyContent, collections: collectionContent,
        guides: guidesContent, "about-note": noteContent,
      }} />
  </article>;
}
