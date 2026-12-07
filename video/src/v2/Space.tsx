import React from "react";
import { C, E, lerp, prog, pulse } from "../lib";
import { Meem3D, Stage, type Cam } from "../World";
import { K, camRig, floorPart, makeMotion, onFloor, type PanelGeo } from "./engine";
import { BG, Captions, Hot, Label3D, Panel, Pop, bx, type Line } from "./Kit";

/* مساحتي: الأقسام كما هي في الموقع، وطلب الخدمة، والملفات البحثية */

export const SPACE_DUR = 140;

const gWs: PanelGeo = { src: "ws", crop: [200, 30, 1040, 680], k: 2.2, X: 0, Z: 0 };
const ROW = (i: number) => [972, 197 + 38 * i, 240, 36];
const row = (i: number) => onFloor(gWs, 1092, 215 + 38 * i);
const req1 = onFloor(gWs, 560, 605);
const folder = floorPart(gWs, "folder");

/** بقية واجهات الجولة حول مساحتي (تظهر حين تبتعد الكاميرا في الختام) */
const AROUND: PanelGeo[] = [
  { src: "home0", crop: [40, 0, 1032, 1043], k: 2.4, X: -3100, Z: 600 },
  { src: "home-svc", crop: [90, 50, 940, 270], k: 2.6, X: 3000, Z: -500 },
  { src: "ask-q", crop: [0, 0, 768, 199], k: 3.2, X: 0, Z: -1900 },
  { src: "lib", crop: [0, 0, 1024, 746], k: 2.4, X: 3000, Z: 1700 },
  { src: "welcome1b", crop: [0, 0, 664, 662], k: 2.5, X: 0, Z: 2250 },
  { src: "prof", crop: [560, 40, 680, 330], k: 2.6, X: -2900, Z: -1700 },
  { src: "home-modes", crop: [90, 492, 940, 136], k: 2.6, X: 3000, Z: -1650 },
];

export const spaceMotion = makeMotion({
  dur: SPACE_DUR + 200,
  W: 240,
  path: [
    [0, 1400, -2200],
    [4, 1400, -2200],
    [24, row(0).x, row(0).z, E.soft],
    [30, row(0).x, row(0).z],
    [72, row(7).x, row(7).z, E.lin],
    [80, row(7).x, row(7).z],
    [96, req1.x, req1.z, E.soft],
    [106, req1.x, req1.z],
    [120, folder.x, folder.z, E.soft],
    [340, folder.x, folder.z],
  ],
  jumps: [
    { f: 4, d: 20, h: 320 },
    { f: 80, d: 16, h: 150 },
    { f: 106, d: 14, h: 130 },
  ],
  turn: K([0, 0], [30, 0], [76, 40, E.io], [100, -30, E.io], [124, 0, E.io]),
});

const CAM = {
  fx: K([0, 500]),
  fy: K([0, -120]),
  fz: K([0, -900]),
  pitch: K([0, 50], [40, 56, E.io], [100, 58], [140, 60]),
  yaw: K([0, -6], [60, 6, E.io], [140, 0, E.io]),
  dist: K([0, 2600], [30, 1800, E.io], [80, 1700], [100, 2000, E.io], [140, 2100]),
  follow: K([0, 0.4], [30, 0.85, E.io]),
  lead: K([0, -100], [80, 100, E.io]),
  side: K([0, -300], [80, -700, E.io], [110, -300, E.io]),
};

export const spaceCam = (t: number): Cam => camRig(Math.min(t, SPACE_DUR), CAM, spaceMotion.at(Math.min(t, SPACE_DUR)));

export const SPACE_LINES: Line[] = [
  { from: 6, to: 78, text: "محادثاتك ونصوصك وإجاباتك وملاحظاتك ومستنداتك، والمختصون الذين تفضّلهم،", em: ["والمختصون"], rate: 3 },
  { from: 84, to: 138, text: "وطلباتك تتابعها، وملفات بحثية تنظّم فيها محفوظاتك.", em: ["وطلباتك", "ملفات", "بحثية"] },
];

export const SPACE_SFX = [
  { f: 24, s: "land", v: 0.6 },
  ...Array.from({ length: 8 }).map((_, i) => ({ f: 32 + i * 5.5, s: "tick", v: 0.3, r: 0.9 + i * 0.04 })).map((e) => ({ ...e, f: Math.round(e.f) })),
  { f: 96, s: "pop", v: 0.55, r: 1.1 },
  { f: 120, s: "pop", v: 0.6, r: 1.25 },
  { f: 124, s: "settle", v: 0.4 },
];

