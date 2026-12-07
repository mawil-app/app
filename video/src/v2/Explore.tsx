import React from "react";
import { C, E, lerp, prog, pulse } from "../lib";
import { Floor, Meem3D, Stage } from "../World";
import { K, camRig, floorPart, makeMotion, onFloor, onWall, type PanelGeo } from "./engine";
import { BG, Captions, Hot, Panel, Pop, Typer, bx, type Line } from "./Kit";

/* استكشف: المقترحات ← المكتبة ← السعودية ← البحث ← نظام العمل */

export const EXPLORE_DUR = 262;

const gHome: PanelGeo = { src: "home-lib", crop: [40, 450, 1032, 579], k: 2.4, X: 0, Z: 0 };
const gLib: PanelGeo = { src: "lib", crop: [0, 0, 1024, 746], k: 2.4, X: 0, Z: 1790 };
const gLaw: PanelGeo = { src: "law", crop: [170, 60, 1100, 700], k: 2.0, X: 0, Z: 620 };

const SUGG = [405, 545, 600, 82];
const sugg = onFloor(gHome, 705, 586);
const seg = floorPart(gHome, "segLib");
const sa = floorPart(gHome, "sa");
const laws = floorPart(gHome, "laws");
const inp = onFloor(gLib, 700, 300);
const labor = floorPart(gLib, "labor");
const ask = onWall(gLaw, 1157, 440);

export const exploreMotion = makeMotion({
  dur: EXPLORE_DUR,
  W: 250,
  path: [
    [0, 760, -1900],
    [4, 760, -1900],
    [22, sugg.x, sugg.z, E.soft],
    [30, sugg.x, sugg.z],
    [50, seg.x, seg.z, E.soft],
    [58, seg.x, seg.z],
    [72, sa.x, sa.z, E.soft],
    [84, sa.x, sa.z],
    [100, laws.x, laws.z, E.soft],
    [106, laws.x, laws.z],
    [132, inp.x, inp.z, E.soft],
    [166, inp.x, inp.z],
    [182, labor.x, labor.z, E.soft],
    [200, labor.x, labor.z],
    [234, ask.x - 40, gLaw.Z + 90, E.soft],
    [236, ask.x - 40, gLaw.Z + 90],
    [252, ask.x, gLaw.Z + 70, E.soft],
    [262, ask.x, gLaw.Z + 70],
  ],
  jumps: [
    { f: 4, d: 18, h: 260 },
    { f: 58, d: 14, h: 110 },
    { f: 84, d: 16, h: 130 },
    { f: 166, d: 16, h: 150 },
    { f: 236, d: 18, h: 640 },
  ],
  turn: K([0, 0], [10, -20, E.io], [30, -20], [44, 10, E.io], [100, 0, E.io], [186, 0], [204, 180, E.io], [262, 180]),
});

const CAM = {
  fx: K([0, 300], [200, 300], [216, 0, E.io], [262, 300, E.io]),
  fy: K([0, -150], [180, -150], [214, -760, E.io], [232, -880, E.io], [262, -620, E.io]),
  fz: K([0, -900], [190, 800], [214, gLaw.Z, E.io]),
  pitch: K([0, 40], [30, 46, E.io], [100, 50], [130, 56, E.io], [180, 52], [214, 4, E.io], [262, 2]),
  yaw: K([0, 0], [40, 6, E.io], [100, -6, E.io], [170, 4, E.io], [214, 0, E.io], [262, -6, E.io]),
  dist: K([0, 2300], [30, 1700, E.io], [70, 1600], [110, 2100, E.io], [140, 1450, E.io], [166, 1500], [182, 1900, E.io], [214, 2700, E.io], [232, 1700, E.io], [262, 1900, E.io]),
  follow: K([0, 0.9], [184, 0.9], [210, 0, E.io], [262, 0]),
  lead: K([0, 120], [100, 150], [140, 60], [184, 300]),
  side: K([0, -120], [100, -200], [140, -300], [184, -100]),
};

export const EXPLORE_LINES: Line[] = [
  { from: 6, to: 84, text: "استكشف: اختر الدولة، وابحث في مكتبتها.", term: ["استكشف"], em: ["الدولة،"] },
  { from: 100, to: 180, text: "اكتب ما تبحث عنه، وتصل إلى النظام مباشرة.", em: ["النظام"] },
  { from: 194, to: 256, text: "وافتح النظام بنصّه الرسمي، مادةً مادة.", em: ["مادةً", "مادة."] },
];

