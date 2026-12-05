import { describe, expect, it } from "vitest";

import { buildTheme, hexToOklch, PRESETS, themeCss } from "@/lib/theme/engine";

const hueOf = (value: string | undefined) =>
  Number(/oklch\([\d.]+ [\d.]+ ([\d.]+)/.exec(value ?? "")?.[1]);

describe("theme engine", () => {
  it("defaults to the tactical orange look", () => {
    for (const input of ["", "   ", undefined]) {
      const t = buildTheme(input);
      expect(t.preset).toBe("tactical");
      expect(t.fonts.display).toBe("Teko");
      expect(hueOf(t.vars.primary)).toBe(55);
    }
  });

  it("picks a preset from style words", () => {
    expect(buildTheme("neon cyberpunk city").preset).toBe("cyberpunk");
    expect(buildTheme("cozy coffee shop vibes").preset).toBe("cozy");
    expect(buildTheme("spooky halloween").preset).toBe("horror");
    expect(buildTheme("8-bit retro arcade").preset).toBe("arcade");
    expect(buildTheme("lo-fi chill").preset).toBe("cozy");
    expect(buildTheme("D&D fantasy").preset).toBe("fantasy");
    expect(buildTheme("Valorant ranked").preset).toBe("tactical");
  });

  it("uses color words for the main and accent colors", () => {
    const t = buildTheme("synthwave teal and pink");
    expect(t.preset).toBe("synthwave");
    expect(hueOf(t.vars.primary)).toBe(185);
    expect(hueOf(t.vars.accent)).toBe(350);
    expect(t.summary).toContain("teal main color");
  });

  it("accepts hex colors", () => {
    const t = buildTheme("minimal #7c3aed");
    expect(t.preset).toBe("minimal");
    expect(hueOf(t.vars.primary)).toBeGreaterThan(290);
    expect(hueOf(t.vars.primary)).toBeLessThan(300);
  });

  it("converts hex to OKLCH accurately", () => {
    const white = hexToOklch("#fff");
    expect(white?.l).toBeCloseTo(1, 3);
    expect(white?.c).toBeCloseTo(0, 3);
    const red = hexToOklch("#ff0000");
    expect(red?.l).toBeCloseTo(0.628, 2);
    expect(red?.h).toBeCloseTo(29.2, 0);
    expect(hexToOklch("not a color")).toBeNull();
  });

  it("applies light/dark, glow, muted and shape modifiers", () => {
    expect(buildTheme("cozy").mode).toBe("light");
    expect(buildTheme("dark cozy").mode).toBe("dark");
    expect(buildTheme("light space").mode).toBe("light");
    expect(buildTheme("minimal neon").effects.glow).toBe(true);
    expect(buildTheme("muted tactical").vars["shadow-glow"]).toBe("none");
    expect(buildTheme("tactical rounded").vars["hud-cut"]).toBe("0px");
    expect(buildTheme("pastel sharp").vars.radius).toBe("0px");
  });

  it("makes black and white themes colorless", () => {
    const t = buildTheme("black and white minimal");
    expect(t.vars.primary).toMatch(/^oklch\([\d.]+ 0 /);
    expect(t.mode).toBe("dark");
  });

  it("gives unknown text its own stable color", () => {
    const a = buildTheme("my name is zorblax");
    expect(a.preset).toBe("custom");
    expect(buildTheme("my name is zorblax").vars.primary).toBe(a.vars.primary);
    expect(buildTheme("something totally different").vars.primary).not.toBe(a.vars.primary);
  });

  it("produces valid CSS for every preset", () => {
    for (const p of PRESETS) {
      const t = buildTheme(p.keywords[0]);
      expect(t.preset).toBe(p.id);
      const css = themeCss(t);
      expect(css).toMatch(/^:root\{/);
      expect(css).not.toContain("NaN");
      expect(css).not.toContain("undefined");
      expect(t.fonts.href).toMatch(/^https:\/\/fonts\.googleapis\.com\/css2\?family=/);
    }
  });

  it("keeps text readable on the primary color", () => {
    for (const input of ["yellow", "navy", "light pastel", "hacker", "white minimal"]) {
      const t = buildTheme(input);
      const primaryL = Number(/oklch\(([\d.]+)/.exec(t.vars.primary ?? "")?.[1]);
      const onL = Number(/oklch\(([\d.]+)/.exec(t.vars["primary-foreground"] ?? "")?.[1]);
      expect(Math.abs(primaryL - onL)).toBeGreaterThan(0.35);
    }
  });
});
