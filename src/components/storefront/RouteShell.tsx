"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

export function RouteShell({ children, storefront }: { children: ReactNode; storefront: ReactNode }) {
  const pathname = usePathname();
  return pathname === "/admin" || pathname.startsWith("/admin/") ? children : storefront;
}
