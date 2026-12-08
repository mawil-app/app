import React from "react";
import { staticFile } from "remotion";
import { C, E, FONT_AR, FONT_BRAND, clamp, lerp, prog } from "../lib";
import { Wall } from "../World";
import { SIZES, boxes, ph, pw, type PanelGeo } from "./engine";

/** خلفية محايدة للعالم */
export const BG = "#f5f5f7";

export const srcUrl = (n: string) => staticFile(boxes[n] ? `ui2/${n}.png` : `ui/${n}.png`);

type Box = [number, number, number, number] | number[];
export const bx = (src: string, part: string): Box => boxes[src].parts[part];

/** موضع صندوق من اللقطة داخل اللوح */
function place(g: PanelGeo, b: Box, pad = 0): React.CSSProperties {
  return {
    position: "absolute",
    left: (b[0] - g.crop[0]) * g.k - pad,
    top: (b[1] - g.crop[1]) * g.k - pad,
    width: b[2] * g.k + pad * 2,
    height: b[3] * g.k + pad * 2,
  };
}

function Shot({ src, g, opacity = 1 }: { src: string; g: PanelGeo; opacity?: number }) {
  const [W, H] = SIZES[src] ?? [1440, 900];
  return (
    <div
      style={{
        position: "absolute",
        left: -g.crop[0] * g.k,
        top: -g.crop[1] * g.k,
        width: W * g.k,
        height: H * g.k,
        backgroundImage: `url(${srcUrl(src)})`,
        backgroundSize: "100% 100%",
        opacity,
      }}
    />
  );
}

/** لوح واجهة حقيقية (قصاصة من لقطة الموقع) في العالم */
export function Panel({
  g,
  hinge = 0,
  alt,
  mix = 0,
  opacity = 1,
  radius = 26,
  bg = C.bg,
  children,
  extra = "",
  lift = 0,
}: {
  g: PanelGeo;
  hinge?: number;
  alt?: string;
  mix?: number;
  opacity?: number;
  radius?: number;
  bg?: string;
  children?: React.ReactNode;
  extra?: string;
  lift?: number;
}) {
  if (opacity <= 0) return null;
  return (
    <Wall x={g.X} z={g.Z} y={(g.Y ?? 0) - lift} w={pw(g)} h={ph(g)} rotY={g.rotY ?? 0} hinge={hinge} extra={extra}>
      <div
        style={{
          position: "absolute",
          inset: 0,
          overflow: "hidden",
          borderRadius: radius,
          background: bg,
          opacity,
          boxShadow: "0 30px 80px rgba(30,38,72,.16), 0 0 0 2px rgba(20,26,56,.06)",
        }}
      >
        <Shot src={g.src} g={g} />
        {alt && mix > 0 && <Shot src={alt} g={g} opacity={mix} />}
      </div>
      {opacity >= 1 && children}
    </Wall>
  );
}

/** حلقة إبراز حول زر أو عنصر */
export function Hot({ g, b, on, pad = 10, r = 18, color = C.brand }: { g: PanelGeo; b: Box; on: number; pad?: number; r?: number; color?: string }) {
  if (on <= 0.001) return null;
  return (
    <div
      style={{
        ...place(g, b, pad * g.k * 0.5),
        borderRadius: r * g.k * 0.5,
        border: `${3 * g.k * 0.6}px solid ${color}`,
        boxShadow: `0 0 0 ${10 * on}px rgba(183,173,208,${0.55 * on}), 0 0 ${60 * on}px rgba(52,71,127,${0.3 * on})`,
        opacity: on,
        transform: `translateZ(2px) scale(${lerp(1.12, 1, E.out(clamp(on)))})`,
      }}
    />
  );
}

/** نسخة بارزة من جزء من الواجهة: ترتفع عن اللوح (زر مضغوط أو قائمة تنفتح) */
export function Pop({
  g,
  b,
  src = g.src,
  lift,
  scale = 1,
  glow = 0,
  open = 1,
  r = 14,
  origin = "50% 0%",
  at,
}: {
  g: PanelGeo;
  b: Box;
  at?: Box;
  src?: string;
  lift: number;
  scale?: number;
  glow?: number;
  open?: number;
  r?: number;
  origin?: string;
}) {
  if (open <= 0.001) return null;
  const [W, H] = SIZES[src] ?? [1440, 900];
  const s = place(g, at ?? b);
  return (
    <div
      style={{
        ...s,
        transformOrigin: origin,
        transform: `translateZ(${lift}px) scale(${scale}) scaleY(${open})`,
        borderRadius: r * g.k * 0.5,
        overflow: "hidden",
        boxShadow: `0 ${20 + lift * 0.3}px ${40 + lift * 0.6}px rgba(30,38,72,${0.18 + glow * 0.12}), 0 0 0 ${glow * 8}px rgba(183,173,208,${glow * 0.7})`,
        opacity: clamp(open * 3),
      }}
    >
      <div
        style={{
          position: "absolute",
          left: -b[0] * g.k,
          top: -b[1] * g.k,
          // (الصورة تُزاح بإحداثيات لقطتها هي)
          width: W * g.k,
          height: H * g.k,
          backgroundImage: `url(${srcUrl(src)})`,
          backgroundSize: "100% 100%",
        }}
      />
    </div>
  );
}

/** كتابة: غطاء يتراجع من اليمين إلى اليسار فوق النص الموجود في اللقطة */
export function Typer({ g, b, p, bg = "#fff" }: { g: PanelGeo; b: Box; p: number; bg?: string }) {
  const s = place(g, b);
  const w = s.width as number;
  const cover = w * (1 - clamp(p));
  return (
    <>
      <div style={{ position: "absolute", left: s.left, top: s.top, width: cover, height: s.height, background: bg }} />
      {p < 1 && (
        <div
          style={{
            position: "absolute",
            left: (s.left as number) + cover - 3,
            top: (s.top as number) + (s.height as number) * 0.15,
            width: 5,
            height: (s.height as number) * 0.7,
            background: C.brand,
            borderRadius: 3,
          }}
        />
      )}
    </>
  );
}

