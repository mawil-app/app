import React from "react";
import { C, E, FONT_AR, clamp, lerp, prog, pulse, ui } from "../lib";
import { FoldStrip } from "../Gulf";
import { Floor, Meem3D, Stage, Wall, img } from "../World";
import { K, camRig, floorPart, makeMotion, onFloor, onWall, type PanelGeo } from "./engine";
import { PATH1, PATH2 } from "./Fork";
import { BG, Captions, Hot, Label3D, Panel, Pop, bx, type Line } from "./Kit";

/* استعن: الطريقان ينطويان ← الخدمات في الإمارات ← المحاماة ← ابحث عن مختص | اطلب خدمة ← الملف المهني ← المسافة تُطوى */

export const ASSIST_DUR = 630;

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
const gReq: PanelGeo = { src: "req", crop: [360, 130, 720, 570], k: 2.2, X: -LX, Z: -1150 };
const reqSend = onWall(gReq, ...(((b) => [b[0] + b[2] / 2, b[1] + b[3] / 2])(bx("req", "send")) as [number, number]));
const DZ = -1300;
const FILTERS = [800, 200, 230, 280];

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
    [208, ae.x, ae.z, E.soft],
    [250, ae.x, ae.z],
    [264, lawyer.x, lawyer.z, E.soft],
    [276, lawyer.x, lawyer.z],
    [296, midModes.x, midModes.z - 70, E.soft],
    [336, midModes.x, midModes.z - 70],
    [350, find.x, find.z, E.soft],
    [362, find.x, find.z],
    [440, find.x, find.z],
    [454, sendB.x + 60, gProf.Z + 160, E.soft],
    [456, sendB.x + 60, gProf.Z + 160],
    [468, sendB.x, gProf.Z + 70, E.soft],
    [472, sendB.x, gProf.Z + 70],
    [484, chatB.x, gProf.Z + 70, E.soft],
    [504, chatB.x, gProf.Z + 70],
    [522, reqSend.x + 80, gReq.Z + 170, E.soft],
    [526, reqSend.x + 80, gReq.Z + 170],
    [540, reqSend.x, gReq.Z + 70, E.soft],
    [562, reqSend.x, gReq.Z + 70],
    [580, 1450, DZ + 60, E.soft],
    [590, 1450, DZ + 60],
    [618, 420, DZ + 60, E.io],
    [630, 420, DZ + 60],
  ],
  jumps: [
    { f: 54, d: 14, h: 260 },
    { f: 86, d: 22, h: 380 },
    { f: 250, d: 14, h: 140 },
    { f: 336, d: 14, h: 120 },
    { f: 456, d: 12, h: 230 },
    { f: 472, d: 12, h: 230 },
    { f: 526, d: 14, h: 240 },
    { f: 562, d: 18, h: 320 },
  ],
  turn: K([0, 180], [40, 210, E.io], [70, 210], [90, 160, E.io], [250, 160], [270, 0, E.io], [336, 0], [362, 0], [378, 180, E.io], [562, 180], [576, 0, E.io], [588, 0], [596, 90, E.io], [630, 90]),
});

const CAM = {
  fx: K([0, 0], [370, -LX], [560, -LX], [590, 0, E.io]),
  fy: K([0, -260], [60, -200], [80, -120, E.io], [340, -120], [372, -520, E.io], [442, -500], [456, -380, E.io], [500, -380], [514, -500, E.io], [534, -420, E.io], [560, -420], [590, -420, E.io]),
  fz: K([0, -1000], [60, -700], [370, gProf.Z], [560, gProf.Z], [590, DZ, E.io]),
  pitch: K([0, 26], [56, 34, E.io], [84, 50, E.io], [250, 54], [280, 46, E.io], [336, 52], [372, 4, E.io], [500, 6], [560, 6], [590, 16, E.io]),
  yaw: K([0, 0], [60, 0], [200, -8, E.io], [250, 6, E.io], [336, -6, E.io], [372, 0, E.io], [486, -8, E.io], [514, 4, E.io], [560, 0], [630, 0, E.io]),
  dist: K([0, 3500], [56, 2600, E.io], [84, 2100, E.io], [208, 1700, E.io], [250, 2300, E.io], [276, 1900], [300, 1500, E.io], [336, 1500], [372, 2500, E.io], [442, 2300], [456, 1450, E.io], [500, 1500], [516, 2200, E.io], [536, 1600, E.io], [560, 1600], [590, 2400, E.io], [630, 2300]),
  follow: K([0, 0], [50, 0.3, E.io], [60, 0.4], [90, 0.9, E.io], [350, 0.9], [372, 0, E.io]),
  lead: K([0, -700], [90, -300], [280, 40], [300, 260, E.io], [336, 260], [350, 0, E.io]),
  side: K([0, 0]),
};

