import Link from "next/link";
import type { SectionCard } from "@/features/storefront/homepage-layout";
import { Icon, type IconName } from "./Icon";
import { ImageCanvas } from "./ImageCanvas";

export function SectionCardLinks({ cards, className, icons, arrow = true }: {
  cards: SectionCard[];
  className?: string;
  icons?: Record<string, IconName>;
  arrow?: boolean;
}) {
  return cards.filter(({ enabled }) => enabled).map((card) => {
    const icon = icons?.[card.id];
    const content = <>
      {icon && <Icon name={icon} size={18} />}
      {card.image && <ImageCanvas src={card.image} alt={card.alt ?? ""} className="managed-home-image" sizes="240px" />}
      <span>{card.title}{card.description && <small>{card.description}</small>}{card.button_label && <small>{card.button_label}</small>}</span>
      {arrow && card.button_url && <Icon name="arrow-right" size={16} />}
    </>;
    return card.button_url
      ? <Link key={card.id} className={className} href={card.button_url}>{content}</Link>
      : <div key={card.id} className={className}>{content}</div>;
  });
}
