"use client";

import { ArrowLeft, Check } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  ALL_CITIES,
  UNSURE,
  arbitrationModes,
  cities,
  countries,
  librarySections,
  librarySectionHref,
  serviceFields,
  serviceModes,
  services,
  type LibrarySection,
  type ProviderKind,
} from "@mawil/shared";
import ContinueStrip from "./ContinueStrip";
import ExploreSymbol from "./ExploreSymbol";
import Flag from "./Flag";
import {
  IconArbitration,
  IconCirculars,
  IconClause,
  IconFind,
  IconTile,
  IconFormation,
  IconLaws,
  IconLawyer,
  IconRequest,
  IconResearch,
  IconRulings,
  IconTranslation,
} from "./icons/MawilIcons";

type Track = "library" | "services";

/** يطلقه الهيدر عند الضغط على «المكتبة» أو «الخدمات» والصفحة الرئيسية مفتوحة */
export const TRACK_EVENT = "mawil:track";

const sectionIcons: Record<LibrarySection, typeof IconLaws> = {
  laws: IconLaws,
  circulars: IconCirculars,
  rulings: IconRulings,
  research: IconResearch,
};

const serviceIcons: Record<ProviderKind, typeof IconLaws> = {
  translator: IconTranslation,
  arbitrator: IconArbitration,
  formation: IconFormation,
  lawyer: IconLawyer,
};

const modeIcons = { find: IconFind, request: IconRequest, clause: IconClause } as const;

export default function HomeExplorer() {
  const [track, setTrack] = useState<Track>("library");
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
    // الضغط على الرابط والصفحة الرئيسية مفتوحة لا يطلق hashchange، فيرسل الهيدر حدثاً خاصاً
    window.addEventListener("hashchange", sync);
    window.addEventListener("popstate", sync);
    window.addEventListener(TRACK_EVENT, sync);
    return () => {
      window.removeEventListener("hashchange", sync);
      window.removeEventListener("popstate", sync);
      window.removeEventListener(TRACK_EVENT, sync);
    };
  }, []);

  const switchTrack = (t: Track) => {
    setTrack(t);
    history.replaceState(null, "", `#${t}`);
    window.dispatchEvent(new Event("mawil:hash"));
  };

  return (
    <div className="mx-auto w-full max-w-4xl">
      <ExploreSymbol />
      <ContinueStrip />

      <div ref={tracksRef} className="mt-14 scroll-mt-20">
        {/* المساران */}
        <div className="relative mx-auto grid max-w-sm grid-cols-2 rounded-2xl bg-ivory p-1.5 ring-1 ring-ink/5">
          <span
            className="absolute inset-y-1.5 w-[calc(50%-0.375rem)] rounded-xl bg-bg-2 shadow-sm ring-1 ring-ink/5 transition-[inset-inline-start] duration-300 ease-out"
            style={{ insetInlineStart: track === "library" ? "0.375rem" : "50%" }}
          />
          {(
            [
              ["library", "المكتبة", IconLaws],
              ["services", "الخدمات", IconLawyer],
            ] as const
          ).map(([id, label, Icon]) => (
            <button
              key={id}
              onClick={() => switchTrack(id)}
              aria-pressed={track === id}
              className={`relative z-10 flex items-center justify-center gap-2 rounded-xl py-2.5 font-display text-base font-semibold transition ${
                track === id ? "text-brand" : "text-ink-dim hover:text-ink"
              }`}
            >
              <Icon className="size-5" />
              {label}
            </button>
          ))}
        </div>

        <div key={track} className="fade-up mt-8">
          {track === "library" ? <LibraryPanel /> : <ServicesPanel />}
        </div>
      </div>
    </div>
  );
}

/* ───────── المكتبة ───────── */

