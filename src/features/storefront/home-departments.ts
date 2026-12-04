import type { StoreCategory } from "./data";

export function getHomeDepartments(categories: StoreCategory[]) {
  return categories.filter(({ parentSlug }) => !parentSlug).map(({ slug, name, image }) => ({
    id: slug,
    name,
    href: `/categories/${slug}`,
    image,
  }));
}
