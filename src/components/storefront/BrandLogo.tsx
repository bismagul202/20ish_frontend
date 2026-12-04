"use client";

import Image from "next/image";
import { storefrontBrand } from "@/features/storefront/brand";
import { useStorefrontCopy } from "@/features/storefront/StorefrontCopy";

export function BrandLogo({ copyId, src, size = 80, width, name = storefrontBrand.name }: { copyId: string; src: string; size?: number; width?: number; name?: string }) {
  const override = useStorefrontCopy()(copyId, "");

  return override || !src ? (
    <span className="brand-wordmark">{override || name}</span>
  ) : (
    <Image className="brand-logo" src={src} alt="" width={size} height={size} style={width ? { width, height: "auto", transform: "none" } : undefined} unoptimized={!src.startsWith("/")} />
  );
}
