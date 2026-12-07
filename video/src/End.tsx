import React, { useEffect, useState } from "react";
import { continueRender, delayRender } from "remotion";
import { C, E, FONT_AR, FONT_BRAND, clamp, lerp, prog, track } from "./lib";
import { LOGO_BOX, MeemSVG, VB, restPose } from "./Meem";

export interface GlyphMask {
  url: string;
  w: number;
  h: number;
  u: number;
  v: number;
}

/** يرسم كلمة «مَوْئِل» في لوحة (بنفس خط الموقع) لاستعمالها قناعاً */
export function useGlyphMask(): GlyphMask | null {
  const [m, setM] = useState<GlyphMask | null>(null);
  const [handle] = useState(() => delayRender("glyph mask"));
  useEffect(() => {
    (async () => {
      await document.fonts.load(`700 200px Alexandria`, "مَوْئِل");
      await document.fonts.ready;
      const cw = 3600;
      const ch = 1800;
      const c = document.createElement("canvas");
      c.width = cw;
      c.height = ch;
      const g = c.getContext("2d")!;
      g.fillStyle = "#000";
      g.font = `700 900px Alexandria`;
      g.direction = "rtl";
      g.textAlign = "center";
      g.textBaseline = "alphabetic";
      g.fillText("مَوْئِل", cw / 2, ch * 0.68);
      const data = g.getImageData(0, 0, cw, ch).data;
      let x0 = cw, y0 = ch, x1 = 0, y1 = 0;
      for (let y = 0; y < ch; y += 2)
        for (let x = 0; x < cw; x += 2)
          if (data[(y * cw + x) * 4 + 3] > 128) {
            if (x < x0) x0 = x;
            if (x > x1) x1 = x;
            if (y < y0) y0 = y;
            if (y > y1) y1 = y;
          }
      const pad = 20;
      x0 -= pad; y0 -= pad; x1 += pad; y1 += pad;
      const w = x1 - x0, h = y1 - y0;
      // أعمق نقطة داخل الحروف (أبعد نقطة عن الحافة) لتكون مركز التكبير
      const S = 6;
      const gw = Math.ceil(w / S), gh = Math.ceil(h / S);
      const dist = new Float32Array(gw * gh);
      for (let j = 0; j < gh; j++)
        for (let i = 0; i < gw; i++) {
          const a = data[((y0 + j * S) * cw + (x0 + i * S)) * 4 + 3] > 128;
          dist[j * gw + i] = a ? 1e9 : 0;
        }
      for (let pass = 0; pass < 2; pass++)
        for (let jj = 0; jj < gh; jj++)
          for (let ii = 0; ii < gw; ii++) {
            const j = pass ? gh - 1 - jj : jj;
            const i = pass ? gw - 1 - ii : ii;
            const k = j * gw + i;
            if (!dist[k]) continue;
            const d = pass ? 1 : -1;
            const nb = [
              [i - d, j],
              [i, j - d],
              [i - d, j - d],
              [i + d, j - d],
            ];
            for (const [a, b] of nb) {
              const v = a < 0 || b < 0 || a >= gw || b >= gh ? 0 : dist[b * gw + a];
              dist[k] = Math.min(dist[k], v + 1);
            }
          }
      let best = 0, bu = 0.5, bv = 0.5;
      for (let j = 0; j < gh; j++)
        for (let i = 0; i < gw; i++)
          if (dist[j * gw + i] > best && dist[j * gw + i] < 1e8) {
            best = dist[j * gw + i];
            bu = i / gw;
            bv = j / gh;
          }
      const out = document.createElement("canvas");
      out.width = w;
      out.height = h;
      out.getContext("2d")!.drawImage(c, x0, y0, w, h, 0, 0, w, h);
      setM({ url: out.toDataURL("image/png"), w, h, u: bu, v: bv });
      continueRender(handle);
    })();
  }, [handle]);
  return m;
}

export const END = { from: 2560, maskTo: 2650 };

/** موضع الكلمة على الشاشة في كل إطار (بعد مرحلة القناع) */
export function wordRect(f: number, m: GlyphMask) {
  const bigW = 1200;
  const finalW = 560;
  const shrink = prog(f, 2700, 2752, E.io);
  const W = lerp(bigW, finalW, shrink);
  const H = (W * m.h) / m.w;
  const cy = lerp(690, 548, shrink);
  return { x: 960 - W / 2, y: cy - H / 2, w: W, h: H, shrink };
}

