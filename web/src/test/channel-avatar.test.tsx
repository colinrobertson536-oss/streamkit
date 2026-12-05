import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { ChannelAvatar } from "@/components/channel-avatar";
import { siteConfig } from "@/config/site.config";

describe("ChannelAvatar", () => {
  it("draws the placeholder logo in the theme's colors", () => {
    const { container } = render(<ChannelAvatar className="size-8" />);
    const svg = container.querySelector("svg");
    expect(svg).not.toBeNull();
    expect(svg?.getAttribute("class")).toBe("size-8");
    const fills = [...container.querySelectorAll("[fill]")].map((e) => e.getAttribute("fill"));
    expect(fills).toContain("var(--primary)");
    expect(fills.every((f) => f?.startsWith("var(--"))).toBe(true);
  });

  it("shows the streamer's own logo as an image", () => {
    const original = siteConfig.avatar;
    siteConfig.avatar = "/logo.png";
    try {
      const { container } = render(<ChannelAvatar />);
      expect(container.querySelector("img")?.getAttribute("src")).toBe("/logo.png");
      expect(container.querySelector("svg")).toBeNull();
    } finally {
      siteConfig.avatar = original;
    }
  });
});
