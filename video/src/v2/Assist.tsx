import React from "react";
import { C, E, FONT_AR, clamp, lerp, prog, pulse, ui } from "../lib";
import { FoldStrip } from "../Gulf";
import { Floor, Meem3D, Stage, Wall, img } from "../World";
import { K, camRig, floorPart, makeMotion, onFloor, onWall, type PanelGeo } from "./engine";
import { PATH1, PATH2 } from "./Fork";
import { BG, Captions, Hot, Label3D, Panel, Pop, bx, type Line } from "./Kit";

/* استعن: الطريقان ينطويان ← الخدمات في الإمارات ← المحاماة ← ابحث عن مختص | اطلب خدمة ← الملف المهني ← المسافة تُطوى */

export const ASSIST_DUR = 410;

const LX = 330; // موضع الطريق بعد الطي
const gSvc: PanelGeo = { src: "home-svc", crop: [90, 50, 940, 270], k: 2.6, X: -LX, Z: -200 };
const gModes: PanelGeo = { src: "home-modes", crop: [90, 492, 940, 136], k: 2.6, X: -LX, Z: 250 };
const gFind: PanelGeo = { src: "find", crop: [200, 40, 1040, 380], k: 2.2, X: -LX, Z: -1150 };
const gProf: PanelGeo = { src: "prof", crop: [560, 40, 680, 330], k: 2.6, X: -LX, Z: -1150 };

const ae = floorPart(gSvc, "ae");
const lawyer = floorPart(gSvc, "lawyer");
const find = floorPart(gModes, "find");
const midModes = onFloor(gModes, 555, 500);
const sendB = onWall(gProf, 1020, 309);
const chatB = onWall(gProf, 838, 309);

export const assistMotion = makeMotion({
  dur: ASSIST_DUR,
  W: 240,
  path: [
    [0, 1500, 320],
    [10, 1500, 320],
    [50, LX, 320, E.io],
    [54, LX, 320],
    [68, -LX, 320, E.soft],
    [86, -LX, 320],
    [108, ae.x, ae.z, E.soft],
    [150, ae.x, ae.z],
    [164, lawyer.x, lawyer.z, E.soft],
    [176, lawyer.x, lawyer.z],
    [196, midModes.x, midModes.z - 70, E.soft],
    [236, midModes.x, midModes.z - 70],
    [250, find.x, find.z, E.soft],
    [262, find.x, find.z],
    [304, sendB.x + 60, gProf.Z + 160, E.soft],
    [306, sendB.x + 60, gProf.Z + 160],
    [318, sendB.x, gProf.Z + 70, E.soft],
    [322, sendB.x, gProf.Z + 70],
    [334, chatB.x, gProf.Z + 70, E.soft],
    [410, chatB.x, gProf.Z + 70],
  ],
  jumps: [
    { f: 54, d: 14, h: 260 },
    { f: 86, d: 22, h: 380 },
    { f: 150, d: 14, h: 140 },
    { f: 236, d: 14, h: 120 },
    { f: 306, d: 12, h: 230 },
    { f: 322, d: 12, h: 230 },
  ],
  turn: K([0, 180], [40, 210, E.io], [70, 210], [90, 160, E.io], [150, 160], [170, 0, E.io], [236, 0], [262, 0], [278, 180, E.io], [410, 180]),
});

const CAM = {
  fx: K([0, 0], [270, -LX], [340, -LX], [370, 0, E.io]),
  fy: K([0, -260], [60, -200], [80, -120, E.io], [240, -120], [272, -520, E.io], [292, -500], [306, -380, E.io], [336, -380], [370, -420, E.io]),
  fz: K([0, -1000], [60, -700], [270, gProf.Z], [340, gProf.Z], [370, -1300, E.io]),
  pitch: K([0, 26], [56, 34, E.io], [84, 50, E.io], [150, 54], [180, 46, E.io], [236, 52], [272, 4, E.io], [336, 6], [370, 16, E.io]),
  yaw: K([0, 0], [60, 0], [100, -8, E.io], [150, 6, E.io], [236, -6, E.io], [272, 0, E.io], [336, -8, E.io], [410, 0, E.io]),
  dist: K([0, 3500], [56, 2600, E.io], [84, 2100, E.io], [108, 1700, E.io], [150, 2300, E.io], [176, 1900], [200, 1500, E.io], [236, 1500], [272, 2500, E.io], [292, 2300], [306, 1450, E.io], [336, 1500], [370, 2300, E.io], [410, 2200]),
  follow: K([0, 0], [50, 0.3, E.io], [60, 0.4], [90, 0.9, E.io], [250, 0.9], [272, 0, E.io]),
  lead: K([0, -700], [90, -300], [180, 40], [200, 260, E.io], [236, 260], [250, 0, E.io]),
  side: K([0, 0]),
};

