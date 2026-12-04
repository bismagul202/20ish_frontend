import Link from "next/link";
import { categoryBranch } from "@/features/storefront/catalogue";
import { Fragment } from "react";
import { sectionItems, sectionStyle, type HomepageSection } from "@/features/storefront/homepage-layout";
import type { CmsTestimonial } from "@/features/storefront/cms";
import { StorefrontText } from "@/features/storefront/StorefrontCopy";
import type { StoreCategory, StoreProduct } from "@/features/storefront/data";
import type { UpcomingCategory } from "@/features/storefront/category-launch";
import { ImageCanvas } from "./ImageCanvas";
import { NewsletterForm } from "./NewsletterForm";
import { DepartmentCarousel } from "./DepartmentCarousel";
import { ProductGrid } from "./ProductGrid";
import { UpcomingCategories } from "./UpcomingCategories";

function InlineText({ value }: { value: string }) {
  return value.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/).map((part, index) =>
    part.length > 4 && part.startsWith("**") && part.endsWith("**")
      ? <strong key={index}>{part.slice(2, -2)}</strong>
      : part.length > 2 && part.startsWith("*") && part.endsWith("*")
        ? <em key={index}>{part.slice(1, -1)}</em>
        : <Fragment key={index}>{part}</Fragment>,
  );
}

function FormattedSectionText({ value }: { value: string }) {
  return value.split(/\r?\n(?:[ \t]*\r?\n)+/).map((paragraph, index) => {
    const lines = paragraph.split(/\r?\n/);
    if (lines.every((line) => line.startsWith("- "))) {
      return <ul key={index}>{lines.map((line, lineIndex) => <li key={lineIndex}><InlineText value={line.slice(2)} /></li>)}</ul>;
    }
    return <p className="cms-page-copy" key={index}><InlineText value={paragraph} /></p>;
  });
}

export function selectSectionProducts(
  section: HomepageSection,
  products: StoreProduct[],
  categories: StoreCategory[],
  fallback: StoreProduct[] = products,
  limit = 6,
) {
  const categorySlugs = new Set(section.categories?.flatMap((slug) => [...categoryBranch(categories, slug)]));
  const available = categorySlugs.size ? products.filter((product) => categorySlugs.has(product.categorySlug)) : products;
  const selected = section.products?.length
    ? section.products.flatMap((slug) => available.find((product) => product.slug === slug) ?? [])
    : section.collection
      ? available.filter((product) => section.collection === "offers" ? product.compareAt !== undefined : product.collections.some((collection) => collection === section.collection))
      : categorySlugs.size ? available : fallback;
  return selected.slice(0, section.limit ?? (section.products?.length || limit));
}

export function SectionProductDisplay({ products, carousel }: { products: StoreProduct[]; carousel: boolean }) {
  if (!carousel) return <ProductGrid products={products} />;
  return <div className="cms-horizontal-products" tabIndex={0} aria-label="Products"><ProductGrid products={products} /></div>;
}

