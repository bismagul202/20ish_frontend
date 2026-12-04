import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { RouteSkeleton } from "@/components/storefront/RouteSkeleton";
import { UpcomingCategories } from "@/components/storefront/UpcomingCategories";
import { getPublishedStorefront } from "@/features/storefront/cms";
import { pageSeo } from "@/features/storefront/seo";

export async function generateMetadata(): Promise<Metadata> {
  const { upcomingCategories = [], pageMetadata, storefrontUrl } = await getPublishedStorefront();
  const metadata = pageSeo({
    title: "Coming soon",
    description: "See the upcoming 20ISH ranges and sign up for the categories you want to hear about.",
  }, pageMetadata?.["/coming-soon"], storefrontUrl);
  return upcomingCategories.length ? metadata : { ...metadata, robots: { index: false, follow: true } };
}

async function ComingSoonContent() {
  const { upcomingCategories = [] } = await getPublishedStorefront();
  return (
    <article className="launch-index">
      <header className="container-shell">
        <h1>Coming soon</h1>
        {upcomingCategories.length
          ? <p>Explore upcoming ranges and sign up for the ones you want to hear about.</p>
          : <p>Browse the <Link className="text-link" href="/shop">current 20ISH ranges</Link>.</p>}
      </header>
      <UpcomingCategories categories={upcomingCategories} title="Upcoming ranges" />
    </article>
  );
}

export default function ComingSoonPage() {
  return <Suspense fallback={<RouteSkeleton />}><ComingSoonContent /></Suspense>;
}
