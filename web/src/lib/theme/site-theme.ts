import { siteConfig } from "@/config/site.config";
import { buildTheme, type Theme } from "./engine";

/** The theme built from `theme` in site.config.ts, used by every page and overlay. */
export const siteTheme = buildTheme(siteConfig.theme);

/** The site theme, or a different one when a page is given `?theme=...`. */
export function themeFor(text: string | undefined): Theme {
  return text ? buildTheme(text) : siteTheme;
}
