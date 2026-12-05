import Image from "next/image";

/**
 * Responsive image for the legacy Crafeed assets, whose sizes vary.
 * Fills its box width and keeps the file's own ratio unless the CSS sets one.
 * SVG and AVIF files skip the optimiser.
 */
export function CrImg({ src, alt, sizes = "100vw", priority, className }: {
  src: string;
  alt: string;
  sizes?: string;
  priority?: boolean;
  className?: string;
}) {
  const raw = src.endsWith(".svg") || src.endsWith(".avif");
  return (
    <Image
      src={src}
      alt={alt}
      width={0}
      height={0}
      sizes={sizes}
      priority={priority}
      unoptimized={raw}
      className={className}
      style={{ width: "100%", height: "auto" }}
    />
  );
}
