import React, { useEffect, useMemo, useState } from "react";
import { AbsoluteFill, Audio, Sequence, continueRender, delayRender, staticFile, useCurrentFrame } from "remotion";
import { BG, Captions, CaptionsOff, type Line } from "./Kit";
import { Opening, openingSteps } from "./Opening";
import { Paths, PATHS_SFX, pathsMotion } from "./Paths";
import { Circulars, CIRC_SFX, circMotion } from "./Circulars";
import { AskScene, ASK_SFX, askMotion } from "./AskScene";
import { Tools, TOOLS_SFX, toolsMotion } from "./Tools";
import { Explore, EXPLORE_SFX, exploreMotion } from "./Explore";
import { Pro, PRO_SFX, proMotion } from "./Pro";
import { Assist, ASSIST_SFX, assistMotion } from "./Assist";
import { Account, ACCOUNT_SFX, accountSteps } from "./Fork";
import { Space, SPACE_SFX, spaceMotion, SpaceIntro, SPACE_INTRO_SFX, spaceIntroMotion } from "./Space";
import { Ending, END_SFX } from "./Ending";
import VO from "./vo6.json";

/* النسخة المختصرة (أقل من دقيقة و٤٥ ثانية): كل جملة من التعليق تأخذ مقطعاً من المشاهد، يُسرَّع أو يُبطَّأ ليطابق طول الجملة */

type Sfx = { f: number; s: string; v?: number; r?: number };
type Scene = { C: React.FC<{ t: number }>; sfx: Sfx[]; steps: () => { f: number; v: number }[] };
const OPEN_SFX: Sfx[] = [
  ...[482, 486, 490, 494, 498, 502].map((f, i) => ({ f, s: "pop", v: 0.25, r: 1 + i * 0.05 })),
  { f: 600, s: "crouch", v: 0.35 },
  { f: 616, s: "land", v: 0.7 },
  { f: 640, s: "fold", v: 0.75 },
  { f: 690, s: "whoosh", v: 0.45 },
  { f: 712, s: "rise", v: 0.6 },
  { f: 960, s: "whoosh", v: 0.4 },
  { f: 1000, s: "slide", v: 0.6 },
  { f: 1056, s: "whoosh", v: 0.45 },
];
const S = {
  open: { C: Opening, sfx: OPEN_SFX, steps: openingSteps },
  paths: { C: Paths, sfx: PATHS_SFX, steps: pathsMotion.steps },
  ask: { C: AskScene, sfx: ASK_SFX, steps: askMotion.steps },
  explore: { C: Explore, sfx: EXPLORE_SFX, steps: exploreMotion.steps },
  circ: { C: Circulars, sfx: CIRC_SFX, steps: circMotion.steps },
  tools: { C: Tools, sfx: TOOLS_SFX, steps: toolsMotion.steps },
  assist: { C: Assist, sfx: ASSIST_SFX, steps: assistMotion.steps },
  pro: { C: Pro, sfx: PRO_SFX, steps: proMotion.steps },
  account: { C: Account, sfx: ACCOUNT_SFX, steps: accountSteps },
  spaceIntro: { C: SpaceIntro, sfx: SPACE_INTRO_SFX, steps: spaceIntroMotion.steps },
  space: { C: Space, sfx: SPACE_SFX, steps: spaceMotion.steps },
  end: { C: Ending, sfx: END_SFX, steps: () => [] },
} satisfies Record<string, Scene>;
type Key = keyof typeof S;

