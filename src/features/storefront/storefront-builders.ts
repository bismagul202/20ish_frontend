import type { WebsiteSettings } from "./website-settings";

export type StorefrontBuilderModule = "navigation" | "header" | "footer";
export type MenuAssignment = "desktop" | "mobile";
export type HeaderActionIcon = "search" | "user" | "heart" | "bag";

export type StorefrontBuilderItem = Pick<WebsiteSettings,
  "name" | "tagline" | "email" | "phone" | "address" | "hours" |
  "announcement_title" | "announcement_text" | "announcement_visible" | "announcement_color" |
  "header_logo_width" | "footer_logo_width" | "footer_background" | "footer_color"> & {
  id: string;
  type: string;
  label: string | null;
  children: StorefrontBuilderItem[];
  href: string | null;
  menu?: MenuAssignment;
  desktop_menu?: MenuAssignment | null;
  mobile_menu?: MenuAssignment | null;
  logo?: string;
  mobile_logo?: string;
  favicon?: string;
  image?: string;
  alt?: string | null;
  note?: string | null;
  variant?: "published";
  newsletter_visible?: boolean | null;
  search_icon?: HeaderActionIcon | null;
  account_icon?: HeaderActionIcon | null;
  wishlist_icon?: HeaderActionIcon | null;
  cart_icon?: HeaderActionIcon | null;
  wording?: Record<string, string | null>;
};

export type StorefrontBuilders = Partial<Record<StorefrontBuilderModule, StorefrontBuilderItem[]>>;

export function builderWording(item?: StorefrontBuilderItem) {
  return Object.fromEntries(Object.entries(item?.wording ?? {}).filter(
    (entry): entry is [string, string] => entry[1] !== null,
  ));
}
