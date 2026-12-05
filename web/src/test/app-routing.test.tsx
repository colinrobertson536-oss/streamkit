import { QueryClient } from "@tanstack/react-query";
import { createRouter, rootRouteId } from "@tanstack/react-router";
import { describe, expect, it } from "vitest";

import { siteConfig } from "@/config/site.config";
import { routeTree } from "@/routeTree.gen";

// Match routes without running loaders or rendering: loaders may need a server or
// network the test run lacks, and jsdom never loads the stylesheets React waits on.
describe("App routing", () => {
  const router = createRouter({ routeTree, context: { queryClient: new QueryClient() } });

  it("matches a page for / instead of falling back to not found", () => {
    expect(router.matchRoutes("/").at(-1)?.routeId).not.toBe(rootRouteId);
  });

  it("matches /project (it redirects home when no project is configured)", () => {
    expect(router.matchRoutes("/project").at(-1)?.routeId).toBe("/project");
  });

  it("matches the download guide", () => {
    expect(router.matchRoutes("/download").at(-1)?.routeId).toBe("/download");
  });

  it("matches the standalone channel demo", () => {
    expect(router.matchRoutes("/channel").at(-1)?.routeId).toBe("/channel");
  });
});

describe("site.config.ts", () => {
  it("has a Twitch channel name without the URL", () => {
    expect(siteConfig.twitchChannel).toMatch(/^[a-zA-Z0-9_]{3,25}$/);
  });

  it("has a full site URL", () => {
    expect(() => new URL(siteConfig.siteUrl)).not.toThrow();
  });
});
