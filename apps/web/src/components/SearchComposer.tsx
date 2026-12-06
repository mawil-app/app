"use client";

import { ArrowLeft, Loader2, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import {
  MAX_ATTACHMENT_BYTES,
  countries,
  legalScopes,
  searchModes,
  type AskAttachment,
  type SearchMode,
} from "@mawil/shared";
import { readAttachment } from "@/lib/pendingAsk";
import Flag from "./Flag";
import Picker from "./Picker";
import { IconAnalyze, IconAttach, IconCompare, IconSearch } from "./icons/MawilIcons";

export const modeIcons: Record<SearchMode, typeof IconSearch> = {
  search: IconSearch,
  analyze: IconAnalyze,
  compare: IconCompare,
};

export interface ComposerState {
  q: string;
  mode: SearchMode;
  scope: string;
  country: string;
  attachment?: AskAttachment;
}

/**
 * مساحة البحث الذكي: تبدأ مختصرة وتتوسع عند التفاعل،
 * فيها نمط البحث والنطاق القانوني والدولة وإرفاق المستندات.
 */
export default function SearchComposer({
  state,
  onChange,
  onSubmit,
  variant,
  busy = false,
}: {
  state: ComposerState;
  onChange: (s: ComposerState) => void;
  onSubmit: () => void;
  variant: "hero" | "dock";
  busy?: boolean;
}) {
  const [focused, setFocused] = useState(false);
  const [fileError, setFileError] = useState<string | null>(null);
  const [reading, setReading] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const taRef = useRef<HTMLTextAreaElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const mode = searchModes.find((m) => m.id === state.mode)!;
  const expanded = variant === "dock" || focused || Boolean(state.q) || Boolean(state.attachment);
  const set = (patch: Partial<ComposerState>) => onChange({ ...state, ...patch });

  // ارتفاع مربع النص يتبع المحتوى
  useEffect(() => {
    const ta = taRef.current;
    if (!ta) return;
    ta.style.height = "auto";
    ta.style.height = `${Math.min(ta.scrollHeight, 220)}px`;
  }, [state.q, expanded]);

  useEffect(() => {
    if (!focused) return;
    const off = (e: MouseEvent) => !rootRef.current?.contains(e.target as Node) && setFocused(false);
    document.addEventListener("mousedown", off);
    return () => document.removeEventListener("mousedown", off);
  }, [focused]);

  async function pick(file: File | undefined) {
    if (!file) return;
    setFileError(null);
    if (file.size > MAX_ATTACHMENT_BYTES) {
      setFileError("حجم الملف أكبر من ٣ ميغابايت.");
      return;
    }
    if (!/\.(pdf|txt)$/i.test(file.name)) {
      setFileError("الصيغ المدعومة حالياً: PDF و TXT.");
      return;
    }
    setReading(true);
    try {
      const attachment = await readAttachment(file);
      onChange({ ...state, attachment, mode: state.mode === "search" ? "analyze" : state.mode });
    } catch {
      setFileError("تعذّرت قراءة الملف.");
    } finally {
      setReading(false);
    }
  }

  const canSend = !busy && (state.q.trim().length > 0 || Boolean(state.attachment));

  return (
    <div ref={rootRef} className="relative">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (canSend) onSubmit();
        }}
        onFocus={() => setFocused(true)}
        className={`relative rounded-[1.4rem] border bg-bg-2 transition-[box-shadow,border-color] duration-300 ${
          expanded
            ? "border-brand/25 shadow-[0_24px_60px_-28px_rgba(30,38,72,0.45)]"
            : "border-ink/10 shadow-[0_10px_30px_-20px_rgba(30,38,72,0.35)] hover:border-brand/25"
        }`}
      >
        {/* أنماط البحث */}
        <Reveal open={expanded}>
          <div className="flex gap-1 overflow-x-auto border-b border-ink/5 px-2 pt-2 pb-1.5">
            {searchModes.map((m) => {
              const Icon = modeIcons[m.id];
              const on = m.id === state.mode;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => {
                    set({ mode: m.id });
                    taRef.current?.focus();
                  }}
                  className={`flex shrink-0 items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium transition ${
                    on ? "bg-brand/[0.07] text-brand" : "text-ink-dim hover:bg-ink/[0.03] hover:text-ink"
                  }`}
                >
                  <Icon className={`size-5 transition ${on ? "scale-110" : ""}`} />
                  {m.titleAr}
                </button>
              );
            })}
          </div>
        </Reveal>

        <div className="flex items-start gap-2 p-2">
          <IconSearch className={`ms-2 mt-3 size-5 shrink-0 text-ink-dim transition ${expanded ? "opacity-0 w-0 ms-0" : ""}`} />
          <textarea
            ref={taRef}
            value={state.q}
            rows={1}
            onChange={(e) => set({ q: e.target.value })}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                if (canSend) onSubmit();
              }
            }}
            placeholder={expanded ? mode.placeholderAr : "ابحث أو اسأل عن أي نظام…"}
            aria-label="مربع البحث"
            className="max-h-56 min-h-12 min-w-0 flex-1 resize-none bg-transparent px-2 py-3 text-[1.05rem] leading-7 text-ink placeholder:text-ink-dim focus:outline-none"
          />
          <button
            type="submit"
            disabled={!canSend}
            aria-label="ابحث"
            className="mt-0.5 flex size-11 shrink-0 items-center justify-center rounded-xl bg-brand text-ivory transition hover:bg-brand-lo active:scale-95 disabled:bg-lav disabled:text-bg-2"
          >
            {busy ? <Loader2 className="size-5 animate-spin" /> : <ArrowLeft className="size-5" />}
          </button>
        </div>

        {/* النطاق والدولة والمرفق */}
        <Reveal open={expanded}>
          <div className="flex flex-wrap items-center gap-2 px-3 pb-3">
            <Picker
              label="النطاق القانوني"
              value={state.scope}
              options={legalScopes.map((s) => ({ id: s.id, label: s.titleAr }))}
              onChange={(scope) => set({ scope })}
              up={variant === "dock"}
            />
            <Picker
              label="الدولة"
              value={state.country}
              options={countries.map((c) => ({
                id: c.slug,
                label: c.nameAr,
                icon: <Flag slug={c.slug} className="h-3.5 w-5" />,
                note: c.libraryReady ? undefined : "قريباً",
              }))}
              onChange={(country) => set({ country })}
              up={variant === "dock"}
            />
            {state.attachment ? (
              <span className="pop flex items-center gap-2 rounded-lg bg-lav/20 px-2.5 py-1.5 text-sm text-ink">
                <IconAttach className="size-4 text-brand" />
                <span className="max-w-44 truncate">{state.attachment.name}</span>
                <button
                  type="button"
                  aria-label="إزالة المرفق"
                  onClick={() => set({ attachment: undefined })}
                  className="rounded p-0.5 text-ink-dim hover:bg-ink/5 hover:text-ink"
                >
                  <X className="size-3.5" />
                </button>
              </span>
            ) : (
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="flex items-center gap-1.5 rounded-lg border border-dashed border-ink/15 px-2.5 py-1.5 text-sm text-ink-soft transition hover:border-brand/40 hover:text-brand"
              >
                {reading ? <Loader2 className="size-4 animate-spin" /> : <IconAttach className="size-4" />}
                إرفاق مستند
              </button>
            )}
            <input
              ref={fileRef}
              type="file"
              accept=".pdf,.txt,application/pdf,text/plain"
              className="hidden"
              onChange={(e) => {
                void pick(e.target.files?.[0]);
                e.target.value = "";
              }}
            />
            <span className="ms-auto hidden text-xs text-ink-dim sm:inline">{mode.hintAr}</span>
          </div>
          {fileError && <p className="px-4 pb-3 text-sm text-red-700">{fileError}</p>}
        </Reveal>
      </form>

      {/* اقتراحات تتغير بحسب نمط البحث */}
      {variant === "hero" && (
        <div key={state.mode} className="-mx-5 mt-4 flex gap-2 overflow-x-auto px-5 pb-1 sm:mx-0 sm:flex-wrap sm:justify-center sm:px-0">
          {mode.suggestions.map((s, i) => (
            <button
              key={s}
              type="button"
              onClick={() => {
                set({ q: s });
                taRef.current?.focus();
              }}
              style={{ animationDelay: `${i * 40}ms` }}
              className="fade-up shrink-0 rounded-full border border-ink/10 bg-bg-2/70 px-3.5 py-1.5 text-sm text-ink-soft transition hover:border-brand/30 hover:text-brand"
            >
              {s}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

/** يُظهر المحتوى بانسياب (توسع الارتفاع) */
function Reveal({ open, children }: { open: boolean; children: React.ReactNode }) {
  // بعد اكتمال التوسع نسمح للقوائم المنسدلة بالخروج من الإطار
  const [settled, setSettled] = useState(open);
  useEffect(() => {
    if (!open) setSettled(false);
  }, [open]);
  return (
    <div
      onTransitionEnd={(e) => e.target === e.currentTarget && setSettled(open)}
      className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out ${
        open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
      }`}
      aria-hidden={!open}
      inert={!open}
    >
      <div className={`min-h-0 ${open && settled ? "overflow-visible" : "overflow-hidden"}`}>{children}</div>
    </div>
  );
}
