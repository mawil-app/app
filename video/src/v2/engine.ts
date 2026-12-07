import { E, type EaseFn, type Key, clamp, lerp, track } from "../lib";
import type { Pose } from "../Meem";
import type { Cam } from "../World";

/* ───────── حركة الميم في مشهد ───────── */

/** [إطار، x، z، تسهيل المقطع الداخل] */
export type PK = [number, number, number, EaseFn?];
/** قفزة تبدأ عند f وتستمر d إطاراً بارتفاع h (y0: ارتفاع إضافي ثابت للهدف) */
export interface Jump {
  f: number;
  d: number;
  h: number;
}

export interface MeemState {
  x: number;
  y: number;
  z: number;
  turn: number;
  W: number;
  pose: Pose;
  airborne: boolean;
}

const STRIDE = 105;

export function makeMotion(o: { dur: number; path: PK[]; jumps?: Jump[]; turn: Key[]; W: number | Key[]; talk?: number[] }) {
  const jumps = o.jumps ?? [];
  const posAt = (f: number) => {
    const k = o.path;
    if (f <= k[0][0]) return { x: k[0][1], z: k[0][2] };
    for (let i = 1; i < k.length; i++) {
      const b = k[i];
      const a = k[i - 1];
      if (f <= b[0]) {
        const t = b[0] === a[0] ? 1 : (f - a[0]) / (b[0] - a[0]);
        const e = (b[3] ?? E.io)(t);
        return { x: lerp(a[1], b[1], e), z: lerp(a[2], b[2], e) };
      }
    }
    const l = k[k.length - 1];
    return { x: l[1], z: l[2] };
  };
  const inJump = (f: number) => jumps.find((j) => f >= j.f && f <= j.f + j.d) ?? null;
  const N = o.dur + 4;
  const dist = new Float64Array(N);
  let prev = posAt(0);
  for (let g = 1; g < N; g++) {
    const q = posAt(g);
    dist[g] = dist[g - 1] + (inJump(g) ? 0 : Math.hypot(q.x - prev.x, q.z - prev.z));
    prev = q;
  }
  const Wat = (f: number) => (typeof o.W === "number" ? o.W : track(f, o.W));

  function at(f: number): MeemState {
    const fi = clamp(Math.round(f), 0, N - 1);
    const p = posAt(f);
    const q0 = posAt(f - 1);
    const q1 = posAt(f + 1);
    const vx = (q1.x - q0.x) / 2;
    const vz = (q1.z - q0.z) / 2;
    const speed = Math.hypot(vx, vz);
    const turn = track(f, o.turn);
    const W = Wat(f);
    const phase = (dist[fi] / ((STRIDE * W) / 240)) * Math.PI;
    const j = inJump(f);
    let y = 0;
    let squash = 0;
    let tuck = 0;
    for (const jj of jumps) {
      if (f >= jj.f - 6 && f < jj.f) squash = Math.min(squash, -0.5 * Math.sin(((f - (jj.f - 6)) / 6) * (Math.PI / 2)));
      const lf = jj.f + jj.d;
      if (f > lf && f < lf + 8) squash = Math.min(squash, -0.45 * Math.sin(((f - lf) / 8) * Math.PI) * (1 - (f - lf) / 11));
    }
    if (j) {
      const t = (f - j.f) / j.d;
      y = -j.h * 4 * t * (1 - t);
      squash = 0.32 * (1 - t) * (t < 0.5 ? 1 : 0.3) - 0.1 * t;
      tuck = Math.sin(t * Math.PI) * 0.8;
    }
    let talk = 0;
    for (const s of o.talk ?? []) if (f >= s && f < s + 7) talk = Math.max(talk, Math.sin(((f - s) / 7) * Math.PI));
    squash += talk * 0.1;
    const walk = j ? 0 : clamp(speed / (3.2 * (W / 240)));
    const rad = (turn * Math.PI) / 180;
    const localX = vx * Math.cos(rad) - vz * Math.sin(rad);
    const swing = speed > 0.01 ? clamp(localX / speed, -1, 1) : 0;
    const lean = clamp(localX / 6, -1, 1) * 6 + (j ? -3 * Math.sign(localX) : 0);
    return { x: p.x, z: p.z, y, turn, W, pose: { phase, walk, swing, squash, lean, tuck, legs: 1 }, airborne: !!j };
  }

  function steps(): { f: number; v: number }[] {
    const out: { f: number; v: number }[] = [];
    let last = 0;
    for (let f = 1; f < o.dur; f++) {
      const m = at(f);
      const k = Math.floor(m.pose.phase / Math.PI);
      if (k !== last && !m.airborne && m.pose.walk > 0.15) out.push({ f, v: 0.3 + 0.5 * m.pose.walk });
      last = k;
    }
    return out;
  }
  return { at, steps, jumps };
}
export type Motion = ReturnType<typeof makeMotion>;

