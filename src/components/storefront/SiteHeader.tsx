"use client";
import { CmsLink } from "@/components/storefront/CmsLink";

import { storefrontBrand } from "@/features/storefront/brand";
import { StorefrontText, useStorefrontCopy } from "@/features/storefront/StorefrontCopy";

import { groupWebsiteLinks, type WebsiteSettings } from "@/features/storefront/website-settings";
import type { StorefrontBuilderItem } from "@/features/storefront/storefront-builders";
import type { CmsPage } from "@/features/storefront/cms";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { useStorefront } from "@/features/storefront/StorefrontProvider";
import { Icon } from "./Icon";
import { BrandLogo } from "./BrandLogo";
import { ShoppingPanel, type ShoppingPanelProduct } from "./ShoppingPanel";
import { informationLinks, moreLinks, newIn, shopAll } from "@/features/storefront/navigation";

type HeaderProps = {
  announcement?: CmsPage;
  settings?: WebsiteSettings | null;
  logo: string;
  categories: { name: string; slug: string; parentSlug?: string }[];
  hasUpcomingCategories?: boolean;
  shoppingProducts: ShoppingPanelProduct[];
  builder?: StorefrontBuilderItem;
  navigation?: StorefrontBuilderItem[];
  promotions?: StorefrontBuilderItem[];
};

