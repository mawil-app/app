import { E, clamp, lerp, track, type EaseFn, type Key } from "./lib";
import type { Pose } from "./Meem";
import type { Cam } from "./World";

export const FPS = 30;
export const DURATION = 2880;

/* ───────── تخطيط العالم ───────── */

/** صفحة الرئيسية ممددة على الأرض بعد ممر الكلمة. s = مقياسها */
export const HOME = { s: 2.4, bottom: -1650, w: 1440, h: 1151 };
export const homeX = (px: number) => (px - 720) * HOME.s;
export const homeZ = (py: number) => HOME.bottom - (HOME.h - py) * HOME.s;

/** منطقة الخدمات */
export const SVC = { X0: 2400, Z0: -3500, s: 2.4 };
export const svcX = (px: number) => SVC.X0 + (px - 720) * SVC.s;
export const svcZ = (py: number) => SVC.Z0 + (py - 790) * SVC.s;

/** منطقة «اسأل موئل» */
export const ASK = { z: -3440, w: 736 * 2.4, d: 167 * 2.4 };
export const askInputZ = ASK.z - ASK.d / 2 + 86 * 2.4;

export const CHIPS = [
  { id: "om", px: 622 },
  { id: "bh", px: 720 },
  { id: "qa", px: 814 },
  { id: "kw", px: 906 },
  { id: "ae", px: 1008 },
  { id: "sa", px: 1116 },
].map((c) => ({ ...c, x: homeX(c.px), z: homeZ(748) }));

export const TILES = [
  { id: "lawyer", px: 1060 },
  { id: "translation", px: 833 },
  { id: "arbitration", px: 606 },
  { id: "formation", px: 379 },
].map((t) => ({ ...t, x: svcX(t.px) }));

/* ───────── مسار الميم ───────── */

type P = [number, number, number, EaseFn?]; // [frame, x, z, ease]

const hopKeys: P[] = [];
export const HOP0 = 1296;
CHIPS.forEach((c, i) => {
  const f = HOP0 + i * 18;
  const prev = i === 0 ? { x: -300, z: -2560 } : CHIPS[i - 1];
  hopKeys.push([f, prev.x, prev.z, E.soft], [f + 14, c.x, c.z, E.soft]);
});

export const PATH: P[] = [
  [0, -2050, 640],
  [22, -2050, 640],
  [165, 0, 640, E.soft],
  // الكلمة
  [745, 0, 640],
  [860, 0, -250, E.soft],
  [1000, 0, -1700, E.lin],
  // المكتبة
  [1062, homeX(947), homeZ(820) + 40, E.soft],
  [1066, homeX(947), homeZ(820) + 40],
  [1084, homeX(947), homeZ(846), E.soft],
  [1160, homeX(947), homeZ(846)],
  [1186, homeX(493), homeZ(846), E.soft],
  [1250, homeX(493), homeZ(846)],
  [1290, -300, -2560, E.soft],
  ...hopKeys,
  [1470, 300, homeZ(637), E.soft],
  // اسأل موئل
  [1520, 0, homeZ(432), E.soft],
  [1590, 0, homeZ(432)],
  [1620, 760, askInputZ, E.soft],
  [1730, -640, askInputZ, E.lin],
  [1735, -640, askInputZ],
  [1753, -805, askInputZ, E.soft],
  [1925, -805, askInputZ],
  [1985, -1700, -3480, E.soft],
  [2010, -1700, -3480],
  [2030, -1700, -3620, E.soft],
  [2095, -1700, -3620],
  // الخدمات (انعطافة سريعة للكاميرا)
  [2140, svcX(627) - 120, svcZ(700), E.io],
  [2152, svcX(627), svcZ(637), E.soft],
  [2165, svcX(627), svcZ(637)],
  [2245, svcX(1060) + 60, -3000, E.soft],
  [2262, svcX(1060) + 60, -3000],
  [2290, 2750, -2780, E.soft],
  [2318, 2750, -2780],
  [2340, 3450, -2780, E.soft],
  [2350, 3450, -2780],
  [2392, 2700, -2420, E.soft],
  [2560, 2700, -2420],
];

