import { CmsLink } from "@/components/storefront/CmsLink";
import Link from "next/link";
import type { HomepageSection } from "@/features/storefront/homepage-layout";
import { departmentGroups } from "@/features/storefront/navigation";
import { StorefrontText } from "@/features/storefront/StorefrontCopy";
import { bannerMedia, type CmsBanner } from "@/features/storefront/cms";
import { Icon } from "./Icon";
import { ImageCanvas } from "./ImageCanvas";

const studios = [
  {
    id: "handmade",
    title: "Handmade Studio",
    description: "Crochet bags, flowers, bracelets, keychains and pipe cleaner crafts.",
    linkText: "Explore handmade",
  },
  {
    id: "personalise",
    title: "Personalisation Studio",
    description: "Customised gifts, name-based keepsakes and accessories with a personal touch.",
    linkText: "Explore personalisation",
  },
  {
    id: "wedding-nikah",
    title: "Wedding & Nikah",
    description: "Cards, certificates, favours and wedding crafts for the day you celebrate together.",
    linkText: "Explore Wedding & Nikah",
  },
] as const;

const occasions = [
  { label: "Birthdays", slug: "birthdays", query: "birthday" },
  { label: "Weddings", slug: "weddings", query: "wedding" },
  { label: "Eid", slug: "eid", query: "eid" },
  { label: "Christmas", slug: "christmas", query: "christmas" },
  { label: "Graduation", slug: "graduation", query: "graduation" },
  { label: "Other occasions", slug: "other-occasions", query: "gift" },
];

const gifting = departmentGroups.find(({ id }) => id === "gifting")?.items ?? [];

