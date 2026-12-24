import type { ImgHTMLAttributes } from "react";

import { useLook } from "./theme";

/**
 * A picture with a light and a dark version. Only the one on show is asked for; the other's
 * address is kept on the element so the switch can fetch it just before changing (preload.ts).
 */
export function ThemedImg({
  light,
  dark,
  alt,
  ...rest
}: Omit<ImgHTMLAttributes<HTMLImageElement>, "src" | "alt"> & {
  light: string;
  dark: string;
  alt: string;
}) {
  const isDark = useLook() === "dark";
  return <img {...rest} alt={alt} src={isDark ? dark : light} data-other={isDark ? light : dark} />;
}