export function ManagedHomeSection({ section, products, categories, upcomingCategories = [], testimonials, faqs = [] }: {
  section: HomepageSection;
  products: StoreProduct[];
  categories: StoreCategory[];
  upcomingCategories?: UpcomingCategory[];
  testimonials: CmsTestimonial[];
  faqs?: { id: number; question: string; answer: string }[];
}) {
  if (section.type === "coming-soon") {
    const selected = section.categories?.length
      ? section.categories.flatMap((slug) => upcomingCategories.find((category) => category.slug === slug) ?? [])
      : upcomingCategories.filter(({ parentSlug }) => !parentSlug);
    return <UpcomingCategories categories={selected.slice(0, section.limit ?? undefined)}
      title={section.title ?? "More to explore"} description={section.description ?? undefined} headingId={`upcoming-${section.id}`}
      carousel={section.display === "carousel"} />;
  }

  const productTypes = ["featured", "bestsellers", "product-grid", "product-carousel"];
  const fallback = section.type === "featured" ? products.filter((product) => product.collections.includes("trending"))
    : section.type === "bestsellers" ? products.filter((product) => product.collections.includes("bestseller"))
      : productTypes.includes(section.type) ? products : [];
  const collection = productTypes.includes(section.type) || section.products?.length
    ? selectSectionProducts(section, products, categories, fallback) : [];
  const departments = ["categories", "category-grid"].includes(section.type)
    ? (section.categories?.length
      ? section.categories.flatMap((slug) => categories.find((category) => category.slug === slug) ?? [])
      : categories.filter((category) => !category.parentSlug)).slice(0, section.limit ?? 24)
    : [];
  const labels = new Map(sectionItems(section.category_labels).map(({ title, text }) => [title, text]));
  const cards = section.cards?.filter(({ enabled }) => enabled);
  const items = cards?.map(({ title, description, button_url, button_label, image, alt }) => ({ title, text: description, link: button_url, label: button_label, image, alt })) ?? sectionItems(section.items);
  const tiles = departments.map((category) => (
    <li key={category.slug}>
      <Link href={`/categories/${category.slug}`} className="department-tile">
        <div className="department-media"><ImageCanvas src={section.categoryImages?.[category.slug] ?? category.image} alt="" className="department-image" sizes="196px" /></div>
        <span className="department-name">{labels.get(category.slug) ?? category.name}</span>
      </Link>
    </li>
  ));

  return (
    <section className={`home-section container-shell managed-home-section managed-home-section--${section.type}`} style={sectionStyle(section)}>
      <header className="section-heading">
        <div>
          {section.subtitle && <span className="eyebrow">{section.subtitle}</span>}
          {section.title ? <h2>{section.title}</h2> : section.type === "testimonials"
            ? <h2><StorefrontText id="testimonials.heading" fallback="What customers say" /></h2> : null}
          {section.description && (section.type === "rich-text"
            ? <FormattedSectionText value={section.description} />
            : <p className="cms-page-copy">{section.description}</p>)}
        </div>
        {section.button_url && section.button_label && (
          <Link className="text-link" href={section.button_url}>{section.button_label}</Link>
        )}
      </header>
      {section.image && <ImageCanvas src={section.image} mobileSrc={section.mobileImage} alt={section.alt ?? ""} className="managed-home-image" sizes="(max-width: 800px) 95vw, 1200px" />}
      {collection.length > 0 && <SectionProductDisplay products={collection} carousel={(section.display ?? (section.type === "product-carousel" ? "carousel" : "grid")) === "carousel"} />}
      {tiles.length > 0 && (section.display === "carousel" ? <DepartmentCarousel>{tiles}</DepartmentCarousel>
        : <ul className="managed-home-categories">{tiles}</ul>)}
      {section.type === "cards" && <div className="cms-image-gallery">{cards?.map((card) => <article key={card.id}>
        {card.image && <ImageCanvas src={card.image} alt={card.alt ?? ""} className="managed-home-image" sizes="30vw" />}
        <h3>{card.title}</h3>{card.description && <p>{card.description}</p>}
        {card.button_url && <Link href={card.button_url}>{card.button_label || card.title}</Link>}
      </article>)}</div>}
      {section.type === "gallery" && <div className="cms-image-gallery">
        {cards ? cards.map(({ id, image, alt, description, button_url, button_label, title }) => {
          const picture = image && <ImageCanvas src={image} alt={alt ?? ""} className="managed-home-image" sizes="(max-width: 640px) 90vw, 32vw" />;
          if (!description && !button_url) return <Fragment key={id}>{picture}</Fragment>;
          return <div key={id}>
            {picture}{description && <p>{description}</p>}
            {button_url && <Link href={button_url}>{button_label || title}</Link>}
          </div>;
        }) : section.gallery?.map(({ image, alt }, index) => image && <ImageCanvas key={`${image}-${index}`} src={image} alt={alt ?? ""} className="managed-home-image" sizes="(max-width: 640px) 90vw, 32vw" />)}
      </div>}
      {["benefits", "services"].includes(section.type) && items.length > 0 && <ul className="cms-benefits">
        {items.map((item, index) => <li key={index}>
          {"image" in item && item.image && <ImageCanvas src={item.image} alt={item.alt ?? ""} sizes="240px" />}
          <h3>{item.link ? <Link href={item.link}>{"label" in item && item.label || item.title}</Link> : item.title}</h3><p>{item.text}</p>
        </li>)}
      </ul>}
      {section.type === "faq" && <div className="help-faq-group">
        {(cards || items.length ? items : faqs.map(({ question, answer }) => ({ title: question, text: answer }))).map((item, index) => (
          <details className="help-faq-item" key={index}>
            <summary>{item.title}</summary><p className="cms-page-copy">{item.text}</p>
            {"image" in item && item.image && <ImageCanvas src={item.image} alt={item.alt ?? ""} sizes="320px" />}
            {"link" in item && item.link && <Link href={item.link}>{"label" in item && item.label || item.title}</Link>}
          </details>
        ))}
      </div>}
      {section.type === "testimonials" && (
        testimonials.length ? <div className="managed-testimonials">
          {testimonials.map(({ id, name, content, rating, image }) => (
            <figure key={id}>
              {image && <ImageCanvas src={image} alt="" className="managed-testimonial-photo" sizes="64px" />}
              <blockquote className="cms-page-copy">{content}</blockquote>
              <figcaption>{name} · <StorefrontText id="testimonials.rating" fallback="{rating} out of 5" values={{ rating }} /></figcaption>
            </figure>
          ))}
        </div> : <p><StorefrontText id="testimonials.empty" fallback="Customer testimonials will appear here when published." /></p>
      )}
      {section.type === "newsletter" && <NewsletterForm />}
    </section>
  );
}