export interface Jump {
  f: number;
  d: number;
  h: number;
}

export const JUMPS: Jump[] = [
  { f: 170, d: 30, h: 280 },
  { f: 1066, d: 18, h: 110 },
  { f: 1160, d: 26, h: 150 },
  ...CHIPS.map((_, i) => ({ f: HOP0 + i * 18, d: 14, h: 80 })),
  { f: 1522, d: 14, h: 50 },
  { f: 1735, d: 18, h: 110 },
  { f: 2152, d: 13, h: 60 },
  { f: 2262, d: 28, h: 160 },
  { f: 2318, d: 22, h: 120 },
];

/** اتجاه وجه الميم: 0 = نحو الكاميرا الأولى، 180 = نحو العمق */
export const TURN: Key[] = [
  [0, 0],
  [712, 0],
  [745, 180, E.io],
  [1584, 180],
  [1606, 150, E.io],
  [1735, 150],
  [1760, 180],
  [2098, 180],
  [2130, 210, E.io],
  [2240, 210],
  [2262, 180],
  [2560, 180],
];

/** «يتكلم»: نبضات خفيفة متزامنة مع كلمات التعليق */
export const SPEAK: number[] = [];

const W_MEEM = 240;
export const meemW = (f: number) => track(f, [
  [0, 400],
  [300, 400],
  [420, 300, E.io],
  [760, 300],
  [900, 240, E.io],
]);
void W_MEEM;

function pathPos(f: number) {
  const keys = PATH;
  if (f <= keys[0][0]) return { x: keys[0][1], z: keys[0][2] };
  for (let i = 1; i < keys.length; i++) {
    const k1 = keys[i];
    const k0 = keys[i - 1];
    if (f <= k1[0]) {
      const t = k1[0] === k0[0] ? 1 : (f - k0[0]) / (k1[0] - k0[0]);
      const e = (k1[3] ?? E.io)(t);
      return { x: lerp(k0[1], k1[1], e), z: lerp(k0[2], k1[2], e) };
    }
  }
  const l = keys[keys.length - 1];
  return { x: l[1], z: l[2] };
}

function inJump(f: number) {
  for (const j of JUMPS) if (f >= j.f && f <= j.f + j.d) return j;
  return null;
}

const STRIDE = 105;

/** حالة الميم في إطار معيّن (الموضع والوضعية) */
export function meemAt(f: number) {
  const p = pathPos(f);
  // المسافة المقطوعة على الأرض (بدون القفزات) لحساب طور المشي
  let dist = 0;
  let prev = pathPos(0);
  const step = 1;
  for (let g = step; g <= f; g += step) {
    const q = pathPos(g);
    if (!inJump(g)) dist += Math.hypot(q.x - prev.x, q.z - prev.z);
    prev = q;
  }
  const q0 = pathPos(f - 1);
  const q1 = pathPos(f + 1);
  const vx = (q1.x - q0.x) / 2;
  const vz = (q1.z - q0.z) / 2;
  const speed = Math.hypot(vx, vz);
  const turn = track(f, TURN);
  const W = meemW(f);
  const strideW = (STRIDE * W) / 240;
  const phase = (dist / strideW) * Math.PI;
  const j = inJump(f);
  let y = 0;
  let squash = 0;
  let tuck = 0;
  const airborne = !!j;
  for (const jj of JUMPS) {
    // استعداد
    if (f >= jj.f - 7 && f < jj.f) squash = Math.min(squash, -0.55 * Math.sin(((f - (jj.f - 7)) / 7) * (Math.PI / 2)));
    // هبوط
    const lf = jj.f + jj.d;
    if (f > lf && f < lf + 9) squash = Math.min(squash, -0.45 * Math.sin(((f - lf) / 9) * Math.PI) * (1 - (f - lf) / 12));
  }
  if (j) {
    const t = (f - j.f) / j.d;
    y = -j.h * 4 * t * (1 - t);
    squash = 0.35 * (1 - t) * (t < 0.5 ? 1 : 0.3) - 0.1 * t;
    tuck = Math.sin(t * Math.PI) * 0.8;
  }
  // نبضات الكلام
  let talk = 0;
  for (const s of SPEAK) if (f >= s && f < s + 8) talk = Math.max(talk, Math.sin(((f - s) / 8) * Math.PI));
  squash += talk * 0.1;
  // سرعة مرجعية
  const walk = airborne ? 0 : clamp(speed / (3.2 * (W / 240)));
  // اتجاه الخطوة في مستوى الشخصية: مركبة السرعة على محور x المحلي
  const rad = (turn * Math.PI) / 180;
  const localX = vx * Math.cos(rad) - vz * Math.sin(rad);
  const swing = speed > 0.01 ? clamp(localX / speed, -1, 1) : 0;
  const lean = clamp(localX / 6, -1, 1) * 5 + (airborne ? -3 * Math.sign(localX) : 0);
  const pose: Pose = { phase, walk, swing, squash, lean, tuck, legs: 1 };
  return { x: p.x, z: p.z, y, turn, W, pose, speed, phase, airborne };
}

