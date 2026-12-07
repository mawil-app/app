import React from "react";
import { C, E, clamp, prog, pulse } from "../lib";
import { Meem3D, Stage } from "../World";
import { K, camRig, makeMotion } from "./engine";
import { Lanes } from "./Fork";
import { BG, Captions, type Line } from "./Kit";

/* الطريقان: «لِمَا يُستدَلُّ به» و«لِمَن يُستعانُ به»، وما تحت كل منهما */

export const PATHS_DUR = 196;
const Z0 = -80;

export const pathsMotion = makeMotion({
  dur: PATHS_DUR,
  W: 240,
  path: [
    [0, 0, 160],
    [150, 0, 160],
    [196, 560, Z0 - 760, E.soft],
  ],
  turn: K([0, 180], [24, 216, E.io], [80, 216], [92, 144, E.io], [150, 144], [164, 200, E.io]),
});

const CAM = {
  fx: K([0, 0], [30, 380, E.io], [82, 380], [96, -380, E.io], [150, -380], [180, 200, E.io]),
  fy: K([0, -380], [150, -380], [196, -300, E.io]),
  fz: K([0, -760], [150, -900], [196, -900]),
  pitch: K([0, 12], [150, 14], [196, 18, E.io]),
  yaw: K([0, 0], [30, -6, E.io], [82, -6], [96, 6, E.io], [150, 6], [180, 0, E.io]),
  dist: K([0, 1500], [30, 2300, E.io], [150, 2200], [196, 2000, E.io]),
};

export const PATHS_LINES: Line[] = [
  { from: 22, to: 84, text: "في مَوْئِل طريقان: لِمَا يُستدَلُّ به،", em: ["لِمَا", "يُستدَلُّ", "به،"] },
  { from: 92, to: 160, text: "ولِمَن يُستعانُ به.", em: ["ولِمَن", "يُستعانُ", "به."] },
];

export const PATHS_SFX = [
  { f: 2, s: "slide", v: 0.6 },
  { f: 24, s: "rise", v: 0.5 },
  ...[0, 1, 2].map((i) => ({ f: 44 + i * 12, s: "pop", v: 0.3, r: 0.9 + i * 0.1 })),
  { f: 92, s: "rise", v: 0.45, r: 0.9 },
  ...[0, 1, 2, 3].map((i) => ({ f: 110 + i * 11, s: "pop", v: 0.3, r: 0.9 + i * 0.1 })),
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
          open={prog(t, 4, 40, E.out)}
          rise={[prog(t, 20, 40, E.back), prog(t, 92, 112, E.back)]}
          items={[clamp((t - 40) / 12, 0, 9), clamp((t - 110) / 11, 0, 9)]}
          glow={[pulse(t, 20, 90) + prog(t, 160, 190), pulse(t, 90, 160) * 0.8]}
        />
        <Meem3D x={m.x} y={m.y} z={m.z} turn={m.turn} pose={m.pose} W={m.W} />
      </Stage>
      {doors < 1 && (
        <>
          <div style={{ position: "absolute", top: 0, bottom: 0, left: 0, width: 960 * (1 - doors), background: C.brandLo }} />
          <div style={{ position: "absolute", top: 0, bottom: 0, right: 0, width: 960 * (1 - doors), background: C.brandLo }} />
        </>
      )}
      <Captions f={t} lines={PATHS_LINES} />
    </>
  );
}
