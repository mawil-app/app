import { Easing } from "remotion";

/** ألوان هوية موئل (نفس متغيرات الموقع) */
export const C = {
  bg: "#f8f7f3",
  bg2: "#ffffff",
  ivory: "#f3eee4",
  ink: "#141a38",
  inkSoft: "#343b5e",
  inkDim: "#5d5880",
  brand: "#34477f",
  brandHi: "#4a5e9c",
  brandLo: "#1e2648",
  mauve: "#8c84a6",
  lav: "#b7add0",
};

export const FONT_AR = "'IBM Plex Sans Arabic', system-ui, sans-serif";
export const FONT_BRAND = "'Alexandria', 'IBM Plex Sans Arabic', sans-serif";

export const E = {
  io: Easing.bezier(0.65, 0, 0.35, 1),
  soft: Easing.bezier(0.45, 0, 0.55, 1),
  out: Easing.bezier(0.16, 1, 0.3, 1),
  in: Easing.bezier(0.7, 0, 0.84, 0),
  lin: (t: number) => t,
  back: Easing.bezier(0.34, 1.56, 0.64, 1),
};

export type EaseFn = (t: number) => number;
export type Key = [number, number, EaseFn?];

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** مسار مفاتيح: [إطار، قيمة، تسهيل المقطع الداخل] */
export function track(f: number, keys: Key[]): number {
  if (f <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) {
    const [f1, v1, e] = keys[i];
    const [f0, v0] = keys[i - 1];
    if (f <= f1) {
      const t = f1 === f0 ? 1 : (f - f0) / (f1 - f0);
      return v0 + (v1 - v0) * (e ?? E.io)(t);
    }
  }
  return keys[keys.length - 1][1];
}

export const prog = (f: number, a: number, b: number, e: EaseFn = E.io) => e(clamp((f - a) / (b - a)));
/** نبضة 0→1→0 بين إطارين */
export const pulse = (f: number, a: number, b: number) => {
  const t = clamp((f - a) / (b - a));
  return Math.sin(Math.PI * t);
};

export const ui = (n: string) => `ui/${n}.png`;