/** القناع: العالم كله يُرى من داخل حروف «مَوْئِل» وهي تبتعد */
export function maskStyle(f: number, m: GlyphMask): React.CSSProperties {
  if (f < END.from) return {};
  const r = wordRect(f, m);
  const t = prog(f, END.from, END.maskTo, E.io);
  const k = Math.exp(lerp(Math.log(70), 0, t));
  const fw = r.w * k;
  const fh = r.h * k;
  // نقطة التركيز تنتقل من منتصف الشاشة إلى موضعها في الكلمة
  const tx = lerp(960, r.x + m.u * r.w, t);
  const ty = lerp(540, r.y + m.v * r.h, t);
  const px = tx - m.u * fw;
  const py = ty - m.v * fh;
  const mask = `url(${m.url})`;
  return {
    WebkitMaskImage: mask,
    maskImage: mask,
    WebkitMaskSize: `${fw}px ${fh}px`,
    maskSize: `${fw}px ${fh}px`,
    WebkitMaskPosition: `${px}px ${py}px`,
    maskPosition: `${px}px ${py}px`,
    WebkitMaskRepeat: "no-repeat",
    maskRepeat: "no-repeat",
  };
}

/** الختام: الكلمة تمتلئ بلونها، والميم يخرج منها ويعود إلى مكانه في الشعار */
export function EndCard({ f, m }: { f: number; m: GlyphMask }) {
  if (f < END.from) return null;
  const r = wordRect(f, m);
  const fill = prog(f, 2636, 2672, E.io);
  // الشعار النهائي: الميم فوق الكلمة كما في واجهة الموقع
  const rF = wordRect(2760, m);
  const markW = rF.w * 0.56;
  const markH = (markW * LOGO_BOX.h) / LOGO_BOX.w;
  const gap = rF.w * 0.05;
  const finalTop = r.y - gap - markH;
  // خروج الميم: يقفز من داخل الكلمة إلى أعلاها
  const out = prog(f, 2662, 2690, E.out);
  const jumpT = clamp((f - 2662) / 28);
  const hop = -Math.sin(jumpT * Math.PI) * rF.h * 0.7;
  const legs = 1 - prog(f, 2756, 2778, E.io);
  const sc = markW / LOGO_BOX.w;
  const svgW = VB.w * sc;
  const svgH = VB.h * sc;
  const startX = r.x + r.w * 0.62;
  const cx = lerp(startX, 960, out);
  const groundY = lerp(r.y + r.h * 0.6, r.y - gap * 0.4, out); // يقف فوق الكلمة
  // عند اختفاء الرجلين يستقر جسم الشعار في مكانه تماماً
  const restTop = finalTop - (LOGO_BOX.y - VB.y) * sc;
  const standTop = groundY - (832 - VB.y) * sc;
  const top = lerp(restTop, standTop, legs) + hop;
  const left = cx - (LOGO_BOX.x - VB.x) * sc - markW / 2;
  const land = clamp((f - 2690) / 10);
  const squash = f >= 2690 && f < 2702 ? -0.4 * Math.sin(land * Math.PI) : f >= 2662 && f < 2690 ? 0.2 * (1 - jumpT) : 0;
  const settle = f >= 2756 && f < 2790 ? Math.sin(((f - 2756) / 34) * Math.PI) * 0.12 * (1 - (f - 2756) / 34) : 0;
  const pose = { ...restPose, legs, squash: squash - settle, tuck: f < 2690 ? Math.sin(jumpT * Math.PI) * 0.7 : 0 };
  const showMeem = f >= 2662;
  const texts = [
    { t: "لِمَا يُستدَلُّ به، ولِمَن يُستعانُ به", at: 2770, size: 40, color: C.inkSoft, weight: 500, font: FONT_AR },
    { t: "المعرفة القانونية أقرب إليك.", at: 2790, size: 34, color: C.brand, weight: 600, font: FONT_AR },
    { t: "www.mawil-app.com", at: 2806, size: 28, color: C.inkDim, weight: 500, font: FONT_AR },
  ];
  return (
    <>
      {/* الكلمة نفسها تمتلئ بتدرج الهوية */}
      <div
        style={{
          position: "absolute",
          left: r.x,
          top: r.y,
          width: r.w,
          height: r.h,
          WebkitMaskImage: `url(${m.url})`,
          maskImage: `url(${m.url})`,
          WebkitMaskSize: "100% 100%",
          maskSize: "100% 100%",
          background: C.ink,
          opacity: fill,
        }}
      />
      {showMeem && (
        <div style={{ position: "absolute", left, top, width: svgW, height: svgH, opacity: clamp((f - 2662) / 4) }}>
          <MeemSVG pose={pose} id="end" layer="front" />
        </div>
      )}
      <div style={{ position: "absolute", left: 0, right: 0, top: r.y + r.h + 40, textAlign: "center", direction: "rtl" }}>
        {texts.map((x, i) => {
          const e = prog(f, x.at, x.at + 18, E.out);
          return (
            <div
              key={i}
              style={{
                fontFamily: x.font,
                fontSize: x.size,
                fontWeight: x.weight,
                color: x.color,
                marginTop: i === 0 ? 0 : 18,
                opacity: e,
                transform: `translateY(${(1 - e) * 16}px)`,
                filter: e < 1 ? `blur(${(1 - e) * 6}px)` : undefined,
                letterSpacing: x.t.startsWith("www") ? 2 : 0,
              }}
            >
              {x.t}
            </div>
          );
        })}
      </div>
    </>
  );
}

void track;
void FONT_BRAND;
