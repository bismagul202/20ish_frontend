import Link from "next/link";
import type { UpcomingCategory } from "@/features/storefront/category-launch";
import { Icon } from "./Icon";
import { ImageCanvas } from "./ImageCanvas";
import { LaunchNotifyForm } from "./LaunchNotifyForm";
import "./category-launch.css";

const dateFormat = new Intl.DateTimeFormat("en-GB", { dateStyle: "long", timeZone: "UTC" });

export function UpcomingCategoryPage({ category }: { category: UpcomingCategory }) {
  const { slug, name, description, heading, comingSoonDescription, expectedLaunchDate, notifyEnabled } = category;

  return (
    <article className="launch-page">
      <div className="container-shell launch-page-inner">
        <nav className="content-page-topline" aria-label="Breadcrumb">
          <Link href="/">Home</Link><span aria-hidden="true">/</span>
          <Link href="/coming-soon">Coming soon</Link><span aria-hidden="true">/</span>
          <span aria-current="page">{name}</span>
        </nav>
        <div className="launch-hero">
          <div className="launch-hero-copy">
            <span className="launch-badge">Coming soon</span>
            <h1>{heading || name}</h1>
            {comingSoonDescription && <p>{comingSoonDescription}</p>}
            {description && description !== comingSoonDescription && <p>{description}</p>}
            {!comingSoonDescription && !description && <p>We’re preparing our {name} range. The collection will be available to browse when it launches.</p>}
            {expectedLaunchDate && <p className="launch-estimate">Expected launch <time dateTime={expectedLaunchDate}>{dateFormat.format(new Date(expectedLaunchDate))}</time></p>}
            <Link className="text-link" href="/shop">Explore current ranges <Icon name="arrow-right" size={16} /></Link>
          </div>
          {(category.banner || category.image) && <ImageCanvas src={category.banner || category.image} alt="" className="launch-hero-image" sizes="(max-width: 740px) 100vw, 56vw" />}
        </div>
        {notifyEnabled && <section className="launch-signup" aria-labelledby="launch-signup-title">
          <div>
            <h2 id="launch-signup-title">Hear when {name} launches</h2>
            <p>Leave your email for an update about this range.</p>
          </div>
          <LaunchNotifyForm slug={slug} name={name} />
        </section>}
      </div>
    </article>
  );
}
