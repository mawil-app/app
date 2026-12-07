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
  [196, 190],
  [262, 300],
  [326, 420],
  [356, 700],
  [412, 860],
  [452, 990],
];
export const OPEN_DUR = 452;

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
export const QUESTIONS: { from: number; to: number; text: string; em: string[]; hi: string[] }[] = [
  { from: 8, to: 56, text: "تبحث عن نظام في السعودية؟", em: ["السعودية؟"], hi: ["sa"] },
  { from: 58, to: 106, text: "تحتاج إلى محامٍ في الإمارات؟", em: ["الإمارات؟"], hi: ["ae"] },
  { from: 108, to: 156, text: "ترغب في تأسيس منشأة في الكويت؟", em: ["الكويت؟"], hi: ["kw"] },
  { from: 158, to: 210, text: "أو تحتاج إلى فهم تشريع في دولة خليجية أخرى؟", em: ["دولة", "خليجية", "أخرى؟"], hi: ["qa", "bh", "om"] },
  { from: 214, to: 272, text: "لماذا تقطع المسافات، حين يمكنك اختصارها؟", em: ["اختصارها؟"], hi: [] },
  { from: 278, to: 350, text: "ست دول، ومعرفة وخدمات قانونية، ومَوْئِل واحد.", em: ["ومَوْئِل", "واحد."], hi: [] },
];

function Questions({ t }: { t: number }) {
  const q = QUESTIONS.find((x) => t >= x.from - 2 && t <= x.to + 10);
  if (!q) return null;
  const words = q.text.split(" ");
  const exit = prog(t, q.to, q.to + 10, E.in);
  const big = q === QUESTIONS[5] || q === QUESTIONS[4];
  return (
    <div
      style={{
        position: "absolute",
        left: 100,
        right: 100,
        top: big ? 96 : 110,
        display: "flex",
        flexWrap: "wrap",
        justifyContent: "center",
        direction: "rtl",
        gap: "0 22px",
        fontFamily: FONT_AR,
        fontWeight: 700,
        fontSize: big ? 76 : 84,
        lineHeight: 1.35,
        color: C.ink,
        perspective: 900,
        opacity: 1 - exit,
        transform: `translateY(${-30 * exit}px)`,
        filter: exit > 0 ? `blur(${exit * 8}px)` : undefined,
        textShadow: "0 0 24px rgba(248,247,243,.95)",
      }}
    >
      {words.map((w, i) => {
        const tt = clamp((t - q.from - i * 3.2) / 10);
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
  // أثناء الأسئلة: الكاميرا تقترب من دولة كل سؤال
  if (t < 236) {
    const X: Record<string, number> = { sa: -1700, kw: -392, bh: 640, qa: 976, ae: 1720, om: 2728 };
    const keys: [number, number, number][] = [
      [0, -1700, 1500],
      [52, -1700, 1500],
      [64, 1720, 1700],
      [102, 1720, 1600],
      [114, -392, 1600],
      [152, -392, 1500],
      [166, 1450, 2900],
      [206, 1450, 3100],
    ];
    let a = keys[0];
    let b = keys[0];
    for (let i = 1; i < keys.length; i++) if (t >= keys[i - 1][0]) { a = keys[i - 1]; b = keys[i]; }
    const u = t >= keys[keys.length - 1][0] ? 1 : E.io(clamp((t - a[0]) / Math.max(1, b[0] - a[0])));
    const fx = t >= keys[keys.length - 1][0] ? b[1] : lerp(a[1], b[1], u);
    const dist = t >= keys[keys.length - 1][0] ? b[2] : lerp(a[2], b[2], u);
    const w = prog(t, 196, 236, E.io);
    cam.fx = lerp(fx, cam.fx, w);
    cam.fy = lerp(-330, cam.fy, w);
    cam.fz = lerp(560, cam.fz, w);
    cam.pitch = lerp(10, cam.pitch, w);
    cam.yaw = lerp(fx < 0 ? 8 : -8, cam.yaw, w);
    cam.dist = lerp(dist + 200 * Math.sin(t / 30), cam.dist, w);
    void X;
  }
  const hi: Record<string, number> = {};
  for (const q of QUESTIONS)
    for (const id of q.hi) hi[id] = Math.max(hi[id] ?? 0, prog(t, q.from, q.from + 10, E.out) * (1 - prog(t, q.to, q.to + 12)));
  // الدخول في عتمة الحرف
  const dark = prog(t, 418, 452, E.in);
  return (
    <>
      <Stage cam={cam} bg={C.bg}>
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
