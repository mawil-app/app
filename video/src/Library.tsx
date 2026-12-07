import React from "react";
import { C, E, lerp, prog, pulse, ui } from "./lib";
import { CHIPS, HOME, HOP0, homeX, homeZ } from "./timeline";
import { Floor, Wall, img } from "./World";

/** بطاقة ممددة على الصفحة بنفس موضعها في الموقع */
function Piece({ src, px, py, pw, ph, lift = 0, glow = 0 }: { src: string; px: number; py: number; pw: number; ph: number; lift?: number; glow?: number }) {
  const s = HOME.s;
  return (
    <Floor
      x={homeX(px + pw / 2)}
      z={homeZ(py + ph / 2)}
      w={pw * s}
      d={ph * s}
      y={-1 - lift}
      style={{ ...img(ui(src)), borderRadius: 18, boxShadow: glow ? `0 0 0 ${6 * glow}px rgba(183,173,208,${0.9 * glow}), 0 ${30 * glow}px ${60 * glow}px rgba(30,38,72,${0.18 * glow})` : undefined }}
    />
  );
}

export function HomeFloor({ f }: { f: number }) {
  if (f < 820 || f > 1640) return null;
  const s = HOME.s;
  const W = HOME.w * s;
  const D = HOME.h * s;
  // انفتاح «استكشف مع موئل» كما في الموقع: دائرة تتسع من العدسة
  const open = prog(f, 1524, 1578, E.in);
  const lens = { x: homeX(720), z: homeZ(447) };
  const landLaws = pulse(f, 1084, 1110);
  const landCirc = pulse(f, 1186, 1212);
  return (
    <>
      <Floor x={0} z={HOME.bottom - D / 2} w={W} d={D} y={0} src={ui("page-home-full")} />
      <Piece src="card-laws" px={724} py={794} pw={446} ph={105} lift={landLaws * 6} glow={landLaws} />
      <Piece src="card-circulars" px={270} py={794} pw={446} ph={105} lift={landCirc * 6} glow={landCirc} />
      {CHIPS.map((c, i) => {
        const land = HOP0 + i * 18 + 14;
        const g = pulse(f, land, land + 16);
        const chipW = (c.id === "sa" ? 104 : c.id === "om" ? 83 : c.id === "qa" ? 76 : c.id === "kw" ? 92 : 96) + 8;
        return (
          <Floor
            key={c.id}
            x={c.x}
            z={c.z}
            w={chipW * s}
            d={46 * s}
            y={-1 - g * 14}
            src={ui(`chip-${c.id}`)}
            style={{ borderRadius: 60, boxShadow: g ? `0 0 0 ${8 * g}px rgba(183,173,208,${g})` : undefined }}
          />
        );
      })}
      {f > 1520 && (
        <Floor
          x={lens.x}
          z={lens.z}
          w={lerp(10, 9000, open)}
          d={lerp(10, 9000, open)}
          y={-3}
          style={{ borderRadius: "50%", background: C.bg }}
        />
      )}
    </>
  );
}

/** لوحتا المكتبة: تنهضان من بطاقتي «الأنظمة» و«القرارات» ثم تنزاحان كبابين */
export function LibraryWalls({ f }: { f: number }) {
  if (f < 1086 || f > 1320) return null;
  const slide = prog(f, 1258, 1300, E.io);
  const items = [
    { src: "page-library", x: homeX(947), t0: 1092, side: 1 },
    { src: "page-gazette", x: homeX(493), t0: 1190, side: -1 },
  ];
  const W = 2100;
  const H = W / 1.6;
  return (
    <>
      {items.map((it) => {
        const up = prog(f, it.t0, it.t0 + 52, E.out);
        if (up <= 0) return null;
        return (
          <Wall
            key={it.src}
            x={lerp(it.x, it.side * 2300, slide)}
            z={homeZ(794) - 70}
            w={W}
            h={H}
            hinge={lerp(90, 0, up)}
            src={ui(it.src)}
            style={{ borderRadius: 22, boxShadow: "0 40px 90px rgba(30,38,72,.18)", opacity: 1 - prog(f, 1290, 1312) }}
          />
        );
      })}
    </>
  );
}
