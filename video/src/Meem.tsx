import React from "react";
import { C } from "./lib";

/**
 * الميم: شعار موئل نفسه، بلا ملامح وجه. تُضاف له رجلان هندسيتان (قضيبان ومفصل لافندر)
 * والجسم هو مسارات الشعار الأصلية كما هي في apps/web/src/components/Logo.tsx.
 */
export interface Pose {
  phase: number; // طور المشي بالراديان
  walk: number; // 0..1 شدة المشي
  swing: number; // -1..1 اتجاه الخطوة في مستوى الشخصية
  squash: number; // سالب = انضغاط، موجب = تمدد
  lean: number; // ميلان الجسم بالدرجات
  tuck: number; // 0..1 ضم الرجلين في القفز
  legs: number; // 0..1 ظهور الرجلين (0 = الشعار الأصلي تماماً)
}

export const restPose: Pose = { phase: 0, walk: 0, swing: 0, squash: 0, lean: 0, tuck: 0, legs: 1 };

// صندوق الرسم: الشعار (350 315 580 475) + مساحة الرجلين في الأسفل
export const VB = { x: 330, y: 300, w: 620, h: 540 };
export const LOGO_BOX = { x: 350, y: 315, w: 580, h: 475 };
const GROUND = 832;
const HIPS: [number, number][] = [
  [598, 652],
  [718, 652],
];
const A = 92; // الفخذ
const B = 92; // الساق

function ik(h: [number, number], f: [number, number], bend: number): [number, number] {
  const dx = f[0] - h[0];
  const dy = f[1] - h[1];
  const d = Math.max(30, Math.min(A + B - 0.5, Math.hypot(dx, dy)));
  const base = Math.atan2(dy, dx);
  const al = Math.acos(Math.max(-1, Math.min(1, (A * A + d * d - B * B) / (2 * A * d))));
  const ang = base + bend * al;
  return [h[0] + A * Math.cos(ang), h[1] + A * Math.sin(ang)];
}

const BODY = {
  lav: "M458 520 C458 458 495 413 560 413 L800 413 L800 600 C800 638 772 665 735 665 L540 665 C490 665 458 630 458 590 Z",
  navy: "M595 545 L595 485 C595 395 665 325 755 325 C845 325 915 395 915 485 L915 600 L800 715 L800 505 C800 468 774 440 737 440 L715 440 Z",
  nfold: "M737 440 C820 448 885 492 915 560 L915 600 L800 715 L800 505 C800 468 774 440 737 440 Z",
  rib: "M365 778 C420 700 540 625 692 556 L798 548 C798 548 700 549 610 550 C480 556 398 622 365 722 Z",
  fold: "M592 551 L694 555 C640 582 575 610 520 640 C545 600 565 572 592 551 Z",
};

