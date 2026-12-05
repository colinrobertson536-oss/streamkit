/** Query-string options shared by the overlay pages, e.g. /overlay/starting?minutes=5 */
export type OverlaySearch = {
  /** Preview a different theme without editing the config. */
  theme?: string | undefined;
  /** Replace the theme's wording, e.g. ?text=Back%20in%205. */
  text?: string | undefined;
  /** Starting Soon countdown length. */
  minutes?: number | undefined;
};

const str = (v: unknown) => (typeof v === "string" && v.trim() ? v.slice(0, 200) : undefined);

export function parseOverlaySearch(search: Record<string, unknown>): OverlaySearch {
  const minutes = Number(search["minutes"]);
  return {
    theme: str(search["theme"]),
    text: str(search["text"]),
    minutes: Number.isFinite(minutes) && minutes > 0 ? Math.min(minutes, 180) : undefined,
  };
}