/** [المشهد، من، إلى، يبدأ بانتقال؟] */
type Src = [Key, number, number, boolean?];
const PLAN: { text: string; em: string[]; src: Src[] }[] = [
  { text: "تبحث عن نظام أو لائحة في إحدى دول مجلس التعاون الخليجي؟ أو عن مختص تستعين بخبرته؟", em: ["نظام", "لائحة", "مختص"], src: [["open", 470, 660]] },
  { text: "مَوْئِل، منصّة تجمع المعرفة والخدمات القانونية لدول الخليج في وجهة واحدة، وتختصر المسافات بين الأفراد والمنشآت والمختصين.", em: ["مَوْئِل", "وجهة", "واحدة"], src: [["open", 660, 1090]] },
  { text: "في مَوْئِل طريقان: لِمَا يُسْتَدَلُّ به، ولِمَن يُسْتَعَانُ به.", em: ["طريقان", "لِمَا", "يُسْتَدَلُّ", "ولِمَن", "يُسْتَعَانُ"], src: [["paths", 0, 175]] },
  { text: "اسأل مَوْئِل، حدّد الدولة واكتب سؤالك، لتحصل على إجابة تستند إلى النصوص النظامية، مدعومة بمصادرها.", em: ["اسأل", "مَوْئِل", "بمصادرها"], src: [["ask", 0, 214, true]] },
  { text: "واستكشف مكتبة قانونية تجمع الأنظمة والتشريعات والقرارات والتعاميم، وتتيح لك الرجوع إلى مصادرها الرسمية.", em: ["واستكشف", "مصادرها", "الرسمية"], src: [["explore", 80, 300, true], ["circ", 70, 214, true]] },
  { text: "ولِفَهْمٍ أعمق، استفد من الأدوات الذكية لتحليل مستنداتك والمقارنة بين الأنظمة والتشريعات.", em: ["لتحليل", "والمقارنة"], src: [["tools", 0, 270, true]] },
  { text: "وحين تحتاج إلى من تستعين بخبرته، استعن مع مَوْئِل، حيث تتنوع الخدمات من المحاماة والاستشارات إلى الترجمة القانونية والتحكيم وتأسيس الشركات.", em: ["استعن", "مَوْئِل"], src: [["assist", 0, 350, true]] },
  { text: "ابحث عن مختص وتواصل معه مباشرة، أو اطلب خدمة واستقبل عروض المختصين، أينما كنت في دول الخليج.", em: ["ابحث", "اطلب", "أينما"], src: [["assist", 350, 630]] },
  { text: "وإن كنت مختصًّا، فلك في مَوْئِل مساحة أيضًا، تُتيح لك إبراز خبراتك وتقديم خدماتك وتوسيع نطاق وصولك إلى المستفيدين في دول الخليج.", em: ["مختصًّا", "مساحة"], src: [["pro", 0, 330, true]] },
  { text: "فرداً كنت أو منشأةً أو مختصاً، أنشئ حسابك واستفد من «مساحتي»، حيث يمكنك حفظ النصوص والإجابات، وتنظيم مستنداتك ومتابعة طلباتك.", em: ["أنشئ", "حسابك", "«مساحتي»"], src: [["account", 20, 236, true], ["spaceIntro", 0, 150, true], ["space", 0, 140, true]] },
];

const FPS = 30;
/** المؤثرات الصوتية مطفأة: كانت مزعجة وتغطي على التعليق */
const SFX_ON = false;
const LEAD = 8;
const GAP = 5;
const END_LEN = 250;
const END_VO_AT = 110; // الجملة الأخيرة مع ظهور العبارة في الختام
const vf = (i: number) => Math.round((VO as number[])[i] * FPS);

type Clip = { k: Key; a: number; b: number; o: number; len: number; cut: boolean };
const clips: Clip[] = [];
const vo: { f: number; i: number }[] = [];
const caps: Line[] = [];

/** تقسيم الجملة الطويلة إلى سطرين أو ثلاثة على الفواصل */
function chunks(text: string, max = 11): string[] {
  const parts = text.split(/(?<=[،؟:])\s/);
  const out: string[] = [];
  for (const p of parts) {
    const last = out[out.length - 1];
    if (last && last.split(" ").length + p.split(" ").length <= max) out[out.length - 1] = `${last} ${p}`;
    else out.push(p);
  }
  return out;
}

