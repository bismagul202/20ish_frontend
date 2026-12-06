export type WebsiteLink = { label: string; href: string; group?: string | null };

export type WebsiteSettings = {
  name?: string | null;
  tagline?: string | null;
  primary_color?: string | null;
  secondary_color?: string | null;
  font?: "system" | "serif" | null;
  header_logo?: string | null;
  footer_logo?: string | null;
  favicon?: string | null;
  header_logo_width?: string | number | null;
  footer_logo_width?: string | number | null;
  announcement_visible?: boolean;
  announcement_title?: string | null;
  announcement_text?: string | null;
  announcement_url?: string | null;
  announcement_color?: string | null;
  footer_background?: string | null;
  footer_color?: string | null;
  email?: string | null;
  phone?: string | null;
  address?: string | null;
  hours?: string | null;
  seo_title?: string | null;
  seo_description?: string | null;
  custom_header?: boolean;
  custom_mobile?: boolean;
  custom_footer?: boolean;
  header_links?: WebsiteLink[];
  mobile_links?: WebsiteLink[];
  footer_links?: WebsiteLink[];
  social_links?: WebsiteLink[];
};

type LinkGroup = { heading: string; items: WebsiteLink[] };

export function groupWebsiteLinks(links: WebsiteLink[], groupUnlabelled: boolean) {
  const groups: LinkGroup[] = [];
  const byName = new Map<string, LinkGroup>();
  for (const link of links) {
    const heading = link.group ?? "";
    const existing = byName.get(heading);
    if (existing) {
      existing.items.push(link);
      continue;
    }
    const group = { heading, items: [link] };
    groups.push(group);
    if (heading || groupUnlabelled) byName.set(heading, group);
  }
  return groups;
}
