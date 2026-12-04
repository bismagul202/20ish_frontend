import { CmsLink } from "@/components/storefront/CmsLink";
import { StorefrontText } from "@/features/storefront/StorefrontCopy";

export default function NotFound() {
  return (
    <div className="fallback-page container-shell">
      <span className="fallback-mark"><StorefrontText id="not-found.code" fallback="404 ✳" /></span>
      <h1><StorefrontText id="not-found.well-this-is-a-little-lost" fallback="Well, this is a little lost." /></h1>
      <p><StorefrontText id="not-found.we-couldn-t-find-that-page-it" fallback="We couldn't find that page. It might have moved, or it might be on its way." /></p>
      <div className="fallback-actions">
        <CmsLink linkId="not-found-shop" href="/shop" className="button button-dark"><StorefrontText id="not-found.shop-the-good-stuff" fallback="Shop the good stuff" />{" "}<span aria-hidden="true">↗</span></CmsLink>
        <CmsLink linkId="not-found-home" href="/" className="text-link"><StorefrontText id="not-found.back-to-home" fallback="Back to home" /></CmsLink>
      </div>
    </div>
  );
}
