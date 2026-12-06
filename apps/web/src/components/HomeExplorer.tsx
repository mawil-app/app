"use client";

import { ArrowLeft, Check } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
  deliveryModes,
  type DeliveryMode,
  arbitrationModes,
  cities,
  countries,
  librarySections,
  serviceFields,
  serviceModes,
  services,
  type LibrarySection,
  type ProviderKind,
} from "@mawil/shared";
import { setPendingAsk } from "@/lib/pendingAsk";
import Flag from "./Flag";
import SearchComposer, { type ComposerState } from "./SearchComposer";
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
  const router = useRouter();
  const [search, setSearch] = useState<ComposerState>({ q: "", mode: "search", scope: "all", country: "sa" });
  const [leaving, setLeaving] = useState(false);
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
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, []);

  function submit() {
    const { q, attachment, ...options } = search;
    setPendingAsk({ q: q.trim(), options, attachment });
    setLeaving(true);
    // انتقال انسيابي إلى مساحة النتائج
    setTimeout(() => router.push("/ask"), 220);
  }

  const switchTrack = (t: Track) => {
    setTrack(t);
    history.replaceState(null, "", `#${t}`);
  };

  return (
    <div className="mx-auto w-full max-w-4xl">
      <div className={`transition duration-200 ${leaving ? "-translate-y-2 scale-[0.99] opacity-0" : ""}`}>
        <SearchComposer
          variant="hero"
          state={search}
          onChange={(s) => setSearch(s)}
          onSubmit={submit}
          busy={leaving}
        />
      </div>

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
          const ready = current.libraryReady && s.id === "laws";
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
              href={`/library/${country}`}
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
  const [delivery, setDelivery] = useState<DeliveryMode>("in-person");
  const [city, setCity] = useState<string | null>(null);
  const [picks, setPicks] = useState<Record<string, string>>({});

  const config = service ? serviceFields[service] : null;
  const modes = service === "arbitrator" ? arbitrationModes : serviceModes;
  const deliveryLabel = deliveryModes.find((d) => d.id === delivery)!.titleAr;

  const query = new URLSearchParams({
    delivery: deliveryLabel,
    ...(city && delivery === "in-person" ? { city } : {}),
    ...picks,
  }).toString();

  return (
    <div>
      <Label>أين تحتاج الخدمة؟</Label>
      <CountryChips
        value={country}
        onChange={(c) => {
          setCountry(c);
          setCity(null);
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
                setCity(null);
                setDelivery("in-person");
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
          <Label>طريقة تقديم الخدمة</Label>
          <Segmented
            options={deliveryModes.filter((d) => d.id === "in-person" || config.remote)}
            value={delivery}
            onChange={(d) => setDelivery(d as DeliveryMode)}
          />
          <div
            className={`grid transition-[grid-template-rows,opacity] duration-300 ${
              delivery === "in-person" ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
            }`}
          >
            <div className="min-h-0 overflow-hidden">
              <Label className="mt-5">{config.cityLabelAr}</Label>
              <Chips options={cities[country]} value={city} onChange={setCity} />
            </div>
          </div>
          {config.fields.map((f) => (
            <div key={f.id} className="mt-5">
              <Label>{f.labelAr}</Label>
              <Chips
                options={f.options}
                value={picks[f.id] ?? null}
                onChange={(v) => setPicks((p) => ({ ...p, [f.id]: v }))}
              />
            </div>
          ))}

          <div className={`mt-7 grid gap-3 ${modes.length === 3 ? "sm:grid-cols-3" : "sm:grid-cols-2"}`}>
            {modes.map((m) => {
              const Icon = modeIcons[m.id];
              const href =
                m.id === "clause"
                  ? `/ask?q=${encodeURIComponent(
                      `ساعدني في صياغة شرط تحكيم لعقد${picks.dispute ? ` ${picks.dispute}` : ""}${
                        city && delivery === "in-person" ? `، ومقر التحكيم ${city}` : ""
                      }${picks.kind ? `، والتحكيم ${picks.kind}` : ""}، مع بيان ما يشترطه نظام التحكيم لصحته.`,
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

function Segmented({
  options,
  value,
  onChange,
}: {
  options: readonly { id: string; titleAr: string }[];
  value: string;
  onChange: (id: string) => void;
}) {
  const idx = Math.max(0, options.findIndex((o) => o.id === value));
  return (
    <div className="relative inline-grid rounded-xl bg-ivory p-1 ring-1 ring-ink/5" style={{ gridTemplateColumns: `repeat(${options.length}, minmax(7rem, 1fr))` }}>
      <span
        className="absolute inset-y-1 rounded-lg bg-bg-2 shadow-sm ring-1 ring-ink/5 transition-[inset-inline-start] duration-300 ease-out"
        style={{ width: `calc(${100 / options.length}% - 0.25rem)`, insetInlineStart: `calc(${(100 / options.length) * idx}% + 0.125rem)` }}
      />
      {options.map((o) => (
        <button
          key={o.id}
          onClick={() => onChange(o.id)}
          aria-pressed={o.id === value}
          className={`relative z-10 rounded-lg px-4 py-2 text-sm font-semibold transition ${o.id === value ? "text-brand" : "text-ink-dim hover:text-ink"}`}
        >
          {o.titleAr}
        </button>
      ))}
    </div>
  );
}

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
  value: string | null;
  onChange: (v: string) => void;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((o) => {
        const on = o === value;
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
