import type { CSSProperties } from "react";

import { siteConfig } from "@/config/site.config";

/** The placeholder logo that ships with the kit (public/avatar.svg). */
export const DEFAULT_AVATAR = "/avatar.svg";

type Props = { className?: string; style?: CSSProperties; width?: number; height?: number };

/**
 * The channel logo. Your own image is shown as is. The placeholder gamepad is drawn
 * inline in the current theme's colors, so it matches every theme instead of staying orange.
 */
export function ChannelAvatar({ className, style, width, height }: Props) {
  if (siteConfig.avatar !== DEFAULT_AVATAR) {
    return (
      <img
        src={siteConfig.avatar}
        alt=""
        width={width}
        height={height}
        className={className}
        style={style}
      />
    );
  }
  return (
    <svg
      viewBox="0 0 300 300"
      aria-hidden="true"
      width={width}
      height={height}
      className={className}
      style={style}
      data-testid="default-avatar"
    >
      <rect width="300" height="300" fill="var(--card)" />
      <rect x="60" y="105" width="180" height="100" rx="40" fill="var(--primary)" />
      <rect x="95" y="137" width="14" height="40" rx="3" fill="var(--card)" />
      <rect x="82" y="150" width="40" height="14" rx="3" fill="var(--card)" />
      <circle cx="195" cy="142" r="10" fill="var(--card)" />
      <circle cx="215" cy="165" r="10" fill="var(--card)" />
    </svg>
  );
}