export const ASSIST_LINES: Line[] = [
  { from: 2, to: 76, text: "وحين تحتاج إلى من يُعينك: استعن.", term: ["استعن"] },
  { from: 96, to: 166, text: "محاماة واستشارات، وترجمة قانونية، وتحكيم، وتأسيس شركات.", em: ["محاماة"], rate: 3 },
  { from: 182, to: 246, text: "ابحث عن مختص وتختار بنفسك، أو اطلب خدمة وتستقبل العروض.", term: ["ابحث", "عن", "مختص", "اطلب", "خدمة"], rate: 3 },
  { from: 262, to: 336, text: "تصفّح ملفه المهني، وتواصل معه داخل موئل، أو أرسل له طلباً مباشراً.", em: ["تواصل", "معه", "طلباً", "مباشراً."], rate: 3 },
  { from: 344, to: 410, text: "مختص في دولة خليجية أخرى، أقرب إليك، فرداً كنت أو منشأة.", em: ["أقرب", "فرداً", "منشأة."] },
];

export const ASSIST_SFX = [
  { f: 8, s: "fold", v: 0.8 },
  { f: 48, s: "land", v: 0.5 },
  { f: 54, s: "crouch", v: 0.35 },
  { f: 68, s: "land", v: 0.6 },
  { f: 80, s: "rise", v: 0.45 },
  { f: 108, s: "pop", v: 0.6, r: 1.1 },
  ...[0, 1, 2, 3].map((i) => ({ f: 116 + i * 9, s: "pop", v: 0.35, r: 0.85 + i * 0.1 })),
  { f: 164, s: "pop", v: 0.6, r: 1.2 },
  { f: 172, s: "rise", v: 0.45 },
  { f: 200, s: "tick", v: 0.4 },
  { f: 214, s: "tick", v: 0.4, r: 1.15 },
  { f: 250, s: "pop", v: 0.6, r: 1.25 },
  { f: 262, s: "rise", v: 0.5 },
  { f: 282, s: "whip", v: 0.45 },
  { f: 312, s: "pop", v: 0.6, r: 1.1 },
  { f: 328, s: "pop", v: 0.55, r: 1.25 },
  { f: 352, s: "fold", v: 0.75 },
  { f: 392, s: "chime", v: 0.55 },
];

const TILE_KEYS = ["lawyer", "trans", "arb", "form"];

