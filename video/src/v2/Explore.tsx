import React from "react";
import { C, E, lerp, prog, pulse } from "../lib";
import { Floor, Meem3D, Stage } from "../World";
import { K, camRig, floorPart, makeMotion, onFloor, onWall, type PanelGeo } from "./engine";
import { BG, Captions, Hot, Panel, Pop, Typer, bx, type Line } from "./Kit";

/* استكشف: التمهيد ← المكتبة بأقسامها ← السعودية ← البحث ← نظام العمل */

export const EXPLORE_DUR = 462;

const gHome: PanelGeo = { src: "home0", crop: [40, 540, 1032, 440], k: 2.4, X: 0, Z: 0 };
const gLib: PanelGeo = { src: "lib", crop: [0, 0, 1024, 746], k: 2.4, X: 0, Z: 1790 };
const gLaw: PanelGeo = { src: "law", crop: [170, 60, 1100, 700], k: 2.0, X: 0, Z: 620 };

const seg = floorPart(gHome, "segLib");
const near = onFloor(gHome, 560, 640);
const mid = onFloor(gHome, 556, 900);
const sa = floorPart(gHome, "sa");
const laws = floorPart(gHome, "laws");
const inp = onFloor(gLib, 700, 300);
const labor = floorPart(gLib, "labor");
const ask = onWall(gLaw, 1157, 440);

export const exploreMotion = makeMotion({
  dur: EXPLORE_DUR,
  W: 250,
  path: [
    [0, 0, 900],
    [4, 0, 900],
    [22, near.x, near.z, E.soft],
    [60, near.x, near.z],
    [76, seg.x, seg.z, E.soft],
    [150, seg.x, seg.z],
    [168, sa.x, sa.z, E.soft],
    [200, sa.x, sa.z],
    [232, mid.x, mid.z, E.soft],
    [284, mid.x, mid.z],
    [300, laws.x, laws.z, E.soft],
    [306, laws.x, laws.z],
    [332, inp.x, inp.z, E.soft],
    [366, inp.x, inp.z],
    [382, labor.x, labor.z, E.soft],
    [400, labor.x, labor.z],
    [434, ask.x - 40, gLaw.Z + 90, E.soft],
    [436, ask.x - 40, gLaw.Z + 90],
    [452, ask.x, gLaw.Z + 70, E.soft],
    [462, ask.x, gLaw.Z + 70],
  ],
  jumps: [
    { f: 4, d: 18, h: 260 },
    { f: 60, d: 16, h: 120 },
    { f: 150, d: 18, h: 130 },
    { f: 284, d: 16, h: 140 },
    { f: 366, d: 16, h: 150 },
    { f: 436, d: 18, h: 640 },
  ],
  turn: K([0, 0], [22, 0], [40, -12, E.io], [150, -12], [162, 14, E.io], [200, 14], [226, 0, E.io], [300, 0], [386, 0], [404, 180, E.io], [462, 180]),
});

const CAM = {
  fx: K([0, 0], [150, 120, E.io], [300, 200, E.io], [400, 300, E.io], [416, 0, E.io], [462, 300, E.io]),
  fy: K([0, -150], [380, -150], [414, -760, E.io], [432, -880, E.io], [462, -620, E.io]),
  fz: K([0, -900], [390, 800], [414, gLaw.Z, E.io]),
  pitch: K([0, 40], [30, 48, E.io], [200, 50], [240, 56, E.io], [300, 52], [330, 56, E.io], [380, 52], [414, 4, E.io], [462, 2]),
  yaw: K([0, 0], [60, 6, E.io], [170, -6, E.io], [240, 0, E.io], [300, -6, E.io], [370, 4, E.io], [414, 0, E.io], [462, -6, E.io]),
  dist: K([0, 2400], [30, 1800, E.io], [150, 1650], [200, 1750, E.io], [236, 1900, E.io], [284, 1850], [310, 2100, E.io], [340, 1450, E.io], [366, 1500], [382, 1900, E.io], [414, 2700, E.io], [432, 1700, E.io], [462, 1900, E.io]),
  follow: K([0, 0.9], [384, 0.9], [410, 0, E.io], [462, 0]),
  lead: K([0, 120], [300, 150], [340, 60], [384, 300]),
  side: K([0, -120], [300, -200], [340, -300], [384, -100]),
};