/** إطارات وقع الخطوات (للصوت) */
export function footsteps(): { f: number; v: number }[] {
  const out: { f: number; v: number }[] = [];
  let lastK = 0;
  for (let f = 1; f < 2560; f++) {
    const m = meemAt(f);
    const k = Math.floor(m.phase / Math.PI);
    if (k !== lastK && !m.airborne && m.pose.walk > 0.15) out.push({ f, v: 0.35 + 0.5 * m.pose.walk });
    lastK = k;
  }
  return out;
}

/* ───────── الكاميرا ───────── */

const K = (...k: Key[]) => k;

export const CAM_TRACKS = {
  fx: K([0, 380], [170, -250, E.soft], [300, 0, E.io], [420, 0], [2096, 0]),
  fy: K([0, -520], [170, -480], [300, -330], [420, -300, E.io], [560, -320], [640, -170, E.io], [740, -170], [800, -210, E.io], [980, -230], [1040, -60, E.io], [1090, -260, E.io], [1250, -300], [1290, -60, E.io], [1420, -60], [1560, -40], [1760, -140], [1800, -320, E.io], [1925, -320], [1960, -40, E.io], [2010, -40], [2030, -260, E.io], [2095, -260], [2140, -60, E.io], [2350, -60], [2400, -100, E.io], [2560, -100]),
  fz: K([0, 640], [300, 640], [420, 380, E.io], [560, 300], [640, 640, E.io]),
  pitch: K([0, 30], [170, 27], [300, 16, E.io], [420, 6, E.io], [560, 3], [640, 5, E.io], [740, 5], [800, 6, E.io], [980, 3], [1040, 34, E.io], [1090, 14, E.io], [1250, 18], [1290, 42, E.io], [1420, 42], [1540, 52, E.io], [1760, 50], [1800, 12, E.io], [1925, 12], [1960, 46, E.io], [2010, 46], [2030, 8, E.io], [2095, 8], [2140, 40, E.io], [2350, 40], [2400, 30, E.io], [2560, 34]),
  yaw: K([0, 0], [420, 0], [500, -14, E.io], [600, 0, E.io], [1040, 0], [1090, 8, E.io], [1250, 8], [1290, 0, E.io], [2095, 0], [2118, -38, E.in], [2140, 0, E.out], [2560, 0]),
  dist: K([0, 4700], [170, 3700, E.soft], [300, 1900, E.io], [420, 2700, E.io], [560, 2300], [640, 1150, E.io], [740, 1150], [800, 950, E.io], [980, 760], [1040, 1900, E.io], [1090, 2700, E.io], [1250, 2900], [1290, 1700, E.io], [1420, 1700], [1540, 2300, E.io], [1760, 2300], [1800, 2500, E.io], [1925, 2400], [1960, 2000, E.io], [2010, 2000], [2030, 2300, E.io], [2095, 2700], [2140, 2100, E.io], [2350, 2200], [2400, 2900, E.io], [2560, 3100]),
  /** 0 = تتبع المفاتيح، 1 = تتبع الميم */
  follow: K([0, 0], [640, 0], [700, 1, E.io], [2560, 1]),
  /** إزاحة التركيز عن الميم في العمق (سالب = أمامه) */
  lead: K([0, 0], [740, 0], [800, -160, E.io], [980, -300], [1040, -300], [1090, -420, E.io], [1250, -420], [1290, -120, E.io], [1420, -120], [1540, -120], [1760, -120], [1800, -420, E.io], [1925, -420], [1960, 0, E.io], [2010, 0], [2030, -320, E.io], [2095, -320], [2140, 100, E.io], [2350, 100], [2400, 120, E.io], [2560, 120]),
  /** إزاحة أفقية */
  side: K([0, 0], [1040, 0], [1090, -545, E.io], [1186, 545, E.io], [1250, 0, E.io], [1540, 0], [1600, 0], [1760, 0], [1800, 805, E.io], [1925, 805], [1960, 0, E.io], [2140, 0], [2350, 0], [2400, 0], [2560, 0]),
};

