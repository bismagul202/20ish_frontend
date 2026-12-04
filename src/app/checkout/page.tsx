import { getStorefront, managedMetadata } from "@/features/storefront/cms";
import { StorefrontCopyOverrides, StorefrontText } from "@/features/storefront/StorefrontCopy";
import { Suspense } from "react";
import { CheckoutForm, OrderResult } from "./checkout";
import "./checkout.css";

export function generateMetadata() {
  return managedMetadata("checkout", {
    title: "Checkout",
    robots: { index: false, follow: false },
    referrer: "no-referrer",
  });
}

type SearchParams = Promise<{ order?: string | string[]; resume?: string | string[] }>;

async function CheckoutContent({ searchParams, ordersEmail }: { searchParams: SearchParams; ordersEmail?: string }) {
  const { order, resume } = await searchParams;
  const token = typeof order === "string" ? order : typeof resume === "string" ? resume : null;
  return token ? <>
    <OrderResult key={token} token={token} resume={typeof resume === "string"} />
    {ordersEmail && <p>Order enquiries <a className="text-link" href={`mailto:${ordersEmail}`}>{ordersEmail}</a></p>}
  </> : <CheckoutForm />;
}

async function CheckoutEditorial({ searchParams }: { searchParams: SearchParams }) {
  const { pages, businessEmails } = await getStorefront();
  const page = pages.find(({ slug }) => slug === "checkout");
  const copy = page?.blocks?.find(({ type, enabled }) => type === "native-checkout-content" && enabled !== false)?.wording;
  return (
    <StorefrontCopyOverrides overrides={copy ?? {}}>
      <Suspense fallback={<p role="status"><StorefrontText id="checkout.loading" fallback="Loading checkout…" /></p>}>
        <CheckoutContent searchParams={searchParams} ordersEmail={businessEmails?.orders} />
      </Suspense>
    </StorefrontCopyOverrides>
  );
}

export default function CheckoutPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <div className="container-shell checkout-page" data-cms-section="native-checkout-content">
      <Suspense fallback={<p role="status"><StorefrontText id="checkout.loading" fallback="Loading checkout…" /></p>}>
        <CheckoutEditorial searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
