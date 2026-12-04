import { formatStorefrontCopy } from "@/features/storefront/copy-text";
import { markSection, nativeSection, PageComposition } from "@/components/storefront/PageComposition";
import { CmsLink } from "@/components/storefront/CmsLink";
import { StorefrontText } from "@/features/storefront/StorefrontCopy";
import { bannerMedia, getStorefront, managedMetadata } from "@/features/storefront/cms";
import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { BusinessDetails } from "@/components/storefront/BusinessDetails";
import { ContactForm } from "@/components/storefront/ContactForm";
import { SectionCardLinks } from "@/components/storefront/SectionCardLinks";
import { Icon, type IconName } from "@/components/storefront/Icon";
import { ImageCanvas } from "@/components/storefront/ImageCanvas";
import { RouteSkeleton } from "@/components/storefront/RouteSkeleton";
import { whatsappHref } from "@/features/storefront/brand";
import { getSupportGuide } from "@/features/storefront/support-guides";
import "./contact.css";

const helpLinks: { href: string; id: string; label: string; icon: IconName }[] = [
  { href: "/faq", id: "browse-faqs", label: "Browse FAQs", icon: "plus" },
  { href: "/shipping", id: "delivery-information", label: "Delivery information", icon: "truck" },
  { href: "/returns", id: "returns-information", label: "Returns and refunds", icon: "refresh" },
];

export function generateMetadata(): Promise<Metadata> {
  return managedMetadata("contact", {
    title: "Contact us",
    description: "Get in touch with the 20ISH team.",
  });
}

type ContactSearchParams = Promise<{ collection?: string | string[]; topic?: string | string[] }>;

export default function ContactPage({ searchParams }: { searchParams: ContactSearchParams }) {
  return <Suspense fallback={<RouteSkeleton />}><ContactContent searchParams={searchParams} /></Suspense>;
}

