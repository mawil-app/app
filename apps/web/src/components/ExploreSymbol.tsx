"use client";

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";

/**
 * رمز «استكشف مع موئل»: بوابة بشكل قوس الشعار تحتضن عدسة بحث.
 * تتجاوب مع حركة المؤشر، وعند الضغط تتسع البوابة وتنقل إلى مساحة البحث الذكي.
 */
export default function ExploreSymbol() {
  const router = useRouter();
  const ref = useRef<HTMLButtonElement>(null);
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [opening, setOpening] = useState<{ x: number; y: number } | null>(null);

  function move(e: React.PointerEvent) {
    const r = ref.current!.getBoundingClientRect();
    setTilt({
      x: Math.max(-1, Math.min(1, (e.clientX - (r.left + r.width / 2)) / (r.width / 1.2))),
      y: Math.max(-1, Math.min(1, (e.clientY - (r.top + r.height / 2)) / (r.height / 1.2))),
    });
  }

  function open() {
    router.prefetch("/ask");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) return router.push("/ask");
    const r = ref.current!.getBoundingClientRect();
    setOpening({ x: r.left + r.width / 2, y: r.top + r.height / 2 });
    setTimeout(() => router.push("/ask"), 420);
  }

  const t = (k: number) => ({ transform: `translate(${tilt.x * k}px, ${tilt.y * k}px)` });

  return (
    <div className="flex flex-col items-center">
      <h2 className="font-display text-xl font-semibold text-ink">استكشف مع موئل</h2>
      <button
        ref={ref}
        onClick={open}
        onPointerMove={move}
        onPointerLeave={() => setTilt({ x: 0, y: 0 })}
        aria-label="افتح مساحة البحث القانوني الذكي"
        className={`group explore relative mt-5 rounded-[2.5rem] p-3 outline-none focus-visible:ring-4 focus-visible:ring-lav/50 ${
          opening ? "explore-open" : ""
        }`}
      >
        <svg viewBox="0 0 140 150" className="h-36 w-32 overflow-visible sm:h-40 sm:w-36" aria-hidden="true">
          <defs>
            <linearGradient id="ex-arch" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stopColor="#4a5e9c" />
              <stop offset="1" stopColor="#1e2648" />
            </linearGradient>
            <linearGradient id="ex-lav" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor="#b7add0" />
              <stop offset="1" stopColor="#8c84a6" />
            </linearGradient>
          </defs>

          {/* موجات البوابة: تتسع عند المرور */}
          <g className="explore-rings" fill="none" stroke="#b7add0" strokeWidth="1.5">
            <path d="M8 146V66a62 62 0 0 1 124 0v80" />
            <path d="M8 146V66a62 62 0 0 1 124 0v80" />
          </g>

          {/* الإطار الخلفي (لافندر) */}
          <g style={t(-3)} className="transition-transform duration-300 ease-out">
            <path d="M18 146V70a52 52 0 0 1 104 0v76z" fill="url(#ex-lav)" opacity=".45" />
          </g>

          {/* القوس الرئيسي */}
          <g style={t(2)} className="transition-transform duration-300 ease-out">
            <path d="M28 146V74a42 42 0 0 1 84 0v72z" fill="url(#ex-arch)" />
            <path d="M40 146V76a30 30 0 0 1 60 0" fill="none" stroke="#ffffff" strokeOpacity=".12" strokeWidth="1.5" />
          </g>

          {/* عدسة البحث */}
          <g style={t(6)} className="transition-transform duration-300 ease-out">
            <g className="explore-lens">
              <circle cx="66" cy="94" r="17" fill="#b7add0" fillOpacity=".28" stroke="#f7f1e6" strokeWidth="5" />
              <path d="M57 90a10 10 0 0 1 9-7" fill="none" stroke="#f7f1e6" strokeWidth="2.5" strokeLinecap="round" opacity=".8" />
              <path d="M79 107l11 11" stroke="#f7f1e6" strokeWidth="6.5" strokeLinecap="round" />
            </g>
          </g>
        </svg>
      </button>
      <p className="mt-3 max-w-xs text-center text-sm leading-6 text-ink-soft">
        ابحث في الأنظمة، حلّل مستنداً، أو قارن بين النصوص
      </p>

      {/* الانتقال: البوابة تتسع لتصبح مساحة البحث */}
      {opening && (
        <div
          className="explore-veil fixed inset-0 z-[70] bg-bg"
          style={{ "--x": `${opening.x}px`, "--y": `${opening.y}px` } as React.CSSProperties}
        />
      )}
    </div>
  );
}
