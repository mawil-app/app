import React from "react";
import { E, lerp, prog, pulse } from "../lib";
import { Meem3D, Stage } from "../World";
import { K, camRig, makeMotion, onWall, type PanelGeo } from "./engine";
import { BG, Captions, Hot, Panel, Pop, bx, type Line } from "./Kit";

/* موئل للمختصين: الميم يلتفت إلى المشاهد ← صفحة «انضم إلى موئل كمختص» */

export const PRO_DUR = 330;

const gJoin: PanelGeo = { src: "join", crop: [20, 50, 1010, 560], k: 2.1, X: 0, Z: -420 };
const PERK = (i: number) => [545, 245 + i * 100, 468, 84];
const radio = onWall(gJoin, 262, 180);

export const proMotion = makeMotion({
  dur: PRO_DUR,
  W: 260,
  path: [
    [0, 0, 260],
    [150, 0, 260],
    [176, radio.x + 120, gJoin.Z + 200, E.soft],
    [236, radio.x + 120, gJoin.Z + 200],
    [252, radio.x, gJoin.Z + 80, E.soft],
    [330, radio.x, gJoin.Z + 80],
  ],
  jumps: [{ f: 236, d: 16, h: 420 }],
  turn: K([0, 90], [16, 0, E.io], [140, 0], [156, 180, E.io], [330, 180]),
});

const CAM = {
  fx: K([0, 0], [120, 0], [160, 0, E.io], [230, radio.x * 0.5, E.io], [330, radio.x * 0.4]),
  fy: K([0, -150], [60, -170], [120, -470, E.io], [230, -470], [260, -480, E.io]),
  fz: K([0, 240], [60, 240], [120, gJoin.Z, E.io]),
  pitch: K([0, 8], [60, 6], [120, 4, E.io], [330, 3]),
  yaw: K([0, 0], [60, 0], [120, -4, E.io], [230, 4, E.io], [330, 8, E.io]),
  dist: K([0, 1100], [60, 950, E.io], [120, 2700, E.io], [230, 2650], [262, 1900, E.io], [330, 1850]),
};

export const PRO_LINES: Line[] = [
  { from: 8, to: 74, text: "وإن كنت مختصاً، فلك في مَوْئِل مساحة أيضاً.", em: ["مختصاً،", "مساحة"] },
  { from: 82, to: 152, text: "قدّم خدماتك، وأبرز خبراتك،", em: ["قدّم", "وأبرز"] },
  { from: 158, to: 232, text: "ووسّع نطاق وصولك إلى المستفيدين في دول الخليج.", em: ["ووسّع", "المستفيدين"] },
  { from: 240, to: 326, text: "محامياً كنت أو مترجماً أو محكّماً أو مقدّم خدمات تأسيس: انضم كمختص.", term: ["انضم", "كمختص."] },
];

export const PRO_SFX = [
  { f: 14, s: "whip", v: 0.4 },
  { f: 100, s: "rise", v: 0.55 },
  ...[0, 1, 2].map((i) => ({ f: 130 + i * 14, s: "pop", v: 0.4, r: 1 + i * 0.08 })),
  { f: 252, s: "pop", v: 0.6, r: 1.2 },
  ...[0, 1, 2, 3].map((i) => ({ f: 268 + i * 10, s: "tick", v: 0.3, r: 1 + i * 0.06 })),
];

export function Pro({ t }: { t: number }) {
  const m = proMotion.at(t);
  const cam = camRig(t, CAM, m);
  const wall = prog(t, 90, 120, E.out);
  const FORM = bx("join", "form");
  return (
    <>
      <Stage cam={cam} bg={BG}>
        <Panel g={gJoin} hinge={lerp(90, 0, wall)} opacity={wall}>
          <Hot g={gJoin} b={bx("join", "head")} on={prog(t, 112, 120) * (1 - prog(t, 130, 136))} r={12} />
          {[0, 1, 2].map((i) => (
            <Pop key={i} g={gJoin} b={PERK(i)} lift={lerp(0, 40, pulse(t, 128 + i * 14, 190 + i * 14))} glow={pulse(t, 126 + i * 14, 192 + i * 14)} r={16} />
          ))}
          <Pop g={gJoin} b={FORM} lift={lerp(0, 46, prog(t, 250, 260, E.back))} glow={prog(t, 244, 258)} r={16} />
          {[0, 1, 2, 3].map((i) => (
            <Hot key={i} g={gJoin} b={[FORM[0] + 4, FORM[1] + 26 + i * 54, FORM[2] - 8, 46]} on={pulse(t, 264 + i * 10, 290 + i * 10)} r={10} />
          ))}
        </Panel>
        <Meem3D x={m.x} y={m.y} z={m.z} turn={m.turn} pose={m.pose} W={m.W} />
      </Stage>
      <div style={{ position: "absolute", inset: 0, background: BG, opacity: prog(t, 318, 330) }} />
      <Captions f={t} lines={PRO_LINES} />
    </>
  );
}
