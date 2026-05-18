import type { GlassColor } from "./types";

/**
 * Liquid-glass tints. Each colour is a soft optical tint, not a paint.
 * The card composes: deep tinted body gradient + bright specular sweep
 * + edge light, with SVG refraction applied on top for the wave.
 */
export const GLASS_TINTS: Record<
  GlassColor,
  { rgb: string; label: string; deep: string }
> = {
  clear: { rgb: "236, 242, 250", deep: "180, 200, 220", label: "Clear" },
  blue: { rgb: "150, 195, 255", deep: "70, 120, 200", label: "Blue" },
  green: { rgb: "150, 235, 200", deep: "50, 165, 130", label: "Green" },
  amber: { rgb: "255, 215, 150", deep: "210, 150, 60", label: "Amber" },
  purple: { rgb: "205, 175, 255", deep: "130, 90, 210", label: "Purple" },
};

/**
 * The glass *body*: a layered radial + linear composition that reads as
 * a thick liquid lens — bright top-left gather, deep tinted belly,
 * faint inner glow. Opacity scales the whole stack.
 */
export function glassBody(color: GlassColor, opacity: number): string {
  const { rgb, deep } = GLASS_TINTS[color];
  return [
    `radial-gradient(120% 90% at 22% 18%,`,
    ` rgba(255,255,255,${0.42 * opacity}) 0%,`,
    ` rgba(255,255,255,${0.1 * opacity}) 28%,`,
    ` rgba(${rgb},0) 55%),`,
    `radial-gradient(130% 120% at 82% 88%,`,
    ` rgba(${deep},${0.34 * opacity}) 0%,`,
    ` rgba(${deep},0) 60%),`,
    `linear-gradient(150deg,`,
    ` rgba(${rgb},${0.22 * opacity}) 0%,`,
    ` rgba(${rgb},${0.1 * opacity}) 50%,`,
    ` rgba(${deep},${0.18 * opacity}) 100%)`,
  ].join("");
}

/** Moving specular streak — the "wet" liquid highlight. */
export function sheen(opacity: number): string {
  return [
    `linear-gradient(115deg,`,
    ` transparent 0%,`,
    ` rgba(255,255,255,0) 36%,`,
    ` rgba(255,255,255,${0.5 * opacity}) 48%,`,
    ` rgba(255,255,255,${0.08 * opacity}) 56%,`,
    ` transparent 70%)`,
  ].join("");
}