async function ContactContent({ searchParams }: { searchParams: ContactSearchParams }) {
  const [{ banners, pages, copy, websiteSettings, globalSettings, storefrontBuilders }, { collection, topic }] = await Promise.all([getStorefront(), searchParams]);
  const page = pages.find(({ slug }) => slug === "contact");
  const hero = nativeSection(page, "hero");
  const formSection = nativeSection(page, "contact-form") ?? nativeSection(page, "contact");
  const help = nativeSection(page, "contact-help");
  const footer = storefrontBuilders?.footer?.find(({ type }) => type === "native-footer");
  const socialLinks = storefrontBuilders?.footer?.flatMap(({ type, href, label }) =>
    type === "social" && href && label ? [{ href, label }] : []);
  const supportTopic = typeof topic === "string" && ["returns", "support", "delivery", "complaint", "order"].includes(topic) ? topic : undefined;
  const guide = typeof collection === "string" ? getSupportGuide(collection) : undefined;
  const supportEmail = "support@20ish.store";
  const heroContent = <header className="contact-hero">
        <ImageCanvas {...bannerMedia(banners, "contact", hero)} className="contact-hero-image" sizes="100vw" />
        <div className="contact-hero-inner container-shell">
          <nav className="content-page-topline" aria-label={formatStorefrontCopy(copy, "content.breadcrumb", "Breadcrumb")}>
            <Link href="/"><StorefrontText id="contact.home" fallback="Home" /></Link>
            <span aria-hidden="true">/</span><span aria-current="page"><StorefrontText id="contact.contact-us" fallback="Contact us" /></span>
          </nav>
          <div className="contact-hero-copy">
            <span className="eyebrow">{hero?.subtitle ?? <StorefrontText id="contact.we-re-all-ears" fallback="20ISH Customer Care" />}</span>
            <h1>{hero?.title ?? (page && (!hero || page.content) ? page.title : null) ?? <><StorefrontText id="contact.say-hello" fallback="Contact" />{" "}<StorefrontText id="contact.we-like-hellos" fallback="20ISH" /></>}</h1>
            <p className="cms-page-copy">{hero?.description ?? page?.content ?? <StorefrontText id="contact.questions-ideas-or-feedback-leave-us-a" fallback="Have a question about a find, a personalised gift or something else? Send a message to the 20ISH team." />}</p>
          </div>
        </div>
      </header>;
  const formContent = <section className="contact-message" aria-labelledby="contact-message-title">
          <h2 id="contact-message-title">{formSection?.title ?? <StorefrontText id="contact.drop-us-a-note" fallback="Send us a message" />}</h2>
          {formSection?.description && <p className="cms-page-copy">{formSection.description}</p>}
          <ContactForm key={guide?.slug ?? supportTopic ?? "general"} collection={guide?.title} topic={supportTopic} />
        </section>;
  const helpContent = <aside className="contact-help" aria-labelledby="contact-help-title">
          <h2 id="contact-help-title">{help?.title ?? <StorefrontText id="contact.help-heading" fallback="Useful information" />}</h2>
          {help?.description && <p>{help.description}</p>}
          <div className="contact-direct">
            <a className="contact-channel" href={`mailto:${supportEmail}`}>
              <Icon name="mail" size={22} />
              <span className="contact-channel-copy">
                <strong><StorefrontText id="contact.email-support" fallback="Email customer support" /></strong>
                <span>{supportEmail}</span>
              </span>
              <Icon name="arrow-right" size={16} />
            </a>
            {help?.button_link_type !== "none" && <a className="contact-channel" href={help?.button_url ?? whatsappHref(copy)}>
              <Icon name="whatsapp" size={22} />
              <span className="contact-channel-copy"><strong>{help?.button_label ?? <StorefrontText id="contact.whatsapp" fallback="Chat on WhatsApp" />}</strong></span>
              <Icon name="arrow-right" size={16} />
            </a>}
          </div>
          <BusinessDetails businessName={globalSettings?.business_name} settings={{
              ...websiteSettings,
              email: undefined,
              phone: help?.phone ?? footer?.phone ?? websiteSettings?.phone,
              address: help?.address ?? footer?.address ?? websiteSettings?.address,
              hours: help?.hours ?? footer?.hours ?? websiteSettings?.hours,
              social_links: socialLinks ?? websiteSettings?.social_links,
            }} />
          <nav aria-labelledby="contact-help-title">
            <Link href="/partner-with-us"><Icon name="bag" size={18} /><span>Partner with us</span><Icon name="arrow-right" size={16} /></Link>
            {help?.cards ? <SectionCardLinks cards={help.cards} icons={Object.fromEntries(helpLinks.map(({id, icon}) => [id, icon]))} /> : helpLinks.map(({ href, id, label, icon }) => (
              <CmsLink key={href} linkId={`contact-${id}`} href={href}>
                <Icon name={icon} size={18} />
                <span><StorefrontText id={`contact.${id}`} fallback={label} /></span>
                <Icon name="arrow-right" size={16} />
              </CmsLink>
            ))}
          </nav>
          <div className="contact-privacy">
            <Icon name="shield" size={19} />
            <div>
              <h3><StorefrontText id="contact.a-small-heads-up" fallback="Before you send" /></h3>
              <p><StorefrontText id="contact.message-privacy" fallback="Please leave passwords and payment details out of your message." /></p>
            </div>
          </div>
        </aside>;
  const columns = <div className="contact-content container-shell">
    {markSection(formContent, "native-contact-form")}{markSection(helpContent, "native-contact-help")}
  </div>;

  return <article className="contact-editorial">
    <PageComposition page={page} defaultContent={<>{markSection(heroContent, "native-hero")}{columns}</>}
      group={{ members: ["contact-form", "contact-help"], render: (nodes) => <div className="contact-content container-shell">{nodes}</div> }}
      slots={{ hero: heroContent, contact: columns, "contact-form": formContent, "contact-help": helpContent }} />
  </article>;
}
