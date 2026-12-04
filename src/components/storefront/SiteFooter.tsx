import { CmsLink } from "@/components/storefront/CmsLink";
import { BusinessDetails } from "./BusinessDetails";
import { groupWebsiteLinks, type WebsiteSettings } from "@/features/storefront/website-settings";
import { formatStorefrontCopy } from "@/features/storefront/copy-text";
import { storefrontBrand } from "@/features/storefront/brand";
import { StorefrontText } from "@/features/storefront/StorefrontCopy";
import type { StorefrontBuilderItem } from "@/features/storefront/storefront-builders";
import type { StoreCategory } from "@/features/storefront/data";
import { ImageCanvas } from "./ImageCanvas";
import type { CmsBanner, CmsPage } from "@/features/storefront/cms";
import Link from "next/link";
import { BrandLogo } from "./BrandLogo";
import { NewsletterForm } from "./NewsletterForm";
import { Icon } from "./Icon";
import { supportGuides } from "@/features/storefront/support-guides";

const footerLinks = [
  { id: "explore", heading: "Explore", links: [
    ["shop-all", "Shop all", "/shop"], ["new-arrivals", "New arrivals", "/shop?sort=new"],
    ["best-sellers", "Best sellers", "/shop?sort=bestsellers"], ["special-offers", "Special offers", "/shop?deals=1"],
  ] },
  { id: "categories", heading: "Shop categories", links: [] },
  { id: "customer-care", heading: "Customer care", links: [
    ["contact", "Contact us", "/contact"], ["faq", "FAQs", "/faq"],
    ["shipping", "Delivery information", "/shipping"], ["returns", "Returns and refunds", "/returns"],
  ] },
  { id: "about", heading: "About", links: [
    ["our-story", "About 20ISH", "/about"],
  ] },
];

