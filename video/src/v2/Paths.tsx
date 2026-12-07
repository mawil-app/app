import React from "react";
import { C, E, prog, pulse } from "../lib";
import { Meem3D, Stage } from "../World";
import { K, camRig, makeMotion } from "./engine";
import { Lanes } from "./Fork";
import { BG, Captions, type Line } from "./Kit";

/* الطريقان فقط (بلا بنود)، ثم الدخول في الأول */

export const PATHS_DUR = 320;
const Z0 = -80;

export const pathsMotion = makeMotion({
  dur: PATHS_DUR,
  W: 240,
  path: [
    [0, 0, -120],
    [176, 0, -120],
    [236, 420, Z0 - 560, E.soft],
    [320, 880, Z0 - 1230, E.lin],
  ],
  turn: K([0, 180], [24, 214, E.io], [84, 214], [98, 146, E.io], [156, 146], [176, 180, E.io], [200, 214, E.io], [320, 214]),
});

const CAM = {
  fx: K([0, 0], [30, 360, E.io], [84, 360], [98, -360, E.io], [156, -360], [180, 0, E.io], [236, 420, E.io], [320, 880, E.lin]),
  fy: K([0, -230], [160, -230], [236, -220, E.io], [320, -220]),
  fz: K([0, -760], [160, -900], [190, -700, E.io], [236, Z0 - 560, E.io], [320, Z0 - 1230, E.lin]),
  pitch: K([0, 16], [160, 17], [236, 20, E.io], [320, 22]),
  yaw: K([0, 0], [30, -6, E.io], [84, -6], [98, 6, E.io], [156, 6], [180, 0, E.io], [236, -24, E.io], [320, -30]),
  dist: K([0, 1500], [30, 2300, E.io], [156, 2200], [190, 1900, E.io], [236, 1500, E.io], [320, 1350]),
};

export const PATHS_LINES: Line[] = [
  { from: 22, to: 80, text: "وفي مَوْئِل، يتفرّع أمامك طريقان:", em: ["طريقان:"] },
  { from: 88, to: 160, text: "لِمَا يُسْتَدَلُّ به، ولِمَن يُسْتَعَانُ به.", em: ["لِمَا", "يُسْتَدَلُّ", "ولِمَن", "يُسْتَعَانُ"] },
  { from: 170, to: 236, text: "نبدأ بالأول: لِمَا يُسْتَدَلُّ به،", em: ["لِمَا", "يُسْتَدَلُّ", "به،"] },
  { from: 244, to: 318, text: "معرفةٌ قانونية تصل إليها، وتفهمها، وتستفيد منها.", em: ["تصل", "وتفهمها،", "وتستفيد"] },
];

export const PATHS_SFX = [
  { f: 2, s: "slide", v: 0.6 },
  { f: 24, s: "rise", v: 0.5 },
  { f: 44, s: "rise", v: 0.45, r: 0.9 },
  { f: 176, s: "pop", v: 0.4, r: 1.1 },
  { f: 300, s: "whoosh", v: 0.4 },
];

export function Paths({ t }: { t: number }) {
  const m = pathsMotion.at(t);
  const cam = camRig(t, CAM, m);
  const doors = prog(t, 0, 24, E.io);
  return (
    <>
      <Stage cam={cam} bg={BG}>
        <Lanes
          z0={Z0}
          bare
          open={prog(t, 4, 40, E.out)}
          rise={[prog(t, 20, 40, E.back), prog(t, 40, 60, E.back)]}
          glow={[pulse(t, 20, 90) + prog(t, 166, 200), pulse(t, 92, 160) * 0.8 * (1 - prog(t, 166, 190))]}
        />
        <Meem3D x={m.x} y={m.y} z={m.z} turn={m.turn} pose={m.pose} W={m.W} />
      </Stage>
      {doors < 1 && (
        <>
          <div style={{ position: "absolute", top: 0, bottom: 0, left: 0, width: 960 * (1 - doors), background: C.brandLo }} />
          <div style={{ position: "absolute", top: 0, bottom: 0, right: 0, width: 960 * (1 - doors), background: C.brandLo }} />
        </>
      )}
      <div style={{ position: "absolute", inset: 0, background: BG, opacity: prog(t, 300, 320) }} />
      <Captions f={t} lines={PATHS_LINES} />
    </>
  );
}
