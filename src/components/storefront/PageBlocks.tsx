import Link from "next/link";
import { getStorefront, type CmsPage } from "@/features/storefront/cms";
import { sectionStyle } from "@/features/storefront/homepage-layout";
import { ImageCanvas } from "./ImageCanvas";
import { ManagedHomeSection } from "./ManagedHomeSection";

export async function PageBlocks({ page }: { page?: CmsPage }) {
  if (!page?.blocks?.length) return null;
  const { products, categories, upcomingCategories, testimonials = [], faqs = [], previewCatalog } = await getStorefront();
  return (
    <div className={`cms-page-blocks container-shell${page.layout === "wide" ? " cms-page-blocks-wide" : ""}`}>
      {page.blocks.filter((block) => block.enabled !== false && !block.type?.startsWith("native-")).map((block) => {
        const { id, type, title, body, description, image, mobileImage, alt, button_label, button_url } = block;
        if (type && type !== "legacy") {
          return <div data-cms-section={id} className={block.background ? `managed-home-background managed-home-background--${block.background}` : undefined} key={id}>
            <ManagedHomeSection section={{ ...block, type, enabled: true, description: description ?? body }}
              products={previewCatalog ? [] : products} categories={categories} upcomingCategories={upcomingCategories} testimonials={testimonials} faqs={faqs} />
          </div>;
        }
        return (
          <section data-cms-section={id} key={id} style={sectionStyle({ ...block, type: "legacy", enabled: true })}>
            {title && <h2>{title}</h2>}
            {image && <ImageCanvas src={image} mobileSrc={mobileImage} alt={alt ?? ""} className="managed-home-image" sizes="100vw" />}
            {(body || description) && <p className="cms-page-copy">{description ?? body}</p>}
            {button_label && button_url && <Link className="button button-dark" href={button_url}>{button_label}</Link>}
          </section>
        );
      })}
    </div>
  );
}

