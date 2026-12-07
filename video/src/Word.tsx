import React from "react";
import { C, E, FONT_BRAND, lerp, prog, ui } from "./lib";
import { Floor, Wall, img } from "./World";

const FS = 600; // حجم الخط في العالم
const LAYERS = 26;
const STEP = 7;
const BOXH = FS * 1.5;
const BASE = FS * 0.42; // المسافة من أسفل الصندوق إلى خط الأساس تقريباً

function Half({ text, side, gap, rise, z }: { text: string; side: "r" | "l"; gap: number; rise: number; z: number }) {
  // rise: 0 = تحت الأرض، 1 = قائمة
  const sink = (1 - rise) * (BOXH - BASE + 40);
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        top: 0,
        transformStyle: "preserve-3d",
        transform: `translate3d(${side === "r" ? gap / 2 : -gap / 2}px, ${-BOXH + BASE}px, ${z}px) ${side === "l" ? "translateX(-100%)" : ""}`,
      }}
    >
      {Array.from({ length: LAYERS }).map((_, i) => {
        const front = i === 0;
        const t = i / (LAYERS - 1);
        const col = front ? undefined : `rgb(${Math.round(lerp(40, 22, t))}, ${Math.round(lerp(52, 30, t))}, ${Math.round(lerp(98, 60, t))})`;
        return (
          <div
            key={i}
            style={{
              position: i === 0 ? "relative" : "absolute",
              left: 0,
              top: 0,
              height: BOXH,
              fontFamily: FONT_BRAND,
              fontWeight: 700,
              fontSize: FS,
              lineHeight: `${BOXH}px`,
              whiteSpace: "nowrap",
              direction: "rtl",
              transform: `translateY(${sink}px) translateZ(${-i * STEP}px)`,
              clipPath: `inset(0 -20px ${Math.max(0, sink - BASE + 20)}px -20px)`,
              ...(front
                ? {
                    backgroundImage: `linear-gradient(135deg, ${C.brandHi} 0%, ${C.brand} 45%, ${C.brandLo} 100%)`,
                    WebkitBackgroundClip: "text",
                    backgroundClip: "text",
                    color: "transparent",
                  }
                : { color: col }),
            }}
          >
            {text}
          </div>
        );
      })}
    </div>
  );
}

export const WORD_DEPTH = LAYERS * STEP;

/** كلمة «مَوْئِل» مجسّمة، تنفتح من بين الواو والهمزة (حيث لا تتصل الحروف أصلاً) */
export function Word3D({ f }: { f: number }) {
  if (f < 320 || f > 1120) return null;
  const rise = prog(f, 330, 420, E.out);
  const gap = lerp(36, 440, prog(f, 728, 800, E.io));
  return (
    <>
      <Half text="مَوْ" side="r" gap={gap} rise={rise} z={0} />
      <Half text="ئِل" side="l" gap={gap} rise={rise} z={0} />
    </>
  );
}

/** الممر داخل الكلمة: جدرانه تتحول إلى واجهات موئل الفعلية */
export function Corridor({ f, dark = false }: { f: number; dark?: boolean }) {
  if (f < 740 || f > 1160) return null;
  const X = 220;
  const H = 400;
  const z0 = -WORD_DEPTH - 10;
  const len = 1450;
  const panels = [
    { side: -1, src: "page-library", k: 0 },
    { side: -1, src: "page-labor", k: 1 },
    { side: 1, src: "page-gazette", k: 0 },
    { side: 1, src: "page-ask", k: 1 },
  ];
  const pw = len / 2;
  return (
    <>
      <Floor x={0} z={z0 - len / 2} w={X * 2} d={len} y={-0.5} style={{ background: "#ececf2", opacity: 1 - prog(f, 1000, 1040) }} />
      {panels.map((p, i) => {
        const reveal = dark ? 0 : prog(f, 850 + p.k * 30, 900 + p.k * 30, E.io);
        const zc = z0 - pw * (p.k + 0.5);
        return (
          <Wall key={i} x={p.side * X} z={zc} w={pw} h={H} rotY={p.side < 0 ? 90 : -90} style={{ background: C.bg }}>
            <div style={{ position: "absolute", inset: 0, ...img(ui(p.src)), backgroundSize: "cover", backgroundPosition: "top center" }} />
            {/* الجدار مطفي بلون الكلمة ثم يكشف الواجهة */}
            <div
              style={{
                position: "absolute",
                inset: 0,
                background: `linear-gradient(${p.side < 0 ? 90 : 270}deg, ${C.brandLo} 0%, ${C.brandLo} ${lerp(100, -40, reveal)}%, rgba(30,38,72,0) ${lerp(140, 0, reveal)}%)`,
              }}
            />
          </Wall>
        );
      })}
    </>
  );
}
