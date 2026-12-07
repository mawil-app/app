import React from "react";
import { staticFile } from "remotion";
import { MeemSVG, MEEM_RATIO, type Pose } from "./Meem";

export interface Cam {
  fx: number;
  fy: number;
  fz: number;
  pitch: number;
  yaw: number;
  dist: number;
}

export const PERSP = 1500;
const RES = 4;

/** المسرح: كاميرا تنظر إلى نقطة التركيز (fx,fy,fz) من مسافة dist */
export function Stage({ cam, children, bg = "transparent" }: { cam: Cam; children: React.ReactNode; bg?: string }) {
  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden", perspective: PERSP, perspectiveOrigin: "50% 50%", background: bg }}>
      <div
        style={{
          position: "absolute",
          left: 960,
          top: 540,
          width: 0,
          height: 0,
          transformStyle: "preserve-3d",
          transform: `translateZ(${PERSP - cam.dist}px) rotateX(${-cam.pitch}deg) rotateY(${cam.yaw}deg) translate3d(${-cam.fx}px, ${-cam.fy}px, ${-cam.fz}px)`,
        }}
      >
        {children}
      </div>
    </div>
  );
}

const abs: React.CSSProperties = { position: "absolute", left: 0, top: 0, transformStyle: "preserve-3d" };

export const img = (src: string): React.CSSProperties => ({
  backgroundImage: `url(${staticFile(src)})`,
  backgroundSize: "100% 100%",
});

/** سطح ممدد على الأرض، مركزه (x,z)، عرضه w وعمقه d، أعلاه باتجاه العمق */
export function Floor({
  x,
  z,
  w,
  d,
  y = 0,
  src,
  style,
  children,
  extra = "",
}: {
  x: number;
  z: number;
  w: number;
  d: number;
  y?: number;
  src?: string;
  style?: React.CSSProperties;
  children?: React.ReactNode;
  extra?: string;
}) {
  return (
    <div
      style={{
        ...abs,
        width: w,
        height: d,
        transform: `translate3d(${x - w / 2}px, ${y - d / 2}px, ${z}px) rotateX(90deg) ${extra}`,
        ...(src ? img(src) : {}),
        ...style,
      }}
    >
      {children}
    </div>
  );
}

/** لوح قائم قاعدته على الأرض عند (x,z). hinge: دوران حول الحافة السفلية (90 = ممدد للخلف) */
export function Wall({
  x,
  z,
  w,
  h,
  y = 0,
  rotY = 0,
  hinge = 0,
  src,
  style,
  children,
  extra = "",
}: {
  x: number;
  z: number;
  w: number;
  h: number;
  y?: number;
  rotY?: number;
  hinge?: number;
  src?: string;
  style?: React.CSSProperties;
  children?: React.ReactNode;
  extra?: string;
}) {
  return (
    <div
      style={{
        ...abs,
        width: w,
        height: h,
        transformOrigin: "50% 100%",
        transform: `translate3d(${x - w / 2}px, ${y - h}px, ${z}px) rotateY(${rotY}deg) rotateX(${hinge}deg) ${extra}`,
        ...(src ? img(src) : {}),
        ...style,
      }}
    >
      {children}
    </div>
  );
}

/** ظل ناعم على الأرض */
export function Shadow({ x, z, w, o = 0.22 }: { x: number; z: number; w: number; o?: number }) {
  return (
    <Floor
      x={x}
      z={z}
      w={w}
      d={w * 0.42}
      y={-0.5}
      style={{ background: `radial-gradient(closest-side, rgba(30,38,72,${o}), rgba(30,38,72,0))` }}
    />
  );
}

/** الميم مجسّماً: طبقات متتالية تعطيه سماكة مطفية */
export function Meem3D({ x, y = 0, z, turn, pose, W, layers = 9 }: { x: number; y?: number; z: number; turn: number; pose: Pose; W: number; layers?: number }) {
  const H = W * MEEM_RATIO;
  const step = W * 0.011;
  const shadowW = W * 0.8 * (1 / (1 + Math.max(0, -y) / 260));
  return (
    <>
      <Shadow x={x} z={z} w={shadowW} o={0.26 / (1 + Math.max(0, -y) / 200)} />
      <div
        style={{
          ...abs,
          width: W,
          height: H,
          transformOrigin: "50% 98.5%",
          transform: `translate3d(${x - W / 2}px, ${y - H * 0.985}px, ${z}px) rotateY(${turn}deg)`,
        }}
      >
        {Array.from({ length: layers }).map((_, i) => {
          const layer = i === 0 ? "front" : i === layers - 1 ? "back" : "side";
          // يُرسم بحجم أكبر ثم يُصغَّر ليبقى حاداً عند الاقتراب منه
          return (
            <div
              key={i}
              style={{ ...abs, width: W * RES, height: H * RES, transformOrigin: "0 0", transform: `translateZ(${(layers / 2 - i) * step}px) scale(${1 / RES})` }}
            >
              <MeemSVG pose={pose} id={`m${i}`} layer={layer} />
            </div>
          );
        })}
      </div>
    </>
  );
}
