import React from "react";
import { Composition } from "remotion";
import "@fontsource/alexandria/600.css";
import "@fontsource/alexandria/700.css";
import "@fontsource/ibm-plex-sans-arabic/500.css";
import "@fontsource/ibm-plex-sans-arabic/600.css";
import "@fontsource/ibm-plex-sans-arabic/700.css";
import { Film } from "./Film";
import { DURATION2, Film2 } from "./v2/Film2";
import { DURATION, FPS } from "./timeline";
import { DURATION3, Film3 } from "./v2/Film3";

export function Root() {
  return (
    <>
      <Composition id="InsideMawil" component={Film} durationInFrames={DURATION} fps={FPS} width={1920} height={1080} />
      <Composition id="InsideMawilV6" component={Film3} durationInFrames={DURATION3} fps={FPS} width={1920} height={1080} />
      <Composition id="InsideMawilV2" component={Film2} durationInFrames={DURATION2} fps={FPS} width={1920} height={1080} />
    </>
  );
}
