import { BG, CaptionsOff } from "./Kit";
import React from "react";
import { C, E, FONT_AR, clamp, lerp, prog } from "../lib";
import { Gulf } from "../Gulf";
import { camAt, meemAt } from "../timeline";
import { Corridor, Word3D } from "../Word";
import { Meem3D, Stage } from "../World";

/**
 * الافتتاحية: عالم النسخة الأولى (الخليج ← الكلمة ← الدخول بين حروفها) بإيقاع أسرع.
 * remap: إطار النسخة الثانية ← إطار النسخة الأولى (منحنى رتيب ناعم).
 */
const MAP: [number, number][] = [
  [0, 0],
  [470, 172],
  [560, 200],
  [660, 262],
  [740, 430],
  [850, 560],
  [960, 700],
  [1020, 860],
  [1090, 990],
];
export const OPEN_DUR = 1090;

// استيفاء تكعيبي رتيب (Fritsch–Carlson)
const slopes = (() => {
  const n = MAP.length;
  const d = MAP.slice(1).map((p, i) => (p[1] - MAP[i][1]) / (p[0] - MAP[i][0]));
  const m = MAP.map((_, i) => (i === 0 ? d[0] : i === n - 1 ? d[n - 2] : d[i - 1] * d[i] <= 0 ? 0 : (d[i - 1] + d[i]) / 2));
  for (let i = 0; i < n - 1; i++) {
    const a = m[i] / d[i];
    const b = m[i + 1] / d[i];
    const s = a * a + b * b;
    if (s > 9) {
      const t = 3 / Math.sqrt(s);
      m[i] = t * a * d[i];
      m[i + 1] = t * b * d[i];
    }
  }
  return m;
})();

export function remap(t: number): number {
  if (t <= 0) return 0;
  for (let i = 0; i < MAP.length - 1; i++) {
    const [x0, y0] = MAP[i];
    const [x1, y1] = MAP[i + 1];
    if (t <= x1) {
      const h = x1 - x0;
      const s = (t - x0) / h;
      const h00 = 2 * s ** 3 - 3 * s ** 2 + 1;
      const h10 = s ** 3 - 2 * s ** 2 + s;
      const h01 = -2 * s ** 3 + 3 * s ** 2;
      const h11 = s ** 3 - s ** 2;
      return h00 * y0 + h10 * h * slopes[i] + h01 * y1 + h11 * h * slopes[i + 1];
    }
  }
  const l = MAP[MAP.length - 1];
  return l[1] + (t - l[0]) * slopes[MAP.length - 1];
}

/** الأسئلة: صوت الفيديو مكتوباً بخط كبير */
export const QUESTIONS: { from: number; to: number; text: string; em: string[]; hi: string[]; narr?: boolean }[] = [
  { from: 12, to: 74, text: "تبحث عن نظام أو لائحة في السعودية؟", em: ["السعودية؟"], hi: ["sa"] },
  { from: 88, to: 148, text: "تحتاج إلى محامٍ في الإمارات؟", em: ["الإمارات؟"], hi: ["ae"] },
  { from: 162, to: 224, text: "تريد تأسيس منشأتك في الكويت؟", em: ["الكويت؟"], hi: ["kw"] },
  { from: 238, to: 300, text: "تريد أن تفهم ما يقوله النظام عن حقوقك؟", em: ["حقوقك؟"], hi: [] },
  { from: 314, to: 380, text: "منشأتك تحتاج إلى ترجمة قانونية لعقد في البحرين؟", em: ["البحرين؟"], hi: ["bh"] },
  { from: 394, to: 462, text: "أو إلى محكّم في نزاع تجاري في عُمان؟", em: ["عُمان؟"], hi: ["om"] },
  // فكرة موئل
  { from: 480, to: 556, text: "ست دول، وأنظمة متعددة،", em: ["ست", "دول،"], hi: ["sa", "ae", "kw", "qa", "bh", "om"], narr: true },
  { from: 566, to: 648, text: "واحتياجات قانونية تتجاوز الحدود.", em: ["تتجاوز", "الحدود."], hi: [], narr: true },
  { from: 662, to: 730, text: "من هنا جاء مَوْئِل،", em: ["مَوْئِل،"], hi: [], narr: true },
  { from: 742, to: 846, text: "ليجمع المعرفة والخدمات القانونية لدول الخليج في وجهة واحدة،", em: ["المعرفة", "والخدمات", "وجهة", "واحدة،"], hi: [], narr: true },
  { from: 858, to: 976, text: "ويختصر المسافات بينك وبين ما تبحث عنه، ومن تستعين به.", em: ["ويختصر", "المسافات"], hi: [], narr: true },
];

