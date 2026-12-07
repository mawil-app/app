import React from "react";
import { E, lerp, prog, pulse } from "../lib";
import { Meem3D, Stage } from "../World";
import { K, camRig, floorPart, makeMotion, onFloor, onWall, type PanelGeo } from "./engine";
import { BG, Captions, Hot, Panel, Pop, bx, type Line } from "./Kit";

/* ───────── بداية الطريق الأول: خانة البحث كما في الصفحة الرئيسية ───────── */

export const SEARCH_DUR = 66;
const gTop: PanelGeo = { src: "home0", crop: [40, 0, 1032, 530], k: 2.4, X: 0, Z: 0 };
const arch = floorPart(gTop, "arch");

export const searchMotion = makeMotion({
  dur: SEARCH_DUR,
  W: 240,
  path: [
    [0, 260, 620],
    [26, 0, 60, E.soft],
    [30, 0, 60],
    [46, arch.x, arch.z, E.soft],
    [66, arch.x, arch.z],
  ],
  jumps: [{ f: 30, d: 16, h: 220 }],
  turn: K([0, 200], [26, 180, E.io]),
});

const SCAM = {
  fx: K([0, 0]),
  fy: K([0, -140], [66, -60, E.io]),
  fz: K([0, -380], [46, -420], [66, arch.z, E.in]),
  pitch: K([0, 30], [40, 46, E.io], [66, 80, E.in]),
  yaw: K([0, 0]),
  dist: K([0, 2200], [40, 1600, E.io], [66, 500, E.in]),
};

export const SEARCH_LINES: Line[] = [{ from: 4, to: 60, text: "تبدأ من خانة البحث: اسأل موئل.", term: ["اسأل", "موئل"] }];
export const SEARCH_SFX = [
  { f: 46, s: "pop", v: 0.6, r: 1.1 },
  { f: 52, s: "whoosh", v: 0.45 },
];

export function SearchIntro({ t }: { t: number }) {
  const m = searchMotion.at(t);
  const cam = camRig(t, SCAM, m);
  const inn = prog(t, 0, 14, E.out);
  return (
    <>
      <Stage cam={cam} bg={BG}>
        <Panel g={gTop} hinge={90} opacity={inn} lift={lerp(-80, 0, inn)}>
          <Hot g={gTop} b={bx("home0", "search")} on={prog(t, 10, 18) * (1 - prog(t, 40, 46))} r={10} />
          <Pop g={gTop} b={bx("home0", "arch")} lift={lerp(0, 50, prog(t, 44, 52, E.back))} glow={prog(t, 36, 48)} r={60} />
        </Panel>
        <Meem3D x={m.x} y={m.y} z={m.z} turn={m.turn} pose={m.pose} W={m.W} />
      </Stage>
      <div style={{ position: "absolute", inset: 0, background: BG, opacity: prog(t, 56, 66) }} />
      <Captions f={t} lines={SEARCH_LINES} />
    </>
  );
}

/* ───────── المكتبة ← القرارات والتعاميم (جريدة أم القرى) ← قرار منشور ───────── */

export const CIRC_DUR = 244;

const gSec: PanelGeo = { src: "home0", crop: [40, 540, 1032, 340], k: 2.4, X: 0, Z: 0 };
const gGz: PanelGeo = { src: "gz", crop: [200, 120, 1040, 620], k: 2.2, X: 0, Z: 1364 };
const gDoc: PanelGeo = { src: "gzdoc", crop: [180, 40, 1080, 560], k: 2.0, X: 0, Z: 430 };

const seg = floorPart(gSec, "segLib");
const sa = floorPart(gSec, "sa");
const circ = floorPart(gSec, "circ");
const item1 = floorPart(gGz, "item1");
const src = onWall(gDoc, 876, 403);
const FACTS = [440, 258, 700, 104];

export const circMotion = makeMotion({
  dur: CIRC_DUR,
  W: 240,
  path: [
    [0, 300, -1300],
    [2, 300, -1300],
    [20, seg.x, seg.z, E.soft],
    [34, seg.x, seg.z],
    [48, sa.x, sa.z, E.soft],
    [60, sa.x, sa.z],
    [78, circ.x, circ.z, E.soft],
    [92, circ.x, circ.z],
    [126, -260, 640, E.soft],
    [130, -260, 640],
    [146, item1.x, item1.z, E.soft],
    [168, item1.x, item1.z],
    [200, src.x + 60, gDoc.Z + 110, E.soft],
    [204, src.x + 60, gDoc.Z + 110],
    [222, src.x, gDoc.Z + 80, E.soft],
    [244, src.x, gDoc.Z + 80],
  ],
  jumps: [
    { f: 2, d: 18, h: 280 },
    { f: 34, d: 14, h: 120 },
    { f: 60, d: 18, h: 220 },
    { f: 130, d: 16, h: 150 },
    { f: 204, d: 18, h: 380 },
  ],
  turn: K([0, 0], [34, 20, E.io], [60, -20, E.io], [92, 0, E.io], [150, 0], [166, 180, E.io]),
});