export const EXPLORE_SFX = [
  { f: 22, s: "land", v: 0.6 },
  { f: 50, s: "pop", v: 0.5, r: 0.95 },
  { f: 72, s: "pop", v: 0.6, r: 1.1 },
  { f: 100, s: "pop", v: 0.55, r: 1.2 },
  { f: 104, s: "rise", v: 0.45 },
  ...Array.from({ length: 6 }).map((_, i) => ({ f: 136 + i * 4, s: "tick", v: 0.3, r: 0.95 + (i % 3) * 0.08 })),
  { f: 156, s: "slide", v: 0.4 },
  { f: 182, s: "pop", v: 0.6, r: 1.05 },
  { f: 192, s: "rise", v: 0.55 },
  { f: 245, s: "pop", v: 0.65, r: 1.25 },
];

export function Explore({ t }: { t: number }) {
  const m = exploreMotion.at(t);
  const cam = camRig(t, CAM, m);
  const homeIn = prog(t, 0, 16, E.out) * (1 - prog(t, 186, 200));
  const libIn = prog(t, 96, 124, E.out) * (1 - prog(t, 190, 204));
  const lawIn = prog(t, 190, 214, E.out);
  const typed = prog(t, 134, 156, E.lin);
  const results = prog(t, 154, 164);
  return (
    <>
      <Stage cam={cam} bg={BG}>
        {/* الطريق يمتد خلف الصفحة */}
        <Floor x={0} z={-2600} w={900} d={2000} y={-0.6} style={{ background: "linear-gradient(to top, rgba(233,232,242,1), rgba(233,232,242,0))", opacity: homeIn }} />
        <Panel g={gHome} hinge={90} opacity={homeIn} lift={lerp(-160, 0, homeIn)}>
          <Hot g={gHome} b={SUGG} on={prog(t, 16, 24) * (1 - prog(t, 40, 48))} r={16} />
          <Pop g={gHome} b={bx("home-lib", "segLib")} lift={lerp(0, 26, pulse(t, 46, 60))} glow={pulse(t, 44, 62)} r={14} />
          <Pop g={gHome} b={bx("home-lib", "sa")} lift={lerp(0, 36, prog(t, 70, 78, E.back)) * (1 - prog(t, 96, 110))} glow={prog(t, 70, 78)} r={20} />
          <Pop g={gHome} b={bx("home-lib", "laws")} lift={lerp(0, 30, pulse(t, 98, 116))} glow={pulse(t, 96, 118)} r={18} />
        </Panel>
        <Panel g={gLib} hinge={90} opacity={libIn} lift={lerp(-200, 0, libIn)}>
          <Typer g={gLib} b={[862, 252, 76, 30]} p={typed} />
          <div
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              top: 530 * gLib.k,
              height: 216 * gLib.k,
              background: "#f8f7f3",
              opacity: 1 - results,
            }}
          />
          <Hot g={gLib} b={bx("lib", "input")} on={prog(t, 126, 134) * (1 - prog(t, 158, 166))} r={16} />
          <Pop g={gLib} b={bx("lib", "labor")} lift={lerp(0, 34, prog(t, 178, 186, E.back))} glow={prog(t, 166, 182)} r={18} />
        </Panel>
        <Panel g={gLaw} hinge={lerp(90, 0, lawIn)} opacity={lawIn}>
          <Hot g={gLaw} b={bx("law", "title")} on={prog(t, 214, 222) * (1 - prog(t, 232, 238))} r={14} />
          <Hot g={gLaw} b={[880, 690, 380, 70]} on={prog(t, 222, 230) * (1 - prog(t, 244, 250))} r={14} />
          <Pop g={gLaw} b={bx("law", "ask")} lift={lerp(0, 60, prog(t, 242, 248, E.back))} glow={prog(t, 238, 248)} r={14} />
        </Panel>
        <Meem3D x={m.x} y={m.y} z={m.z} turn={m.turn} pose={m.pose} W={m.W} />
      </Stage>
      <Captions f={t} lines={EXPLORE_LINES} />
    </>
  );
}