export function Defs({ id }: { id: string }) {
  return (
    <defs>
      <linearGradient id={`${id}-lav`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#C3BAD8" />
        <stop offset="1" stopColor="#A397BF" />
      </linearGradient>
      <linearGradient id={`${id}-rib`} x1="0" y1="1" x2="1" y2="0">
        <stop offset="0" stopColor="#B2A8CB" />
        <stop offset=".55" stopColor="#A59AC1" />
        <stop offset="1" stopColor="#B8AED0" />
      </linearGradient>
      <linearGradient id={`${id}-navy`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#3E5088" />
        <stop offset="1" stopColor="#2A3A6C" />
      </linearGradient>
      <linearGradient id={`${id}-fold`} x1="1" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#3F3763" stopOpacity=".95" />
        <stop offset="1" stopColor="#8C84A6" stopOpacity="0" />
      </linearGradient>
      <linearGradient id={`${id}-nfold`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#1E2648" stopOpacity="0" />
        <stop offset=".35" stopColor="#1E2648" stopOpacity=".55" />
        <stop offset="1" stopColor="#1E2648" stopOpacity=".35" />
      </linearGradient>
      <linearGradient id={`${id}-leg`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#34477f" />
        <stop offset="1" stopColor="#1e2648" />
      </linearGradient>
      <mask id={`${id}-hole`}>
        <rect x="300" y="300" width="700" height="500" fill="#fff" />
        <path d="M597 546 L715 440 L737 440 C774 440 800 468 800 505 L800 547 Z" fill="#000" />
      </mask>
    </defs>
  );
}

/** جسم الشعار: tone=front بالتدرجات الأصلية، أو لون مصمت لطبقات العمق */
export function LogoBody({ id, tone }: { id: string; tone: "front" | { lav: string; navy: string } }) {
  if (tone === "front")
    return (
      <g>
        <path mask={`url(#${id}-hole)`} d={BODY.lav} fill={`url(#${id}-lav)`} />
        <path d={BODY.navy} fill={`url(#${id}-navy)`} />
        <path d={BODY.nfold} fill={`url(#${id}-nfold)`} />
        <path d={BODY.rib} fill={`url(#${id}-rib)`} />
        <path d={BODY.fold} fill={`url(#${id}-fold)`} />
      </g>
    );
  return (
    <g>
      <path mask={`url(#${id}-hole)`} d={BODY.lav} fill={tone.lav} />
      <path d={BODY.navy} fill={tone.navy} />
      <path d={BODY.rib} fill={tone.lav} />
    </g>
  );
}

function Legs({ id, p }: { id: string; p: Pose }) {
  if (p.legs <= 0.001) return null;
  const crouch = Math.max(0, -p.squash);
  const els: React.ReactNode[] = [];
  HIPS.forEach((h0, i) => {
    const ph = p.phase + i * Math.PI;
    const hip: [number, number] = [h0[0], h0[1] + crouch * 46];
    const stride = 40 * p.walk * p.swing;
    const lift = 26 * p.walk * Math.max(0, Math.cos(ph)) + p.tuck * 52;
    const len = (A + B) * p.legs;
    const groundY = Math.min(GROUND - 8, hip[1] + len - 4);
    const foot: [number, number] = [h0[0] + (i === 0 ? -6 : 6) + stride * Math.sin(ph), groundY - lift];
    // اتجاه ثني الركبة: للأمام عند المشي الجانبي، وللخارج عند المشي نحو الكاميرا
    const fwd = Math.abs(p.swing) > 0.35 ? Math.sign(p.swing) : i === 0 ? -1 : 1;
    const bend = fwd > 0 ? -1 : 1;
    const knee = p.legs < 1 ? ([(hip[0] + foot[0]) / 2, (hip[1] + foot[1]) / 2] as [number, number]) : ik(hip, foot, bend);
    const fdir = Math.abs(p.swing) > 0.35 ? Math.sign(p.swing) : i === 0 ? -1 : 1;
    els.push(
      <g key={i} opacity={Math.min(1, p.legs * 3)}>
        <path
          d={`M${hip[0]} ${hip[1]} L${knee[0]} ${knee[1]} L${foot[0]} ${foot[1]}`}
          stroke={`url(#${id}-leg)`}
          strokeWidth={15}
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
        <circle cx={knee[0]} cy={knee[1]} r={9.5} fill={C.lav} />
        <rect x={foot[0] - 22 + fdir * 8} y={foot[1] - 3} width={44} height={13} rx={6.5} fill={C.brandLo} />
      </g>,
    );
  });
  return <>{els}</>;
}

/** رسم الميم في وضعية معينة. depth: طبقة للعمق (بلا تدرجات) */
export function MeemSVG({ pose, id, layer }: { pose: Pose; id: string; layer: "front" | "side" | "back" }) {
  const crouch = Math.max(0, -pose.squash);
  const sy = 1 + pose.squash * 0.16;
  const sx = 1 - pose.squash * 0.09;
  const bob = -pose.walk * 7 * Math.abs(Math.sin(pose.phase));
  const dy = crouch * 46 * pose.legs + bob + (1 - pose.legs) * 0;
  const legsShift = (1 - pose.legs) * 0;
  const tone =
    layer === "front"
      ? ("front" as const)
      : layer === "side"
        ? { lav: "#8a80aa", navy: "#1c2549" }
        : { lav: "#9d93bb", navy: "#243163" };
  return (
    <svg viewBox={`${VB.x} ${VB.y} ${VB.w} ${VB.h}`} width="100%" height="100%" style={{ display: "block", overflow: "visible" }}>
      <Defs id={id} />
      {layer !== "side" && <Legs id={id} p={pose} />}
      <g transform={`translate(0 ${dy + legsShift}) rotate(${pose.lean} 660 700) translate(660 700) scale(${sx} ${sy}) translate(-660 -700)`}>
        <LogoBody id={id} tone={tone} />
      </g>
    </svg>
  );
}

/** نسبة الارتفاع إلى العرض لصندوق الميم */
export const MEEM_RATIO = VB.h / VB.w;
