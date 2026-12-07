import React from "react";
import { Composition } from "remotion";
import "@fontsource/alexandria/700.css";
import "@fontsource/ibm-plex-sans-arabic/500.css";
import "@fontsource/ibm-plex-sans-arabic/600.css";
import "@fontsource/ibm-plex-sans-arabic/700.css";
import { Film } from "./Film";
import { DURATION, FPS } from "./timeline";

export function Root() {
  return <Composition id="InsideMawil" component={Film} durationInFrames={DURATION} fps={FPS} width={1920} height={1080} />;
}