export function SiteHeader({ announcement, logo, categories, hasUpcomingCategories, shoppingProducts, settings, builder, navigation, promotions }: HeaderProps) {
  const pathname = usePathname();
  const router = useRouter();
  const copy = useStorefrontCopy();
  const { cartCount, wishlistCount } = useStorefront();
  const drawer = useRef<HTMLDialogElement>(null);
  const desktopNavigation = useRef<HTMLElement>(null);
  const desktopMenu = useRef<HTMLDetailsElement>(null);
  const actionTrigger = useRef<HTMLButtonElement>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [panel, setPanel] = useState<"account" | "wishlist" | "bag" | null>(
    null,
  );
  const [search, setSearch] = useState("");

  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 1051px)");
    const closeAtBreakpoint = () => {
      if (desktop.matches) drawer.current?.close();
      else desktopNavigation.current?.querySelectorAll("details[open]").forEach((menu) => menu.removeAttribute("open"));
    };
    function closeOnOutsideClick(event: PointerEvent) {
      if (!(event.target instanceof Node)) return;
      const target = event.target;
      desktopNavigation.current?.querySelectorAll("details[open]").forEach((menu) => {
        if (!menu.contains(target)) menu.removeAttribute("open");
      });
    }
    desktop.addEventListener("change", closeAtBreakpoint);
    document.addEventListener("pointerdown", closeOnOutsideClick);
    return () => {
      desktop.removeEventListener("change", closeAtBreakpoint);
      document.removeEventListener("pointerdown", closeOnOutsideClick);
    };
  }, []);

  function openMobileMenu() {
    if (!drawer.current || drawer.current.open) return;
    drawer.current.showModal();
    setMobileOpen(true);
    setSearchOpen(false);
    setPanel(null);
  }

  function submitSearch(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const query = search.trim();
    closeMenus();
    router.push(query ? `/shop?q=${encodeURIComponent(query)}` : "/shop");
  }

  function closeMenus() {
    setPanel(null);
    setSearchOpen(false);
    drawer.current?.close();
  }

  function dismissAction() {
    closeMenus();
    actionTrigger.current?.focus();
  }

  const categorySlugs = new Set(categories.map(({ slug }) => slug));
  const primaryCategories = categories.filter(({ parentSlug }) => !parentSlug);
  const comingSoon = { id: "coming-soon", label: "Coming soon", href: "/coming-soon" };

  const partnership = { id: "partner-with-us", label: "Partner with Us", href: "/partner-with-us" };

  function renderNavigation(inDrawer = false) {
    const arrow = inDrawer && <Icon name="arrow-right" size={20} />;

    function navigationLink({ id, label, href }: { id: string; label: string; href: string }, icon = false, managed = false) {
      const categoryPath = /^\/categories\/([a-z0-9_-]+)(?:[/?#]|$)/.exec(href);
      if (categoryPath && !categorySlugs.has(categoryPath[1])) return null;
      if (href === comingSoon.href && !hasUpcomingCategories) return null;
      const isPartnershipTab = icon && href === partnership.href;
      return (
        <Link key={id} href={href} className={isPartnershipTab ? "partnership-tab" : undefined} aria-current={pathname === href && href !== "/shop" ? "page" : undefined}
          onClick={(event) => {
            let menu = event.currentTarget.closest("details");
            while (menu) {
              menu.open = false;
              menu = menu.parentElement?.closest("details") ?? null;
            }
            closeMenus();
          }}>
          {managed || id.startsWith("category-") ? label : <StorefrontText id={`header.${id}`} fallback={label} />}{isPartnershipTab ? <Icon name="arrow-right" size={15} /> : icon && arrow}
        </Link>
      );
    }

    const assignedMenu = inDrawer ? builder?.mobile_menu ?? "mobile" : builder?.desktop_menu ?? "desktop";
    if (navigation) {
      function renderItem(item: StorefrontBuilderItem, depth: number): React.ReactNode {
        const { id, label, href, type, children } = item;
        if (type === "link") return href ? navigationLink({ id, label: label ?? "", href }, depth === 0, true) : null;
        if (type === "group") {
          return <div className={`header-menu-group${id === `${assignedMenu}-more` ? " header-launch-more" : ""}`} key={id}>
            <p>{href ? navigationLink({ id, label: label ?? "", href }, false, true) : label}</p>
            {children.map((child) => renderItem(child, depth + 1))}
            {id === `${assignedMenu}-more` && !children.some(({ href }) => href === comingSoon.href) && navigationLink(comingSoon)}
          </div>;
        }
        return <details key={id} className={depth === 0 ? "header-category-menu" : "header-submenu"}
          onBlur={(event) => {
            if (!inDrawer && event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) event.currentTarget.open = false;
          }}
          onKeyDown={(event) => {
            if (event.key !== "Escape" || !event.currentTarget.open) return;
            event.preventDefault();
            event.stopPropagation();
            event.currentTarget.open = false;
            event.currentTarget.querySelector("summary")?.focus();
          }}>
          <summary className={type === "mega" && pathname?.startsWith("/categories/") ? "nav-section-active" : undefined}>
            {label}<Icon name="chevron-down" size={15} />
          </summary>
          <div className={depth === 0 ? `header-category-links${id === `${assignedMenu}-categories` ? " header-launch-menu" : ""}` : "header-submenu-links"}>
            {href && navigationLink({ id: `${id}-destination`, label: label ?? "", href }, false, true)}
            {type === "dropdown"
              ? <div className="header-menu-group">{children.map((child) => renderItem(child, depth + 1))}</div>
              : children.map((child) => renderItem(child, depth + 1))}
            {type === "mega" && depth === 0 && !children.some((child) => child.href === comingSoon.href || child.id === `${assignedMenu}-more`) && hasUpcomingCategories && <div className="header-menu-group">
              <p>More to explore</p>{navigationLink(comingSoon)}
            </div>}
          </div>
        </details>;
      }

      const items = navigation.filter((item) => item.menu === assignedMenu);
      const links = items.map((item) => renderItem(item, 0));
      if (!items.some(({ type, href }) => type === "link" && href === partnership.href)) {
        links.push(navigationLink(partnership, true));
      }
      return links;
    }

    const customLinks = assignedMenu === "mobile" && settings?.custom_mobile ? settings.mobile_links ?? []
      : settings?.custom_header ? settings.header_links ?? [] : undefined;
    if (customLinks) {
      const links = groupWebsiteLinks(customLinks, false).map(({ heading, items }, index) => heading
        ? <details key={index} className="header-category-menu" onKeyDown={(event) => {
            if (event.key !== "Escape" || !event.currentTarget.open) return;
            event.stopPropagation();
            event.currentTarget.open = false;
            event.currentTarget.querySelector("summary")?.focus();
          }}>
            <summary>{heading}<Icon name="chevron-down" size={15} /></summary>
            <div className="header-category-links">
              <div className="header-menu-group">{items.map((item, position) => navigationLink({ ...item, id: `${index}-${position}` }, false, true))}</div>
            </div>
          </details>
        : navigationLink({ ...items[0], id: String(index) }, true, true));
      if (!customLinks.some(({ href, group }) => href === partnership.href && !group)) {
        links.push(navigationLink(partnership, true));
      }
      return links;
    }

    return (
      <>
        {navigationLink(newIn, true)}
        <details className="header-category-menu" ref={inDrawer ? undefined : desktopMenu}
          onBlur={(event) => {
            if (!inDrawer && event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) {
              event.currentTarget.open = false;
            }
          }}
          onKeyDown={(event) => {
            if (event.key !== "Escape" || !event.currentTarget.open) return;
            event.preventDefault();
            event.stopPropagation();
            event.currentTarget.open = false;
            event.currentTarget.querySelector("summary")?.focus();
          }}>
          <summary className={pathname?.startsWith("/categories/") ? "nav-section-active" : undefined}>
            <StorefrontText id="header.categories" fallback="Shop by category" />
            <Icon name="chevron-down" size={15} />
          </summary>
          <div className="header-category-links header-launch-menu">
            {primaryCategories.map(({ name, slug }) => (
              <div className="header-menu-group" key={slug}>
                <p>{navigationLink({ id: `category-${slug}`, label: name, href: `/categories/${slug}` })}</p>
                {categories.filter(({ parentSlug }) => parentSlug === slug).map((child) => navigationLink({
                  id: `category-${child.slug}`, label: child.name, href: `/categories/${child.slug}`,
                }))}
              </div>
            ))}
            <div className="header-menu-group header-launch-more">
              <p>More to explore</p>
              {moreLinks.map((item) => navigationLink(item))}
              {navigationLink(comingSoon)}
            </div>
          </div>
        </details>
        {navigationLink(shopAll, true)}
        {informationLinks.map((item) => navigationLink(item, true))}
        {navigationLink(partnership, true)}
      </>
    );
  }

  const announcementBody = <>
    <span>{(builder ? builder.announcement_title : settings?.announcement_title ?? announcement?.title) ?? <StorefrontText id="header.the-twentyfinds-edit" fallback="THE 20ISH EDIT" />}</span>
    <span className="announcement-divider" aria-hidden="true">·</span>
    <span>{(builder ? builder.announcement_text : settings?.announcement_text ?? announcement?.content) ?? <StorefrontText id="header.everyday-favourites-always-under-20" fallback="Everyday favourites, always under £20" />}</span>
  </>;
  const name = builder?.name ?? settings?.name ?? storefrontBrand.name;
  const announcementUrl = builder ? builder.href : settings?.announcement_url;
  const logoWidth = Number(settings?.header_logo_width ?? builder?.header_logo_width) || undefined;
  const mobileLogo = settings && Object.hasOwn(settings, "header_logo")
    ? settings.header_logo ?? ""
    : builder?.mobile_logo || logo;

  return (
    <header className="site-header" onKeyDown={(event) => {
      if (event.key === "Escape" && (searchOpen || panel)) {
        event.preventDefault();
        dismissAction();
      }
    }}>
      {(builder ? builder.announcement_visible : settings?.announcement_visible) !== false && (
        <div className="announcement-bar" style={{ backgroundColor: (builder ? builder.announcement_color : settings?.announcement_color) ?? undefined }}>
          {announcementUrl
            ? <Link className="managed-announcement-link" href={announcementUrl}>{announcementBody}</Link>
            : announcementBody}
          {promotions?.map(({ id, label, href }) => href && <Link className="managed-announcement-link header-promotion" key={id} href={href}>{label}</Link>)}
        </div>
      )}

      <div className="header-main container-shell">
        <button
          type="button"
          className="icon-button mobile-menu-button"
          aria-label={mobileOpen ? copy("header.close-menu", "Close menu") : copy("header.open-menu", "Open menu")}
          aria-expanded={mobileOpen}
          aria-controls="storefront-navigation"
          aria-haspopup="dialog"
          onClick={openMobileMenu}
        >
          <Icon name={mobileOpen ? "close" : "menu"} />
        </button>

        <Link href="/" className="brand-lockup" aria-label={copy("header.twentyfinds-home", `${name} home`)}>
          <BrandLogo copyId="header.twentyfinds" src={logo} name={name} width={logoWidth} />
        </Link>

        <nav ref={desktopNavigation} className="primary-nav" aria-label={copy("header.main-navigation", "Main navigation")}>
          {renderNavigation()}
        </nav>

        <div className="header-actions">
          <form className="header-inline-search" onSubmit={submitSearch} role="search">
            <input
              type="search"
              aria-label={copy("header.search-products", "Search products")}
              placeholder={copy("header.search-products", "Search products")}
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
            <button type="submit" aria-label={copy("header.search", "Search")}>
              <Icon name={builder?.search_icon ?? "search"} size={17} />
            </button>
          </form>
          <button
            type="button"
            className="icon-button header-action header-search-toggle"
            aria-label={searchOpen ? copy("header.close-search", "Close search") : copy("header.search", "Search")}
            aria-expanded={searchOpen}
            aria-controls={searchOpen ? "storefront-search-panel" : undefined}
            onClick={(event) => {
              actionTrigger.current = event.currentTarget;
              setSearchOpen((open) => !open);
              setPanel(null);
            }}
          >
            <Icon name={searchOpen ? "close" : builder?.search_icon ?? "search"} size={19} />
          </button>
          <button
            type="button"
            className="icon-button header-action"
            aria-label={copy("header.account", "Account")}
            aria-expanded={panel === "account"}
            aria-controls={panel === "account" ? "storefront-header-panel" : undefined}
            onClick={(event) => {
              actionTrigger.current = event.currentTarget;
              setPanel(panel === "account" ? null : "account");
              setSearchOpen(false);
            }}
          >
            <Icon name={builder?.account_icon ?? "user"} size={19} />
          </button>
          <button
            type="button"
            className="icon-button header-action"
            aria-label={copy("header.wishlist-wishlistcount-saved", "Wishlist, {wishlistCount} saved", { wishlistCount: wishlistCount })}
            aria-expanded={panel === "wishlist"}
            aria-controls={panel === "wishlist" ? "storefront-header-panel" : undefined}
            onClick={(event) => {
              actionTrigger.current = event.currentTarget;
              setPanel(panel === "wishlist" ? null : "wishlist");
              setSearchOpen(false);
            }}
          >
            <span className="header-icon-wrap">
              <Icon name={builder?.wishlist_icon ?? "heart"} size={19} />
              {wishlistCount > 0 && (
                <span className="count-dot" aria-hidden="true">{wishlistCount}</span>
              )}
            </span>
          </button>
          <button
            type="button"
            className="icon-button header-action"
            aria-label={copy("header.shopping-cart-cartcount-items", "Shopping cart, {cartCount} items", { cartCount: cartCount })}
            aria-expanded={panel === "bag"}
            aria-controls={panel === "bag" ? "storefront-header-panel" : undefined}
            onClick={(event) => {
              actionTrigger.current = event.currentTarget;
              setPanel(panel === "bag" ? null : "bag");
              setSearchOpen(false);
            }}
          >
            <span className="header-icon-wrap">
              <Icon name={builder?.cart_icon ?? "bag"} size={19} />
              {cartCount > 0 && <span className="count-dot" aria-hidden="true">{cartCount}</span>}
            </span>
          </button>
        </div>

        {panel && (
          <div className={panel === "account" ? "header-popover" : "header-popover shopping-panel"}
            id="storefront-header-panel" aria-live={panel === "account" ? "polite" : undefined}>
            <button
              type="button"
              className="popover-close"
              aria-label={copy("header.close-popover", "Close popover")}
              onClick={dismissAction}
              autoFocus
            >
              <Icon name="close" size={17} />
            </button>
            {panel === "account" && (
              <>
                <strong><StorefrontText id="header.your-account" fallback="Your account" /></strong>
                <p><StorefrontText id="header.accounts-preview" fallback="20ISH customer accounts are currently unavailable." /></p>
                <CmsLink linkId="account-support" href="/contact" className="text-link" onClick={closeMenus}>
                  <StorefrontText id="header.account-contact" fallback="Contact customer care" /><Icon name="arrow-right" size={15} />
                </CmsLink>
              </>
            )}
            {panel !== "account" && <ShoppingPanel key={panel} mode={panel} products={shoppingProducts} onNavigate={closeMenus} />}
          </div>
        )}
      </div>

      <div className="mobile-partnership-nav">
        <Link href={partnership.href} className="partnership-tab" aria-current={pathname === partnership.href ? "page" : undefined} onClick={closeMenus}>
          <StorefrontText id="header.partner-with-us" fallback="Partner with Us" /><Icon name="arrow-right" size={15} />
        </Link>
      </div>

      {searchOpen && (
        <div className="header-search-panel" id="storefront-search-panel">
          <form onSubmit={submitSearch} role="search" className="container-shell">
            <Icon name={builder?.search_icon ?? "search"} size={20} />
            <input
              type="search"
              aria-label={copy("header.search-products", "Search products")}
              placeholder={copy("header.what-are-you-looking-for", "What are you looking for?")}
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              autoFocus
            />
            <button type="submit" className="button button-dark"><StorefrontText id="header.search" fallback="Search" /></button>
          </form>
        </div>
      )}

      <dialog
        ref={drawer}
        id="storefront-navigation"
        className="storefront-drawer"
        aria-label={copy("header.mobile-navigation", "Mobile navigation")}
        onClose={() => setMobileOpen(false)}
        onClick={(event) => { if (event.target === event.currentTarget) drawer.current?.close(); }}
      >
        <div className="storefront-drawer-inner">
          <div className="storefront-drawer-header">
            <Link href="/" className="brand-lockup" onClick={closeMenus} aria-label={copy("header.twentyfinds-home", `${name} home`)}>
              <BrandLogo copyId="header.twentyfinds" src={mobileLogo} name={name} width={logoWidth} />
            </Link>
            <button type="button" className="icon-button drawer-close" aria-label={copy("header.close-menu", "Close menu")} onClick={() => drawer.current?.close()}>
              <Icon name="close" size={22} />
            </button>
          </div>
          <nav className="storefront-drawer-links" aria-label={copy("header.main-navigation", "Main navigation")}>
            {renderNavigation(true)}
          </nav>
        </div>
      </dialog>
    </header>
  );
}