function Questions({ t }: { t: number }) {
  if (React.useContext(CaptionsOff)) return null;
  const q = QUESTIONS.find((x) => t >= x.from - 2 && t <= x.to + 10);
  if (!q) return null;
  const words = q.text.split(" ");
  const exit = prog(t, q.to, q.to + 10, E.in);
  return (
    <div
      style={{
        position: "absolute",
        left: 220,
        right: 220,
        top: 64,
        display: "flex",
        flexWrap: "wrap",
        justifyContent: "center",
        direction: "rtl",
        gap: "0 14px",
        fontFamily: FONT_AR,
        fontWeight: 700,
        fontSize: q.narr ? 44 : 46,
        lineHeight: 1.35,
        color: C.ink,
        perspective: 900,
        opacity: 1 - exit,
        transform: `translateY(${-30 * exit}px)`,
        filter: exit > 0 ? `blur(${exit * 8}px)` : undefined,
        textShadow: "0 0 24px rgba(245,245,247,.95)",
      }}
    >
      {words.map((w, i) => {
        const tt = clamp((t - q.from - i * 3) / 12);
        const e = E.out(tt);
        const em = q.em.includes(w);
        return (
          <span
            key={i}
            style={{
              display: "inline-block",
              opacity: e,
              color: em ? C.brand : C.ink,
              transform: `translateY(${(1 - e) * 40}px) rotateX(${(1 - e) * -70}deg) scale(${em ? lerp(1.35, 1, e) : 1})`,
              transformOrigin: "50% 100%",
              filter: tt < 1 ? `blur(${(1 - e) * 10}px)` : undefined,
            }}
          >
            {w}
          </span>
        );
      })}
    </div>
  );
}

export function Opening({ t }: { t: number }) {
  const F = remap(t);
  const m = meemAt(F);
  const cam = { ...camAt(F) };
  const hi: Record<string, number> = {};
  for (const q of QUESTIONS)
    for (const id of q.hi) hi[id] = Math.max(hi[id] ?? 0, prog(t, q.from, q.from + 10, E.out) * (1 - prog(t, q.to, q.to + 12)));
  // الدخول في عتمة الحرف
  const dark = prog(t, OPEN_DUR - 36, OPEN_DUR, E.in);
  return (
    <>
      <Stage cam={cam} bg={BG}>
        <Gulf f={F} hi={hi} />
        <Word3D f={F} />
        <Corridor f={F} dark />
        <Meem3D x={m.x} y={m.y} z={m.z} turn={m.turn} pose={m.pose} W={m.W} />
      </Stage>
      <Questions t={t} />
      <div style={{ position: "absolute", inset: 0, background: C.brandLo, opacity: dark }} />
      <div style={{ position: "absolute", inset: 0, pointerEvents: "none", background: `radial-gradient(ellipse at 50% 40%, rgba(0,0,0,0) 55%, rgba(30,38,72,${lerp(0, 0.4, dark)}) 100%)` }} />
    </>
  );
}

/** وقع الخطوات في الافتتاحية */
export function openingSteps(): { f: number; v: number }[] {
  const out: { f: number; v: number }[] = [];
  let last = 0;
  for (let t = 1; t < OPEN_DUR; t++) {
    const m = meemAt(remap(t));
    const k = Math.floor(m.phase / Math.PI);
    if (k !== last && !m.airborne && m.pose.walk > 0.15) out.push({ f: t, v: 0.35 + 0.5 * m.pose.walk });
    last = k;
  }
  return out;
}
