import React from "react";
import { C, E, FONT_AR, clamp, lerp, prog, pulse } from "../lib";
import { Floor, Meem3D, Stage } from "../World";
import { K, camRig, floorPart, makeMotion, onFloor, partC, type PanelGeo } from "./engine";
import { BG, Captions, Hot, Label3D, Panel, Pop, bx, type Line } from "./Kit";

/* المشهد: الطريقان «استكشف | استعن»، ثم الحساب وسؤال الترحيب */

export const FORK_DUR = 336;

export const PATH1 = { title: "لِمَا يُسْتَدَلُّ به", items: ["البحث الذكي", "المكتبة", "القرارات والتعاميم"] };
export const PATH2 = { title: "ولِمَن يُسْتَعَانُ به", items: ["المحاماة والاستشارات", "الترجمة القانونية", "التحكيم", "تأسيس الشركات"] };

/** الطريقان: يتفرعان من نقطة (0, z0). rise[i]: ظهور عنوان الطريق، items[i]: ظهور ما تحته (0..عدد البنود) */
export function Lanes({
  z0,
  open,
  rise,
  items = [9, 9],
  glow = [0, 0],
  len = 3400,
  bare = false,
}: {
  z0: number;
  open: number;
  rise: [number, number];
  items?: [number, number];
  glow?: [number, number];
  len?: number;
  bare?: boolean;
}) {
  if (open <= 0) return null;
  const A = 34;
  const L = len * open;
  const lanes = [
    { s: 1, p: PATH1, r: rise[0], n: items[0], g: glow[0] },
    { s: -1, p: PATH2, r: rise[1], n: items[1], g: glow[1] },
  ];
  return (
    <>
      {lanes.map((l) => {
        const a = (A * Math.PI) / 180;
        const cx = l.s * Math.sin(a) * (L / 2 + 200);
        const cz = z0 - Math.cos(a) * (L / 2 + 200);
        const lx = l.s * Math.sin(a) * 1300;
        const lz = z0 - Math.cos(a) * 1300;
        const N = bare ? 0 : l.p.items.length;
        const rgb = l.s > 0 ? "62,80,136" : "163,151,191";
        return (
          <React.Fragment key={l.s}>
            <Floor
              x={cx}
              z={cz}
              w={640}
              d={L}
              y={-0.6}
              extra={`rotateZ(${-l.s * A}deg)`}
              style={{
                background: `linear-gradient(to top, rgba(233,232,242,1), rgba(233,232,242,.9) 70%, rgba(233,232,242,0))`,
                borderRadius: 40,
                boxShadow: `inset 0 0 0 6px rgba(${rgb},${0.35 + 0.5 * l.g}), 0 0 ${80 * l.g}px rgba(183,173,208,${l.g})`,
              }}
            >
              <div
                style={{
                  position: "absolute",
                  left: 310,
                  width: 20,
                  top: 0,
                  bottom: 0,
                  backgroundImage: `repeating-linear-gradient(to bottom, rgba(${rgb},.55) 0 60px, transparent 60px 120px)`,
                  opacity: 0.9,
                }}
              />
            </Floor>
            <Label3D text={l.p.title} x={lx} z={lz} y={bare ? 0 : -N * 86 - 30} size={150} rise={l.r} light={l.s < 0} />
            {!bare && l.p.items.map((it, i) => (
              <Label3D key={it} text={it} x={lx} z={lz + 20} y={-(N - 1 - i) * 86} size={62} layers={6} step={3} rise={clamp(l.n - i)} font={FONT_AR} weight={600} />
            ))}
          </React.Fragment>
        );
      })}
      <Floor x={0} z={z0} w={460} d={460} y={-0.8} style={{ borderRadius: "50%", background: `radial-gradient(closest-side, rgba(183,173,208,.7), rgba(183,173,208,0))`, opacity: open }} />
    </>
  );
}

const gSign: PanelGeo = { src: "signup", crop: [170, 6, 716, 426], k: 2.4, X: 0, Z: -260 };
const gWel: PanelGeo = { src: "welcome1", crop: [0, 0, 664, 662], k: 2.5, X: 0, Z: -1320 };
const ZB = gWel.Z - 662 * 2.5 - 200; // الطريقان من جديد بعد الترحيب

const benef = floorPart(gSign, "benef");
const stand = onFloor(gWel, 332, 500);
const biz = floorPart(gWel, "biz");
const next = floorPart(gWel, "next");
const save = onFloor(gWel, ...partC("welcome2", "save"));
const onNear = onFloor(gSign, 700, 420);