const CAM = {
  fx: K([0, 0], [160, 0], [180, 0], [204, src.x, E.io]),
  fy: K([0, -140], [150, -140], [176, -640, E.io], [196, -800, E.io], [214, -520, E.io]),
  fz: K([0, 0], [150, 600], [176, gDoc.Z, E.io]),
  pitch: K([0, 44], [80, 46], [110, 52, E.io], [150, 50], [176, 4, E.io], [244, 3]),
  yaw: K([0, -4], [50, 6, E.io], [100, -4, E.io], [176, 0, E.io], [244, -8, E.io]),
  dist: K([0, 1900], [30, 1700, E.io], [80, 1800], [110, 2100, E.io], [146, 1800], [176, 2500, E.io], [196, 1700, E.io], [214, 1500, E.io], [244, 1450]),
  follow: K([0, 0.9], [150, 0.9], [176, 0, E.io]),
  lead: K([0, 80], [90, 100], [110, -260, E.io], [146, 60, E.io]),
  side: K([0, -100]),
};

export const CIRC_LINES: Line[] = [
  { from: 6, to: 78, text: "وفي المكتبة: القرارات والتعاميم،", em: ["القرارات", "والتعاميم،"] },
  { from: 84, to: 150, text: "كما تُنشر في جريدة أم القرى، وتُحدَّث تلقائياً.", em: ["أم", "القرى،", "تلقائياً."] },
  { from: 160, to: 238, text: "تفتح القرار، وترجع إلى مصدره الرسمي.", em: ["مصدره", "الرسمي."] },
];

export const CIRC_SFX = [
  { f: 20, s: "land", v: 0.55 },
  { f: 24, s: "pop", v: 0.45, r: 0.95 },
  { f: 48, s: "pop", v: 0.55, r: 1.1 },
  { f: 78, s: "pop", v: 0.6, r: 1.2 },
  { f: 82, s: "rise", v: 0.5 },
  { f: 104, s: "scan", v: 0.35 },
  { f: 146, s: "pop", v: 0.6, r: 1.05 },
  { f: 156, s: "rise", v: 0.55 },
  { f: 213, s: "pop", v: 0.6, r: 1.25 },
  { f: 216, s: "link", v: 0.45 },
];

export function Circulars({ t }: { t: number }) {
  const m = circMotion.at(t);
  const cam = camRig(t, CAM, m);
  const secIn = prog(t, 0, 14, E.out) * (1 - prog(t, 150, 166));
  const gzIn = prog(t, 80, 104, E.out) * (1 - prog(t, 152, 168));
  const docIn = prog(t, 154, 178, E.out);
  return (
    <>
      <Stage cam={cam} bg={BG}>
        <Panel g={gSec} hinge={90} opacity={secIn} lift={lerp(-120, 0, secIn)}>
          <Pop g={gSec} b={bx("home0", "segLib")} lift={lerp(0, 26, pulse(t, 18, 34))} glow={pulse(t, 16, 36)} r={14} />
          <Pop g={gSec} b={bx("home0", "sa")} lift={lerp(0, 36, prog(t, 46, 54, E.back)) * (1 - prog(t, 140, 150))} glow={prog(t, 46, 54)} r={20} />
          <Pop g={gSec} b={bx("home0", "circ")} lift={lerp(0, 40, prog(t, 76, 84, E.back))} glow={prog(t, 66, 82)} r={18} />
        </Panel>
        <Panel g={gGz} hinge={90} opacity={gzIn} lift={lerp(-200, 0, gzIn)}>
          <Hot g={gGz} b={bx("gz", "title")} on={prog(t, 100, 108) * (1 - prog(t, 116, 122))} r={12} />
          <Hot g={gGz} b={bx("gz", "note")} on={prog(t, 112, 120) * (1 - prog(t, 136, 142))} r={10} />
          <Pop g={gGz} b={bx("gz", "item1")} lift={lerp(0, 36, prog(t, 142, 150, E.back))} glow={prog(t, 128, 146)} r={18} />
        </Panel>
        <Panel g={gDoc} hinge={lerp(90, 0, docIn)} opacity={docIn}>
          <Hot g={gDoc} b={bx("gzdoc", "title")} on={prog(t, 180, 188) * (1 - prog(t, 196, 200))} r={12} />
          <Hot g={gDoc} b={FACTS} on={prog(t, 194, 200) * (1 - prog(t, 210, 216))} r={12} />
          <Pop g={gDoc} b={bx("gzdoc", "ask")} lift={lerp(0, 20, prog(t, 200, 210))} glow={prog(t, 200, 210) * 0.5} r={12} />
          <Pop g={gDoc} b={bx("gzdoc", "src")} lift={lerp(0, 56, prog(t, 210, 218, E.back))} glow={prog(t, 206, 216)} r={12} />
        </Panel>
        <Meem3D x={m.x} y={m.y} z={m.z} turn={m.turn} pose={m.pose} W={m.W} />
      </Stage>
      <Captions f={t} lines={CIRC_LINES} />
    </>
  );
}

void onFloor;
