import { ImageCanvas } from "./ImageCanvas";
import { CmsLink } from "@/components/storefront/CmsLink";
import { StorefrontText } from "@/features/storefront/StorefrontCopy";
import { Suspense, type ReactNode } from "react";
import { getCmsPage, type CmsPage } from "@/features/storefront/cms";
import Link from "next/link";
import { Icon } from "./Icon";
import { PageBlocks } from "./PageBlocks";
import { nativeSection, PageComposition } from "./PageComposition";

export { PageBlocks } from "./PageBlocks";

export type ContentSection = {
  title: ReactNode;
  body: ReactNode;
};


export function PublishedPage({ page }: { page: CmsPage }) {
  return (
    <article className={`content-page container-shell${page.layout === "wide" ? " cms-page-layout-wide" : ""}`}>
      <div className="content-page-topline"><Link href="/"><StorefrontText id="content.home" fallback="Home" /></Link><span aria-hidden="true">/</span><span aria-current="page">{page.title}</span></div>
      <header className="content-page-header"><h1>{page.title}</h1></header>
      {page.content && <p className="cms-page-copy">{page.content}</p>}
      <PageBlocks page={page} />
    </article>
  );
}

type ContentPageProps = {
  slug: string;
  eyebrow?: ReactNode;
  title: ReactNode;
  intro: ReactNode;
  sections: ContentSection[];
  note?: ReactNode;
  links?: { href: string; label: ReactNode }[];
};

export function ContentPage(props: ContentPageProps) {
  return <Suspense><ContentPageLayout {...props} /></Suspense>;
}

async function ContentPageLayout({
  slug,
  eyebrow = <StorefrontText id="content.default-eyebrow" fallback="The 20ISH edit" />,
  title,
  intro,
  sections,
  note,
  links,
}: ContentPageProps) {
  const page = await getCmsPage(slug);
  const hero = nativeSection(page, "hero");
  const body = nativeSection(page, "body");
  const policyNote = nativeSection(page, "policy-note");
  const cta = nativeSection(page, "policy-cta");
  if (page && !hero) return <PublishedPage page={page} />;
  const heading = hero?.title || (page?.content ? page.title : title);
  const activeTopics = page?.blocks?.filter(({ type }) => type?.startsWith("native-policy-"));
  const topicRows = activeTopics?.length
    ? activeTopics.flatMap((item) => {
      const index = Number(item.type?.split("-").at(-1)) - 1;
      const source = sections?.[index];
      return item.enabled === false || !source ? [] : [{ ...source, title: item.title ?? source.title, description: item.description, key: item.id }];
    })
    : sections?.map((item, index) => ({ ...item, description: undefined, key: `native-policy-${index + 1}` }));
  return (
    <article className="content-page container-shell">
      <div className="content-page-topline">
        <Link href="/"><StorefrontText id="content.home" fallback="Home" /></Link>
        <span aria-hidden="true">/</span>
        <span aria-current="page">{heading}</span>
      </div>
      <PageComposition page={page} slots={{ hero: <header className="content-page-header">
        <span className="eyebrow">{hero?.subtitle ?? eyebrow}</span>
        <h1>{heading}</h1>
        <p>{hero?.description ?? page?.content ?? intro}</p>
        {hero?.image && <ImageCanvas src={hero.image} mobileSrc={hero.mobileImage} alt={hero.alt ?? ""} className="managed-home-image" sizes="100vw" />}
      </header>, body: <>
      {policyNote?.enabled !== false && (policyNote?.description || note) && <p data-cms-section="native-policy-note" className="draft-note">{policyNote?.description ?? note}</p>}
      <div className="content-sections">
        {body?.title && <h2>{body.title}</h2>}
        {body?.description ? <p className="cms-page-copy">{body.description}</p> : topicRows?.map((section) => (
          <section className="content-section" data-cms-section={section.key} key={section.key}>
            <div>
              <h2>{section.title ?? ""}</h2>
              <p className="cms-page-copy">{section.description ?? section.body}</p>
            </div>
          </section>
        ))}
      </div>
      {links?.length ? (
        <div className="support-page-links">
          {links.map(({ href, label }, index) => (
            <Link key={href} href={href} className={index === 0 ? "button button-dark" : "text-link"}>
              {label}<Icon name="arrow-right" size={16} />
            </Link>
          ))}
        </div>
      ) : cta?.enabled !== false && <div data-cms-section="native-policy-cta" className="content-page-cta">
        <div>
          <span className="eyebrow">{cta?.subtitle ?? <StorefrontText id="content.fancy-a-little-browse" fallback="Fancy a little browse?" />}</span>
          <h2>{cta?.title ?? <StorefrontText id="content.find-the-good-stuff" fallback="Find the good stuff." />}</h2>
        </div>
        {cta?.button_link_type === "none" ? null : cta?.button_url && cta.button_label
          ? <Link href={cta.button_url} className="button button-dark">{cta.button_label}<span aria-hidden="true">↗</span></Link>
          : <CmsLink linkId="content-shop" href="/shop" className="button button-dark"><StorefrontText id="content.shop-all" fallback="Shop all" /><span aria-hidden="true">↗</span></CmsLink>}
      </div>}
      </> }} />
    </article>
  );
}
