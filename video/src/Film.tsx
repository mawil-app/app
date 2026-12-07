import React, { useEffect, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, useCurrentFrame } from "remotion";
import { AskArea } from "./Ask";
import { Captions } from "./Captions";
import { EndCard, END, maskStyle, useGlyphMask } from "./End";
import { Gulf } from "./Gulf";
import { C } from "./lib";
import { HomeFloor, LibraryWalls } from "./Library";
import { ServicesArea } from "./Services";
import { Sound } from "./Sound";
import { camAt, meemAt } from "./timeline";
import { Corridor, Word3D } from "./Word";
import { Meem3D, Stage } from "./World";

function useFonts() {
  const [h] = useState(() => delayRender("fonts"));
  useEffect(() => {
    Promise.all([
      document.fonts.load(`700 100px Alexandria`, "مَوْئِل"),
      document.fonts.load(`500 100px 'IBM Plex Sans Arabic'`, "موئل"),
      document.fonts.load(`600 100px 'IBM Plex Sans Arabic'`, "موئل"),
      document.fonts.load(`700 100px 'IBM Plex Sans Arabic'`, "موئل"),
    ]).then(() => continueRender(h));
  }, [h]);
}

export function Film() {
  useFonts();
  const f = useCurrentFrame();
  const mask = useGlyphMask();
  const m = meemAt(f);
  const cam = camAt(Math.min(f, 2560));
  if (f >= 2560) cam.dist = cam.dist + (f - 2560) * 40;
  const showWorld = f < END.maskTo + 40;
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      {showWorld && (
        <AbsoluteFill style={mask ? maskStyle(f, mask) : {}}>
          <Stage cam={cam} bg={C.bg}>
            <Gulf f={f} />
            <Word3D f={f} />
            <Corridor f={f} />
            <HomeFloor f={f} />
            <LibraryWalls f={f} />
            <AskArea f={f} meemX={m.x} />
            <ServicesArea f={f} meemX={m.x} />
            {f < END.from && <Meem3D x={m.x} y={m.y} z={m.z} turn={m.turn} pose={m.pose} W={m.W} />}
          </Stage>
        </AbsoluteFill>
      )}
      {mask && <EndCard f={f} m={mask} />}
      <AbsoluteFill style={{ background: `linear-gradient(to top, ${C.bg} 0%, rgba(248,247,243,.85) 14%, rgba(248,247,243,0) 30%)`, opacity: 1 - Math.min(1, Math.max(0, (f - 2600) / 30)) }} />
      <Captions f={f} />
      <Sound />
    </AbsoluteFill>
  );
}