export const ASSIST_LINES: Line[] = [
  { from: 2, to: 76, text: "وحين تحتاج إلى من تستعين بخبرته، استعن مع مَوْئِل.", term: ["استعن"] },
  { from: 84, to: 142, text: "أينما كنت في الخليج، تصل إلى المختصين والخدمات القانونية،", em: ["الخليج،", "المختصين"] },
  { from: 148, to: 192, text: "دون أن تكون المسافات عائقاً.", em: ["المسافات"] },
  { from: 198, to: 266, text: "محاماة واستشارات، وترجمة قانونية، وتحكيم، وتأسيس شركات.", em: ["محاماة"], rate: 3 },
  { from: 280, to: 350, text: "ابحث عن مختص وتختار بنفسك، أو اطلب خدمة وتستقبل العروض.", term: ["ابحث", "عن", "مختص", "اطلب", "خدمة"], rate: 3 },
  { from: 364, to: 438, text: "اختر الدولة والتخصص، وتصفّح الملفات المهنية للمختصين.", em: ["الدولة", "والتخصص،"] },
  { from: 446, to: 504, text: "تعرّف على المختص من ملفه، وتواصل معه، أو أرسل له طلباً.", em: ["وتواصل", "طلباً."], rate: 3 },
  { from: 510, to: 562, text: "أو اطلب خدمة: تصف حاجتك، وتستقبل عروض المختصين.", term: ["اطلب", "خدمة:"] },
  { from: 568, to: 630, text: "مختص في دولة خليجية أخرى، أقرب إليك، فرداً كنت أو منشأة.", em: ["أقرب", "فرداً", "منشأة."] },
];

export const ASSIST_SFX = [
  { f: 8, s: "fold", v: 0.8 },
  { f: 48, s: "land", v: 0.5 },
  { f: 54, s: "crouch", v: 0.35 },
  { f: 68, s: "land", v: 0.6 },
  { f: 80, s: "rise", v: 0.45 },
  { f: 208, s: "pop", v: 0.6, r: 1.1 },
  ...[0, 1, 2, 3].map((i) => ({ f: 216 + i * 9, s: "pop", v: 0.35, r: 0.85 + i * 0.1 })),
  { f: 264, s: "pop", v: 0.6, r: 1.2 },
  { f: 272, s: "rise", v: 0.45 },
  { f: 300, s: "tick", v: 0.4 },
  { f: 314, s: "tick", v: 0.4, r: 1.15 },
  { f: 350, s: "pop", v: 0.6, r: 1.25 },
  { f: 362, s: "rise", v: 0.5 },
  { f: 382, s: "whip", v: 0.45 },
  { f: 462, s: "pop", v: 0.6, r: 1.1 },
  { f: 478, s: "pop", v: 0.55, r: 1.25 },
  { f: 110, s: "pop", v: 0.4, r: 1.0 },
  { f: 122, s: "pop", v: 0.4, r: 1.1 },
  { f: 380, s: "tick", v: 0.35 },
  { f: 392, s: "tick", v: 0.35, r: 1.1 },
  { f: 512, s: "rise", v: 0.5 },
  { f: 540, s: "send", v: 0.6 },
  { f: 590, s: "fold", v: 0.75 },
  { f: 622, s: "chime", v: 0.55 },
];

const TILE_KEYS = ["lawyer", "trans", "arb", "form"];

