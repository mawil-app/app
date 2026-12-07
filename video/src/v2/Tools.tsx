import React from "react";
import { E, lerp, prog, pulse } from "../lib";
import { Meem3D, Stage } from "../World";
import { K, camRig, floorPart, makeMotion, type PanelGeo } from "./engine";
import { BG, Captions, Hot, Panel, Pop, Typer, bx, type Line } from "./Kit";

/* الأدوات الذكية في «اسأل موئل»: تحليل مستند (الميم يُسقط الملف في الخانة) ← مقارنة تشريعية */

export const TOOLS_DUR = 270;

const gAsk: PanelGeo = { src: "ask-q", crop: [0, 0, 768, 199], k: 3.2, X: 0, Z: 0 };
const tAn = floorPart(gAsk, "tAn");
const tCmp = floorPart(gAsk, "tCmp");
const CHIP = [355, 118, 155, 40]; // «عقد عمل.pdf» في لقطة تحليل مستند
const HINT_AN = [20, 118, 330, 30];
const HINT_CMP = [20, 118, 330, 30];
const PH_CMP = [420, 70, 330, 44];

export const toolsMotion = makeMotion({
  dur: TOOLS_DUR,
  W: 240,
  path: [
    [0, -900, 520],
    [4, -900, 520],
    [30, tAn.x - 160, tAn.z + 220, E.soft],
    [60, tAn.x - 160, tAn.z + 220],
    [74, tAn.x, tAn.z, E.soft],
    [96, tAn.x, tAn.z],
    [112, 120, 360, E.soft],
    [118, 120, 360],
    [176, 120, 360],
    [196, tCmp.x, tCmp.z, E.soft],
    [270, tCmp.x, tCmp.z],
  ],
  jumps: [
    { f: 4, d: 18, h: 260 },
    { f: 60, d: 14, h: 120 },
    { f: 176, d: 18, h: 130 },
  ],
  turn: K([0, 0], [24, 30, E.io], [60, 180, E.io], [96, 180], [112, 160, E.io], [176, 160], [190, 200, E.io], [270, 180]),
});

const CAM = {
  fx: K([0, -200], [60, 0, E.io], [270, 0]),
  fy: K([0, -100], [270, -80]),
  fz: K([0, -260], [120, -200, E.io], [270, -240]),
  pitch: K([0, 46], [60, 52, E.io], [120, 56, E.io], [170, 54], [210, 50, E.io], [270, 52]),
  yaw: K([0, -6], [80, 4, E.io], [170, -4, E.io], [270, 6, E.io]),
  dist: K([0, 2600], [40, 2100, E.io], [120, 1700, E.io], [170, 1900, E.io], [210, 1700, E.io], [270, 1650]),
};

export const TOOLS_LINES: Line[] = [
  { from: 4, to: 58, text: "وفي اسأل مَوْئِل أدوات تعمل على نصوصك أيضاً:", term: ["اسأل", "مَوْئِل"] },
  { from: 66, to: 168, text: "تحليل مستند: أرفق عقداً أو حكماً أو خطاباً، واحصل على قراءة نظامية له.", term: ["تحليل", "مستند:"] },
  { from: 176, to: 266, text: "ومقارنة تشريعية: بين نظامين، أو بين نص قديم وجديد، أو بين حكمين.", term: ["ومقارنة", "تشريعية:"] },
];

export const TOOLS_SFX = [
  { f: 30, s: "land", v: 0.55 },
  { f: 74, s: "pop", v: 0.55, r: 1.05 },
  { f: 76, s: "link", v: 0.4 },
  { f: 100, s: "whoosh", v: 0.4 },
  { f: 128, s: "land", v: 0.5 },
  { f: 132, s: "pop", v: 0.5, r: 1.2 },
  { f: 196, s: "pop", v: 0.55, r: 1.2 },
  { f: 214, s: "slide", v: 0.4 },
  { f: 226, s: "slide", v: 0.4, r: 1.1 },
];

/** ورقة مستند تطير وتسقط في الخانة */
function Paper({ g, at, lift, rot, o }: { g: PanelGeo; at: number[]; lift: number; rot: number; o: number }) {
  if (o <= 0) return null;
  const w = 120 * g.k * 0.5;
  const h = 150 * g.k * 0.5;
  return (
    <div
      style={{
        position: "absolute",
        left: (at[0] - g.crop[0]) * g.k - w / 2,
        top: (at[1] - g.crop[1]) * g.k - h / 2,
        width: w,
        height: h,
        transform: `translateZ(${lift}px) rotateZ(${rot}deg)`,
        background: "#fff",
        borderRadius: 14,
        boxShadow: `0 ${20 + lift * 0.2}px ${40 + lift * 0.3}px rgba(30,38,72,.25)`,
        opacity: o,
        padding: 26,
        boxSizing: "border-box",
      }}
    >
      <div style={{ height: 18, width: "55%", marginInlineStart: "auto", background: "#3E5088", borderRadius: 6, opacity: 0.8 }} />
      {[1, 0.9, 1, 0.75, 1, 0.85, 0.6].map((x, i) => (
        <div key={i} style={{ height: 10, width: `${x * 100}%`, marginTop: 16, marginInlineStart: "auto", background: "#cfcbe0", borderRadius: 5 }} />
      ))}
    </div>
  );
}

