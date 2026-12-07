import React from "react";
import { C, E, FONT_AR, clamp, lerp, prog, pulse, ui } from "./lib";
import { SVC, TILES, svcX, svcZ } from "./timeline";
import { FoldStrip } from "./Gulf";
import { Floor, Wall, img } from "./World";

export function ServicesArea({ f, meemX }: { f: number; meemX: number }) {
  if (f < 2096 || f > 2600) return null;
  const s = SVC.s;
  const seg = pulse(f, 2165, 2185);
  return (
    <>
      <Floor x={svcX(720)} z={svcZ(697.5)} w={1140 * s} d={215 * s} src={ui("floor-services")} />
      <Floor
        x={svcX(529 + 192)}
        z={svcZ(637)}
        w={384 * s}
        d={64 * s}
        y={-1 - seg * 10}
        src={ui("el-segment-services")}
        style={{ borderRadius: 30, boxShadow: seg ? `0 0 0 ${8 * seg}px rgba(183,173,208,${seg})` : undefined }}
      />
      {TILES.map((t, i) => {
        const t0 = 2170 + (3 - i) * 16;
        const up = prog(f, t0, t0 + 30, E.back);
        const w = 220 * s;
        const h = 147 * s;
        const hit = t.id === "lawyer" ? pulse(f, 2245, 2268) : 0;
        return (
          <Wall
            key={t.id}
            x={t.x}
            z={svcZ(975)}
            w={w}
            h={h}
            y={-hit * 20}
            hinge={lerp(90, 0, up)}
            src={ui(`tile-${t.id}`)}
            style={{ borderRadius: 30, boxShadow: `0 ${30 * up}px 60px rgba(30,38,72,${0.14 * up})${hit ? `, 0 0 0 ${10 * hit}px rgba(183,173,208,${hit})` : ""}` }}
          />
        );
      })}
      <Destinations f={f} />
      <Distance f={f} />
    </>
  );
}

/** الوجهتان: «ابحث عن مختص» و«اطلب خدمة» (من صفحة الخدمة الفعلية) */
function Destinations({ f }: { f: number }) {
  if (f < 2250 || f > 2420) return null;
  const up = prog(f, 2252, 2290, E.out);
  const flip = prog(f, 2326, 2346, E.io);
  const out = prog(f, 2380, 2410);
  const W = 990 * 1.6;
  const H = 78 * 1.6;
  const show = flip < 0.5 ? "head-find" : "head-request";
  const ang = flip < 0.5 ? flip * 180 : (flip - 1) * 180;
  return (
    <Wall
      x={3100}
      z={-2720}
      w={W}
      h={H}
      y={lerp(0, -420, up)}
      hinge={ang}
      src={ui(show)}
      style={{ borderRadius: 24, opacity: up * (1 - out), boxShadow: "0 30px 70px rgba(30,38,72,.16)" }}
    />
  );
}

function Person({ size }: { size: number }) {
  return (
    <svg viewBox="0 0 48 48" width={size} height={size}>
      <circle cx="24" cy="17" r="7.5" fill="none" stroke="#fff" strokeWidth="3.4" />
      <path d="M10 39c1.5-8 7-12 14-12s12.5 4 14 12" fill="none" stroke="#fff" strokeWidth="3.4" strokeLinecap="round" />
    </svg>
  );
}

/** تقريب المسافة: المستخدم في الكويت، والمختص في الإمارات */
function Distance({ f }: { f: number }) {
  if (f < 2340) return null;
  const appear = prog(f, 2344, 2380, E.out);
  const F = prog(f, 2412, 2492, E.io);
  const z = -2280;
  const ax = lerp(1250, 2700 - 330, F);
  const bx = lerp(4250, 2700 + 360, F);
  const meet = pulse(f, 2490, 2540);
  const km = Math.round(850 * (1 - F));
  const tileW = 220 * 2.4;
  const tileH = 147 * 2.4;
  return (
    <>
      {/* أنت */}
      <Floor x={ax} z={z} w={260} d={260} y={-1} style={{ borderRadius: "50%", background: C.brand, opacity: appear, display: "grid", placeItems: "center" }}>
        <Person size={150} />
      </Floor>
      <Wall x={ax} z={z - 170} w={112 * 2.2} h={46 * 2.2} y={-40} src={ui("chip-kw")} style={{ borderRadius: 60, opacity: appear }} />
      <Floor x={ax} z={z + 190} w={300} d={80} y={-1} style={{ opacity: appear }}>
        <div style={{ fontFamily: FONT_AR, fontSize: 54, fontWeight: 600, color: C.ink, textAlign: "center", lineHeight: "80px" }}>أنت</div>
      </Floor>
      {/* المختص */}
      <Wall x={bx} z={z} w={tileW} h={tileH} src={ui("tile-lawyer")} style={{ borderRadius: 30, opacity: appear, boxShadow: "0 30px 60px rgba(30,38,72,.14)" }} />
      <Wall x={bx} z={z - 150} w={96 * 2.6} h={46 * 2.6} y={-tileH - 20} src={ui("chip-ae")} style={{ borderRadius: 60, opacity: appear }} />
      <FoldStrip x0={ax + 140} x1={Math.max(ax + 141, bx - tileW / 2 - 20)} z={z} full={4250 - tileW / 2 - 20 - 1250 - 140} panels={18} label={F < 0.97 ? `${km} كم` : undefined} alpha={appear * (1 - prog(f, 2488, 2500))} />
      {meet > 0 && (
        <Floor
          x={2700}
          z={z}
          w={lerp(100, 1400, prog(f, 2490, 2545, E.out))}
          d={lerp(100, 1400, prog(f, 2490, 2545, E.out))}
          y={-2}
          style={{ borderRadius: "50%", border: `${lerp(16, 2, prog(f, 2490, 2545))}px solid ${C.lav}`, opacity: clamp(1 - prog(f, 2510, 2548)) }}
        />
      )}
    </>
  );
}
