"use client";

import { createContext, useCallback, useContext, type ReactNode } from "react";

import { formatStorefrontCopy, type Values } from "./copy-text";

const StorefrontCopyContext = createContext<Record<string, string>>({});

export function StorefrontCopyProvider({ copy, children }: {
  copy: Record<string, string>;
  children: ReactNode;
}) {
  return <StorefrontCopyContext.Provider value={copy}>{children}</StorefrontCopyContext.Provider>;
}

export function StorefrontCopyOverrides({ overrides, children }: {
  overrides: Record<string, string | null>;
  children: ReactNode;
}) {
  const copy = useContext(StorefrontCopyContext);
  const values = Object.fromEntries(Object.entries(overrides).filter((entry): entry is [string, string] => entry[1] !== null));
  return <StorefrontCopyProvider copy={{ ...copy, ...values }}>{children}</StorefrontCopyProvider>;
}

export function useStorefrontCopy() {
  const copy = useContext(StorefrontCopyContext);
  return useCallback((id: string, fallback: string, values?: Values) => formatStorefrontCopy(copy, id, fallback, values), [copy]);
}

export function StorefrontText({ id, fallback, values }: { id: string; fallback: string; values?: Values }) {
  return useStorefrontCopy()(id, fallback, values);
}
