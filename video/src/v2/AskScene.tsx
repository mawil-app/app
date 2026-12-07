import React from "react";
import { C, E, lerp, prog, pulse } from "../lib";
import { Meem3D, Stage } from "../World";
import { K, camRig, floorPart, makeMotion, onFloor, onWall, type PanelGeo } from "./engine";
import { Captions, Hot, Panel, Pop, Typer, bx, type Line } from "./Kit";

/* اسأل موئل: الدولة أولاً ← السؤال ← الإجابة بالمادة ← تحليل مستند ومقارنة تشريعية ← «استعن بمختص» */

export const ASK_DUR = 304;

const gAsk: PanelGeo = { src: "ask-q", crop: [0, 0, 768, 199], k: 3.2, X: 0, Z: 0 };
const gAns: PanelGeo = { src: "page-answer", crop: [140, 130, 1160, 380], k: 2.2, X: 0, Z: -900 };

const country = floorPart(gAsk, "country");
const send = floorPart(gAsk, "send");
const tAn = floorPart(gAsk, "tAn");
const tCmp = floorPart(gAsk, "tCmp");
const menuC = onFloor(gAsk, 619, 313);
const MENU_AT = [499, 178, 240, 271];
const SA_ROW = [503, 226, 232, 34]; // صف «السعودية» في القائمة (بإحداثيات لقطة القائمة)
const assistLink = onWall(gAns, 543, 476);
const SOURCE = [158, 252, 300, 80];
const ASSIST = [500, 462, 100, 30];

export const askMotion = makeMotion({
  dur: ASK_DUR,
  W: 240,
  path: [
    [0, 1300, 420],
    [2, 1300, 420],
    [18, country.x + 60, country.z + 260, E.soft],
    [24, country.x + 60, country.z + 260],
    [36, country.x, country.z, E.soft],
    [74, country.x, country.z],
    [82, 700, -380, E.soft],
    [118, send.x + 160, -380, E.lin],
    [124, send.x + 160, -380],
    [136, send.x, send.z, E.soft],
    [196, send.x, send.z],
    [216, tAn.x - 120, tAn.z + 170, E.soft],
    [220, tAn.x - 120, tAn.z + 170],
    [232, tAn.x, tAn.z, E.soft],
    [244, tAn.x, tAn.z],
    [256, tCmp.x, tCmp.z, E.soft],
    [266, tCmp.x, tCmp.z],
    [288, assistLink.x + 80, gAns.Z + 160, E.soft],
    [290, assistLink.x + 80, gAns.Z + 160],
    [302, assistLink.x, gAns.Z + 60, E.soft],
  ],
  jumps: [
    { f: 2, d: 16, h: 300 },
    { f: 24, d: 12, h: 110 },
    { f: 124, d: 12, h: 120 },
    { f: 220, d: 12, h: 110 },
    { f: 244, d: 12, h: 110 },
    { f: 290, d: 12, h: 150 },
  ],
  turn: K([0, 0], [20, 30, E.io], [74, 30], [84, 90, E.io], [118, 90], [140, 180, E.io], [200, 180], [214, 270, E.io], [246, 270], [268, 180, E.io]),
});

const CAM = {
  fx: K([0, 200], [24, 600], [40, menuC.x, E.io], [72, menuC.x], [100, 0, E.io], [124, 0], [146, 0, E.io], [164, -760, E.io], [190, -760], [204, 0, E.io], [262, 0], [290, assistLink.x, E.io]),
  fy: K([0, -100], [40, -60, E.io], [72, -60], [124, -80], [146, -520, E.io], [164, -520], [190, -520], [204, -80, E.io], [262, -80], [290, -180, E.io]),
  fz: K([0, -320], [40, menuC.z - 40, E.io], [72, menuC.z - 40], [100, -300, E.io], [124, -300], [146, gAns.Z, E.io], [190, gAns.Z], [204, -300, E.io], [262, -300], [290, gAns.Z + 60, E.io]),
  pitch: K([0, 50], [40, 60, E.io], [72, 60], [100, 46, E.io], [124, 44], [146, 6, E.io], [190, 4], [204, 48, E.io], [262, 48], [290, 16, E.io]),
  yaw: K([0, -6], [40, -10, E.io], [72, -8], [100, 6, E.io], [124, 0], [146, 0], [190, -6, E.io], [204, 0, E.io], [262, 6, E.io], [290, 10, E.io], [304, 14]),
  dist: K([0, 2600], [20, 2000, E.soft], [40, 1250, E.io], [72, 1300], [100, 2300, E.io], [124, 2200], [146, 2700, E.io], [164, 1700, E.io], [190, 1600], [204, 2300, E.io], [262, 2300], [290, 1300, E.io], [304, 1150]),
};

