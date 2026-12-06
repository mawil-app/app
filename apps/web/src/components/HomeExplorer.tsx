"use client";

import {
  ArrowLeft,
  BookMarked,
  Check,
  ChevronDown,
  FileStack,
  GraduationCap,
  Landmark,
  Library,
  Search,
  Send,
  Briefcase,
  UserSearch,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  countries,
  librarySections,
  serviceModes,
  services,
  type LibrarySection,
  type ProviderKind,
} from "@mawil/shared";
import { serviceIcons } from "@/lib/ui";
import Flag from "./Flag";

type Track = "library" | "services";

const sectionIcons: Record<LibrarySection, typeof Search> = {
  laws: Landmark,
  circulars: FileStack,
  rulings: BookMarked,
  research: GraduationCap,
};

export default function HomeExplorer() {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [country, setCountry] = useState("sa");
  const [track, setTrack] = useState<Track>("library");
  const [service, setService] = useState<ProviderKind | null>(null);
  const tracksRef = useRef<HTMLDivElement>(null);

  // روابط القائمة العلوية: /#library و /#services
  useEffect(() => {
    const sync = () => {
      const h = window.location.hash.slice(1);
      if (h === "library" || h === "services") {
        setTrack(h);
        tracksRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    };
    sync();
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, []);

  const current = countries.find((c) => c.slug === country)!;

  return (
    <div className="mx-auto w-full max-w-4xl">
      {/* مربع البحث */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (q.trim()) router.push(`/ask?q=${encodeURIComponent(q.trim())}`);
        }}
        className="brand-border glass flex items-center gap-2 rounded-2xl p-2"
      >
        <Search className="ms-3 size-5 shrink-0 text-ink-dim" />
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="ابحث أو اسأل عن أي نظام…"
          className="min-w-0 flex-1 bg-transparent px-2 py-3 text-lg text-ink placeholder:text-ink-dim focus:outline-none"
        />
        <button
          type="submit"
          className="flex shrink-0 items-center gap-2 rounded-xl bg-brand px-5 py-3 font-semibold text-ivory transition hover:bg-brand-lo"
        >
          <span className="hidden sm:inline">ابحث</span>
          <ArrowLeft className="size-5" />
        </button>
      </form>

      <div className="mt-3 flex flex-wrap items-center gap-3">
        <CountrySelect value={country} onChange={setCountry} />
        {!current.libraryReady && (
          <span className="text-sm text-ink-dim">
            محتوى {current.nameAr} قيد الإضافة، والبحث حالياً في الأنظمة السعودية.
          </span>
        )}
      </div>

      {/* المساران */}
      <div ref={tracksRef} className="mt-14 scroll-mt-24">
        <div className="mx-auto grid max-w-md grid-cols-2 gap-1 rounded-2xl bg-ivory p-1.5 ring-1 ring-ink/5">
          {(
            [
              ["library", "المكتبة", Library],
              ["services", "الخدمات", Briefcase],
            ] as const
          ).map(([id, label, Icon]) => (
            <button
              key={id}
              onClick={() => {
                setTrack(id);
                history.replaceState(null, "", `#${id}`);
              }}
              className={`flex items-center justify-center gap-2 rounded-xl py-3 font-display text-lg font-semibold transition ${
                track === id ? "bg-bg-2 text-brand shadow-sm ring-1 ring-ink/5" : "text-ink-dim hover:text-ink"
              }`}
            >
              <Icon className="size-5" />
              {label}
            </button>
          ))}
        </div>

        <div key={track} className="fade-up mt-8">
          {track === "library" ? (
            <>
              <StepTitle n={1} text="اختر الدولة" />
              <CountryGrid value={country} onChange={setCountry} />
              <StepTitle n={2} text={`مكتبة ${current.nameAr}`} />
              <div className="grid gap-3 sm:grid-cols-2">
                {librarySections.map((s) => {
                  const Icon = sectionIcons[s.id];
                  const ready = current.libraryReady && s.id === "laws";
                  const body = (
                    <>
                      <div
                        className={`flex size-12 shrink-0 items-center justify-center rounded-xl ${ready ? "bg-brand text-ivory" : "bg-lav/25 text-mauve"}`}
                      >
                        <Icon className="size-6" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 font-display text-lg font-semibold text-ink">
                          {s.titleAr}
                          {!ready && <Soon />}
                        </div>
                        <div className="mt-0.5 text-sm text-ink-soft">{s.descriptionAr}</div>
                      </div>
                      {ready && <ArrowLeft className="size-5 text-brand" />}
                    </>
                  );
                  return ready ? (
                    <Link
                      key={s.id}
                      href={`/library/${country}`}
                      className="glass flex items-center gap-4 rounded-2xl p-4 transition hover:-translate-y-0.5 hover:border-brand/30"
                    >
                      {body}
                    </Link>
                  ) : (
                    <div key={s.id} className="glass flex items-center gap-4 rounded-2xl p-4 opacity-75">
                      {body}
                    </div>
                  );
                })}
              </div>
            </>
          ) : (
            <>
              <StepTitle n={1} text="حدّد مكان تقديم الخدمة" />
              <CountryGrid value={country} onChange={setCountry} />
              <StepTitle n={2} text="اختر الخدمة" />
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {services.map((s) => {
                  const Icon = serviceIcons[s.kind];
                  const on = service === s.kind;
                  return (
                    <button
                      key={s.kind}
                      onClick={() => setService(on ? null : s.kind)}
                      className={`glass flex flex-col items-center gap-3 rounded-2xl px-3 py-5 text-center transition hover:-translate-y-0.5 ${on ? "!border-brand ring-2 ring-brand/20" : ""}`}
                    >
                      <div
                        className={`flex size-14 items-center justify-center rounded-2xl transition ${on ? "bg-brand text-ivory" : "bg-lav/25 text-brand"}`}
                      >
                        <Icon className="size-7" />
                      </div>
                      <span className="font-display font-semibold text-ink">{s.titleAr}</span>
                    </button>
                  );
                })}
              </div>
              {service && (
                <div key={service} className="fade-up">
                  <StepTitle n={3} text="كيف تحب أن تبدأ؟" />
                  <div className="grid gap-3 sm:grid-cols-2">
                    {serviceModes.map((m) => {
                      const Icon = m.id === "find" ? UserSearch : Send;
                      return (
                        <Link
                          key={m.id}
                          href={`/services/${service}/${m.id}/${country}`}
                          className="glass flex items-center gap-4 rounded-2xl p-5 transition hover:-translate-y-0.5 hover:border-brand/30"
                        >
                          <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-brand text-ivory">
                            <Icon className="size-6" />
                          </div>
                          <div className="flex-1">
                            <div className="font-display text-lg font-semibold text-ink">{m.titleAr}</div>
                            <div className="mt-0.5 text-sm text-ink-soft">{m.descriptionAr}</div>
                          </div>
                          <ArrowLeft className="size-5 text-brand" />
                        </Link>
                      );
                    })}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function StepTitle({ n, text }: { n: number; text: string }) {
  return (
    <div className={`mb-4 flex items-center gap-3 ${n === 1 ? "" : "mt-8"}`}>
      <span className="flex size-7 items-center justify-center rounded-full bg-lav/30 text-sm font-semibold text-brand">
        {n.toLocaleString("ar-SA")}
      </span>
      <h3 className="font-display text-xl font-semibold text-ink">{text}</h3>
    </div>
  );
}

function Soon() {
  return (
    <span className="rounded-full bg-lav/25 px-2 py-0.5 font-sans text-[11px] font-medium text-mauve">قريباً</span>
  );
}

function CountryGrid({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <div className="grid grid-cols-3 gap-3 sm:grid-cols-6">
      {countries.map((c) => {
        const on = c.slug === value;
        return (
          <button
            key={c.slug}
            onClick={() => onChange(c.slug)}
            className={`relative flex flex-col items-center gap-2 rounded-2xl border bg-bg-2 px-2 py-4 transition hover:-translate-y-0.5 ${
              on ? "border-brand ring-2 ring-brand/15" : "border-ink/8"
            }`}
          >
            <Flag slug={c.slug} className="h-8 w-11" />
            <span className={`text-sm font-medium ${on ? "text-brand" : "text-ink-soft"}`}>{c.nameAr}</span>
            {on && (
              <span className="absolute top-2 left-2 flex size-4 items-center justify-center rounded-full bg-brand text-ivory">
                <Check className="size-3" />
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

function CountrySelect({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const current = countries.find((c) => c.slug === value)!;

  useEffect(() => {
    if (!open) return;
    const off = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && setOpen(false);
    document.addEventListener("mousedown", off);
    return () => document.removeEventListener("mousedown", off);
  }, [open]);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-haspopup="listbox"
        aria-expanded={open}
        className="flex items-center gap-2 rounded-xl border border-ink/10 bg-bg-2 px-3 py-2 text-sm text-ink transition hover:border-brand/30"
      >
        <Flag slug={current.slug} className="h-4 w-6" />
        {current.nameAr}
        <ChevronDown className={`size-4 text-ink-dim transition ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <ul
          role="listbox"
          className="fade-up absolute top-full z-30 mt-2 w-48 overflow-hidden rounded-xl border border-ink/10 bg-bg-2 py-1 shadow-xl shadow-ink/10"
        >
          {countries.map((c) => (
            <li key={c.slug}>
              <button
                role="option"
                aria-selected={c.slug === value}
                onClick={() => {
                  onChange(c.slug);
                  setOpen(false);
                }}
                className="flex w-full items-center gap-2.5 px-3 py-2 text-start text-sm text-ink hover:bg-lav/15"
              >
                <Flag slug={c.slug} className="h-4 w-6" />
                <span className="flex-1">{c.nameAr}</span>
                {c.slug === value && <Check className="size-4 text-brand" />}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