export function Assist({ t }: { t: number }) {
  const m = assistMotion.at(t);
  const cam = camRig(t, CAM, m);
  // الطريقان يتقاربان: المسافة بينهما تُطوى
  const fold = prog(t, 10, 50, E.io);
  const gapX = lerp(1500, LX, fold);
  const lanesOut = 1 - prog(t, 76, 100);
  const svcIn = prog(t, 70, 92, E.out) * (1 - prog(t, 362, 382));
  const modesIn = prog(t, 268, 290, E.out) * (1 - prog(t, 362, 382));
  const findIn = prog(t, 356, 374, E.out) * (1 - prog(t, 438, 448));
  const profIn = prog(t, 442, 456, E.out) * (1 - prog(t, 500, 512));
  const reqIn = prog(t, 506, 520, E.out) * (1 - prog(t, 566, 578));
  const dist = prog(t, 572, 588, E.out);
  const close = prog(t, 590, 618, E.io);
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
                  boxShadow: `inset 0 0 0 6px rgba(${s > 0 ? "62,80,136" : "163,151,191"},${s < 0 ? 0.35 + 0.5 * prog(t, 40, 66) : 0.35})`,
                }}
              />
              <Label3D text={s > 0 ? PATH1.title : PATH2.title} x={s * gapX} z={-1500} size={150} rise={s > 0 ? lanesOut * (1 - prog(t, 30, 46)) : lanesOut} light={s < 0} />
            </React.Fragment>
          ))}
        {lanesOut > 0 && <FoldStrip x0={-gapX + 280} x1={Math.max(-gapX + 281, gapX - 280)} z={-900} full={3000 - 560} depth={2600} panels={12} alpha={lanesOut * (1 - fold * 0.2)} />}
        <Panel g={gSvc} hinge={90} opacity={svcIn} lift={lerp(-120, 0, svcIn)}>
          <Pop g={gSvc} b={bx("home-svc", "kw")} lift={lerp(0, 34, pulse(t, 106, 140))} glow={pulse(t, 104, 142)} r={20} />
          <Pop g={gSvc} b={bx("home-svc", "ae")} lift={lerp(0, 40, prog(t, 204, 212, E.back)) * (1 - prog(t, 250, 260))} glow={prog(t, 204, 212) * (1 - prog(t, 250, 260))} r={20} />
          {TILE_KEYS.map((k, i) => {
            const w = pulse(t, 212 + i * 9, 240 + i * 9);
            const pick = k === "lawyer" ? prog(t, 260, 268, E.back) * (1 - prog(t, 350, 362)) : 0;
            return <Pop key={k} g={gSvc} b={bx("home-svc", k)} lift={lerp(0, 70, Math.max(w, pick))} glow={Math.max(w * 0.6, pick)} r={18} />;
          })}
        </Panel>
        <Panel g={gModes} hinge={90} opacity={modesIn} lift={lerp(-120, 0, modesIn)}>
          <Pop g={gModes} b={bx("home-modes", "find")} lift={lerp(0, 60, prog(t, 296, 306, E.back))} glow={prog(t, 296, 306) * (1 - prog(t, 314, 322)) + prog(t, 346, 352)} r={20} />
          <Pop g={gModes} b={bx("home-modes", "req")} lift={lerp(0, 60, prog(t, 312, 322, E.back)) * (1 - prog(t, 344, 352))} glow={prog(t, 312, 322) * (1 - prog(t, 336, 344))} r={20} />
        </Panel>
        <Panel g={gFind} hinge={lerp(90, 0, findIn)} opacity={findIn}>
          <Hot g={gFind} b={bx("find", "toggle")} on={prog(t, 380, 388) * (1 - prog(t, 404, 410))} r={14} />
          <Hot g={gFind} b={FILTERS} on={prog(t, 388, 396) * (1 - prog(t, 412, 418))} r={14} />
          <Hot g={gFind} b={bx("find", "card1")} on={prog(t, 414, 422)} r={18} />
        </Panel>
        <Panel g={gProf} hinge={lerp(90, 0, profIn)} opacity={profIn}>
          <Pop g={gProf} b={bx("prof", "send")} lift={lerp(0, 50, pulse(t, 460, 480))} glow={prog(t, 454, 462)} r={12} />
          <Pop g={gProf} b={bx("prof", "chat")} lift={lerp(0, 50, pulse(t, 476, 496))} glow={prog(t, 472, 480)} r={12} />
          <Hot g={gProf} b={bx("prof", "save")} on={prog(t, 484, 492)} r={12} />
        </Panel>
        <Panel g={gReq} hinge={lerp(90, 0, reqIn)} opacity={reqIn}>
          <Hot g={gReq} b={[384, 250, 672, 150]} on={prog(t, 518, 526) * (1 - prog(t, 536, 540))} r={14} />
          <Pop g={gReq} b={bx("req", "send")} lift={lerp(0, 50, pulse(t, 540, 560))} glow={prog(t, 532, 542)} r={12} />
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
      <Floor x={0} z={Z} w={lerp(20, 1100, prog(t, 610, 630, E.out))} d={lerp(20, 1100, prog(t, 610, 630, E.out))} y={-1} style={{ borderRadius: "50%", border: `6px solid ${C.lav}`, opacity: 1 - prog(t, 620, 630) }} />
    </>
  );
}

void clamp;
