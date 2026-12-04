import { formatStorefrontCopy } from "@/features/storefront/copy-text";
import { Suspense, type ReactNode } from "react";
import Link from "next/link";
import { ImageCanvas } from "./ImageCanvas";
import { CmsLink } from "./CmsLink";
import { nativeSection, PageComposition } from "./PageComposition";
import { getStorefront } from "@/features/storefront/cms";
import { StorefrontText } from "@/features/storefront/StorefrontCopy";
import type { ContentSection } from "./ContentPage";
import { sectionItems } from "@/features/storefront/homepage-layout";
import { Icon, type IconName } from "./Icon";
import { SectionCardLinks } from "./SectionCardLinks";
import { RouteSkeleton } from "./RouteSkeleton";
import "./help-page.css";

type HelpPageProps = {
  slug: string;
  title: ReactNode;
  eyebrow: ReactNode;
  intro: ReactNode;
  icon: IconName;
  sections?: ContentSection[];
  children?: ReactNode;
  note?: ReactNode;
  links: { href: string; label: ReactNode; linkId?: string }[];
  linksTitle?: ReactNode;
};

export function HelpPage(props: HelpPageProps) {
  return <Suspense fallback={<RouteSkeleton />}><HelpPageContent {...props} /></Suspense>;
}

async function HelpPageContent({ slug, title, eyebrow, intro, icon, sections, children, note, links, linksTitle }: HelpPageProps) {
  const { pages, copy, faqs, businessEmails } = await getStorefront();
  const page = pages.find((item) => item.slug === slug);
  const hero = nativeSection(page, "hero");
  const body = nativeSection(page, "body");
  const policyNote = nativeSection(page, "policy-note");
  const support = nativeSection(page, "support");
  const originalItems = faqs?.map(({ question, answer }) => [question, answer].map((text) => text.replace(/[|\r\n]+/g, " ").trim()).join(" | ")).join("\n");
  const questions = slug === "faq" && body?.cards
    ? body.cards.filter(({ enabled }) => enabled).map(({ title, description, image, alt, button_url, button_label }) => ({ title, text: description, image, alt, link: button_url, label: button_label }))
    : slug === "faq" && body?.items && body.items !== originalItems ? sectionItems(body.items) : null;
  const pageTitle = hero?.title ?? (page && (!hero || page.content) ? page.title : title);
  const activeTopics = page?.blocks?.filter(({ type }) => type?.startsWith("native-policy-"));
  const topicRows = activeTopics?.length
    ? activeTopics.flatMap((item) => {
      const index = Number(item.type?.split("-").at(-1)) - 1;
      const source = sections?.[index];
      return item.enabled === false || !source ? [] : [{ ...source, title: item.title ?? source.title, description: item.description, key: item.id }];
    })
    : sections?.map((item, index) => ({ ...item, description: undefined, key: `native-policy-${index + 1}` }));
  return (
    <article className="help-page">
      <PageComposition page={page} slots={{ hero: <header className="help-hero">
        <div className="container-shell help-hero-inner">
          <div className="help-hero-copy">
            <nav className="content-page-topline" aria-label={formatStorefrontCopy(copy, "content.breadcrumb", "Breadcrumb")}>
              <Link href="/"><StorefrontText id={slug === "faq" ? "faq.home" : "content.home"} fallback="Home" /></Link>
              <span aria-hidden="true">/</span>
              <span aria-current="page">{!page && slug === "faq" ? <StorefrontText id="faq.faqs" fallback="FAQs" /> : pageTitle}</span>
            </nav>
            <span className="eyebrow">{hero?.subtitle ?? eyebrow}</span>
            <h1>{pageTitle}</h1>
            {hero?.description ? <p>{hero.description}</p> : (!page || hero && !page.content) && <p>{intro}</p>}
          </div>
          <div className="help-hero-icon">{hero?.image ? <ImageCanvas src={hero.image} mobileSrc={hero.mobileImage} alt={hero.alt ?? ""} sizes="160px" /> : <Icon name={icon} size={82} />}</div>
        </div>
      </header>, body: <div className="container-shell help-page-content">
        {policyNote?.enabled !== false && (policyNote?.description || ((!page || hero && !page.content) && note)) && <p data-cms-section="native-policy-note" className="help-page-note"><Icon name="shield" size={19} />{policyNote?.description ?? note}</p>}
        <div className="help-page-details">
          {body?.title && <h2>{body.title}</h2>}
          {body?.description || page && (!hero || page.content) ? <p className="cms-page-copy">{body?.description ?? page?.content}</p> : (
            questions ? <section className="help-faq-group">{questions.map((item, index) => (
              <details className="help-faq-item" key={index}>
                <summary>{item.title}<Icon name="chevron-down" size={18} /></summary>
                <p className="cms-page-copy">{item.text}</p>
                {"image" in item && item.image && <ImageCanvas src={item.image} alt={item.alt ?? ""} sizes="320px" />}
                {item.link && <Link href={item.link}>{"label" in item && item.label || item.title}</Link>}
              </details>
            ))}</section> : children ?? topicRows?.map(({ title: heading, body, description, key }) => (
              <section className="help-page-topic" data-cms-section={key} key={key}>
                <h2>{heading ?? ""}</h2>
                <p className="cms-page-copy">{description ?? body}</p>
              </section>
            ))
          )}
        </div>
        {support?.enabled !== false && <aside className="help-page-links" data-cms-section="native-support">
          <h2 id="help-links-title">{support?.title ?? linksTitle ?? <StorefrontText id="content.more-help" fallback="More help" />}</h2>
          {["returns", "shipping"].includes(slug) && businessEmails?.support &&
            <p><a className="text-link" href={`mailto:${businessEmails.support}`}>{businessEmails.support}</a></p>}
          <nav aria-labelledby="help-links-title">
            {support?.cards ? <SectionCardLinks cards={support.cards} /> : links.map(({ href, label, linkId }) => (
              linkId ? <CmsLink linkId={linkId} href={href} key={href}>{label}<Icon name="arrow-right" size={16} /></CmsLink>
                : <Link href={href} key={href}>{label}<Icon name="arrow-right" size={16} /></Link>
            ))}
          </nav>
        </aside>}
      </div> }} />
    </article>
  );
}
