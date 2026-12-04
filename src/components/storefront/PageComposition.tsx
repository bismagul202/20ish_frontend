import { cloneElement, Fragment, isValidElement, type ReactElement, type ReactNode } from "react";
import { StorefrontCopyOverrides } from "@/features/storefront/StorefrontCopy";
import { PageBlocks } from "./PageBlocks";
import type { CmsPage, CmsPageBlock } from "@/features/storefront/cms";
import { sectionStyle } from "@/features/storefront/homepage-layout";

export function nativeSection(page: CmsPage | undefined, name: string) {
  return page?.blocks?.find((section) => section.type === `native-${name}`);
}

function nativeStyle(section: CmsPageBlock) {
  return sectionStyle({ ...section, type: section.type ?? "", enabled: true });
}

export function markSection(node: ReactNode, id: string) {
  return isValidElement(node) && typeof node.type === "string"
    ? cloneElement(node as ReactElement<Record<string, unknown>>, { "data-cms-section": id })
    : node;
}

export function PageComposition({ page, slots, appendLegacyBlocks = true, defaultContent, group }: {
  page?: CmsPage;
  slots: Record<string, ReactNode>;
  appendLegacyBlocks?: boolean;
  defaultContent?: ReactNode;
  group?: { members: string[]; render: (content: ReactNode[]) => ReactNode };
}) {
  if (!page?.blocks?.some((section) => section.type?.startsWith("native-"))) {
    return <>{defaultContent ?? Object.entries(slots).map(([name, node]) => <Fragment key={name}>{markSection(node, `native-${name}`)}</Fragment>)}{appendLegacyBlocks && <PageBlocks page={page} />}</>;
  }

  const visible = page.blocks.filter((section) => section.enabled !== false);
  const nodeFor = (section: CmsPageBlock) => {
    const { id, type } = section;
    if (!type?.startsWith("native-")) return <PageBlocks key={id} page={{ ...page, blocks: [section] }} />;
    const node = markSection(slots[type.slice(7)], id);
    if (section.background_color || section.text_color || section.alignment || section.image_position || section.background) {
      return <div style={nativeStyle(section)} className={section.background ? `managed-home-background managed-home-background--${section.background}` : undefined} key={id}>{node}</div>;
    }
    return <Fragment key={id}>{node}</Fragment>;
  };

  const nodes: ReactNode[] = [];
  let grouped: ReactNode[] = [];
  function flush() {
    if (!grouped.length) return;
    nodes.push(<Fragment key={`group-${nodes.length}`}>{group?.render(grouped)}</Fragment>);
    grouped = [];
  }
  for (const section of visible) {
    if (group?.members.includes(section.type?.slice(7) ?? "")) {
      grouped.push(nodeFor(section));
    } else {
      flush();
      nodes.push(nodeFor(section));
    }
  }
  flush();
  return <StorefrontCopyOverrides overrides={Object.assign({}, ...visible.map((section) => section.wording))}>
    {nodes}
  </StorefrontCopyOverrides>;
}