/** نص عربي مجسّم قائم في العالم */
export function Label3D({
  text,
  x,
  z,
  y = 0,
  size,
  layers = 18,
  step = 5,
  rotY = 0,
  rise = 1,
  font = FONT_BRAND,
  weight = 700,
  light = false,
}: {
  text: string;
  x: number;
  z: number;
  y?: number;
  size: number;
  layers?: number;
  step?: number;
  rotY?: number;
  rise?: number;
  font?: string;
  weight?: number;
  light?: boolean;
}) {
  if (rise <= 0) return null;
  const H = size * 1.5;
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        top: 0,
        transformStyle: "preserve-3d",
        transform: `translate3d(${x}px, ${y - H}px, ${z}px) rotateY(${rotY}deg) translateX(-50%) translateY(${(1 - rise) * H * 0.6}px) scale(${lerp(0.7, 1, rise)})`,
        opacity: clamp(rise * 2),
      }}
    >
      {Array.from({ length: layers }).map((_, i) => {
        const front = i === 0;
        const t = i / (layers - 1);
        const col = light
          ? `rgb(${Math.round(lerp(170, 130, t))}, ${Math.round(lerp(160, 120, t))}, ${Math.round(lerp(200, 165, t))})`
          : `rgb(${Math.round(lerp(40, 22, t))}, ${Math.round(lerp(52, 30, t))}, ${Math.round(lerp(98, 60, t))})`;
        return (
          <div
            key={i}
            style={{
              position: front ? "relative" : "absolute",
              left: 0,
              top: 0,
              height: H,
              fontFamily: font,
              fontWeight: weight,
              fontSize: size,
              lineHeight: `${H}px`,
              whiteSpace: "nowrap",
              direction: "rtl",
              transform: `translateZ(${-i * step}px)`,
              ...(front
                ? light
                  ? { backgroundImage: "linear-gradient(135deg, #C3BAD8 0%, #A397BF 100%)", WebkitBackgroundClip: "text", backgroundClip: "text", color: "transparent" }
                  : {
                      backgroundImage: "linear-gradient(135deg, #3E5088 0%, #2A3A6C 100%)",
                      WebkitBackgroundClip: "text",
                      backgroundClip: "text",
                      color: "transparent",
                    }
                : { color: col }),
            }}
          >
            {text}
          </div>
        );
      })}
    </div>
  );
}

/* ───────── التعليق الصوتي مكتوباً ───────── */

export interface Line {
  from: number;
  to: number;
  text: string;
  em?: string[];
  /** كلمات تظهر كمصطلح من الموقع (داخل إطار) */
  term?: string[];
  rate?: number;
}

export const wordTimes = (l: Line) => l.text.split(" ").map((_, i) => l.from + i * (l.rate ?? 4));

/** يُخفي نصوص المشاهد الأصلية حين يرسم الفيلم نصوصه بنفسه */
export const CaptionsOff = React.createContext(false);

export function Captions({ f, lines }: { f: number; lines: Line[] }) {
  if (React.useContext(CaptionsOff)) return null;
  const l = lines.find((x) => f >= x.from - 2 && f <= x.to + 12);
  if (!l) return null;
  const words = l.text.split(" ");
  const times = wordTimes(l);
  const exit = prog(f, l.to, l.to + 10, E.in);
  const enter = prog(f, l.from - 2, l.from + 8);
  return (
    <>
    <div style={{ position: "absolute", left: 0, right: 0, bottom: 0, height: 330, background: "linear-gradient(to top, rgba(245,245,247,.97) 0%, rgba(245,245,247,.9) 45%, rgba(245,245,247,0) 100%)", opacity: enter * (1 - exit) }} />
    <div
      style={{
        position: "absolute",
        left: 140,
        right: 140,
        bottom: 70,
        display: "flex",
        flexWrap: "wrap",
        justifyContent: "center",
        alignItems: "center",
        direction: "rtl",
        gap: "4px 16px",
        fontFamily: FONT_AR,
        fontWeight: 600,
        fontSize: 52,
        lineHeight: 1.45,
        color: C.ink,
        opacity: 1 - exit,
        transform: `translateY(${-14 * exit}px)`,
        filter: exit > 0 ? `blur(${exit * 6}px)` : undefined,
        textShadow: "0 0 18px rgba(245,245,247,.95), 0 0 6px rgba(245,245,247,.9)",
      }}
    >
      {words.map((w, i) => {
        const t = clamp((f - times[i]) / 9);
        const e = E.out(t);
        const bare = w.replace(/[،.:؟]/g, "");
        const term = l.term?.includes(bare);
        const em = l.em?.includes(bare);
        return (
          <span
            key={i}
            style={{
              display: "inline-block",
              opacity: e,
              transform: `translateY(${(1 - e) * 26}px) scale(${lerp(term ? 1.3 : 1.08, 1, e)})`,
              filter: t < 1 ? `blur(${(1 - e) * 8}px)` : undefined,
              color: term ? C.ivory : em ? C.brand : C.ink,
              fontWeight: term || em ? 700 : 600,
              ...(term
                ? { background: C.brand, borderRadius: 16, padding: "0 18px", textShadow: "none", boxShadow: "0 10px 30px rgba(52,71,127,.3)" }
                : {}),
            }}
          >
            {w}
          </span>
        );
      })}
    </div>
    </>
  );
}
