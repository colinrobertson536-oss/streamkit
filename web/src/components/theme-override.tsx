import { themeCss, type Theme } from "@/lib/theme/engine";
import { siteTheme } from "@/lib/theme/site-theme";

/** Applies a theme other than the site's to the whole page (fonts and colors). */
export function ThemeOverride({ theme }: { theme: Theme }) {
  if (theme === siteTheme) return null;
  return (
    <>
      <link rel="stylesheet" href={theme.fonts.href} />
      <style>{themeCss(theme)}</style>
    </>
  );
}
