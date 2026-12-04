import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ContactForm } from "@/components/storefront/ContactForm";
import { Icon, type IconName } from "@/components/storefront/Icon";
import { ImageCanvas } from "@/components/storefront/ImageCanvas";
import { markSection, nativeSection, PageComposition } from "@/components/storefront/PageComposition";
import { RouteSkeleton } from "@/components/storefront/RouteSkeleton";
import { bannerMedia, getStorefront, managedMetadata } from "@/features/storefront/cms";
import { StorefrontText } from "@/features/storefront/StorefrontCopy";
import "../contact/contact.css";
import "./partnership.css";

const enquiryTypes: { id: string; title: string; description: string; icon: IconName }[] = [
  { id: "collaborations", title: "Brand collaborations", description: "Share an idea for a product, campaign or collection with 20ISH.", icon: "sparkles" },
  { id: "wholesale", title: "Wholesale & bulk orders", description: "Tell us which products you’re interested in, how many you need and when you need them.", icon: "truck" },
  { id: "stockists", title: "Retail stockists", description: "Tell us about your shop and the 20ISH products you’d like to carry.", icon: "bag" },
];

export function generateMetadata(): Promise<Metadata> {
  return managedMetadata("partner-with-us", {
    title: "Partner with Us",
    description: "Contact 20ISH about partnerships, wholesale and retail stockist enquiries.",
  });
}

type PartnershipProps = { searchParams: Promise<{ upcoming?: string | string[] }> };

async function PartnershipContent({ searchParams }: PartnershipProps) {
  const [{ banners, pages, businessEmails, categories, upcomingCategories = [], publishedCategorySlugs }, { upcoming }] = await Promise.all([getStorefront(), searchParams]);
  const activeRanges = categories.filter(({ slug, parentSlug }) => !parentSlug && (!publishedCategorySlugs || publishedCategorySlugs.includes(slug)));
  const upcomingRanges = upcomingCategories.filter(({ parentSlug }) => !parentSlug);
  const requestedRange = upcomingRanges.find(({ slug }) => slug === upcoming);
  const page = pages.find(({ slug }) => slug === "partner-with-us");
  const hero = nativeSection(page, "hero");
  const form = nativeSection(page, "contact-form");
  const media = bannerMedia(banners, "partner-with-us", hero);
  const introduction = (
    <header className="partnership-hero">
      <ImageCanvas {...media} src={media.src || "/20ish-about-everyday-edit.webp"} className="partnership-image" sizes="100vw" />
      <div className="container-shell partnership-hero-inner">
        <nav className="content-page-topline partnership-breadcrumb" aria-label="Breadcrumb">
          <Link href="/">Home</Link><span aria-hidden="true">/</span><span aria-current="page">Partner with Us</span>
        </nav>
        <div className="partnership-hero-copy">
          {hero?.subtitle && <span className="eyebrow">{hero.subtitle}</span>}
          <h1>{hero?.title ?? page?.title ?? <StorefrontText id="partner-with-us.title" fallback="Partner with 20ISH" />}</h1>
          <p className="cms-page-copy">{hero?.description ?? page?.content ?? <StorefrontText id="partner-with-us.intro" fallback="Tell us about your business, wholesale order, or retail stockist enquiry." />}</p>
          {form?.enabled !== false && <a className="button button-light partnership-hero-action" href="#partnership-enquiry">
            <StorefrontText id="partner-with-us.hero-action" fallback="Make an enquiry" />
            <Icon name="arrow-right" size={17} />
          </a>}
        </div>
      </div>
    </header>
  );
  const enquiry = (
    <div>
      {(activeRanges.length > 0 || upcomingRanges.length > 0) && <div className="container-shell partnership-ranges">
        {activeRanges.length > 0 && <section aria-labelledby="current-ranges">
          <h2 id="current-ranges">Current product ranges</h2>
          <ul>{activeRanges.map(({ slug, name }) => <li key={slug}><Link className="text-link" href={`/categories/${slug}`}>{name}</Link></li>)}</ul>
        </section>}
        {upcomingRanges.length > 0 && <section aria-labelledby="future-ranges">
          <h2 id="future-ranges">Future availability</h2>
          <p>Retailers can register interest in these upcoming ranges. Wholesale availability and lead times are to be confirmed.</p>
          <ul>{upcomingRanges.map(({ slug, name }) => <li key={slug}>
            <Link className="text-link" href={`/partner-with-us?upcoming=${slug}#partnership-enquiry`}>Enquire about {name}</Link>
          </li>)}</ul>
        </section>}
      </div>}
      <div className="container-shell contact-content partnership-content">
      <section className="partnership-options" aria-labelledby="partnership-options-title">
        <h2 id="partnership-options-title"><StorefrontText id="partner-with-us.options-title" fallback="Ways to work with us" /></h2>
        <ul>
          {enquiryTypes.map(({ id, title, description, icon }) => <li key={id}>
            <span className="partnership-option-icon"><Icon name={icon} size={21} /></span>
            <div>
              <h3><StorefrontText id={`partner-with-us.${id}.title`} fallback={title} /></h3>
              <p><StorefrontText id={`partner-with-us.${id}.description`} fallback={description} /></p>
            </div>
          </li>)}
        </ul>
        {businessEmails?.partnerships && <a className="partnership-email text-link" href={`mailto:${businessEmails.partnerships}`}>
          <Icon name="mail" size={19} />
          {businessEmails.partnerships}
        </a>}
      </section>
      <section className="contact-message partnership-message" aria-labelledby="partnership-enquiry">
        <h2 id="partnership-enquiry" tabIndex={-1}>{form?.title ?? <StorefrontText id="partner-with-us.form-title" fallback="Send a partnership enquiry" />}</h2>
        <p className="partnership-form-intro cms-page-copy">{form?.description ?? <StorefrontText id="partner-with-us.form-intro" fallback="Include your business name and a little about what you have in mind." />}</p>
        {requestedRange && <p className="partnership-form-intro"><strong>Future availability enquiry</strong> · {requestedRange.name}</p>}
        <ContactForm key={requestedRange?.slug} partnership topic={requestedRange ? "stockist" : undefined}
          messageOpening={requestedRange ? `I’m interested in retail stockist opportunities for the upcoming ${requestedRange.name} range.\n\n` : undefined} />
      </section>
      </div>
    </div>
  );

  return <article className="contact-editorial">
    <PageComposition page={page} slots={{ hero: introduction, "contact-form": enquiry }}
      defaultContent={<>{markSection(introduction, "native-hero")}{markSection(enquiry, "native-contact-form")}</>} />
  </article>;
}

export default function PartnershipPage({ searchParams }: PartnershipProps) {
  return <Suspense fallback={<RouteSkeleton />}><PartnershipContent searchParams={searchParams} /></Suspense>;
}