export function SignatureCollections({ categorySlugs, banners, section }: { categorySlugs: string[]; banners: CmsBanner[]; section: HomepageSection }) {
  const grouped = section.display === "signature-groups";
  const categories = new Set(categorySlugs);

  function collectionAvailable(id: string) {
    return gifting.find((entry) => entry.id === id)?.slugs?.some((slug) => categories.has(slug)) ?? false;
  }

  const cards = section.cards?.filter(({ enabled, button_url: href }) => {
    if (!enabled) return false;
    const slug = /^\/categories\/([a-z0-9_-]+)(?:[/?#]|$)/.exec(href ?? "")?.[1];
    return (!slug || categories.has(slug)) && (href !== "/pages/wedding-nikah" || collectionAvailable("wedding-nikah"));
  }) ?? [];

  function collectionHref(id: string, fallback: string) {
    const item = gifting.find((entry) => entry.id === id);
    const slug = item?.slugs?.find((candidate) => categories.has(candidate));
    return slug ? `/categories/${slug}` : item?.href ?? fallback;
  }

  return (
    <section className="signature-collections container-shell" aria-labelledby="signature-collections-title">
      <h2 id="signature-collections-title">
        {section.title ?? <StorefrontText id="homepage.signature-collections" fallback="Signature collections" />}
      </h2>
      {section.subtitle && <p className="eyebrow">{section.subtitle}</p>}
      {section.description && <p>{section.description}</p>}
      {section.image && <ImageCanvas src={section.image} alt={section.alt ?? ""} className="managed-home-image" sizes="100vw" />}
      {section.button_url && section.button_label && <Link className="text-link" href={section.button_url}>{section.button_label}</Link>}
      <div className="signature-studios">
        {section.cards ? cards.filter(({ role }) => !role || role === "studio").map((card) => (
          <article className="signature-studio" key={card.id}>
            {card.image && <ImageCanvas src={card.image} alt={card.alt ?? ""} className="signature-studio-image" sizes="(max-width: 760px) 38vw, 400px" />}
            <div className="signature-studio-copy">
              <h3>{card.title}</h3>
              {card.description && <p>{card.description}</p>}
              {card.button_url && <Link href={card.button_url} className="text-link">
                {card.button_label || card.title}<Icon name="arrow-right" size={16} />
              </Link>}
            </div>
          </article>
        )) : studios.filter(({ id }) => collectionAvailable(id)).map(({ id, title, description, linkText }) => (
          <article className="signature-studio" key={id}>
            <ImageCanvas {...bannerMedia(banners, `studio-${id}`)} className="signature-studio-image" sizes="(max-width: 760px) 38vw, 400px" />
            <div className="signature-studio-copy">
              <h3><StorefrontText id={`homepage.signature-${id}-title`} fallback={title} /></h3>
              <p><StorefrontText id={`homepage.signature-${id}-description`} fallback={description} /></p>
              <Link href={collectionHref(id, "/shop")} className="text-link">
                <StorefrontText id={`homepage.signature-${id}-link`} fallback={linkText} />
                <Icon name="arrow-right" size={16} />
              </Link>
            </div>
          </article>
        ))}
      </div>

      <nav className="signature-occasions" aria-labelledby="signature-occasions-title">
        <h3 id="signature-occasions-title"><StorefrontText id="homepage.shop-by-occasion" fallback="Shop by Occasion" /></h3>
        <ul>
          {grouped ? cards.filter(({ role }) => role === "occasion").map((card) => {
            const content = <>
              {card.image && <ImageCanvas src={card.image} alt={card.alt ?? ""} sizes="120px" />}
              {card.button_label || card.title}{card.description && <small>{card.description}</small>}
            </>;
            return <li key={card.id}>{card.button_url ? <Link href={card.button_url}>{content}</Link> : content}</li>;
          }) : occasions.map(({ label, slug, query }) => {
            const search = `/shop?q=${query}`;
            const href = categories.has(slug) ? `/categories/${slug}`
              : slug === "weddings" && collectionAvailable("wedding-nikah") ? collectionHref("wedding-nikah", search)
              : slug === "other-occasions" ? collectionHref("gifts-occasions", search) : search;
            return (
              <li key={slug}>
                <Link href={href}><StorefrontText id={`homepage.occasion-${slug}`} fallback={label} /></Link>
              </li>
            );
          })}
        </ul>
      </nav>

      <div className="signature-features">
        {grouped ? cards.filter(({ role }) => role === "budget" || role === "story").map((card) => {
          const budget = card.role === "budget";
          const headingId = `signature-feature-${card.id}`;
          const body = <>
            <h3 id={headingId}>{card.title}</h3>
            {card.description && <p>{card.description}</p>}
            {card.button_url && <Link href={card.button_url} className={budget ? "everyday-edit-link" : "text-link"}>
              {card.button_label || card.title}<Icon name="arrow-right" size={17} />
            </Link>}
          </>;
          return <section className={budget ? "everyday-edit" : "signature-story"} aria-labelledby={headingId} key={card.id}>
            {budget ? <div className="everyday-edit-copy">{body}</div> : body}
            {card.image && <ImageCanvas src={card.image} alt={card.alt ?? ""} className={budget ? "everyday-edit-image" : "managed-home-image"} />}
          </section>;
        }) : <>
        <section className="everyday-edit" aria-labelledby="everyday-edit-title">
          <div className="everyday-edit-copy">
            <h3 id="everyday-edit-title">
              <StorefrontText id="homepage.gifts-under-10" fallback="Gifts under &pound;10" />
            </h3>
            <CmsLink linkId="under-ten" href="/shop?budget=under-10" className="everyday-edit-link">
              <StorefrontText id="homepage.shop-gifts-under-10" fallback="Shop under &pound;10" />
              <Icon name="arrow-right" size={17} />
            </CmsLink>
          </div>
          <ImageCanvas {...bannerMedia(banners, "budget-10")} className="everyday-edit-image" />
        </section>
        <section className="signature-story" aria-labelledby="signature-story-title">
          <h3 id="signature-story-title"><StorefrontText id="homepage.family-made-title" fallback="The family behind 20ISH" /></h3>
          <p><StorefrontText
            id="homepage.family-made-description"
            fallback="20ISH is a family-run shop. Pieces made by our family sit alongside thoughtful gifts and useful everyday finds. We believe little things can feel special without costing a lot."
          /></p>
          <CmsLink linkId="brand-story" href="/about" className="text-link">
            <StorefrontText id="homepage.family-made-link" fallback="Read our story" /><Icon name="arrow-right" size={16} />
          </CmsLink>
        </section>
        </>}
      </div>
    </section>
  );
}
