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
import { VOICE } from "./voice";
import VO from "./vo.json";

type Sfx = { f: number; s: string; v?: number; r?: number };

/** المشاهد بالترتيب. slow: إبطاء المشهد كله (1 = كما صُمّم) */
const RAW: { v: string; C: React.FC<{ t: number }>; dur: number; sfx: Sfx[]; steps: () => { f: number; v: number }[]; slow: number }[] = [
  { v: "open", C: Opening, dur: OPEN_DUR, sfx: OPEN_SFX(), steps: openingSteps, slow: 1 },
  { v: "paths", C: Paths, dur: PATHS_DUR, sfx: PATHS_SFX, steps: pathsMotion.steps, slow: 1 },
  { v: "search", C: SearchIntro, dur: SEARCH_DUR, sfx: SEARCH_SFX, steps: searchMotion.steps, slow: 1 },
  { v: "ask", C: AskScene, dur: ASK_DUR, sfx: ASK_SFX, steps: askMotion.steps, slow: 1 },
  { v: "explore", C: Explore, dur: EXPLORE_DUR, sfx: EXPLORE_SFX, steps: exploreMotion.steps, slow: 1 },
  { v: "circ", C: Circulars, dur: CIRC_DUR, sfx: CIRC_SFX, steps: circMotion.steps, slow: 1 },
  { v: "tools", C: Tools, dur: TOOLS_DUR, sfx: TOOLS_SFX, steps: toolsMotion.steps, slow: 1 },
  { v: "assist", C: Assist, dur: ASSIST_DUR, sfx: ASSIST_SFX, steps: assistMotion.steps, slow: 1 },
  { v: "pro", C: Pro, dur: PRO_DUR, sfx: PRO_SFX, steps: proMotion.steps, slow: 1 },
  { v: "account", C: Account, dur: ACCOUNT_DUR, sfx: ACCOUNT_SFX, steps: accountSteps, slow: 1 },
  { v: "spaceIntro", C: SpaceIntro, dur: SPACE_INTRO_DUR, sfx: SPACE_INTRO_SFX, steps: spaceIntroMotion.steps, slow: 1 },
  { v: "space", C: Space, dur: SPACE_DUR, sfx: SPACE_SFX, steps: spaceMotion.steps, slow: 1 },
  { v: "end", C: Ending, dur: END_DUR, sfx: END_SFX, steps: () => [], slow: 1.1 },
];
/** يُبطَّأ المشهد بقدر ما يحتاجه التعليق الصوتي، وتُمدّ نصوص الشاشة على طول الجملة */
const FPS = 30;
const vf = (id: string) => Math.round(((VO as Record<string, number>)[id] ?? 0) * FPS);
type Knot = [number, number]; // [زمن المشهد, إطار الإخراج]
const lin = (k: Knot[], x: number, i: 0 | 1) => {
  const o = i === 0 ? 1 : 0;
  if (x <= k[0][i]) return k[0][o] + (x - k[0][i]) * ((k[1][o] - k[0][o]) / (k[1][i] - k[0][i]));
  for (let j = 0; j < k.length - 1; j++) if (x <= k[j + 1][i]) return k[j][o] + ((x - k[j][i]) / (k[j + 1][i] - k[j][i])) * (k[j + 1][o] - k[j][o]);
  const n = k.length - 1;
  return k[n][o] + (x - k[n][i]) * ((k[n][o] - k[n - 1][o]) / (k[n][i] - k[n - 1][i]));
};
const SCENES = RAW.map((s) => {
  const V = VOICE[s.v];
  const knots: Knot[] = [[0, 0]];
  const vo: { t: number; id: string }[] = [];
  const ls = V ? V.lines.map((l, i) => ({ l, i, from: l.from - V.offset })).sort((a, b) => a.from - b.from) : [];
  const segs = [0, ...ls.map((x) => x.from), s.dur].filter((v, i, a) => i === 0 || v > a[i - 1]);
  for (let j = 0; j < segs.length - 1; j++) {
    const a = segs[j], b = segs[j + 1];
    const x = ls.find((q) => q.from === a);
    const need = x && s.v !== "end" ? vf(`${s.v}-${x.i}`) + 14 : 0;
    knots.push([b, knots[knots.length - 1][1] + Math.max((b - a) * s.slow, need)]);
  }
  for (const x of ls) {
    const j = segs.indexOf(x.from);
    const local = j >= 0 && j < segs.length - 1 ? (knots[j + 1][1] - knots[j][1]) / (segs[j + 1] - segs[j]) : s.slow;
    const len = vf(`${s.v}-${x.i}`) / local;
    const next = j + 1 < segs.length - 1 ? segs[j + 1] + (V?.offset ?? 0) : Infinity;
    x.l.to = Math.min(next - 6, x.l.from + len + 6);
    x.l.rate = Math.max(1.5, (len * 0.8) / x.l.text.split(" ").length);
    vo.push({ t: x.from, id: `${s.v}-${x.i}` });
  }
  const fwd = (t: number) => lin(knots, t, 0);
  const inv = (f: number) => lin(knots, f, 1);
  return { ...s, fwd, inv, vo, out: Math.ceil(knots[knots.length - 1][1]) };
});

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
    const vo: { f: number; id: string }[] = [];
    SCENES.forEach((s, k) => {
      for (const v of s.vo) vo.push({ f: Math.round(s.fwd(v.t)) + STARTS[k] + 2, id: v.id });
      for (const e of s.sfx) ev.push({ ...e, f: Math.round(s.fwd(e.f)) + STARTS[k] });
      for (const x of s.steps()) st.push({ ...x, f: Math.round(s.fwd(x.f)) + STARTS[k] });
    });
    return { ev, st, vo };
  }, []);
  return (
    <AbsoluteFill style={{ background: BG }}>
      <S.C t={S.inv(f - STARTS[i])} />
      <Audio src={staticFile("sfx/music.wav")} volume={(v) => 0.2 * Math.min(1, Math.max(0, (DURATION2 - v) / 45))} />
      {audio.st.map((s, k) => (
        <Sequence key={`s${k}`} from={s.f} durationInFrames={12} layout="none">
          <Audio src={staticFile(`sfx/step${k % 3}.wav`)} volume={s.v * 0.5} />
        </Sequence>
      ))}
      {audio.vo.map((v) => (
        <Sequence key={v.id} from={v.f} durationInFrames={vf(v.id) + 10} layout="none">
          <Audio src={staticFile(`vo/${v.id}.wav`)} volume={1} />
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