export const forkMotion = makeMotion({
  dur: FORK_DUR,
  W: 240,
  path: [
    [0, 0, 120],
    [60, 0, 120],
    [92, onNear.x, onNear.z + 40, E.soft],
    [116, onNear.x - 20, benef.z + 220, E.soft],
    [130, benef.x, benef.z, E.soft],
    [150, benef.x, benef.z],
    [192, stand.x, stand.z, E.soft],
    [212, stand.x, stand.z],
    [226, biz.x, biz.z, E.soft],
    [240, biz.x, biz.z],
    [256, next.x, next.z, E.soft],
    [264, next.x, next.z],
    [290, save.x, save.z, E.soft],
    [306, save.x, save.z],
    [350, 520, ZB - 500, E.soft],
  ],
  jumps: [
    { f: 116, d: 14, h: 120 },
    { f: 212, d: 14, h: 120 },
    { f: 240, d: 16, h: 160 },
    { f: 264, d: 12, h: 80 },
  ],
  turn: K([0, 180], [22, 214, E.io], [40, 214], [52, 146, E.io], [66, 146], [80, 180, E.io], [292, 180], [310, 160, E.io]),
});

const CAM = {
  fx: K([0, 0], [150, -40], [300, 0]),
  fy: K([0, -260], [100, -120, E.io], [180, -60, E.io], [292, -60], [336, -220, E.io]),
  fz: K([0, -600], [150, -1000], [186, -2600, E.io], [204, -2600], [222, -2150, E.io], [300, -2150]),
  pitch: K([0, 14], [60, 22, E.io], [100, 46, E.io], [150, 52], [180, 64, E.io], [270, 62], [304, 34, E.io], [336, 26, E.soft]),
  yaw: K([0, 0], [26, 10, E.io], [46, -10, E.io], [70, 0, E.io], [200, -4, E.io], [260, 4, E.io], [336, 0, E.io]),
  dist: K([0, 1300], [36, 2400, E.io], [80, 2500], [110, 1800, E.io], [140, 1500, E.io], [176, 1500, E.io], [204, 1550], [222, 2150, E.io], [262, 2100], [292, 2300, E.io], [336, 3200, E.io]),
  follow: K([0, 1], [150, 1], [184, 0.12, E.io], [292, 0.12], [322, 1, E.io]),
  lead: K([0, -260], [36, -900, E.io], [80, -700], [110, -300, E.io], [150, -200], [292, -300], [304, -1100, E.io], [336, -1400]),
  side: K([0, 0], [26, 220, E.io], [46, -220, E.io], [70, 0, E.io]),
};

export const FORK_LINES: Line[] = [
  { from: 18, to: 84, text: "في مَوْئِل طريقان: استكشف، واستعن.", term: ["استكشف", "واستعن"] },
  { from: 92, to: 126, text: "أنشئ حسابك: حساب مستفيد للأفراد والمنشآت،", em: ["مستفيد"] },
  { from: 130, to: 158, text: "أو حساب مهني للمختصين.", em: ["مهني"] },
  { from: 164, to: 206, text: "ثم يسألك مَوْئِل: كيف تصف نفسك؟", em: ["كيف", "تصف", "نفسك؟"] },
  { from: 210, to: 260, text: "طالب أو باحث، ممارس أو صاحب أعمال، أو فرد.", em: ["صاحب", "أعمال،", "فرد."], rate: 3 },
  { from: 266, to: 326, text: "وماذا تود أن تحقق؟ فتختلف تجربتك بحسب صفتك واحتياجك.", em: ["تحقق؟", "صفتك", "واحتياجك."], rate: 3 },
];

export const FORK_SFX = [
  { f: 2, s: "slide", v: 0.6 },
  { f: 20, s: "rise", v: 0.5 },
  { f: 34, s: "rise", v: 0.45, r: 0.9 },
  { f: 70, s: "fold", v: 0.5 },
  { f: 130, s: "pop", v: 0.55 },
  { f: 152, s: "open", v: 0.5 },
  { f: 186, s: "tick", v: 0.4 },
  { f: 198, s: "tick", v: 0.4, r: 1.1 },
  { f: 226, s: "pop", v: 0.6, r: 1.05 },
  { f: 256, s: "pop", v: 0.55, r: 1.15 },
  { f: 258, s: "slide", v: 0.4 },
  { f: 262, s: "tick", v: 0.4 },
  { f: 268, s: "tick", v: 0.4, r: 1.1 },
  { f: 276, s: "send", v: 0.55 },
  { f: 288, s: "rise", v: 0.5 },
];

