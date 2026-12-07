import React from "react";
import { C, E, FONT_AR, clamp, lerp, prog, ui } from "./lib";
import { Floor, Wall, img } from "./World";

/**
 * الشريط القابل للطي (أكورديون): المسافة بين نقطتين تُطوى كالورق.
 * length: الطول الحالي، full: الطول الأصلي. القمم ترتفع عن الأرض.
 */
export function FoldStrip({
  x0,
  x1,
  z,
  full,
  depth = 90,
  panels = 10,
  label,
  alpha = 1,
}: {
  x0: number;
  x1: number;
  z: number;
  full: number;
  depth?: number;
  panels?: number;
  label?: string;
  alpha?: number;
}) {
  const len = Math.max(1, x1 - x0);
  const w = full / panels;
  const cos = clamp(len / full, 0.02, 1);
  const th = Math.acos(cos); // زاوية الطي
  const pw = w * cos;
  const rise = w * Math.sin(th);
  return (
    <>
      {Array.from({ length: panels }).map((_, i) => {
        const cx = x0 + pw * (i + 0.5);
        const up = i % 2 === 0;
        const ang = ((up ? 1 : -1) * th * 180) / Math.PI;
        const shade = up ? 1 - Math.sin(th) * 0.12 : 1 - Math.sin(th) * 0.28;
        return (
          <Floor
            key={i}
            x={cx}
            z={z}
            w={w + 0.6}
            d={depth}
            y={-rise / 2}
            extra={`rotateY(${ang}deg)`}
            style={{
              opacity: alpha,
              background: `rgb(${Math.round(236 * shade)}, ${Math.round(236 * shade)}, ${Math.round(243 * shade)})`,
              borderTop: "1px solid rgba(52,71,127,.10)",
              borderBottom: "1px solid rgba(52,71,127,.10)",
            }}
          >
            <div
              style={{
                position: "absolute",
                left: 0,
                right: 0,
                top: depth / 2 - 2,
                height: 4,
                backgroundImage: `repeating-linear-gradient(90deg, ${C.brand} 0 18px, transparent 18px 34px)`,
                opacity: 0.55,
              }}
            />
          </Floor>
        );
      })}
      {label && (
        <Floor x={(x0 + x1) / 2} z={z + depth / 2 + 80} w={560} d={130} y={-1} style={{ opacity: alpha * clamp(cos * 1.4 - 0.1) }}>
          <div style={{ fontFamily: FONT_AR, fontSize: 92, fontWeight: 600, color: C.inkDim, textAlign: "center", direction: "rtl", lineHeight: "130px" }}>
            {label}
          </div>
        </Floor>
      )}
    </>
  );
}

const KM = [545, 430, 140, 310, 420]; // تقريباً بين العواصم: الرياض، الكويت، المنامة، الدوحة، أبوظبي، مسقط
const ORDER = ["sa", "kw", "bh", "qa", "ae", "om"];
const PX_PER_KM = 2.4;
const Z = 560;
const GAP = 520;

export function Gulf({ f, hi = {} }: { f: number; hi?: Record<string, number> }) {
  if (f > 430) return null;
  const F = prog(f, 200, 300, E.io);
  const lens = KM.map((k) => lerp(k * PX_PER_KM, GAP, F));
  const total = lens.reduce((a, b) => a + b, 0);
  const start = lerp(-1700, -total / 2, F);
  const xs = [start];
  lens.forEach((l) => xs.push(xs[xs.length - 1] + l));
  const collapse = prog(f, 300, 345, E.in);
  const fade = 1 - prog(f, 330, 360);
  return (
    <>
      {/* الشرائط */}
      {lens.map((l, i) => {
        const km = Math.round(KM[i] * (1 - F));
        const appear = prog(f, 4 + i * 6, 40 + i * 6, E.out);
        const x0 = xs[i] + 260;
        const x1 = xs[i] + 260 + Math.max(0, l - 520) * appear;
        return (
          <FoldStrip
            key={i}
            x0={x0}
            x1={Math.max(x0 + 1, x1)}
            z={Z + 40}
            full={Math.max(1, (KM[i] * PX_PER_KM - 520) * appear)}
            panels={Math.max(2, Math.round(KM[i] / 45))}
            label={F < 0.98 ? `${km} كم` : undefined}
            alpha={fade * appear}
          />
        );
      })}
      {/* الدول: شرائح الدول من الموقع نفسه */}
      {ORDER.map((id, i) => {
        const pop = prog(f, 2 + i * 7, 26 + i * 7, E.back);
        const cx = lerp(xs[i], 0, collapse);
        const hv = hi[id] ?? 0;
        const s = (1 - collapse) * pop * (1 + 0.28 * hv);
        const w = 112 * 4.4 * s;
        const h = 46 * 4.4 * s;
        return (
          <React.Fragment key={id}>
            <Floor
              x={cx}
              z={Z}
              w={260 * s}
              d={110 * s}
              y={-0.5}
              style={{ borderRadius: "50%", background: "radial-gradient(closest-side, rgba(183,173,208,.55), rgba(183,173,208,0))" }}
            />
            <Wall x={cx} z={Z} w={6} h={230 * s} style={{ background: C.lav, opacity: 0.8 }} />
            <Wall x={cx} z={Z} w={w} h={h} y={-230 * s} style={{ ...img(ui(`chip-${id}`)), borderRadius: h / 2, boxShadow: hv > 0 ? `0 0 0 ${14 * hv}px rgba(183,173,208,${0.8 * hv}), 0 0 ${90 * hv}px rgba(52,71,127,${0.45 * hv})` : undefined }} />
          </React.Fragment>
        );
      })}
      {/* نقطة الالتقاء */}
      {f > 320 && (
        <Floor
          x={0}
          z={Z}
          w={lerp(30, 900, prog(f, 330, 400, E.out))}
          d={lerp(30, 900, prog(f, 330, 400, E.out))}
          y={-1}
          style={{
            borderRadius: "50%",
            border: `${lerp(14, 1, prog(f, 330, 400))}px solid ${C.lav}`,
            opacity: 1 - prog(f, 370, 410),
          }}
        />
      )}
    </>
  );
}
