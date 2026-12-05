import { createFileRoute } from "@tanstack/react-router";

import { ScreenOverlay } from "@/components/overlay/screen-overlay";
import { parseOverlaySearch } from "@/components/overlay/search";

export const Route = createFileRoute("/overlay/brb")({
  validateSearch: parseOverlaySearch,
  head: () => ({ meta: [{ title: "Overlay" }, { name: "robots", content: "noindex" }] }),
  component: BrbOverlay,
});

function BrbOverlay() {
  return <ScreenOverlay kind="brb" search={Route.useSearch()} />;
}