export const EXPLORE_LINES: Line[] = [
  { from: 6, to: 70, text: "وإن أردت التوسع في المعرفة القانونية، استكشف", term: ["استكشف"] },
  { from: 78, to: 146, text: "الأنظمة والتشريعات والمصادر القانونية لدول الخليج،", em: ["الأنظمة", "والتشريعات"] },
  { from: 154, to: 220, text: "من وجهة واحدة، وبحسب الدولة التي تختارها.", em: ["الدولة"] },
  { from: 228, to: 296, text: "لكل دولة مكتبتها، وأقسام أخرى تُضاف قريباً.", em: ["مكتبتها،", "قريباً."] },
  { from: 304, to: 380, text: "ابحث فيها، وتصل إلى النظام مباشرة.", em: ["النظام"] },
  { from: 394, to: 456, text: "وافتح النظام بنصّه الرسمي، مادةً مادة.", em: ["مادةً", "مادة."] },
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
  const homeIn = prog(t, 0, 16, E.out) * (1 - prog(t, 386, 400));
  const libIn = prog(t, 296, 324, E.out) * (1 - prog(t, 390, 404));
  const lawIn = prog(t, 390, 414, E.out);
  const typed = prog(t, 334, 356, E.lin);
  const results = prog(t, 354, 364);
  return (
    <>
      <Stage cam={cam} bg={BG}>
        {/* الطريق يمتد خلف الصفحة */}
        <Floor x={0} z={-2600} w={900} d={2000} y={-0.6} style={{ background: "linear-gradient(to top, rgba(233,232,242,1), rgba(233,232,242,0))", opacity: homeIn }} />
        <Panel g={gHome} hinge={90} opacity={homeIn} lift={lerp(-160, 0, homeIn)}>
          <Pop g={gHome} b={bx("home0", "segLib")} lift={lerp(0, 26, pulse(t, 72, 96))} glow={pulse(t, 70, 100)} r={14} />
          <Pop g={gHome} b={bx("home0", "sa")} lift={lerp(0, 36, prog(t, 166, 174, E.back)) * (1 - prog(t, 220, 232))} glow={prog(t, 160, 174) * (1 - prog(t, 220, 232))} r={20} />
          {(["laws", "circ", "rul", "res"] as const).map((k, i) => (
            <Pop key={k} g={gHome} b={bx("home0", k)} lift={lerp(0, i < 2 ? 34 : 18, pulse(t, 230 + i * 12, 262 + i * 12)) + (k === "laws" ? lerp(0, 30, pulse(t, 294, 316)) : 0)} glow={pulse(t, 228 + i * 12, 264 + i * 12) * (i < 2 ? 1 : 0.5) + (k === "laws" ? pulse(t, 290, 318) : 0)} r={18} />
          ))}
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
          <Hot g={gLib} b={bx("lib", "input")} on={prog(t, 326, 334) * (1 - prog(t, 358, 366))} r={16} />
          <Pop g={gLib} b={bx("lib", "labor")} lift={lerp(0, 34, prog(t, 378, 386, E.back))} glow={prog(t, 366, 382)} r={18} />
        </Panel>
        <Panel g={gLaw} hinge={lerp(90, 0, lawIn)} opacity={lawIn}>
          <Hot g={gLaw} b={bx("law", "title")} on={prog(t, 414, 422) * (1 - prog(t, 432, 438))} r={14} />
          <Hot g={gLaw} b={[880, 690, 380, 70]} on={prog(t, 422, 430) * (1 - prog(t, 444, 450))} r={14} />
          <Pop g={gLaw} b={bx("law", "ask")} lift={lerp(0, 60, prog(t, 442, 448, E.back))} glow={prog(t, 438, 448)} r={14} />
        </Panel>
        <Meem3D x={m.x} y={m.y} z={m.z} turn={m.turn} pose={m.pose} W={m.W} />
      </Stage>
      <div style={{ position: "absolute", inset: 0, background: BG, opacity: prog(t, 450, 462) }} />
      <Captions f={t} lines={EXPLORE_LINES} />
    </>
  );
}
