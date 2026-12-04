import type { StoreCategory } from "./data";

export type UpcomingCategory = Pick<StoreCategory, "slug" | "name" | "description" | "image" | "banner" | "parentSlug" | "metaTitle" | "metaDescription"> & {
  heading?: string | null;
  comingSoonDescription?: string | null;
  expectedLaunchDate?: string | null;
  notifyEnabled: boolean;
  indexable: boolean;
};
