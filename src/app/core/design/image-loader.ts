import type { ImageLoader } from '@angular/common';

/** Widths that exist on disk for the two hero photographs. */
const PHOTO_WIDTHS = new Set([480, 768, 1080]);
const PHOTO = /^\/assets\/mock\/hero\/(hero-pour|hero-pour-grade|beans)\.webp$/;

/**
 * Local image loader: turns `ngSrcset="480w, 768w, 1080w"` into the files we
 * actually ship (`hero-pour-480.webp`, ...). Anything else is served as-is, so
 * catalog images and SVGs are untouched. Pure function, so it runs the same at
 * build time (prerender) and in the browser.
 */
export const rorImageLoader: ImageLoader = ({ src, width }) => {
  const match = PHOTO.exec(src);
  if (match && typeof width === "number" && PHOTO_WIDTHS.has(width)) {
    return `/assets/mock/hero/${match[1]}-${width}.webp`;
  }
  return src;
};
