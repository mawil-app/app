import { BG } from "./Kit";
import React, { useEffect, useMemo, useState } from "react";
import { AbsoluteFill, Audio, Sequence, continueRender, delayRender, staticFile, useCurrentFrame } from "remotion";
import { C } from "../lib";
import { Opening, OPEN_DUR, openingSteps } from "./Opening";
import { Paths, PATHS_DUR, PATHS_SFX, pathsMotion } from "./Paths";
import { SearchIntro, SEARCH_DUR, SEARCH_SFX, searchMotion, Circulars, CIRC_DUR, CIRC_SFX, circMotion } from "./Circulars";
import { AskScene, ASK_DUR, ASK_SFX, askMotion } from "./AskScene";
import { Tools, TOOLS_DUR, TOOLS_SFX, toolsMotion } from "./Tools";
import { Explore, EXPLORE_DUR, EXPLORE_SFX, exploreMotion } from "./Explore";
import { Pro, PRO_DUR, PRO_SFX, proMotion } from "./Pro";
import { Assist, ASSIST_DUR, ASSIST_SFX, assistMotion } from "./Assist";
import { Account, ACCOUNT_DUR, ACCOUNT_SFX, accountSteps } from "./Fork";
import { Space, SPACE_DUR, SPACE_SFX, spaceMotion, SpaceIntro, SPACE_INTRO_DUR, SPACE_INTRO_SFX, spaceIntroMotion } from "./Space";
import { Ending, END_DUR, END_SFX } from "./Ending";

type Sfx = { f: number; s: string; v?: number; r?: number };

/** المشاهد بالترتيب. slow: إبطاء المشهد كله (1 = كما صُمّم) */
const RAW: { C: React.FC<{ t: number }>; dur: number; sfx: Sfx[]; steps: () => { f: number; v: number }[]; slow: number }[] = [
  { C: Opening, dur: OPEN_DUR, sfx: OPEN_SFX(), steps: openingSteps, slow: 1 },
  { C: Paths, dur: PATHS_DUR, sfx: PATHS_SFX, steps: pathsMotion.steps, slow: 1.15 },
  { C: SearchIntro, dur: SEARCH_DUR, sfx: SEARCH_SFX, steps: searchMotion.steps, slow: 1.15 },
  { C: AskScene, dur: ASK_DUR, sfx: ASK_SFX, steps: askMotion.steps, slow: 1.3 },
  { C: Explore, dur: EXPLORE_DUR, sfx: EXPLORE_SFX, steps: exploreMotion.steps, slow: 1.2 },
  { C: Circulars, dur: CIRC_DUR, sfx: CIRC_SFX, steps: circMotion.steps, slow: 1.25 },
  { C: Tools, dur: TOOLS_DUR, sfx: TOOLS_SFX, steps: toolsMotion.steps, slow: 1.25 },
  { C: Assist, dur: ASSIST_DUR, sfx: ASSIST_SFX, steps: assistMotion.steps, slow: 1.2 },
  { C: Pro, dur: PRO_DUR, sfx: PRO_SFX, steps: proMotion.steps, slow: 1.15 },
  { C: Account, dur: ACCOUNT_DUR, sfx: ACCOUNT_SFX, steps: accountSteps, slow: 1.3 },
  { C: SpaceIntro, dur: SPACE_INTRO_DUR, sfx: SPACE_INTRO_SFX, steps: spaceIntroMotion.steps, slow: 1.1 },
  { C: Space, dur: SPACE_DUR, sfx: SPACE_SFX, steps: spaceMotion.steps, slow: 1.35 },
  { C: Ending, dur: END_DUR, sfx: END_SFX, steps: () => [], slow: 1.1 },
];
const SCENES = RAW.map((s) => ({ ...s, out: Math.ceil(s.dur * s.slow) }));

function OPEN_SFX(): Sfx[] {
  return [
    ...[2, 9, 16, 23, 30, 37].map((f, i) => ({ f, s: "pop", v: 0.3, r: 0.9 + i * 0.04 })),
    ...[14, 90, 164, 240, 316, 396].map((f, i) => ({ f, s: "tick", v: 0.35, r: 1 + i * 0.06 })),
    ...[482, 486, 490, 494, 498, 502].map((f, i) => ({ f, s: "pop", v: 0.25, r: 1 + i * 0.05 })),
    { f: 600, s: "crouch", v: 0.35 },
    { f: 616, s: "land", v: 0.7 },
    { f: 640, s: "fold", v: 0.75 },
    { f: 690, s: "whoosh", v: 0.45 },
    { f: 712, s: "rise", v: 0.6 },
    { f: 960, s: "whoosh", v: 0.4 },
    { f: 1000, s: "slide", v: 0.6 },
    { f: 1056, s: "whoosh", v: 0.45 },
  ];
}

export const STARTS = SCENES.reduce<number[]>((a, s, i) => (a.push(i === 0 ? 0 : a[i - 1] + SCENES[i - 1].out), a), []);
export const DURATION2 = STARTS[STARTS.length - 1] + SCENES[SCENES.length - 1].out;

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
  let i = STARTS.findIndex((s, k) => f >= s && f < s + SCENES[k].out);
  if (i < 0) i = SCENES.length - 1;
  const S = SCENES[i];
  const audio = useMemo(() => {
    const ev: Sfx[] = [];
    const st: { f: number; v: number }[] = [];
    SCENES.forEach((s, k) => {
      for (const e of s.sfx) ev.push({ ...e, f: Math.round(e.f * s.slow) + STARTS[k] });
      for (const x of s.steps()) st.push({ ...x, f: Math.round(x.f * s.slow) + STARTS[k] });
    });
    return { ev, st };
  }, []);
  return (
    <AbsoluteFill style={{ background: BG }}>
      <S.C t={(f - STARTS[i]) / S.slow} />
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
