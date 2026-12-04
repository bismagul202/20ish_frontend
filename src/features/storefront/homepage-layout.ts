export type SectionCard = {
  id: string;
  role?: "studio" | "occasion" | "budget" | "story" | "collage";
  title: string;
  description?: string | null;
  image?: string;
  mobileImage?: string;
  alt?: string | null;
  button_label?: string | null;
  button_url?: string | null;
  enabled: boolean;
};

export type HomepageSection = {
  id: string;
  type: string;
  enabled: boolean;
  title?: string | null;
  subtitle?: string | null;
  description?: string | null;
  button_label?: string | null;
  button_link_type?: string;
  secondary_link_type?: string;
  button_url?: string | null;
  secondary_label?: string | null;
  secondary_url?: string | null;
  background?: "paper" | "rose" | "wine" | null;
  image?: string;
  mobileImage?: string;
  gallery?: { image: string; alt?: string | null }[];
  image_position?: "center" | "top" | "bottom" | "left" | "right";
  alignment?: "left" | "center" | "right";
  background_color?: string | null;
  text_color?: string | null;
  limit?: number | null;
  display?: "grid" | "carousel" | "link-strip" | "signature-groups" | "collage-cards" | null;
  collection?: "trending" | "new" | "bestseller" | "offers" | null;
  email?: string | null;
  phone?: string | null;
  address?: string | null;
  hours?: string | null;
  cards?: SectionCard[];
  items?: string | null;
  wording?: Record<string, string | null>;
  categoryImages?: Record<string, string>;
  category_labels?: string | null;
  alt?: string | null;
  secondary_alt?: string | null;
  products?: string[];
  categories?: string[];
};


export function sectionStyle(section: HomepageSection) {
  return {
    backgroundColor: section.background_color ?? undefined,
    color: section.text_color ?? undefined,
    textAlign: section.alignment ?? undefined,
    "--section-image-position": section.image_position ?? undefined,
    "--section-text-color": section.text_color ?? undefined,
    "--section-background-color": section.background_color ?? undefined,
  };
}

export function sectionItems(items?: string | null) {
  return (items ?? "").split(/\r?\n/).flatMap((line) => {
    const [title, text, link] = line.split("|").map((value) => value.trim());
    return title && text ? [{ title, text, link: /^\/(?![\/\\])[^\\\s]*$/.test(link ?? "") ? link : undefined }] : [];
  });
}
