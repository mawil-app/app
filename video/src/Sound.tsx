import React, { useMemo } from "react";
import { Audio, Sequence, staticFile } from "remotion";
import { footsteps } from "./timeline";

/** مؤثرات صوتية متزامنة مع حركة الميم (تُولَّد بـ scripts/sfx.py) */
const EVENTS: { f: number; s: string; v?: number; r?: number }[] = [
  // الخليج
  ...[2, 9, 16, 23, 30, 37].map((f, i) => ({ f, s: "pop", v: 0.35, r: 0.9 + i * 0.04 })),
  { f: 168, s: "crouch", v: 0.4 },
  { f: 200, s: "land", v: 0.8 },
  { f: 202, s: "fold", v: 0.7 },
  { f: 300, s: "whoosh", v: 0.45 },
  { f: 330, s: "rise", v: 0.6 },
  // الكلمة
  { f: 726, s: "slide", v: 0.6 },
  { f: 850, s: "whoosh", v: 0.4 },
  // المكتبة
  { f: 1084, s: "land", v: 0.6 },
  { f: 1092, s: "rise", v: 0.45 },
  { f: 1186, s: "land", v: 0.6 },
  { f: 1190, s: "rise", v: 0.45 },
  { f: 1258, s: "slide", v: 0.5 },
  ...[0, 1, 2, 3, 4, 5].map((i) => ({ f: 1296 + i * 18 + 14, s: "pop", v: 0.5, r: 0.85 + i * 0.07 })),
  // اسأل موئل
  { f: 1524, s: "open", v: 0.6 },
  ...Array.from({ length: 22 }).map((_, i) => ({ f: 1626 + i * 5, s: "tick", v: 0.25, r: 0.9 + (i % 3) * 0.08 })),
  { f: 1753, s: "land", v: 0.55 },
  { f: 1754, s: "send", v: 0.6 },
  { f: 1768, s: "rise", v: 0.5 },
  { f: 1832, s: "whoosh", v: 0.3 },
  { f: 1898, s: "pop", v: 0.45, r: 1.2 },
  { f: 1960, s: "scan", v: 0.45 },
  { f: 2012, s: "slide", v: 0.5 },
  { f: 2046, s: "link", v: 0.5 },
  // الخدمات
  { f: 2098, s: "whip", v: 0.6 },
  { f: 2165, s: "pop", v: 0.5 },
  ...[0, 1, 2, 3].map((i) => ({ f: 2170 + i * 16, s: "pop", v: 0.35, r: 0.8 + i * 0.1 })),
  { f: 2262, s: "pop", v: 0.45, r: 1.1 },
  { f: 2340, s: "pop", v: 0.45, r: 1.25 },
  { f: 2412, s: "fold", v: 0.7 },
  { f: 2490, s: "chime", v: 0.6 },
  // الختام
  { f: 2560, s: "whoosh", v: 0.5 },
  { f: 2662, s: "crouch", v: 0.35 },
  { f: 2690, s: "land", v: 0.6 },
  { f: 2756, s: "settle", v: 0.5 },
  { f: 2770, s: "chime", v: 0.5, r: 0.75 },
];

export function Sound() {
  const steps = useMemo(() => footsteps(), []);
  return (
    <>
      <Audio src={staticFile("sfx/music.wav")} volume={0.55} />
      {steps.map((s, i) => (
        <Sequence key={`s${i}`} from={s.f} durationInFrames={12} layout="none">
          <Audio src={staticFile(`sfx/step${i % 3}.wav`)} volume={s.v * 0.55} />
        </Sequence>
      ))}
      {EVENTS.map((e, i) => (
        <Sequence key={`e${i}`} from={e.f} durationInFrames={90} layout="none">
          <Audio src={staticFile(`sfx/${e.s}.wav`)} volume={e.v ?? 0.5} playbackRate={e.r ?? 1} />
        </Sequence>
      ))}
    </>
  );
}