let cur = LEAD;
PLAN.forEach((l, i) => {
  const L = vf(i) + GAP + (i === 0 ? 0 : 0);
  const total = l.src.reduce((s, x) => s + (x[2] - x[1]), 0);
  let o = i === 0 ? 0 : cur;
  const segStart = i === 0 ? 0 : cur;
  const segLen = i === 0 ? L + LEAD : L;
  l.src.forEach((x, j) => {
    const len = j === l.src.length - 1 ? segStart + segLen - o : Math.round(((x[2] - x[1]) / total) * segLen);
    clips.push({ k: x[0], a: x[1], b: x[2], o, len, cut: !!x[3] });
    o += len;
  });
  vo.push({ f: cur, i });
  // نص الشاشة: يُوزَّع على طول الجملة بحسب عدد الحروف
  const cs = chunks(l.text);
  const chars = cs.reduce((s, c) => s + c.length, 0);
  let t = cur;
  for (const c of cs) {
    const d = (vf(i) * c.length) / chars;
    caps.push({ from: Math.round(t) + 2, to: Math.round(t + d) - 4, text: c, em: l.em, rate: Math.max(1.5, (d * 0.6) / c.split(" ").length) });
    t += d;
  }
  cur += L;
});
clips.push({ k: "end", a: 0, b: END_LEN, o: cur, len: END_LEN, cut: false });
vo.push({ f: cur + END_VO_AT, i: PLAN.length });
export const DURATION3 = cur + END_LEN;

const local = (c: Clip, f: number) => c.a + ((f - c.o) / c.len) * (c.b - c.a);
const toOut = (c: Clip, t: number) => c.o + ((t - c.a) / (c.b - c.a)) * c.len;

function useFonts() {
  const [h] = useState(() => delayRender("fonts"));
  useEffect(() => {
    Promise.all([
      document.fonts.load(`700 100px Alexandria`, "مَوْئِل"),
      document.fonts.load(`600 100px Alexandria`, "مَوْئِل"),
      document.fonts.load(`500 100px 'IBM Plex Sans Arabic'`, "موئل"),
      document.fonts.load(`600 100px 'IBM Plex Sans Arabic'`, "موئل"),
      document.fonts.load(`700 100px 'IBM Plex Sans Arabic'`, "موئل"),
    ]).then(() => continueRender(h));
  }, [h]);
}

export function Film3() {
  useFonts();
  const f = useCurrentFrame();
  const c = clips.find((x) => f >= x.o && f < x.o + x.len) ?? clips[clips.length - 1];
  const Sc = S[c.k].C;
  // انتقال قصير عند تغيّر المشهد
  let dip = 0;
  for (const x of clips) if (x.cut) dip = Math.max(dip, 1 - Math.min(1, Math.abs(f - x.o) / 7));
  const audio = useMemo(() => {
    const ev: Sfx[] = [];
    const st: { f: number; v: number }[] = [];
    for (const x of clips) {
      const sc = S[x.k];
      for (const e of sc.sfx) if (e.f >= x.a && e.f < x.b) ev.push({ ...e, f: Math.round(toOut(x, e.f)) });
      for (const s of sc.steps()) if (s.f >= x.a && s.f < x.b) st.push({ ...s, f: Math.round(toOut(x, s.f)) });
    }
    return { ev, st };
  }, []);
  return (
    <AbsoluteFill style={{ background: BG }}>
      <CaptionsOff.Provider value>
        <Sc t={local(c, f)} />
      </CaptionsOff.Provider>
      <AbsoluteFill style={{ background: BG, opacity: dip * 0.9 }} />
      <Captions f={f} lines={caps} />
      <Audio src={staticFile("sfx/music.wav")} volume={(v) => 0.045 * Math.min(1, v / 20) * Math.min(1, Math.max(0, (DURATION3 - v) / 45))} />
      {SFX_ON && audio.st.map((s, k) => (
        <Sequence key={`s${k}`} from={s.f} durationInFrames={12} layout="none">
          <Audio src={staticFile(`sfx/step${k % 3}.wav`)} volume={0} />
        </Sequence>
      ))}
      {vo.map((v) => (
        <Sequence key={`v${v.i}`} from={v.f} durationInFrames={vf(v.i) + 10} layout="none">
          <Audio src={staticFile(`vo6/${v.i}.wav`)} volume={1} />
        </Sequence>
      ))}
      {SFX_ON && audio.ev.map((e, k) => (
        <Sequence key={`e${k}`} from={e.f} durationInFrames={90} layout="none">
          <Audio src={staticFile(`sfx/${e.s}.wav`)} volume={0} playbackRate={e.r ?? 1} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
}
