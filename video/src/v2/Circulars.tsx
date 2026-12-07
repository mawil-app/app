import React from "react";
import { E, lerp, prog, pulse } from "../lib";
import { Meem3D, Stage } from "../World";
import { K, camRig, floorPart, makeMotion, onFloor, onWall, type PanelGeo } from "./engine";
import { BG, Captions, Hot, Panel, Pop, bx, type Line } from "./Kit";

/* ───────── بداية الطريق الأول: خانة البحث كما في الصفحة الرئيسية ───────── */

export const SEARCH_DUR = 130;
const gTop: PanelGeo = { src: "home0", crop: [40, 0, 1032, 530], k: 2.4, X: 0, Z: 0 };
const arch = floorPart(gTop, "arch");

export const searchMotion = makeMotion({
  dur: SEARCH_DUR,
  W: 240,
  path: [
    [0, 260, 620],
    [30, 0, 60, E.soft],
    [84, 0, 60],
    [100, arch.x, arch.z, E.soft],
    [130, arch.x, arch.z],
  ],
  jumps: [{ f: 84, d: 16, h: 220 }],
  turn: K([0, 200], [30, 180, E.io], [40, 180], [52, 0, E.io], [74, 0], [84, 180, E.io]),
});

const SCAM = {
  fx: K([0, 0]),
  fy: K([0, -160], [80, -140], [130, -60, E.io]),
  fz: K([0, -560], [70, -460, E.io], [100, -420], [130, arch.z, E.in]),
  pitch: K([0, 26], [70, 34, E.io], [100, 46, E.io], [130, 80, E.in]),
  yaw: K([0, 0]),
  dist: K([0, 2500], [70, 2100, E.io], [100, 1600, E.io], [130, 500, E.in]),
};

export const SEARCH_LINES: Line[] = [
  { from: 4, to: 56, text: "هذه الصفحة الرئيسية في مَوْئِل،", em: ["الرئيسية"] },
  { from: 62, to: 122, text: "وأول ما تراه فيها: خانة البحث.", em: ["خانة", "البحث."] },
];
export const SEARCH_SFX = [
  { f: 30, s: "land", v: 0.5 },
  { f: 100, s: "pop", v: 0.6, r: 1.1 },
  { f: 112, s: "whoosh", v: 0.45 },
];

export function SearchIntro({ t }: { t: number }) {
  const m = searchMotion.at(t);
  const cam = camRig(t, SCAM, m);
  const inn = prog(t, 0, 14, E.out);
  return (
    <>
      <Stage cam={cam} bg={BG}>
        <Panel g={gTop} hinge={90} opacity={inn} lift={lerp(-80, 0, inn)}>
          <Hot g={gTop} b={bx("home0", "search")} on={prog(t, 62, 72) * (1 - prog(t, 96, 102))} r={10} />
          <Pop g={gTop} b={bx("home0", "arch")} lift={lerp(0, 50, prog(t, 98, 106, E.back))} glow={prog(t, 66, 100)} r={60} />
        </Panel>
        <Meem3D x={m.x} y={m.y} z={m.z} turn={m.turn} pose={m.pose} W={m.W} />
      </Stage>
      <div style={{ position: "absolute", inset: 0, background: BG, opacity: prog(t, 118, 130) }} />
      <Captions f={t} lines={SEARCH_LINES} />
    </>
  );
}

/* ───────── المكتبة ← القرارات والتعاميم (جريدة أم القرى) ← قرار منشور ───────── */

export const CIRC_DUR = 214;

const gGz: PanelGeo = { src: "gz", crop: [200, 120, 1040, 620], k: 2.2, X: 0, Z: 1364 };
const gDoc: PanelGeo = { src: "gzdoc", crop: [180, 40, 1080, 560], k: 2.0, X: 0, Z: 430 };

const item1 = floorPart(gGz, "item1");
const src = onWall(gDoc, 876, 403);
const FACTS = [440, 258, 700, 104];

