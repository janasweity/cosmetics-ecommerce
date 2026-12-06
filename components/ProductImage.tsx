"use client";

import { useState } from "react";

export const PLACEHOLDER_IMAGE = "/placeholder-product.svg";

type ProductImageProps = Omit<React.ImgHTMLAttributes<HTMLImageElement>, "src"> & {
  src?: string | null;
  alt: string;
};

/**
 * <img> for product photos. Shows a local placeholder when the URL
 * is empty or fails to load (e.g. a removed external image).
 */
export default function ProductImage({ src, alt, ...rest }: ProductImageProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const url = src && src.trim() !== "" && failedSrc !== src ? src : PLACEHOLDER_IMAGE;

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      {...rest}
      src={url}
      alt={alt}
      onError={() => {
        if (url !== PLACEHOLDER_IMAGE) setFailedSrc(url);
      }}
    />
  );
}
