"use client";

import { Check, ChevronDown } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { GCC_SLUGS, countries, placeLabel } from "@mawil/shared";
import Flag from "./Flag";

/** اختيار دولة أو أكثر، أو دول مجلس التعاون مجتمعة */
export default function CountryMulti({
  value,
  onChange,
  up = false,
}: {
  value: string[];
  onChange: (v: string[]) => void;
  up?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const off = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && setOpen(false);
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", off);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("mousedown", off);
      document.removeEventListener("keydown", esc);
    };
  }, [open]);

  const all = value.length === GCC_SLUGS.length;
  const toggle = (slug: string) => {
    const next = value.includes(slug) ? value.filter((v) => v !== slug) : [...value, slug];
    onChange(next.length ? GCC_SLUGS.filter((s) => next.includes(s)) : value);
  };

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-label="الدولة"
        aria-expanded={open}
        className="flex items-center gap-1.5 rounded-lg border border-ink/12 bg-bg px-2.5 py-1.5 text-sm text-ink transition hover:border-brand/40"
      >
        {value.length === 1 ? (
          <Flag slug={value[0]} className="h-3.5 w-5" />
        ) : (
          <span className="flex -space-x-1.5 space-x-reverse">
            {value.slice(0, 3).map((s) => (
              <Flag key={s} slug={s} className="size-4 rounded-full ring-2 ring-bg" />
            ))}
          </span>
        )}
        <span className="max-w-36 truncate">{placeLabel(value)}</span>
        <ChevronDown className={`size-3.5 text-ink-dim transition ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <div
          className={`pop absolute start-0 z-30 w-60 rounded-xl border border-ink/10 bg-bg-2 p-1 shadow-xl shadow-ink/10 ${
            up ? "bottom-full mb-2" : "top-full mt-2"
          }`}
        >
          <button
            type="button"
            onClick={() => onChange(all ? ["sa"] : [...GCC_SLUGS])}
            className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-sm font-semibold text-ink hover:bg-ink/[0.04]"
          >
            دول مجلس التعاون مجتمعة
            {all && <Check className="size-4 text-brand" />}
          </button>
          <div className="my-1 h-px bg-ink/[0.06]" />
          {countries.map((c) => {
            const on = value.includes(c.slug);
            return (
              <button
                key={c.slug}
                type="button"
                onClick={() => toggle(c.slug)}
                aria-pressed={on}
                className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-ink hover:bg-ink/[0.04]"
              >
                <span className={`flex size-4 items-center justify-center rounded border ${on ? "border-brand bg-brand text-ivory" : "border-ink/20"}`}>
                  {on && <Check className="size-3" />}
                </span>
                <Flag slug={c.slug} className="h-3.5 w-5" />
                <span className="flex-1 text-start">{c.nameAr}</span>
                {!c.libraryReady && <span className="text-[11px] text-ink-dim">قيد الإضافة</span>}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
