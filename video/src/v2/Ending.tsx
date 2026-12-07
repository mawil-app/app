import React from "react";
import { AbsoluteFill } from "remotion";
import { E, lerp, prog } from "../lib";
import { EndCard, END, maskStyle, useGlyphMask } from "./EndV2";
import { SPACE_DUR, SpaceWorld, spaceCam } from "./Space";

/* الختام: الكاميرا تبتعد فيتبيّن أن الجولة كلها كانت داخل حروف «مَوْئِل»، ويعود الميم إلى الشعار */

export const END_DUR = 196;
const FAST = 148;
/** إطار مرجعي بتوقيت الختام الأصلي (End.tsx) */
const ref = (t: number) => (t < FAST ? END.from + t * 1.5 : END.from + FAST * 1.5 + (t - FAST));

export const END_SFX = [
  { f: 0, s: "whoosh", v: 0.5 },
  { f: Math.round((2662 - 2560) / 1.5), s: "crouch", v: 0.35 },
  { f: Math.round((2690 - 2560) / 1.5), s: "land", v: 0.6 },
  { f: Math.round((2756 - 2560) / 1.5), s: "settle", v: 0.5 },
  { f: Math.round((2766 - 2560) / 1.5), s: "chime", v: 0.55, r: 0.75 },
];

export function Ending({ t }: { t: number }) {
  const mask = useGlyphMask();
  const F = ref(t);
  const c0 = spaceCam(SPACE_DUR);
  const up = prog(t, 0, 60, E.io);
  const cam = {
    fx: lerp(c0.fx, 0, up),
    fy: c0.fy,
    fz: lerp(c0.fz, -200, up),
    pitch: lerp(c0.pitch, 82, up),
    yaw: lerp(c0.yaw, 0, up),
    dist: lerp(c0.dist, 4600, up),
  };
  return (
    <>
      {F < END.maskTo + 40 && (
        <AbsoluteFill style={mask ? maskStyle(F, mask) : {}}>
          <SpaceWorld t={SPACE_DUR + t} cam={cam} around={prog(t, 0, 24)} hideMeem={F >= 2640} bg={`rgb(${Math.round(lerp(248, 236, up))},${Math.round(lerp(247, 233, up))},${Math.round(lerp(243, 244, up))})`} />
        </AbsoluteFill>
      )}
      {mask && <EndCard f={F} m={mask} />}
    </>
  );
}
