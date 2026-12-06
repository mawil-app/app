"use client";

import { ChevronLeft, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { onboardingSlides } from "@mawil/shared";
import { IconLaws, IconSearch, IconTribunal } from "./icons/MawilIcons";

// رُفع الإصدار ليرى الجميع الجولة الجديدة مرة واحدة
const KEY = "mawil:onboarded:v2";
const icons = [IconSearch, IconLaws, IconTribunal];

/** يعيد عرض الجولة (من صفحة «عن موئل») */
export const TOUR_EVENT = "mawil:tour";

/** المقدمة التعريفية: تظهر مرة واحدة عند أول زيارة */
export default function Onboarding() {
  const [open, setOpen] = useState(false);
  const [i, setI] = useState(0);
  const startX = useRef<number | null>(null);
  const last = onboardingSlides.length - 1;

  useEffect(() => {
    try {
      if (!localStorage.getItem(KEY)) setOpen(true);
    } catch {}
    const replay = () => {
      setI(0);
      setOpen(true);
    };
    window.addEventListener(TOUR_EVENT, replay);
    return () => window.removeEventListener(TOUR_EVENT, replay);
  }, []);

  const close = useCallback(() => {
    try {
      localStorage.setItem(KEY, "1");
    } catch {}
    setOpen(false);
  }, []);

  const next = useCallback(() => (i < last ? setI(i + 1) : close()), [i, last, close]);
  const prev = useCallback(() => setI((v) => Math.max(0, v - 1)), []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      // الواجهة من اليمين لليسار: السهم الأيسر للأمام
      if (e.key === "ArrowLeft" || e.key === "Enter") next();
      if (e.key === "ArrowRight") prev();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, next, prev, close]);

  if (!open) return null;
  const slide = onboardingSlides[i];
  const Icon = icons[i];

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-ink/30 p-4 backdrop-blur-sm">
      <div
        role="dialog"
        aria-modal="true"
        aria-label="مقدمة موئل"
        className="sheet relative w-full max-w-md overflow-hidden rounded-[2rem] bg-bg-2 shadow-[0_40px_80px_-30px_rgba(30,38,72,0.5)]"
        onPointerDown={(e) => (startX.current = e.clientX)}
        onPointerUp={(e) => {
          if (startX.current === null) return;
          const dx = e.clientX - startX.current;
          startX.current = null;
          if (dx < -50) next();
          if (dx > 50) prev();
        }}
      >
        <button
          onClick={close}
          className="absolute top-4 left-4 z-10 flex items-center gap-1 rounded-full px-3 py-1.5 text-sm text-ink-dim transition hover:bg-lav/20 hover:text-ink"
        >
          تخطي
          <X className="size-4" />
        </button>

        <div className="flex h-64 items-center justify-center bg-gradient-to-b from-ivory to-bg-2">
          <div key={i} className="fade-up relative flex items-center justify-center">
            <div className="absolute size-44 rounded-[2.5rem] bg-lav/20" />
            <div className="relative flex size-28 items-center justify-center rounded-[2rem] bg-bg-2 shadow-[0_20px_40px_-18px_rgba(30,38,72,0.45)] ring-1 ring-ink/5">
              <Icon className="size-16 text-brand" />
            </div>
          </div>
        </div>

        <div key={`t${i}`} className="fade-up px-8 pt-6 text-center">
          <h2 className="font-display text-2xl font-bold text-ink">{slide.titleAr}</h2>
          <p className="mx-auto mt-3 max-w-xs leading-8 text-ink-soft">{slide.bodyAr}</p>
        </div>

        <div className="flex items-center justify-between px-8 pt-8 pb-8">
          <div className="flex gap-2">
            {onboardingSlides.map((_, k) => (
              <button
                key={k}
                onClick={() => setI(k)}
                aria-label={`الشريحة ${k + 1}`}
                className={`h-2 rounded-full transition-all ${k === i ? "w-7 bg-brand" : "w-2 bg-lav"}`}
              />
            ))}
          </div>
          <button
            onClick={next}
            className="flex items-center gap-1.5 rounded-2xl bg-brand px-6 py-3 font-semibold text-ivory transition hover:bg-brand-lo"
          >
            {i < last ? "التالي" : "ابدأ"}
            <ChevronLeft className="size-5" />
          </button>
        </div>
      </div>
    </div>
  );
}