/** نصّان يقتربان ويتقابلان */
function Pair({ g, p }: { g: PanelGeo; p: number }) {
  if (p <= 0) return null;
  const c = [384, 40];
  return (
    <>
      {[-1, 1].map((s) => (
        <div
          key={s}
          style={{
            position: "absolute",
            left: (c[0] - g.crop[0]) * g.k - 90 + s * lerp(520, 150, p),
            top: (c[1] - g.crop[1]) * g.k - 120,
            width: 180,
            height: 230,
            transform: `translateZ(${lerp(320, 220, p)}px) rotateX(-60deg) rotateY(${-s * lerp(30, 8, p)}deg)`,
            background: "#fff",
            borderRadius: 14,
            boxShadow: "0 24px 50px rgba(30,38,72,.22)",
            border: `3px solid ${s < 0 ? "#3E5088" : "#A397BF"}`,
            padding: 20,
            boxSizing: "border-box",
            opacity: Math.min(1, p * 3),
          }}
        >
          {[1, 0.8, 1, 0.65, 0.9, 0.7].map((x, i) => (
            <div key={i} style={{ height: 9, width: `${x * 100}%`, marginTop: 14, marginInlineStart: "auto", background: i === 2 ? (s < 0 ? "#3E5088" : "#A397BF") : "#d6d2e6", borderRadius: 5 }} />
          ))}
        </div>
      ))}
    </>
  );
}

export function Tools({ t }: { t: number }) {
  const m = toolsMotion.at(t);
  const cam = camRig(t, CAM, m);
  const inn = prog(t, 0, 14, E.out);
  const mode = t < 76 ? "ask-q" : t < 198 ? "ask-an" : "ask-cmp";
  const fall = prog(t, 100, 128, E.in);
  const chip = prog(t, 126, 134, E.out);
  return (
    <>
      <Stage cam={cam} bg={BG}>
        <Panel g={{ ...gAsk, src: mode }} opacity={inn} hinge={90} lift={lerp(-40, 0, inn)} radius={40} extra={`scale(${1 + 0.02 * (pulse(t, 74, 82) + pulse(t, 196, 204) + pulse(t, 128, 136))})`}>
          <Pop g={gAsk} src="ask-q" b={bx("ask-q", "tAn")} lift={lerp(0, 34, prog(t, 70, 78, E.back) * (1 - prog(t, 170, 180)))} glow={prog(t, 66, 78) * (1 - prog(t, 170, 180))} r={14} />
          <Pop g={gAsk} src={mode} b={bx("ask-q", "tCmp")} lift={lerp(0, 34, prog(t, 192, 200, E.back))} glow={prog(t, 186, 200)} r={14} />
          {mode === "ask-an" && <Typer g={gAsk} b={CHIP} p={chip} />}
          {mode === "ask-an" && <Hot g={gAsk} b={CHIP} on={prog(t, 132, 140) * (1 - prog(t, 160, 168))} r={12} />}
          {mode === "ask-an" && <Hot g={gAsk} b={HINT_AN} on={prog(t, 140, 148) * (1 - prog(t, 166, 172))} r={10} />}
          <Paper g={gAsk} at={[lerp(380, 432, fall), lerp(-40, 138, fall)]} lift={lerp(620, 10, fall)} rot={lerp(-18, 0, fall)} o={prog(t, 96, 106) * (1 - prog(t, 126, 132))} />
          {mode === "ask-cmp" && <Hot g={gAsk} b={PH_CMP} on={prog(t, 206, 214) * (1 - prog(t, 236, 242))} r={10} />}
          {mode === "ask-cmp" && <Hot g={gAsk} b={HINT_CMP} on={prog(t, 238, 246)} r={10} />}
          <Pair g={gAsk} p={prog(t, 210, 240, E.out)} />
        </Panel>
        <Meem3D x={m.x} y={m.y} z={m.z} turn={m.turn} pose={m.pose} W={m.W} />
      </Stage>
      <div style={{ position: "absolute", inset: 0, background: BG, opacity: prog(t, 258, 270) }} />
      <Captions f={t} lines={TOOLS_LINES} />
    </>
  );
}
