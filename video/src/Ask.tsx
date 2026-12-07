import React from "react";
import { staticFile } from "remotion";
import { C, E, FONT_AR, clamp, lerp, prog, pulse, ui } from "./lib";
import { ASK, askInputZ } from "./timeline";
import { Floor, Wall, img } from "./World";

const S = 2.4;
const Q = "كم مدة الإجازة السنوية للعامل؟";

/** إبراز (مثل قلم التظليل) فوق جزء من صورة، بالنسب */
function Mark({ x0, x1, y0, y1, p, color = "rgba(183,173,208,.55)" }: { x0: number; x1: number; y0: number; y1: number; p: number; color?: string }) {
  if (p <= 0) return null;
  const w = (x1 - x0) * p;
  return (
    <div
      style={{
        position: "absolute",
        left: `${(x1 - w) * 100}%`,
        width: `${w * 100}%`,
        top: `${y0 * 100}%`,
        height: `${(y1 - y0) * 100}%`,
        background: color,
        borderRadius: 6,
        mixBlendMode: "multiply",
      }}
    />
  );
}

export function AskArea({ f, meemX }: { f: number; meemX: number }) {
  if (f < 1540 || f > 2140) return null;
  const up = prog(f, 1548, 1592, E.out);
  const typed = clamp((760 - meemX) / 1400);
  const chars = f < 1620 ? 0 : Math.round(Q.length * typed);
  const press = pulse(f, 1753, 1768);
  const analyzeOn = prog(f, 1928, 1940);
  const compareOn = prog(f, 2012, 2024);
  // مواضع أزرار الأوضاع داخل مربع البحث (بالبكسل في الموقع)
  const chip = (x0: number, x1: number, on: number) =>
    on > 0 && (
      <div
        style={{
          position: "absolute",
          left: x0 * S,
          width: (x1 - x0) * S,
          top: 8 * S,
          height: 38 * S,
          borderRadius: 14 * S,
          boxShadow: `0 0 0 ${5 * on}px rgba(183,173,208,${on})`,
        }}
      />
    );
  return (
    <>
      <Floor x={0} z={ASK.z} w={ASK.w} d={ASK.d} y={-4 - (1 - up) * 0} style={{ ...img(ui("el-composer")), opacity: up, borderRadius: 40 }} extra={`scale(${lerp(0.86, 1, up)})`}>
        {/* إخفاء النص الإرشادي وكتابة السؤال خلف خطوات الميم */}
        {f >= 1615 && (
          <div style={{ position: "absolute", left: 470 * S, width: 250 * S, top: 64 * S, height: 42 * S, background: "#fff" }} />
        )}
        {chars > 0 && (
          <div
            style={{
              position: "absolute",
              right: 16 * S,
              top: 66 * S,
              fontFamily: FONT_AR,
              fontSize: 17 * S,
              lineHeight: `${38 * S}px`,
              color: C.ink,
              direction: "rtl",
              whiteSpace: "nowrap",
            }}
          >
            {Q.slice(0, chars)}
            <span style={{ display: "inline-block", width: 3, height: 22 * S, marginRight: 4, verticalAlign: "middle", background: C.brand, opacity: f < 1760 ? (Math.floor(f / 8) % 2 ? 1 : 0.2) : 0 }} />
          </div>
        )}
        {/* زر الإرسال */}
        <div style={{ position: "absolute", left: 9 * S, top: 62 * S, width: 44 * S, height: 44 * S, borderRadius: 12 * S, boxShadow: press ? `0 0 0 ${8 * press}px rgba(52,71,127,${0.5 * press})` : undefined }} />
        {chip(485, 588, analyzeOn)}
        {chip(352, 474, compareOn)}
      </Floor>
      <Answer f={f} />
      <Analyze f={f} />
      <Compare f={f} />
    </>
  );
}

