// يصوّر إطارات ثابتة للمراجعة: node scripts/stills.mjs 100 400 900
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import path from "node:path";

const frames = process.argv.slice(2).map(Number);
const out = process.env.STILLS_DIR || "out/stills";
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts"), publicDir: path.resolve("public") });
const browserExecutable = process.env.REMOTION_CHROME || null;
const composition = await selectComposition({ serveUrl, id: process.env.COMP || "InsideMawil", browserExecutable, chromiumOptions: { gl: "angle" } });
for (const frame of frames) {
  await renderStill({ serveUrl, composition, frame, output: `${out}/f${frame}.png`, browserExecutable, chromiumOptions: { gl: "angle" }, scale: Number(process.env.SCALE || 0.5) });
  console.log("frame", frame);
}