export function Fork({ t, account = false }: { t: number; account?: boolean }) {
  const m = forkMotion.at(t);
  const cam = camRig(t, CAM, m);
  const lanesA = prog(t, 4, 40, E.out) * (1 - prog(t, 64, 92, E.in));
  const signIn = prog(t, 70, 100, E.out);
  const signOut = 1 - prog(t, 162, 186);
  const welIn = prog(t, 158, 184, E.out);
  const welOut = 1 - prog(t, account ? 318 : 300, account ? 336 : 330);
  const lanesB = prog(t, 280, 320, E.out);
  const step2 = t >= 256;
  const doors = prog(t, 0, 22, E.io);
  return (
    <>
      <Stage cam={cam} bg={BG}>
        {!account && <Lanes z0={-80} open={lanesA} rise={[prog(t, 16, 36, E.back), prog(t, 30, 50, E.back)]} glow={[pulse(t, 18, 46), pulse(t, 40, 66)]} />}
        {signOut > 0 && (
          <Panel g={gSign} hinge={lerp(20, 90, signIn)} opacity={signIn * signOut}>
            <Hot g={gSign} b={bx("signup", "benef")} on={prog(t, 100, 110) * (1 - prog(t, 124, 130))} r={24} />
            <Hot g={gSign} b={bx("signup", "pro")} on={prog(t, 130, 138) * (1 - prog(t, 150, 156))} r={24} />
            <Pop g={gSign} b={bx("signup", "benef")} lift={lerp(0, 34, prog(t, 150, 158, E.back))} glow={prog(t, 150, 158)} r={24} />
          </Panel>
        )}
        <Panel
          g={{ ...gWel, src: step2 ? "welcome2" : "welcome1" }}
          alt={step2 ? undefined : "welcome1b"}
          mix={prog(t, 224, 230)}
          hinge={lerp(20, 90, welIn)}
          opacity={welIn * welOut}
          extra={step2 ? `scale(${1 - 0.04 * pulse(t, 256, 266)})` : ""}
        >
          {!step2 && (
            <>
              <Hot g={gWel} b={bx("welcome1", "title")} on={prog(t, 166, 176) * (1 - prog(t, 196, 204))} r={14} />
              <Hot g={gWel} b={bx("welcome1", "ind")} on={pulse(t, 204, 226)} r={14} />
              <Hot g={gWel} b={bx("welcome1", "biz")} on={pulse(t, 212, 234)} r={14} />
              <Pop g={gWel} src="welcome1b" b={bx("welcome1", "biz")} lift={lerp(0, 30, prog(t, 224, 232, E.back)) * (1 - prog(t, 246, 256))} glow={prog(t, 224, 232)} r={14} />
              <Pop g={gWel} b={bx("welcome1", "next")} lift={lerp(0, 24, pulse(t, 254, 262))} r={14} />
            </>
          )}
          {step2 && (
            <>
              <Pop g={gWel} src="welcome2" b={bx("welcome2", "gspec")} lift={lerp(0, 40, prog(t, 260, 268, E.back))} glow={1} r={22} />
              <Pop g={gWel} src="welcome2" b={bx("welcome2", "gbiz")} lift={lerp(0, 40, prog(t, 266, 274, E.back))} glow={1} r={22} />
              <Pop g={gWel} src="welcome2" b={bx("welcome2", "save")} lift={lerp(0, 26, pulse(t, 290, 300))} glow={pulse(t, 290, 306)} r={14} />
            </>
          )}
        </Panel>
        {!account && <Lanes z0={ZB} open={lanesB} rise={[prog(t, 290, 312, E.back), prog(t, 298, 320, E.back)]} glow={[prog(t, 300, 330), 0]} />}
        <Meem3D x={m.x} y={m.y} z={m.z} turn={m.turn} pose={m.pose} W={m.W} />
      </Stage>
      {/* انفراج الحرفين: الدخول من عتمة الكلمة */}
      {!account && doors < 1 && (
        <>
          <div style={{ position: "absolute", top: 0, bottom: 0, left: 0, width: 960 * (1 - doors), background: C.brandLo }} />
          <div style={{ position: "absolute", top: 0, bottom: 0, right: 0, width: 960 * (1 - doors), background: C.brandLo }} />
        </>
      )}
      <Captions f={t} lines={account ? FORK_LINES.slice(1) : FORK_LINES} />
    </>
  );
}

void clamp;

/* إنشاء الحساب وسؤال الترحيب (في آخر الجولة) */
const A0 = 60;
export const ACCOUNT_DUR = 336 - A0;
export const ACCOUNT_SFX = [...FORK_SFX.filter((e) => e.f >= A0 + 10 && e.f < 276), { f: 130, s: "pop", v: 0.4, r: 1.2 }, { f: 290, s: "send", v: 0.55 }].map((e) => ({ ...e, f: e.f - A0 }));
export const accountSteps = () => forkMotion.steps().filter((s) => s.f >= A0 && s.f < 336).map((s) => ({ ...s, f: s.f - A0 }));
export function Account({ t }: { t: number }) {
  return <Fork t={t + A0} account />;
}
