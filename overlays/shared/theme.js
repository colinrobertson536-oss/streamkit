// Loads /config.json and applies the theme as CSS variables. Returns the config.
export async function loadTheme() {
  const config = await (await fetch('/config.json', { cache: 'no-store' })).json();
  const t = config.theme ?? {};
  const root = document.documentElement.style;
  if (t.accent) root.setProperty('--accent', t.accent);
  if (t.background) root.setProperty('--bg', t.background);
  if (t.text) root.setProperty('--text', t.text);
  if (t.font) root.setProperty('--font', t.font);
  // Web font for the theme (set by `npm run setup`). Only Google Fonts stylesheets are loaded.
  if (typeof t.fontHref === 'string' && t.fontHref.startsWith('https://fonts.googleapis.com/')) {
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = t.fontHref;
    document.head.append(link);
  }
  return config;
}