function LibraryPanel() {
  const [country, setCountry] = useState("sa");
  const current = countries.find((c) => c.slug === country)!;
  return (
    <div>
      <Label>الدولة</Label>
      <CountryChips value={country} onChange={setCountry} />
      <div key={country} className="mt-6 grid gap-3 sm:grid-cols-2">
        {librarySections.map((s, i) => {
          const Icon = sectionIcons[s.id];
          const href = librarySectionHref(country, s.id, current.libraryReady);
          const ready = Boolean(href);
          const inner = (
            <>
              <IconTile icon={Icon} tone={ready ? "soft" : "muted"} />
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 font-display text-[1.05rem] font-semibold text-ink">
                  {s.titleAr}
                  {!ready && <Soon />}
                </div>
                <div className="mt-0.5 text-sm text-ink-soft">{s.descriptionAr}</div>
              </div>
              {ready && <ArrowLeft className="size-5 text-brand transition group-hover:-translate-x-1" />}
            </>
          );
          const cls = "fade-up group flex items-center gap-4 rounded-2xl border bg-bg-2 p-4 transition";
          return ready ? (
            <Link
              key={s.id}
              href={href!}
              style={{ animationDelay: `${i * 50}ms` }}
              className={`${cls} border-ink/8 hover:-translate-y-0.5 hover:border-brand/30 hover:shadow-[0_16px_30px_-24px_rgba(30,38,72,0.5)]`}
            >
              {inner}
            </Link>
          ) : (
            <div key={s.id} style={{ animationDelay: `${i * 50}ms` }} className={`${cls} border-ink/5 opacity-80`}>
              {inner}
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ───────── الخدمات ───────── */

function ServicesPanel() {
  const [country, setCountry] = useState("sa");
  const [service, setService] = useState<ProviderKind | null>(null);
  const [city, setCity] = useState<string>(ALL_CITIES);
  const [picks, setPicks] = useState<Record<string, string[]>>({});

  const config = service ? serviceFields[service] : null;
  const modes = service === "arbitrator" ? arbitrationModes : serviceModes;
  const cityPicked = city !== ALL_CITIES ? city : null;

  const query = new URLSearchParams({
    ...(cityPicked ? { city: cityPicked } : {}),
    ...Object.fromEntries(Object.entries(picks).filter(([, v]) => v.length).map(([k, v]) => [k, v.join("،")])),
  }).toString();

  // «لست متأكداً» تلغي غيرها، وأي اختيار آخر يلغيها
  const toggle = (id: string, v: string, multi: boolean) =>
    setPicks((p) => {
      const cur = p[id] ?? [];
      if (cur.includes(v)) return { ...p, [id]: cur.filter((x) => x !== v) };
      if (v === UNSURE || !multi) return { ...p, [id]: [v] };
      return { ...p, [id]: [...cur.filter((x) => x !== UNSURE), v] };
    });

  return (
    <div>
      <Label>أين تحتاج الخدمة؟</Label>
      <CountryChips
        value={country}
        onChange={(c) => {
          setCountry(c);
          setCity(ALL_CITIES);
        }}
      />

      <Label className="mt-7">الخدمة</Label>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {services.map((s) => {
          const Icon = serviceIcons[s.kind];
          const on = service === s.kind;
          return (
            <button
              key={s.kind}
              onClick={() => {
                setService(on ? null : s.kind);
                setPicks({});
                setCity(ALL_CITIES);
              }}
              aria-pressed={on}
              className={`group flex flex-col items-center gap-3 rounded-2xl border px-3 py-5 text-center transition ${
                on
                  ? "select-pulse border-brand bg-brand text-ivory shadow-[0_18px_36px_-22px_rgba(30,38,72,0.8)]"
                  : "border-ink/8 bg-bg-2 text-brand hover:-translate-y-0.5 hover:border-brand/30"
              }`}
            >
              <IconTile icon={Icon} size="lg" tone={on ? "solid" : "soft"} />
              <span className={`text-[0.95rem] font-semibold ${on ? "text-ivory" : "text-ink"}`}>{s.titleAr}</span>
            </button>
          );
        })}
      </div>

      {service && config && (
        <div key={service} className="fade-up mt-6 rounded-3xl border border-ink/8 bg-bg-2 p-5 sm:p-6">
          {config.cityLabelAr && (
            <>
              <Label>
                {config.cityLabelAr} <span className="font-normal">(اختياري)</span>
              </Label>
              <Chips options={[ALL_CITIES, ...cities[country]]} value={[city]} onChange={setCity} />
            </>
          )}
          {config.fields.map((f, i) => (
            <div key={f.id} className={config.cityLabelAr || i > 0 ? "mt-5" : ""}>
              <Label>
                {f.labelAr}
                {f.multi && <span className="font-normal"> · يمكن اختيار أكثر من خيار</span>}
              </Label>
              <Chips
                options={f.unsure ? [...f.options, UNSURE] : f.options}
                value={picks[f.id] ?? []}
                onChange={(v) => toggle(f.id, v, Boolean(f.multi))}
              />
            </div>
          ))}

          <div className={`mt-7 grid gap-3 ${modes.length === 3 ? "sm:grid-cols-3" : "sm:grid-cols-2"}`}>
            {modes.map((m) => {
              const Icon = modeIcons[m.id];
              const href =
                m.id === "clause"
                  ? `/ask?q=${encodeURIComponent(
                      `ساعدني في صياغة شرط تحكيم لعقد${
                        picks.dispute?.length && !picks.dispute.includes(UNSURE) ? ` ${picks.dispute.join(" و")}` : ""
                      }${cityPicked ? `، ومقر التحكيم ${cityPicked}` : ""}${
                        picks.inst?.length && !picks.inst.includes(UNSURE) ? `، عبر ${picks.inst[0]}` : ""
                      }، مع بيان ما يشترطه نظام التحكيم لصحته.`,
                    )}`
                  : `/services/${service}/${m.id}/${country}${query ? `?${query}` : ""}`;
              return (
                <Link
                  key={m.id}
                  href={href}
                  className="group flex items-start gap-3 rounded-2xl bg-ivory/70 p-4 ring-1 ring-ink/5 transition hover:-translate-y-0.5 hover:bg-ivory hover:ring-brand/30"
                >
                  <IconTile icon={Icon} size="sm" />
                  <div className="flex-1">
                    <div className="font-display font-semibold text-ink">{m.titleAr}</div>
                    <div className="mt-0.5 text-sm leading-6 text-ink-soft">{m.descriptionAr}</div>
                  </div>
                  <ArrowLeft className="mt-1 size-4 text-brand transition group-hover:-translate-x-1" />
                </Link>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

/* ───────── عناصر مشتركة ───────── */

function Label({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <div className={`mb-3 text-sm font-medium text-ink-dim ${className}`}>{children}</div>;
}

function Soon() {
  return <span className="rounded-full bg-lav/25 px-2 py-0.5 font-sans text-[11px] font-medium text-ink-dim">قريباً</span>;
}

function CountryChips({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1 sm:flex-wrap">
      {countries.map((c) => {
        const on = c.slug === value;
        return (
          <button
            key={c.slug}
            onClick={() => onChange(c.slug)}
            aria-pressed={on}
            className={`flex shrink-0 items-center gap-2 rounded-full border py-1.5 ps-1.5 pe-4 text-sm transition active:scale-95 ${
              on
                ? "select-pulse border-brand bg-brand text-ivory"
                : "border-ink/10 bg-bg-2 text-ink-soft hover:border-brand/30 hover:text-ink"
            }`}
          >
            <Flag slug={c.slug} className="size-6 rounded-full" />
            {c.nameAr}
          </button>
        );
      })}
    </div>
  );
}

function Chips({
  options,
  value,
  onChange,
}: {
  options: readonly string[];
  value: readonly string[];
  onChange: (v: string) => void;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((o) => {
        const on = value.includes(o);
        return (
          <button
            key={o}
            onClick={() => onChange(o)}
            aria-pressed={on}
            className={`flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-sm transition active:scale-95 ${
              on ? "pop border-brand/40 bg-lav/25 font-medium text-brand" : "border-ink/10 text-ink-soft hover:border-brand/30"
            }`}
          >
            {on && <Check className="size-3.5" />}
            {o}
          </button>
        );
      })}
    </div>
  );
}