function Answer({ f }: { f: number }) {
  if (f < 1752) return null;
  const qT = prog(f, 1755, 1792, E.out);
  const aUp = prog(f, 1768, 1822, E.out);
  const AW = 802 * S;
  const AH = 235 * S;
  const AZ = -3990;
  const lensT = prog(f, 1832, 1900, E.io);
  const lensOn = pulse(f, 1828, 1910) > 0 ? Math.min(1, pulse(f, 1828, 1910) * 3) : 0;
  const lx = lerp(0.86, 0.32, lensT);
  const ly = 0.31;
  const LENS = 300;
  const srcT = prog(f, 1898, 1932, E.out);
  const out = prog(f, 1922, 1950);
  return (
    <>
      {/* السؤال يطير من زر الإرسال */}
      <Wall
        x={lerp(-805, 900, qT)}
        z={lerp(askInputZ, AZ + 10, qT)}
        y={lerp(0, -AH - 120, qT)}
        w={225 * S}
        h={79 * S}
        hinge={lerp(90, 0, qT)}
        src={ui("el-question")}
        style={{ borderRadius: 30, opacity: (qT > 0 ? 1 : 0) * (1 - out) }}
      />
      <Wall x={0} z={AZ} w={AW} h={AH} hinge={lerp(90, 0, aUp)} src={ui("el-answer")} style={{ borderRadius: 40, boxShadow: "0 50px 100px rgba(30,38,72,.15)", opacity: 1 - out }}>
        <Mark x0={0.533} x1={0.76} y0={0.262} y1={0.365} p={prog(f, 1846, 1872)} />
        <Mark x0={0.295} x1={0.374} y0={0.262} y1={0.365} p={prog(f, 1874, 1890)} />
        {/* المرجع [1] */}
        <div
          style={{
            position: "absolute",
            left: `${55.7 - 1.5}%`,
            top: `${42.7 - 4}%`,
            width: "3%",
            height: "8%",
            borderRadius: 10,
            boxShadow: `0 0 0 ${10 * pulse(f, 1890, 1910)}px rgba(183,173,208,${pulse(f, 1890, 1910)})`,
          }}
        />
        {lensOn > 0 && (
          <div
            style={{
              position: "absolute",
              left: `calc(${lx * 100}% - ${LENS / 2}px)`,
              top: `calc(${ly * 100}% - ${LENS / 2}px)`,
              width: LENS,
              height: LENS,
              borderRadius: "50%",
              overflow: "hidden",
              opacity: lensOn,
              boxShadow: `0 0 0 10px ${C.brand}, 0 0 0 16px rgba(183,173,208,.8), 0 30px 60px rgba(30,38,72,.3)`,
              background: C.bg2,
            }}
          >
            <div
              style={{
                position: "absolute",
                width: AW * 1.8,
                height: AH * 1.8,
                left: LENS / 2 - lx * AW * 1.8,
                top: LENS / 2 - ly * AH * 1.8,
                backgroundImage: `url(${staticFile(ui("el-answer"))})`,
                backgroundSize: "100% 100%",
              }}
            />
          </div>
        )}
      </Wall>
      {/* مصدر الإجابة ينفصل من رقم المرجع */}
      {srcT > 0 && (
        <Wall
          x={lerp(-0.06 * AW, -AW / 2 - 420, srcT)}
          z={AZ + lerp(0, 160, srcT)}
          y={lerp(-AH * 0.57, -AH * 0.55, srcT)}
          w={305 * S * lerp(0.2, 1, srcT)}
          h={108 * S * lerp(0.2, 1, srcT)}
          src={ui("el-source")}
          style={{ borderRadius: 30, boxShadow: "0 30px 70px rgba(30,38,72,.18)", opacity: 1 - out }}
        />
      )}
    </>
  );
}

/** «تحليل مستند»: ورقة تنبسط على الأرض ويمرّ عليها خط القراءة */
function Analyze({ f }: { f: number }) {
  if (f < 1926 || f > 2060) return null;
  const open = prog(f, 1928, 1962, E.out);
  const scan = prog(f, 1962, 2004, E.io);
  const out = prog(f, 2010, 2040);
  const W = 840 * S;
  const D = 240 * S;
  return (
    <Floor x={-1700} z={-3480} w={W} d={D * open} y={-2} src={ui("doc-labor")} style={{ borderRadius: 30, opacity: 1 - out, boxShadow: "0 20px 60px rgba(30,38,72,.12)" }}>
      <Mark x0={0.74} x1={0.97} y0={0.03} y1={0.14} p={prog(f, 1966, 1980)} />
      <Mark x0={0.87} x1={0.965} y0={0.29} y1={0.4} p={prog(f, 1978, 1990)} />
      <Mark x0={0.74} x1={0.962} y0={0.46} y1={0.57} p={prog(f, 1988, 2002)} />
      {scan > 0 && scan < 1 && (
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: `${scan * 100}%`,
            height: 8,
            background: C.brand,
            boxShadow: `0 0 40px 18px rgba(183,173,208,.8)`,
            borderRadius: 4,
          }}
        />
      )}
    </Floor>
  );
}

/** «مقارنة تشريعية»: نصّان ينزلقان متقابلين وتتصل مواضع التشابه */
function Compare({ f }: { f: number }) {
  if (f < 2008 || f > 2120) return null;
  const inT = prog(f, 2012, 2046, E.out);
  const link = prog(f, 2046, 2078, E.io);
  const out = prog(f, 2090, 2118);
  const H = 420;
  const AW = H * 3.5;
  const BW = H * (1368 / 660);
  const gap = 170;
  const cx = -1700;
  const z = -3960;
  const ax = cx + gap / 2 + AW / 2 + lerp(900, 0, inT);
  const bx = cx - gap / 2 - BW / 2 - lerp(900, 0, inT);
  const rows = [0.15, 0.48, 0.8];
  return (
    <>
      <Wall x={ax} z={z} w={AW} h={H} y={-60} src={ui("doc-labor")} style={{ borderRadius: 26, opacity: inT * (1 - out), boxShadow: "0 30px 70px rgba(30,38,72,.15)" }} />
      <Wall x={bx} z={z} w={BW} h={H} y={-60} src={ui("doc-gazette-list")} style={{ borderRadius: 26, opacity: inT * (1 - out), boxShadow: "0 30px 70px rgba(30,38,72,.15)" }} />
      {rows.map((r, i) => {
        const p = clamp(link * 1.6 - i * 0.3);
        if (p <= 0) return null;
        const w = gap + 120;
        return (
          <Wall
            key={i}
            x={cx}
            z={z + 2}
            w={w * p}
            h={6}
            y={-60 - H * (1 - r)}
            style={{ background: C.brand, borderRadius: 3, opacity: 1 - out, boxShadow: "0 0 18px rgba(183,173,208,.9)" }}
          />
        );
      })}
    </>
  );
}
