import Link from "next/link";
import type { UpcomingCategory } from "@/features/storefront/category-launch";
import { Icon } from "./Icon";
import { ImageCanvas } from "./ImageCanvas";
import { DepartmentCarousel } from "./DepartmentCarousel";
import "./category-launch.css";

export function UpcomingCategories({ categories, title = "More to explore", description, headingId = "upcoming-categories", carousel = false }: {
  categories: UpcomingCategory[];
  title?: string;
  description?: string;
  headingId?: string;
  carousel?: boolean;
}) {
  if (!categories.length) return null;

  const tiles = categories.map((category) => <li key={category.slug}>
          <Link className="launch-tile" href={`/categories/${category.slug}`}>
            <div className="launch-tile-media">
              <ImageCanvas src={category.image || category.banner || ""} alt="" className="launch-tile-image" sizes="(max-width: 540px) 46vw, (max-width: 900px) 30vw, 230px" />
              <span className="launch-badge">Coming soon</span>
            </div>
            <span className="launch-tile-name">{category.name}<Icon name="arrow-right" size={17} /></span>
          </Link>
        </li>);

  return (
    <section className="launch-discovery container-shell" aria-labelledby={headingId}>
      <h2 id={headingId}>{title}</h2>
      {description && <p>{description}</p>}
      {carousel ? <DepartmentCarousel>{tiles}</DepartmentCarousel> : <ul className="launch-grid">{tiles}</ul>}
    </section>
  );
}