export const ASK_LINES: Line[] = [
  { from: 4, to: 70, text: "اسأل موئل: حدّد الدولة أولاً،", term: ["اسأل", "موئل"], em: ["الدولة"] },
  { from: 74, to: 140, text: "فالإجابة تُبنى على أنظمة الدولة التي تختارها.", em: ["أنظمة", "الدولة"] },
  { from: 146, to: 200, text: "وتذكر لك النظام ورقم المادة، لتتحقق بنفسك.", em: ["النظام", "ورقم", "المادة،"] },
  { from: 206, to: 270, text: "وحلّل مستنداتك، وقارن بين الأنظمة.", term: ["وحلّل", "وقارن"] },
];

export const ASK_SFX = [
  { f: 18, s: "land", v: 0.6 },
  { f: 36, s: "pop", v: 0.6, r: 1.1 },
  { f: 38, s: "open", v: 0.55 },
  { f: 56, s: "tick", v: 0.45 },
  { f: 72, s: "slide", v: 0.35 },
  ...Array.from({ length: 16 }).map((_, i) => ({ f: 84 + i * 2.3, s: "tick", v: 0.22, r: 0.9 + (i % 3) * 0.08 })).map((e) => ({ ...e, f: Math.round(e.f) })),
  { f: 136, s: "send", v: 0.6 },
  { f: 140, s: "rise", v: 0.55 },
  { f: 168, s: "scan", v: 0.4 },
  { f: 232, s: "pop", v: 0.55, r: 1.05 },
  { f: 234, s: "link", v: 0.45 },
  { f: 256, s: "pop", v: 0.55, r: 1.2 },
  { f: 302, s: "pop", v: 0.65, r: 1.3 },
];

export function AskScene({ t }: { t: number }) {
  const m = askMotion.at(t);
  const cam = camRig(t, CAM, m);
  const inn = prog(t, 0, 14, E.out);
  const menu = prog(t, 36, 46, E.out) * (1 - prog(t, 72, 80, E.in));
  const typed = prog(t, 84, 120, E.lin);
  const ans = prog(t, 134, 156, E.out);
  const mode = t < 232 ? "ask-q" : t < 256 ? "ask-an" : "ask-cmp";
  return (
    <>
      <Stage cam={cam} bg={C.bg}>
        <Panel g={gAns} hinge={lerp(90, 0, ans)} opacity={ans}>
          <Hot g={gAns} b={SOURCE} on={prog(t, 160, 168) * (1 - prog(t, 192, 200))} r={14} />
          <Hot g={gAns} b={[700, 230, 580, 30]} on={prog(t, 176, 184) * (1 - prog(t, 194, 200))} r={10} />
          <Pop g={gAns} b={ASSIST} lift={lerp(0, 40, prog(t, 296, 304, E.back))} glow={prog(t, 280, 302)} r={10} />
        </Panel>
        <Panel g={{ ...gAsk, src: mode }} opacity={inn} hinge={90} lift={lerp(-40, 0, inn)} radius={40} extra={`scale(${1 + 0.02 * (pulse(t, 232, 240) + pulse(t, 256, 264))})`}>
          {mode === "ask-q" && <Typer g={gAsk} b={[440, 82, 300, 38]} p={typed} />}
          <Pop g={gAsk} b={bx("ask-q", "country")} lift={lerp(0, 34, pulse(t, 34, 48))} glow={prog(t, 30, 38) * (1 - prog(t, 72, 80))} r={12} />
          <Pop g={gAsk} src="ask-picker" b={MENU_AT.map((v, i) => (i < 2 ? v - 6 : v))} at={MENU_AT} lift={90} open={menu} r={16} />
          {menu > 0.9 && <Pop g={gAsk} src="ask-picker" b={SA_ROW.map((v, i) => (i < 2 ? v - 6 : v))} at={SA_ROW} lift={lerp(90, 120, pulse(t, 50, 70))} glow={pulse(t, 48, 72)} r={10} />}
          <Pop g={gAsk} b={bx("ask-q", "send")} lift={lerp(0, 40, pulse(t, 132, 146))} glow={pulse(t, 128, 150)} r={14} />
          <Pop g={gAsk} src={mode} b={bx("ask-q", "tAn")} lift={lerp(0, 34, prog(t, 228, 236, E.back) * (1 - prog(t, 250, 258)))} glow={prog(t, 228, 236) * (1 - prog(t, 250, 258))} r={14} />
          <Pop g={gAsk} src={mode} b={bx("ask-q", "tCmp")} lift={lerp(0, 34, prog(t, 254, 262, E.back))} glow={prog(t, 254, 262)} r={14} />
          {mode === "ask-an" && <Hot g={gAsk} b={[355, 126, 155, 34]} on={prog(t, 236, 242) * (1 - prog(t, 254, 258))} r={10} />}
        </Panel>
        <Meem3D x={m.x} y={m.y} z={m.z} turn={m.turn} pose={m.pose} W={m.W} />
      </Stage>
      <Captions f={t} lines={ASK_LINES} />
    </>
  );
}
