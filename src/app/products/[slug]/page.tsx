import { pageSeo } from "@/features/storefront/seo";
import { getStorefront } from "@/features/storefront/cms";
import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProductDetails } from "@/components/storefront/ProductDetails";
import { RouteSkeleton } from "@/components/storefront/RouteSkeleton";
import { products as sampleProducts } from "@/features/storefront/data";
import { categoryBranch } from "@/features/storefront/catalogue";
import { StorefrontText } from "@/features/storefront/StorefrontCopy";
import { ProductGrid } from "@/components/storefront/ProductGrid";

export function generateStaticParams() {
  return sampleProducts.map((product) => ({ slug: product.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const { products, previewCatalog, pageMetadata, storefrontUrl, globalSettings } = await getStorefront();
  const product = previewCatalog ? undefined : products.find((item) => item.slug === slug);
  if (!product) return { title: "Product", robots: { index: false, follow: true } };

  const path = `/products/${slug}`;
  return pageSeo({
    title: product?.metaTitle ?? product?.name ?? "Product",
    description: product?.metaDescription ?? product?.description,
  }, pageMetadata?.[path], storefrontUrl, globalSettings?.social_image);
}

export default function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense fallback={<RouteSkeleton />}>
      <ProductContent params={params} />
    </Suspense>
  );
}

async function ProductContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const { categories, products, previewCatalog, pageMetadata, storefrontUrl, globalSettings } = await getStorefront();
  const product = previewCatalog ? undefined : products.find((item) => item.slug === slug);

  if (!product) {
    notFound();
  }

  const category = categories.find(({ slug }) => slug === product.categorySlug);
  const branch = categoryBranch(categories, category?.parentSlug ?? product.categorySlug);
  const candidates = products.filter((item) => item.slug !== slug && branch.has(item.categorySlug));
  const related = [
    ...candidates.filter((item) => item.categorySlug === product.categorySlug),
    ...candidates.filter((item) => item.categorySlug !== product.categorySlug),
  ].slice(0, 4);

  const structured = pageMetadata?.[`/products/${slug}`]?.productStructuredData ? {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description,
    ...(product.image ? { image: new URL(product.image, storefrontUrl ?? "http://localhost:3000").href } : {}),
    offers: {
      "@type": "Offer", priceCurrency: "GBP", price: product.price.toFixed(2),
      availability: product.inStock === false ? "https://schema.org/OutOfStock" : "https://schema.org/InStock",
    },
  } : null;

  return (
    <>
      {structured && <script type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structured).replace(/</g, "\\u003c") }} />}
      <ProductDetails key={slug} product={product} sharing={Number(globalSettings?.hide_social_sharing) === 0} />
      {related.length > 0 && (
        <section className="product-related container-shell" aria-labelledby="product-related-title">
          <h2 id="product-related-title"><StorefrontText id="product.related-products" fallback="Related finds" /></h2>
          <ProductGrid products={related} />
        </section>
      )}
    </>
  );
}