export const circMotion = makeMotion({
  dur: CIRC_DUR,
  W: 240,
  path: [
    [0, -260, 1500],
    [4, -260, 1500],
    [24, -260, 640, E.soft],
    [110, -260, 640],
    [126, item1.x, item1.z, E.soft],
    [146, item1.x, item1.z],
    [176, src.x + 60, gDoc.Z + 110, E.soft],
    [180, src.x + 60, gDoc.Z + 110],
    [196, src.x, gDoc.Z + 80, E.soft],
    [214, src.x, gDoc.Z + 80],
  ],
  jumps: [
    { f: 4, d: 18, h: 260 },
    { f: 110, d: 16, h: 150 },
    { f: 180, d: 18, h: 380 },
  ],
  turn: K([0, 180], [24, 180], [40, 200, E.io], [110, 200], [124, 180, E.io], [140, 180]),
});

const CAM = {
  fx: K([0, 0], [140, 0], [176, src.x, E.io]),
  fy: K([0, -140], [126, -140], [152, -640, E.io], [170, -800, E.io], [190, -520, E.io]),
  fz: K([0, 600], [126, 600], [152, gDoc.Z, E.io]),
  pitch: K([0, 50], [60, 54, E.io], [126, 52], [152, 4, E.io], [214, 3]),
  yaw: K([0, -6], [80, 6, E.io], [152, 0, E.io], [214, -8, E.io]),
  dist: K([0, 2200], [30, 1800, E.io], [126, 1750], [152, 2500, E.io], [172, 1700, E.io], [190, 1500, E.io], [214, 1450]),
  follow: K([0, 0.9], [126, 0.9], [152, 0, E.io]),
  lead: K([0, 60]),
  side: K([0, -100]),
};

export const CIRC_LINES: Line[] = [
  { from: 6, to: 64, text: "وفي المكتبة أيضاً: القرارات والتعاميم،", em: ["القرارات", "والتعاميم،"] },
  { from: 70, to: 140, text: "كما تُنشر في جريدة أم القرى، وتُحدَّث تلقائياً.", em: ["أم", "القرى،", "تلقائياً."] },
  { from: 148, to: 212, text: "تفتح القرار، وترجع إلى مصدره الرسمي.", em: ["مصدره", "الرسمي."] },
];

export const CIRC_SFX = [
  { f: 4, s: "rise", v: 0.5 },
  { f: 24, s: "land", v: 0.55 },
  { f: 80, s: "scan", v: 0.35 },
  { f: 126, s: "pop", v: 0.6, r: 1.05 },
  { f: 136, s: "rise", v: 0.55 },
  { f: 189, s: "pop", v: 0.6, r: 1.25 },
  { f: 192, s: "link", v: 0.45 },
];

export function Circulars({ t }: { t: number }) {
  const m = circMotion.at(t);
  const cam = camRig(t, CAM, m);
  const gzIn = prog(t, 0, 24, E.out) * (1 - prog(t, 132, 148));
  const docIn = prog(t, 134, 158, E.out);
  return (
    <>
      <Stage cam={cam} bg={BG}>
        <Panel g={gGz} hinge={90} opacity={gzIn} lift={lerp(-200, 0, gzIn)}>
          <Hot g={gGz} b={bx("gz", "title")} on={prog(t, 20, 28) * (1 - prog(t, 60, 66))} r={12} />
          <Hot g={gGz} b={bx("gz", "note")} on={prog(t, 70, 78) * (1 - prog(t, 112, 118))} r={10} />
          <Pop g={gGz} b={bx("gz", "item1")} lift={lerp(0, 36, prog(t, 122, 130, E.back))} glow={prog(t, 108, 126)} r={18} />
        </Panel>
        <Panel g={gDoc} hinge={lerp(90, 0, docIn)} opacity={docIn}>
          <Hot g={gDoc} b={bx("gzdoc", "title")} on={prog(t, 158, 166) * (1 - prog(t, 172, 176))} r={12} />
          <Hot g={gDoc} b={FACTS} on={prog(t, 170, 176) * (1 - prog(t, 186, 192))} r={12} />
          <Pop g={gDoc} b={bx("gzdoc", "src")} lift={lerp(0, 56, prog(t, 186, 194, E.back))} glow={prog(t, 182, 192)} r={12} />
        </Panel>
        <Meem3D x={m.x} y={m.y} z={m.z} turn={m.turn} pose={m.pose} W={m.W} />
      </Stage>
      <div style={{ position: "absolute", inset: 0, background: BG, opacity: prog(t, 204, 214) }} />
      <Captions f={t} lines={CIRC_LINES} />
    </>
  );
}