export function SiteFooter({ pages, categories, copy, logo, settings, paymentIcons, builder, builderItems }: { pages: CmsPage[]; categories: StoreCategory[]; copy: Record<string, string>; logo: string; settings?: WebsiteSettings | null; paymentIcons: CmsBanner[]; builder?: StorefrontBuilderItem; builderItems?: StorefrontBuilderItem[] }) {
  const text = (id: string, fallback: string) => formatStorefrontCopy(copy, id, fallback);
  const reserved = new Set(["homepage", "site-announcement", "site-footer", "shop", "about", "contact", "faq", "shipping", "returns", "privacy", "terms"]);
  supportGuides.forEach(({ slug }) => reserved.add(slug));
  const footerCopy = pages.find((page) => page.slug === "site-footer");
  const departments = categories.filter((category) => !category.parentSlug);
  const activeGuideLinks = supportGuides.filter((guide) => categories.some(({ slug }) => guide.categorySlugs.some((candidate) => candidate === slug)));
  const categoryLinks = departments.map(({ slug, name }) => ({ href: `/categories/${slug}`, label: name }));
  const published = pages.filter((page) => !reserved.has(page.slug));
  const name = builder?.name ?? settings?.name ?? storefrontBrand.name;
  const background = builder ? builder.footer_background : settings?.footer_background;
  const color = builder ? builder.footer_color : settings?.footer_color;
  const partnershipPath = "/partner-with-us";
  const hasPartnershipLink = builderItems
    ? builderItems.some(({ href, children }) => href === partnershipPath || children.some((child) => child.href === partnershipPath))
    : settings?.custom_footer && settings.footer_links?.some(({ href }) => href === partnershipPath);
  const social = builderItems?.flatMap(({ type, href, label }) => type === "social" && href ? [{ href, label: label ?? "" }] : []);
  const payments = builderItems ? builderItems.flatMap(({ type, id, label, image, alt }) =>
    type === "payment" && image ? [{ placement: id, title: label ?? "", image, alt }] : [],
  ) : paymentIcons;
  return (
    <footer className={`site-footer storefront-footer${color ? " managed-footer-color" : ""}`}
      style={{ backgroundColor: background ?? undefined, color: color ?? undefined }}>
      <div className="footer-main container-shell">
        <div className="footer-brand">
          <Link href="/" className="brand-lockup" aria-label={text("footer.brand-home", `${name} home`)}>
            <BrandLogo copyId="footer.twentyfinds" size={128} src={logo} name={name} width={Number(builder ? builder.footer_logo_width : settings?.footer_logo_width) || undefined} />
          </Link>
          <div className="footer-brand-copy">
            <p>{(builder ? builder.tagline : settings?.tagline ?? footerCopy?.title) ?? <StorefrontText id="footer.everyday-finds-for-a-life-well-lived" fallback={storefrontBrand.secondaryTagline} />}</p>
            <p className="footer-note">
              {(builder ? builder.note : footerCopy?.content) ?? <StorefrontText id="footer.a-considered-collection-of-little-things-to" fallback="A considered collection of little things to love, all under £20." />}
            </p>
          </div>
          <BusinessDetails settings={builder ? {
            email: builder.email, phone: builder.phone, address: builder.address, hours: builder.hours, social_links: social,
          } : settings} />
          {!hasPartnershipLink && <Link className="text-link" href={partnershipPath}>
            <StorefrontText id="footer.link-partner-with-us" fallback="Partner with Us" />
          </Link>}
        </div>
        <div className="footer-navigation">
          {builderItems ? builderItems.filter(({ type }) => type === "column").map(({ id, label, children, variant }) => (
            <nav className={`footer-column${variant === "published" ? " footer-published-links" : ""}`} key={id}
              aria-label={label || text("footer.more-information", "More information")}>
              {label && <h2>{label}</h2>}
              {children.map(({ id, href, label }) => href && <Link key={id} href={href}>{label}</Link>)}
            </nav>
          )) : settings?.custom_footer ? groupWebsiteLinks(settings.footer_links ?? [], true).map(({ heading, items }, index) => (
            <nav className="footer-column" key={index} aria-label={heading || text("footer.more-information", "More information")}>
              {heading && <h2>{heading}</h2>}
              {items.map(({ href, label }, position) => <Link href={href} key={position}>{label}</Link>)}
            </nav>
          )) : footerLinks.map((column) => (
            <nav className="footer-column" key={column.id} aria-label={text(`footer.heading-${column.id}`, column.heading)}>
              <h2>{text(`footer.heading-${column.id}`, column.heading)}</h2>
              {column.id === "categories"
                ? categoryLinks.map(({ href, label }) => (
                    <Link href={href} key={href}>{label}</Link>
                  ))
                : column.links.map(([id, label, href]) => (
                    <Link href={href} key={href}>{text(`footer.link-${id}`, label)}</Link>
                  ))}
              {column.id === "about" && activeGuideLinks.map(({ slug, title, linkId }) => (
                <Link key={slug} href={`/pages/${slug}`}>
                  {text(`footer.link-${linkId}`, pages.find((page) => page.slug === slug)?.title ?? title)}
                </Link>
              ))}
            </nav>
          ))}
          {!builderItems && !settings?.custom_footer && published.length > 0 && (
            <nav className="footer-column footer-published-links" aria-label={text("footer.more-information", "More information")}>
              <h2><StorefrontText id="footer.more-information" fallback="More information" /></h2>
              {published.map((page) => <Link href={`/pages/${page.slug}`} key={page.slug}>{page.title}</Link>)}
            </nav>
          )}
        </div>
      </div>

      {builder?.newsletter_visible !== false && <section className="footer-newsletter">
        <div className="container-shell footer-newsletter-inner">
          <div className="footer-newsletter-heading">
            <span className="footer-newsletter-icon"><Icon name="mail" size={24} /></span>
            <div>
              <span className="eyebrow"><StorefrontText id="footer.a-little-note-from-us" fallback="The 20ISH newsletter" /></span>
              <h2><StorefrontText id="footer.good-finds-delivered-to-your-inbox" fallback="Good finds, delivered to your inbox." /></h2>
            </div>
          </div>
          <div className="footer-newsletter-form">
            <NewsletterForm />
            <span><StorefrontText id="footer.no-spam-just-the-occasional-lovely-thing" fallback="Collection news and updates from 20ISH." /></span>
          </div>
        </div>
      </section>}

      <div className="footer-bottom">
        <div className="container-shell footer-bottom-inner">
          <span><StorefrontText id="footer.2026-twentyfinds-storefront-preview" fallback="© 2026 20ISH" /></span>
          <nav className="footer-policy-links" aria-label={text("footer.policies", "Policies")}>
            {builderItems ? builderItems.map(({ type, id, href, label }) => type === "policy" && href && <Link key={id} href={href}>{label}</Link>) : <>
            <CmsLink linkId="footer-privacy" href="/privacy">{text("footer.link-privacy", "Privacy Policy")}</CmsLink>
            <CmsLink linkId="footer-terms" href="/terms">{text("footer.link-terms", "Terms and Conditions")}</CmsLink></>}
          </nav>
          {payments.length > 0 && (
            <ul className="footer-payment-icons" aria-label={text("footer.payment-methods", "Payment methods")}>
              {payments.map(({ placement, title, image, alt }) => (
                <li key={placement}><ImageCanvas src={image} alt={alt || title} className="footer-payment-icon" sizes="48px" /></li>
              ))}
            </ul>
          )}
          <span><StorefrontText id="footer.prices-shown-in-gbp" fallback="Prices shown in GBP (£)" /></span>
        </div>
      </div>
    </footer>
  );
}
