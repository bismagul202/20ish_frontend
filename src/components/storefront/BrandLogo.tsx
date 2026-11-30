"use client";

import Image from "next/image";
import { useStorefrontCopy } from "@/features/storefront/StorefrontCopy";

export function BrandLogo({ copyId, src, size = 80, loading = "lazy" }: {
  copyId: string;
  src: string;
  size?: number;
  loading?: "eager" | "lazy";
}) {
  const override = useStorefrontCopy()(copyId, "");

  return override ? (
    <span className="brand-wordmark">{override}</span>
  ) : (
    <Image className="brand-logo" src={src} alt="" width={size} height={size} loading={loading} unoptimized={!src.startsWith("/") || src.startsWith("//") || src.startsWith("/api/media/")} />
  );
}
