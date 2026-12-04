import Image from "next/image";

export function ImageCanvas({
  src,
  alt,
  mobileSrc,
  className = "",
  sizes,
}: {
  src: string;
  alt: string;
  mobileSrc?: string;
  className?: string;
  sizes?: string;
}) {
  const useImage = Boolean(src && (sizes || mobileSrc));
  const image = useImage
    ? <Image src={src} alt="" fill sizes={sizes ?? "100vw"} unoptimized={!src.startsWith("/") || src.startsWith("//")} />
    : null;
  return (
    <div
      className={`image-canvas ${className}${useImage ? " image-canvas-responsive" : ""}`}
      role={alt ? "img" : undefined}
      aria-label={alt || undefined}
      style={src && !useImage ? { backgroundImage: `url("${src}")` } : undefined}
    >
      {image && mobileSrc ? <picture><source media="(max-width: 680px)" srcSet={mobileSrc} />{image}</picture> : image}
    </div>
  );
}