export function camAt(f: number): Cam {
  const T = CAM_TRACKS;
  const m = meemAt(f);
  const fol = track(f, T.follow);
  const fx = lerp(track(f, T.fx), m.x + track(f, T.side), fol);
  const fz = lerp(track(f, T.fz), m.z + track(f, T.lead), fol);
  return { fx, fy: track(f, T.fy), fz, pitch: track(f, T.pitch), yaw: track(f, T.yaw), dist: track(f, T.dist) };
}

/* ───────── التعليق الصوتي (يظهر نصاً متحركاً بنفس التوقيت) ───────── */

export interface Line {
  from: number;
  to: number;
  text: string;
  /** توقيت كل كلمة (اختياري) */
  at?: number[];
  em?: string[];
  speak?: boolean;
}

export const LINES: Line[] = [
  { from: 30, to: 168, text: "ست دول، وأنظمة متعددة،", em: ["ست"] },
  { from: 176, to: 400, text: "ومعرفةٌ قانونية لا ينبغي أن تحول المسافات دون الوصول إليها.", em: ["المسافات"] },
  { from: 436, to: 572, text: "لكلّ معرفةٍ مرجع، ولكلّ حاجةٍ مَوْئِل.", em: ["مَوْئِل."] },
  { from: 590, to: 735, text: "أهلاً بك في مَوْئِل. دعني أصحبك في جولة.", speak: true, em: ["مَوْئِل."] },
  { from: 1100, to: 1290, text: "هنا، تصل إلى المعرفة القانونية في دول الخليج، من وجهة واحدة.", em: ["وجهة", "واحدة."] },
  {
    from: 1826,
    to: 2095,
    text: "ابحث، وحلّل، وقارن، واقترب أكثر من المعرفة التي تحتاجها.",
    at: [1830, 1935, 2020, 2050, 2056, 2062, 2068, 2074, 2080],
    em: ["ابحث،", "وحلّل،", "وقارن،"],
  },
  { from: 2390, to: 2552, text: "وحين تحتاج إلى من تستعين بخبرته، نقرّب المسافة بينكما.", em: ["نقرّب"] },
  { from: 2566, to: 2660, text: "ست دول، مسافاتٌ تُختصر، ومَوْئِلٌ واحد.", em: ["واحد."] },
];

export const wordTimes = (l: Line) => {
  const words = l.text.split(" ");
  return words.map((_, i) => l.at?.[i] ?? l.from + i * 5);
};

for (const l of LINES) if (l.speak) SPEAK.push(...wordTimes(l));
