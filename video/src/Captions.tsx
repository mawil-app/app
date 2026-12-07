import React from "react";
import { C, FONT_AR, clamp, prog, E } from "./lib";
import { LINES, wordTimes } from "./timeline";

/** التعليق الصوتي مكتوباً: كلمات تظهر بتوقيت النطق، بطباعة عربية هادئة */
export function Captions({ f }: { f: number }) {
  const l = LINES.find((x) => f >= x.from - 2 && f <= x.to + 16);
  if (!l) return null;
  const words = l.text.split(" ");
  const times = wordTimes(l);
  const exit = prog(f, l.to, l.to + 14, E.in);
  return (
    <div
      style={{
        position: "absolute",
        left: 160,
        right: 160,
        bottom: 92,
        display: "flex",
        flexWrap: "wrap",
        justifyContent: "center",
        direction: "rtl",
        gap: "0 18px",
        fontFamily: FONT_AR,
        fontWeight: 500,
        fontSize: 50,
        lineHeight: 1.5,
        color: C.ink,
        opacity: 1 - exit,
        transform: `translateY(${-14 * exit}px)`,
        filter: exit > 0 ? `blur(${exit * 6}px)` : undefined,
      }}
    >
      {words.map((w, i) => {
        const t = clamp((f - times[i]) / 12);
        const e = E.out(t);
        const em = l.em?.includes(w);
        return (
          <span
            key={i}
            style={{
              display: "inline-block",
              opacity: e,
              transform: `translateY(${(1 - e) * 22}px)`,
              filter: t < 1 ? `blur(${(1 - e) * 8}px)` : undefined,
              color: em ? C.brand : C.ink,
              fontWeight: em ? 700 : 500,
            }}
          >
            {w}
          </span>
        );
      })}
    </div>
  );
}
