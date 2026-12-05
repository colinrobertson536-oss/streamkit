import { createFileRoute } from "@tanstack/react-router";

import { ScreenOverlay } from "@/components/overlay/screen-overlay";
import { parseOverlaySearch } from "@/components/overlay/search";

export const Route = createFileRoute("/overlay/ending")({
  validateSearch: parseOverlaySearch,
  head: () => ({ meta: [{ title: "Overlay" }, { name: "robots", content: "noindex" }] }),
  component: EndingOverlay,
});

function EndingOverlay() {
  return <ScreenOverlay kind="ending" search={Route.useSearch()} />;
}
