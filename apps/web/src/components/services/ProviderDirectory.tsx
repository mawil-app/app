"use client";

import { BadgeCheck, MapPin, Search } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { ALL_CITIES, UNSURE, cities, providerSpecialties, type ProviderKind } from "@mawil/shared";
import { AccountsSoon } from "@/components/auth/RequireAuth";
import { accountsEnabled, supabase } from "@/lib/supabase/client";
import { avatarUrl, type PublicProvider } from "./types";

/** «ابحث عن مختص»: المختصون المعتمدون فقط، بفلاتر خاصة بكل خدمة */
export default function ProviderDirectory({ kind, country }: { kind: ProviderKind; country: string }) {
  const params = useSearchParams();
  const [all, setAll] = useState<PublicProvider[] | null>(null);
  const [city, setCity] = useState(params.get("city") ?? ALL_CITIES);
  const initialSpecs = (params.get("spec") ?? params.get("dispute") ?? params.get("doc") ?? "").split("،").filter((s) => s && s !== UNSURE);
  const [specs, setSpecs] = useState<string[]>(initialSpecs);
  const [lang, setLang] = useState<string | null>(null);
  const [q, setQ] = useState("");

  useEffect(() => {
    if (!accountsEnabled) return;
    supabase()
      .from("public_providers")
      .select("*")
      .eq("kind", kind)
      .eq("country", country)
      .then(({ data }) => setAll((data as PublicProvider[]) ?? []));
  }, [kind, country]);

  const shown = useMemo(() => {
    if (!all) return [];
    return all.filter(
      (p) =>
        (city === ALL_CITIES || p.city === city) &&
        (specs.length === 0 || specs.some((s) => p.specialties.includes(s))) &&
        (!lang || p.languages.includes(lang)) &&
        (!q.trim() || `${p.display_name} ${p.bio ?? ""}`.includes(q.trim())),
    );
  }, [all, city, specs, lang, q]);

  if (!accountsEnabled) return <AccountsSoon />;
  const languages = [...new Set((all ?? []).flatMap((p) => p.languages))];

  return (
    <div className="gap-8 lg:grid lg:grid-cols-[250px_minmax(0,1fr)]">
      <aside className="mb-6 space-y-5 lg:mb-0">
        <label className="relative block">
          <Search className="absolute inset-y-0 start-3 my-auto size-4 text-ink-dim" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="ابحث بالاسم" className="w-full rounded-xl border border-ink/10 bg-bg-2 py-2.5 ps-9 pe-3 text-sm focus:border-brand/40 focus:outline-none" />
        </label>
        {kind !== "translator" && (
          <Filter label="المدينة (اختياري)">
            <select value={city} onChange={(e) => setCity(e.target.value)} className="w-full rounded-xl border border-ink/10 bg-bg-2 px-3 py-2.5 text-sm">
              {[ALL_CITIES, ...(cities[country] ?? [])].map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </Filter>
        )}
        <Filter label="التخصص">
          <div className="flex flex-wrap gap-1.5">
            {providerSpecialties[kind].map((s) => {
              const on = specs.includes(s);
              return (
                <button key={s} onClick={() => setSpecs(on ? specs.filter((x) => x !== s) : [...specs, s])} className={`rounded-lg border px-2.5 py-1 text-xs transition ${on ? "border-brand/40 bg-lav/25 text-brand" : "border-ink/10 text-ink-soft hover:border-brand/30"}`}>
                  {s}
                </button>
              );
            })}
          </div>
        </Filter>
        {languages.length > 1 && (
          <Filter label="اللغة">
            <div className="flex flex-wrap gap-1.5">
              {languages.map((l) => (
                <button key={l} onClick={() => setLang(lang === l ? null : l)} className={`rounded-lg border px-2.5 py-1 text-xs ${lang === l ? "border-brand/40 bg-lav/25 text-brand" : "border-ink/10 text-ink-soft"}`}>
                  {l}
                </button>
              ))}
            </div>
          </Filter>
        )}
        {kind === "arbitrator" && (
          <p className="rounded-xl bg-ivory p-3 text-xs leading-6 text-ink-soft">
            حفاظاً على الحياد، لا يتواصل المحكّم مع طرف قبل تعيينه. تختار المحكّم ثم ترسل طلب التعيين، ويُقرّ باستقلاله وعدم تعارض المصالح.
          </p>
        )}
      </aside>

      <div>
        {all === null ? (
          <div className="space-y-3">{[0, 1, 2].map((k) => <div key={k} className="shimmer h-28 rounded-2xl bg-ivory" />)}</div>
        ) : shown.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-ink/15 px-6 py-14 text-center">
            <p className="mx-auto max-w-sm leading-7 text-ink-soft">
              {all.length === 0 ? "لا يوجد مختصون معتمدون هنا بعد؛ نراجع طلبات الانضمام الآن." : "لا نتائج بهذه الفلاتر."}
            </p>
            <Link href={`/services/${kind}/request/${country}`} className="mt-4 inline-block font-semibold text-brand hover:underline">
              اطلب الخدمة واستقبل العروض
            </Link>
          </div>
        ) : (
          <ul className="space-y-3">
            {shown.map((p) => (
              <li key={p.id}>
                <Link href={`/specialists/${p.id}`} className="group flex gap-4 rounded-2xl border border-ink/8 bg-bg-2 p-4 transition hover:-translate-y-0.5 hover:border-brand/30">
                  <Avatar p={p} />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5 font-display font-semibold text-ink">
                      {p.display_name}
                      {p.license_verified && <BadgeCheck className="size-4 text-brand" aria-label="مُتحقَّق منه" />}
                    </div>
                    <div className="mt-0.5 flex flex-wrap items-center gap-x-3 text-xs text-ink-soft">
                      {p.city && <span className="flex items-center gap-1"><MapPin className="size-3" />{p.city}</span>}
                      {p.years_experience != null && <span>خبرة {p.years_experience} سنة</span>}
                      {p.languages.length > 0 && <span>{p.languages.join("، ")}</span>}
                    </div>
                    {p.bio && <p className="mt-2 line-clamp-2 text-sm leading-6 text-ink-soft">{p.bio}</p>}
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {p.specialties.slice(0, 4).map((s) => (
                        <span key={s} className="rounded-md bg-ivory px-2 py-0.5 text-[11px] text-ink-soft">{s}</span>
                      ))}
                    </div>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

export function Avatar({ p, size = "size-14" }: { p: Pick<PublicProvider, "avatar_path" | "display_name">; size?: string }) {
  const url = avatarUrl(p.avatar_path);
  return url ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={url} alt="" className={`${size} shrink-0 rounded-2xl object-cover`} />
  ) : (
    <span className={`${size} flex shrink-0 items-center justify-center rounded-2xl bg-lav/30 font-display text-xl font-semibold text-brand`}>
      {p.display_name.charAt(0)}
    </span>
  );
}

function Filter({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <div className="mb-2 text-xs font-semibold text-ink-dim">{label}</div>
      {children}
    </div>
  );
}
