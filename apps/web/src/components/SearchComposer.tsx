"use client";

import { ArrowLeft, Loader2, Maximize2, Minimize2, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import {
  ATTACHMENT_ACCEPT,
  MAX_ATTACHMENT_BYTES,
  countries,
  legalScopes,
  searchModes,
  suggestionsFor,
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
 * مساحة البحث الذكي: الدولة والنطاق والمرفق ظاهرة دائماً،
 * والمساحة تتمدد مع الكتابة ويمكن تكبيرها، وتقبل سحب الملفات ولصقها.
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
  const [large, setLarge] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [fileError, setFileError] = useState<string | null>(null);
  const [reading, setReading] = useState(false);
  const taRef = useRef<HTMLTextAreaElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const mode = searchModes.find((m) => m.id === state.mode)!;
  const country = countries.find((c) => c.slug === state.country)!;
  const set = (patch: Partial<ComposerState>) => onChange({ ...state, ...patch });
  const maxH = large ? 420 : variant === "hero" ? 200 : 160;

  // ارتفاع مربع النص يتبع المحتوى
  useEffect(() => {
    const ta = taRef.current;
    if (!ta) return;
    ta.style.height = "auto";
    ta.style.height = `${Math.max(large ? 260 : 0, Math.min(ta.scrollHeight, maxH))}px`;
  }, [state.q, large, maxH]);

  async function pick(file: File | undefined) {
    if (!file) return;
    setFileError(null);
    if (file.size > MAX_ATTACHMENT_BYTES) return setFileError("حجم الملف أكبر من ٣ ميغابايت.");
    if (!/\.(pdf|txt|jpe?g|png|webp)$/i.test(file.name))
      return setFileError("الصيغ المدعومة: PDF، TXT، وصور المستندات (JPG، PNG).");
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
  const active = focused || dragging || Boolean(state.q);

  return (
    <div>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (canSend) onSubmit();
        }}
        onFocus={() => setFocused(true)}
        onBlur={(e) => !e.currentTarget.contains(e.relatedTarget as Node) && setFocused(false)}
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={(e) => !e.currentTarget.contains(e.relatedTarget as Node) && setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          void pick(e.dataTransfer.files?.[0]);
        }}
        className={`relative rounded-[1.4rem] border bg-bg-2 transition-[box-shadow,border-color] duration-300 ${
          dragging
            ? "border-brand border-dashed ring-4 ring-lav/30"
            : active
              ? "border-brand/35 shadow-[0_24px_60px_-28px_rgba(20,26,56,0.5)] ring-4 ring-lav/20"
              : "border-ink/15 shadow-[0_10px_30px_-22px_rgba(20,26,56,0.45)] hover:border-brand/30"
        }`}
      >
        {/* أنماط البحث */}
        <div className="flex items-center gap-1 overflow-x-auto border-b border-ink/[0.07] px-2 pt-2 pb-1.5">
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
                aria-pressed={on}
                className={`flex shrink-0 items-center gap-1.5 rounded-xl px-2.5 py-2 text-[0.8rem] font-semibold transition sm:gap-2 sm:px-3 sm:text-sm ${
                  on ? "bg-brand text-ivory [--lav:#6d7fb5]" : "text-ink-soft hover:bg-ink/[0.04] hover:text-ink"
                }`}
              >
                <Icon className="size-[18px] sm:size-5" />
                {m.titleAr}
              </button>
            );
          })}
          <button
            type="button"
            onClick={() => {
              setLarge(!large);
              taRef.current?.focus();
            }}
            aria-label={large ? "تصغير مساحة الكتابة" : "تكبير مساحة الكتابة"}
            title={large ? "تصغير" : "مساحة كتابة أكبر"}
            className="ms-auto shrink-0 rounded-lg p-2 text-ink-dim transition hover:bg-ink/[0.04] hover:text-ink"
          >
            {large ? <Minimize2 className="size-4" /> : <Maximize2 className="size-4" />}
          </button>
        </div>

        <div className="flex items-start gap-2 p-2">
          <textarea
            ref={taRef}
            value={state.q}
            rows={1}
            onChange={(e) => set({ q: e.target.value })}
            onPaste={(e) => {
              const file = e.clipboardData.files?.[0];
              if (file) {
                e.preventDefault();
                void pick(file);
              }
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey && !large) {
                e.preventDefault();
                if (canSend) onSubmit();
              }
            }}
            placeholder={dragging ? "أفلت المستند هنا…" : mode.placeholderAr}
            aria-label="مربع البحث"
            className="min-h-12 min-w-0 flex-1 resize-none bg-transparent px-3 py-3 text-[1.05rem] leading-7 text-ink transition-[height] duration-200 placeholder:text-ink-dim focus:outline-none"
          />
          <button
            type="submit"
            disabled={!canSend}
            aria-label="ابحث"
            className="mt-0.5 flex size-11 shrink-0 items-center justify-center rounded-xl bg-brand text-ivory transition hover:bg-brand-lo active:scale-95 disabled:bg-ink/10 disabled:text-ink-dim"
          >
            {busy ? <Loader2 className="size-5 animate-spin" /> : <ArrowLeft className="size-5" />}
          </button>
        </div>

        {/* الدولة والنطاق والمرفق: ظاهرة دائماً */}
        <div className="flex flex-wrap items-center gap-1.5 px-3 pb-3 sm:gap-2">
          <Picker
            label="الدولة"
            value={state.country}
            options={countries.map((c) => ({
              id: c.slug,
              label: c.nameAr,
              icon: <Flag slug={c.slug} className="h-3.5 w-5" />,
              note: c.libraryReady ? undefined : "قيد الإضافة",
            }))}
            onChange={(country) => set({ country })}
            up={variant === "dock"}
          />
          <Picker
            label="النطاق القانوني"
            value={state.scope}
            options={legalScopes.map((s) => ({ id: s.id, label: s.titleAr }))}
            onChange={(scope) => set({ scope })}
            up={variant === "dock"}
          />
          {state.attachment ? (
            <span className="pop flex items-center gap-2 rounded-lg bg-lav/25 px-2.5 py-1.5 text-sm text-ink">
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
              className="flex items-center gap-1.5 rounded-lg border border-dashed border-ink/20 px-2.5 py-1.5 text-sm text-ink-soft transition hover:border-brand/50 hover:text-brand"
            >
              {reading ? <Loader2 className="size-4 animate-spin" /> : <IconAttach className="size-4" />}
              <span className="sm:hidden">إرفاق</span>
              <span className="hidden sm:inline">إرفاق مستند</span>
            </button>
          )}
          <input
            ref={fileRef}
            type="file"
            accept={ATTACHMENT_ACCEPT}
            className="hidden"
            onChange={(e) => {
              void pick(e.target.files?.[0]);
              e.target.value = "";
            }}
          />
          <span className="ms-auto hidden text-xs text-ink-dim md:inline">
            {large ? "Enter لسطر جديد" : mode.hintAr}
          </span>
        </div>
        {fileError && <p className="px-4 pb-3 text-sm text-red-700">{fileError}</p>}
        {!country.libraryReady && (
          <p className="pop mx-3 mb-3 rounded-lg bg-ivory px-3 py-2 text-xs leading-5 text-ink-soft">
            نصوص {country.nameAr} قيد الإضافة؛ ستصلك الإجابة حالياً من الأنظمة السعودية مع التنبيه على ذلك.
          </p>
        )}
      </form>

      {/* اقتراحات تتغير بحسب النمط والنطاق */}
      {variant === "hero" && (
        <div
          key={`${state.mode}-${state.scope}`}
          className="-mx-5 mt-4 flex gap-2 overflow-x-auto px-5 pb-1 sm:mx-0 sm:flex-wrap sm:justify-center sm:px-0"
        >
          {suggestionsFor(state.mode, state.scope).map((s, i) => (
            <button
              key={s}
              type="button"
              onClick={() => {
                set({ q: s });
                taRef.current?.focus();
              }}
              style={{ animationDelay: `${i * 40}ms` }}
              className="fade-up shrink-0 rounded-full border border-ink/12 bg-bg-2 px-3.5 py-1.5 text-sm text-ink-soft transition hover:border-brand/40 hover:text-brand"
            >
              {s}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