export function Assist({ t }: { t: number }) {
  const m = assistMotion.at(t);
  const cam = camRig(t, CAM, m);
  // الطريقان يتقاربان: المسافة بينهما تُطوى
  const fold = prog(t, 10, 50, E.io);
  const gapX = lerp(1500, LX, fold);
  const lanesOut = 1 - prog(t, 76, 96);
  const svcIn = prog(t, 70, 92, E.out) * (1 - prog(t, 262, 282));
  const modesIn = prog(t, 168, 190, E.out) * (1 - prog(t, 262, 282));
  const findIn = prog(t, 256, 274, E.out) * (1 - prog(t, 288, 298));
  const profIn = prog(t, 292, 306, E.out) * (1 - prog(t, 338, 356));
  const dist = prog(t, 344, 360, E.out);
  const close = prog(t, 352, 392, E.io);
  return (
    <>
      <Stage cam={cam} bg={BG}>
        {lanesOut > 0 &&
          [1, -1].map((s) => (
            <React.Fragment key={s}>
              <Floor
                x={s * gapX}
                z={-900}
                w={560}
                d={2600}
                y={-0.6}
                style={{
                  opacity: lanesOut,
                  background: "linear-gradient(to top, rgba(233,232,242,1), rgba(233,232,242,.9) 70%, rgba(233,232,242,0))",
                  borderRadius: 40,
                  boxShadow: `inset 0 0 0 6px rgba(52,71,127,${s < 0 ? 0.25 + 0.5 * prog(t, 40, 66) : 0.3})`,
                }}
              />
              <Label3D text={s > 0 ? PATH1.title : PATH2.title} x={s * gapX} z={-1500} size={150} rise={s > 0 ? lanesOut * (1 - prog(t, 30, 46)) : lanesOut} />
            </React.Fragment>
          ))}
        {lanesOut > 0 && <FoldStrip x0={-gapX + 280} x1={Math.max(-gapX + 281, gapX - 280)} z={-900} full={3000 - 560} depth={2600} panels={12} alpha={lanesOut * (1 - fold * 0.2)} />}
        <Panel g={gSvc} hinge={90} opacity={svcIn} lift={lerp(-120, 0, svcIn)}>
          <Pop g={gSvc} b={bx("home-svc", "ae")} lift={lerp(0, 40, prog(t, 104, 112, E.back)) * (1 - prog(t, 150, 160))} glow={prog(t, 104, 112) * (1 - prog(t, 150, 160))} r={20} />
          {TILE_KEYS.map((k, i) => {
            const w = pulse(t, 112 + i * 9, 140 + i * 9);
            const pick = k === "lawyer" ? prog(t, 160, 168, E.back) * (1 - prog(t, 250, 262)) : 0;
            return <Pop key={k} g={gSvc} b={bx("home-svc", k)} lift={lerp(0, 70, Math.max(w, pick))} glow={Math.max(w * 0.6, pick)} r={18} />;
          })}
        </Panel>
        <Panel g={gModes} hinge={90} opacity={modesIn} lift={lerp(-120, 0, modesIn)}>
          <Pop g={gModes} b={bx("home-modes", "find")} lift={lerp(0, 60, prog(t, 196, 206, E.back))} glow={prog(t, 196, 206) * (1 - prog(t, 214, 222)) + prog(t, 246, 252)} r={20} />
          <Pop g={gModes} b={bx("home-modes", "req")} lift={lerp(0, 60, prog(t, 212, 222, E.back)) * (1 - prog(t, 244, 252))} glow={prog(t, 212, 222) * (1 - prog(t, 236, 244))} r={20} />
        </Panel>
        <Panel g={gFind} hinge={lerp(90, 0, findIn)} opacity={findIn}>
          <Hot g={gFind} b={bx("find", "card1")} on={prog(t, 274, 282)} r={18} />
        </Panel>
        <Panel g={gProf} hinge={lerp(90, 0, profIn)} opacity={profIn}>
          <Pop g={gProf} b={bx("prof", "send")} lift={lerp(0, 50, pulse(t, 310, 330))} glow={prog(t, 304, 312)} r={12} />
          <Pop g={gProf} b={bx("prof", "chat")} lift={lerp(0, 50, pulse(t, 326, 346))} glow={prog(t, 322, 330)} r={12} />
          <Hot g={gProf} b={bx("prof", "save")} on={prog(t, 330, 338)} r={12} />
        </Panel>
        {dist > 0 && <Distance t={t} a={dist} close={close} />}
        <Meem3D x={m.x} y={m.y} z={m.z} turn={m.turn} pose={m.pose} W={m.W} />
      </Stage>
      <Captions f={t} lines={ASSIST_LINES} />
    </>
  );
}

/** أنت في الكويت، والمختص في الإمارات: المسافة بينكما تُطوى */
function Distance({ t, a, close }: { t: number; a: number; close: number }) {
  const Z = -1300;
  const half = lerp(1500, 330, close);
  const km = Math.round(850 * (1 - close));
  const ends = [
    { x: half, id: "kw", who: "أنت" },
    { x: -half, id: "ae", who: "المختص" },
  ];
  return (
    <>
      <FoldStrip x0={-half + 160} x1={Math.max(-half + 161, half - 160)} z={Z + 20} full={3000 - 320} depth={110} panels={14} label={close < 0.97 ? `${km} كم` : undefined} alpha={a} />
      {ends.map((e) => (
        <React.Fragment key={e.id}>
          <Wall x={e.x} z={Z} w={8} h={300 * a} style={{ background: C.lav, opacity: 0.9 }} />
          <Wall x={e.x} z={Z} w={300 * 1.5 * a} h={138 * 1.5 * a} y={-300 * a} style={{ ...img(ui(`chip-${e.id}`)), borderRadius: 100 }} />
          <Wall x={e.x} z={Z + 2} w={420} h={110} y={-300 * a - 138 * 1.5 * a - 10} style={{ opacity: a }}>
            <div style={{ fontFamily: FONT_AR, fontWeight: 700, fontSize: 76, color: C.brand, textAlign: "center", direction: "rtl", lineHeight: "110px" }}>{e.who}</div>
          </Wall>
        </React.Fragment>
      ))}
      <Floor x={0} z={Z} w={lerp(20, 1100, prog(t, 390, 410, E.out))} d={lerp(20, 1100, prog(t, 390, 410, E.out))} y={-1} style={{ borderRadius: "50%", border: `6px solid ${C.lav}`, opacity: 1 - prog(t, 400, 410) }} />
    </>
  );
}

void clamp;
