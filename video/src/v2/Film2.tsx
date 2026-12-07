import React, { useEffect, useMemo, useState } from "react";
import { AbsoluteFill, Audio, Sequence, continueRender, delayRender, staticFile, useCurrentFrame } from "remotion";
import { C } from "../lib";
import { Opening, OPEN_DUR, openingSteps } from "./Opening";
import { Fork, FORK_DUR, FORK_SFX, forkMotion } from "./Fork";
import { Explore, EXPLORE_DUR, EXPLORE_SFX, exploreMotion } from "./Explore";
import { AskScene, ASK_DUR, ASK_SFX, askMotion } from "./AskScene";
import { Assist, ASSIST_DUR, ASSIST_SFX, assistMotion } from "./Assist";
import { Space, SPACE_DUR, SPACE_SFX, spaceMotion } from "./Space";
import { Ending, END_DUR, END_SFX } from "./Ending";

type Sfx = { f: number; s: string; v?: number; r?: number };

/** المشاهد بالترتيب: [المكوّن، المدة] */
const SCENES: { C: React.FC<{ t: number }>; dur: number; sfx: Sfx[]; steps: () => { f: number; v: number }[] }[] = [
  { C: Opening, dur: OPEN_DUR, sfx: OPEN_SFX(), steps: openingSteps },
  { C: Fork, dur: FORK_DUR, sfx: FORK_SFX, steps: forkMotion.steps },
  { C: Explore, dur: EXPLORE_DUR, sfx: EXPLORE_SFX, steps: exploreMotion.steps },
  { C: AskScene, dur: ASK_DUR, sfx: ASK_SFX, steps: askMotion.steps },
  { C: Assist, dur: ASSIST_DUR, sfx: ASSIST_SFX, steps: assistMotion.steps },
  { C: Space, dur: SPACE_DUR, sfx: SPACE_SFX, steps: spaceMotion.steps },
  { C: Ending, dur: END_DUR, sfx: END_SFX, steps: () => [] },
];

function OPEN_SFX(): Sfx[] {
  return [
    ...[2, 8, 14, 20, 26, 32].map((f, i) => ({ f, s: "pop", v: 0.3, r: 0.9 + i * 0.04 })),
    { f: 10, s: "tick", v: 0.35 },
    { f: 60, s: "tick", v: 0.35, r: 1.1 },
    { f: 110, s: "tick", v: 0.35, r: 1.2 },
    { f: 160, s: "tick", v: 0.35, r: 1.3 },
    { f: 190, s: "crouch", v: 0.35 },
    { f: 204, s: "land", v: 0.7 },
    { f: 214, s: "fold", v: 0.75 },
    { f: 262, s: "whoosh", v: 0.45 },
    { f: 280, s: "rise", v: 0.6 },
    { f: 336, s: "whoosh", v: 0.4 },
    { f: 378, s: "slide", v: 0.6 },
    { f: 420, s: "whoosh", v: 0.45 },
  ];
}

export const STARTS = SCENES.reduce<number[]>((a, s, i) => (a.push(i === 0 ? 0 : a[i - 1] + SCENES[i - 1].dur), a), []);
export const DURATION2 = STARTS[STARTS.length - 1] + SCENES[SCENES.length - 1].dur;

function useFonts() {
  const [h] = useState(() => delayRender("fonts"));
  useEffect(() => {
    Promise.all([
      document.fonts.load(`700 100px Alexandria`, "مَوْئِل"),
      document.fonts.load(`600 100px Alexandria`, "مَوْئِل"),
      document.fonts.load(`500 100px 'IBM Plex Sans Arabic'`, "موئل"),
      document.fonts.load(`600 100px 'IBM Plex Sans Arabic'`, "موئل"),
      document.fonts.load(`700 100px 'IBM Plex Sans Arabic'`, "موئل"),
    ]).then(() => continueRender(h));
  }, [h]);
}

export function Film2() {
  useFonts();
  const f = useCurrentFrame();
  let i = STARTS.findIndex((s, k) => f >= s && f < s + SCENES[k].dur);
  if (i < 0) i = SCENES.length - 1;
  const S = SCENES[i];
  const audio = useMemo(() => {
    const ev: Sfx[] = [];
    const st: { f: number; v: number }[] = [];
    SCENES.forEach((s, k) => {
      for (const e of s.sfx) ev.push({ ...e, f: e.f + STARTS[k] });
      for (const x of s.steps()) st.push({ ...x, f: x.f + STARTS[k] });
    });
    return { ev, st };
  }, []);
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <S.C t={f - STARTS[i]} />
      <Audio src={staticFile("sfx/music.wav")} volume={(v) => 0.5 * Math.min(1, Math.max(0, (DURATION2 - v) / 45))} />
      {audio.st.map((s, k) => (
        <Sequence key={`s${k}`} from={s.f} durationInFrames={12} layout="none">
          <Audio src={staticFile(`sfx/step${k % 3}.wav`)} volume={s.v * 0.5} />
        </Sequence>
      ))}
      {audio.ev.map((e, k) => (
        <Sequence key={`e${k}`} from={e.f} durationInFrames={90} layout="none">
          <Audio src={staticFile(`sfx/${e.s}.wav`)} volume={e.v ?? 0.5} playbackRate={e.r ?? 1} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
}