export function SpaceWorld({ t, cam, around = 0, hideMeem = false, bg = BG }: { t: number; cam: Cam; around?: number; hideMeem?: boolean; bg?: string }) {
  const m = spaceMotion.at(t);
  const inn = prog(t, 0, 16, E.out);
  const at = (i: number) => 30 + (i * 42) / 7;
  return (
    <Stage cam={cam} bg={bg}>
      {around > 0 && AROUND.map((g, i) => <Panel key={i} g={g} hinge={90} opacity={around} />)}
      <Panel g={gWs} hinge={90} opacity={inn} lift={lerp(-120, 0, inn)}>
        <Hot g={gWs} b={[1000, 40, 220, 80]} on={prog(t, 10, 18) * (1 - prog(t, 30, 36))} r={14} />
        {Array.from({ length: 8 }).map((_, i) => (
          <Pop key={i} g={gWs} b={ROW(i)} lift={lerp(0, 30, pulse(t, at(i) - 4, at(i) + 10))} glow={pulse(t, at(i) - 4, at(i) + 12)} r={10} />
        ))}
        <Hot g={gWs} b={[330, 580, 560, 50]} on={prog(t, 92, 100) * (1 - prog(t, 112, 118))} r={14} />
        <Pop g={gWs} b={bx("ws", "folder")} lift={lerp(0, 40, prog(t, 118, 126, E.back))} glow={prog(t, 118, 126)} r={10} />
      </Panel>
      {!hideMeem && <Meem3D x={m.x} y={m.y} z={m.z} turn={m.turn} pose={m.pose} W={m.W} />}
    </Stage>
  );
}

export function Space({ t }: { t: number }) {
  return (
    <>
      <SpaceWorld t={t} cam={spaceCam(t)} />
      <Captions f={t} lines={SPACE_LINES} />
    </>
  );
}

/* تمهيد «مساحتي»: الكلمة تقوم أمام الميم، ثم ندخلها */
export const SPACE_INTRO_DUR = 150;
export const spaceIntroMotion = makeMotion({
  dur: SPACE_INTRO_DUR,
  W: 240,
  path: [
    [0, -700, 500],
    [40, 0, 260, E.soft],
    [96, 0, 260],
    [150, 0, -700, E.in],
  ],
  turn: K([0, 160], [40, 180, E.io], [60, 180], [70, 0, E.io], [92, 0], [104, 180, E.io]),
});
const ICAM = {
  fx: K([0, -300], [50, 0, E.io]),
  fy: K([0, -260], [96, -300], [150, -200, E.in]),
  fz: K([0, 0], [96, -200], [150, -900, E.in]),
  pitch: K([0, 12], [96, 10], [150, 30, E.in]),
  yaw: K([0, 8], [60, 0, E.io], [150, 0]),
  dist: K([0, 2600], [50, 2100, E.io], [96, 1900], [150, 700, E.in]),
};
export const SPACE_INTRO_LINES: Line[] = [
  { from: 8, to: 70, text: "ولك في مَوْئِل مساحتك الخاصة: مساحتي.", term: ["مساحتي."] },
  { from: 76, to: 146, text: "تعود إليها متى شئت، فتجد فيها ما يخصّك منظّماً.", em: ["متى", "شئت،", "منظّماً."] },
];
export const SPACE_INTRO_SFX = [
  { f: 14, s: "rise", v: 0.55 },
  { f: 64, s: "whip", v: 0.35 },
  { f: 120, s: "whoosh", v: 0.45 },
];
export function SpaceIntro({ t }: { t: number }) {
  const m = spaceIntroMotion.at(t);
  const cam = camRig(t, ICAM, m);
  return (
    <>
      <Stage cam={cam} bg={BG}>
        <Label3D text="مساحتي" x={0} z={-700} size={260} rise={prog(t, 10, 40, E.back)} />
        <Meem3D x={m.x} y={m.y} z={m.z} turn={m.turn} pose={m.pose} W={m.W} />
      </Stage>
      <div style={{ position: "absolute", inset: 0, background: BG, opacity: prog(t, 134, 150) }} />
      <Captions f={t} lines={SPACE_INTRO_LINES} />
    </>
  );
}
