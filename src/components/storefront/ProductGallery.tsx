"use client";

import { useRef, useState, type KeyboardEvent } from "react";
import { StorefrontText, useStorefrontCopy } from "@/features/storefront/StorefrontCopy";
import { isVideoMedia, videoSourceType, type StoreProduct } from "@/features/storefront/data";
import { Icon } from "./Icon";
import { ImageCanvas } from "./ImageCanvas";

export function ProductGallery({ product }: { product: StoreProduct }) {
  const copy = useStorefrontCopy();
  const media = product.images?.filter(({ src }) => Boolean(src)) ?? [];
  if (!media.length && product.image && !isVideoMedia({ src: product.image, alt: "" })) {
    media.push({ src: product.image, alt: product.name, type: "image" });
  }
  const [selected, setSelected] = useState(0);
  const [zoomed, setZoomed] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const item = media[selected];
  const isVideo = item ? isVideoMedia(item) : false;
  const multiple = media.length > 1;
  const priceMark = copy("product.under-20", "");
  const priceMarkCaption = copy("product.always", "");

  function move(direction: number) {
    setSelected((index) => (index + direction + media.length) % media.length);
    setZoomed(false);
  }

  function handleArrows(event: KeyboardEvent) {
    if (!multiple || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey || zoomed) return;
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    move(event.key === "ArrowLeft" ? -1 : 1);
  }

  return (
    <div className="product-gallery" role="group" aria-label={copy("product.product-media", "Product media")} onKeyDown={handleArrows}>
      <div className="product-detail-image-wrap">
        {item && isVideo ? (
          <video className="product-detail-video" controls playsInline preload="metadata" aria-label={item.alt || product.name}>
            <source src={item.src} type={videoSourceType(item.src)} />
          </video>
        ) : item ? (
          <button type="button" className="product-gallery-open" aria-haspopup="dialog"
            onClick={() => { setZoomed(false); dialog.current?.showModal(); }}>
            <ImageCanvas src={item.src} alt={item.alt || product.name} className="product-detail-image" />
            <span className="product-gallery-zoom"><Icon name="search" size={17} /><StorefrontText id="product.zoom-image" fallback="Zoom image" /></span>
          </button>
        ) : (
          <div className="product-gallery-missing">
            <StorefrontText id="product.image-unavailable" fallback="Product image unavailable" />
          </div>
        )}
        {product.label && <span className="product-detail-sticker">{product.label}</span>}
        {(priceMark || priceMarkCaption) && (
          <span className="product-detail-price-mark">{priceMark || "under £20"}<br />{priceMarkCaption || "always ✳"}</span>
        )}
      </div>
      {multiple && (
        <div className="cms-product-thumbnails">
          {media.map((thumbnail, index) => (
            <button key={`${thumbnail.src}-${index}`} type="button"
              aria-label={isVideoMedia(thumbnail)
                ? copy("product.view-product-video-value", "View product video {value}", { value: index + 1 })
                : copy("product.view-product-photo-value", "View product photo {value}", { value: index + 1 })}
              aria-pressed={selected === index} onClick={() => setSelected(index)}>
              {isVideoMedia(thumbnail)
                ? <span className="product-gallery-video-thumbnail"><StorefrontText id="product.video" fallback="Video" /></span>
                : <ImageCanvas src={thumbnail.src} alt="" />}
            </button>
          ))}
        </div>
      )}
      {item && (
        <dialog ref={dialog} className="product-gallery-dialog" aria-label={copy("product.media-viewer", "Product media viewer")}
          onClick={(event) => { if (event.target === event.currentTarget) dialog.current?.close(); }}>
          <div className="product-gallery-tools">
            {multiple && (
              <>
                <button type="button" aria-label={copy("product.previous-media", "Previous media")} onClick={() => move(-1)}>
                  <Icon name="arrow-right" size={18} className="product-gallery-previous" />
                </button>
                <span role="status">{selected + 1} / {media.length}</span>
                <button type="button" aria-label={copy("product.next-media", "Next media")} onClick={() => move(1)}><Icon name="arrow-right" size={18} /></button>
              </>
            )}
            {!isVideo && (
              <button type="button" className="product-zoom-toggle" aria-pressed={zoomed} onClick={() => setZoomed((value) => !value)}>
                <Icon name={zoomed ? "minus" : "plus"} size={17} />
                {zoomed ? <StorefrontText id="product.zoom-out" fallback="Zoom out" /> : <StorefrontText id="product.zoom-in" fallback="Zoom in" />}
              </button>
            )}
            <button type="button" autoFocus aria-label={copy("product.close-media-viewer", "Close media viewer")} onClick={() => dialog.current?.close()}>
              <Icon name="close" size={20} />
            </button>
          </div>
          <div className="product-gallery-viewport" tabIndex={zoomed ? 0 : undefined} key={selected}>
            {isVideo
              ? <video className="product-gallery-full-video" controls playsInline preload="metadata" aria-label={item.alt || product.name}>
                  <source src={item.src} type={videoSourceType(item.src)} />
                </video>
              : <ImageCanvas src={item.src} alt={item.alt || product.name}
                  className={`product-gallery-full-image${zoomed ? " is-zoomed" : ""}`} />}
          </div>
        </dialog>
      )}
    </div>
  );
}
