import { createFileRoute } from "@tanstack/react-router";

import { ScreenOverlay } from "@/components/overlay/screen-overlay";
import { parseOverlaySearch } from "@/components/overlay/search";

export const Route = createFileRoute("/overlay/starting")({
  validateSearch: parseOverlaySearch,
  head: () => ({ meta: [{ title: "Overlay" }, { name: "robots", content: "noindex" }] }),
  component: StartingOverlay,
});

function StartingOverlay() {
  return <ScreenOverlay kind="starting" search={Route.useSearch()} />;
}
