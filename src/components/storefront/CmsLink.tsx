"use client";

import Link from "next/link";
import type { ComponentProps } from "react";
import { useStorefrontCopy } from "@/features/storefront/StorefrontCopy";

type CmsLinkProps = Omit<ComponentProps<typeof Link>, "href"> & { linkId: string; href: string };

export function CmsLink({ linkId, href, ...props }: CmsLinkProps) {
  const copy = useStorefrontCopy();
  return <Link {...props} href={copy(`links.${linkId}`, href)} />;
}