/* ───────── الكاميرا ───────── */

export interface CamTracks {
  fx: Key[];
  fy: Key[];
  fz: Key[];
  pitch: Key[];
  yaw: Key[];
  dist: Key[];
  follow?: Key[];
  lead?: Key[];
  side?: Key[];
}

export function camRig(f: number, T: CamTracks, m?: MeemState): Cam {
  const fol = T.follow && m ? track(f, T.follow) : 0;
  const fx = lerp(track(f, T.fx), (m?.x ?? 0) + (T.side ? track(f, T.side) : 0), fol);
  const fz = lerp(track(f, T.fz), (m?.z ?? 0) + (T.lead ? track(f, T.lead) : 0), fol);
  return { fx, fy: track(f, T.fy), fz, pitch: track(f, T.pitch), yaw: track(f, T.yaw), dist: track(f, T.dist) };
}

/* ───────── ألواح الواجهة ───────── */

import BOXES from "./boxes.json";
type BoxInfo = { w: number; h: number; parts: Record<string, number[]> };
export const boxes = BOXES as unknown as Record<string, BoxInfo>;

/** أبعاد اللقطات (بكسل CSS) */
export const SIZES: Record<string, [number, number]> = {
  ...Object.fromEntries(Object.entries(boxes).map(([k, v]) => [k, [v.w, v.h] as [number, number]])),
  "page-answer": [1440, 900],
  "el-answer": [802, 235],
};

/**
 * لوح واجهة: قصاصة [x,y,w,h] من لقطة، مكبّرة k مرة.
 * قاعدته (الحافة السفلية) عند (X, Z). hinge 90 = ممدد على الأرض وأعلاه بعيد، 0 = قائم.
 */
export interface PanelGeo {
  src: string;
  crop: [number, number, number, number];
  k: number;
  X: number;
  Z: number;
  Y?: number;
  rotY?: number;
}

export const pw = (p: PanelGeo) => p.crop[2] * p.k;
export const ph = (p: PanelGeo) => p.crop[3] * p.k;

/** نقطة من اللقطة على اللوح الممدد أرضاً */
export function onFloor(p: PanelGeo, cx: number, cy: number) {
  return { x: p.X - pw(p) / 2 + (cx - p.crop[0]) * p.k, z: p.Z - ph(p) + (cy - p.crop[1]) * p.k };
}
/** مركز جزء مسمّى من اللقطة */
export function partC(src: string, part: string): [number, number] {
  const b = boxes[src]?.parts[part];
  if (!b) throw new Error(`no part ${src}.${part}`);
  return [b[0] + b[2] / 2, b[1] + b[3] / 2];
}
export function floorPart(p: PanelGeo, part: string, src = p.src) {
  const [cx, cy] = partC(src, part);
  return onFloor(p, cx, cy);
}
/** نقطة على لوح قائم (بدون دوران): y سالب للأعلى */
export function onWall(p: PanelGeo, cx: number, cy: number) {
  return { x: p.X - pw(p) / 2 + (cx - p.crop[0]) * p.k, y: (p.Y ?? 0) - ph(p) + (cy - p.crop[1]) * p.k, z: p.Z };
}

export const K = (...k: Key[]) => k;
