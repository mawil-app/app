"use client";

import { ArrowLeft, Search } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";

export interface LawListItem {
  id: string;
  titleAr: string;
  type: string;
  group: string;
}

const norm = (s: string) =>
  s.replace(/[ً-ْ]/g, "").replace(/[إأآ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي");

export default function LawList({ country, laws }: { country: string; laws: LawListItem[] }) {
  const [q, setQ] = useState("");
  const [group, setGroup] = useState<string | null>(null);
  const groups = useMemo(() => {
    const count = new Map<string, number>();
    for (const l of laws) count.set(l.group, (count.get(l.group) ?? 0) + 1);
    return [...count.entries()].sort((a, b) => b[1] - a[1]).map(([g]) => g);
  }, [laws]);

  const shown = laws.filter(
    (l) => (!group || l.group === group) && (!q.trim() || norm(l.titleAr).includes(norm(q.trim()))),
  );

  return (
    <div>
      <div className="glass flex items-center gap-2 rounded-2xl px-4">
        <Search className="size-5 text-ink-dim" />
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="ابحث باسم النظام أو اللائحة…"
          className="min-w-0 flex-1 bg-transparent py-3.5 text-ink placeholder:text-ink-dim focus:outline-none"
        />
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        {[null, ...groups].map((g) => (
          <button
            key={g ?? "all"}
            onClick={() => setGroup(g)}
            className={`rounded-full border px-3.5 py-1.5 text-sm transition ${
              group === g ? "border-brand bg-brand text-ivory" : "border-ink/10 bg-bg-2 text-ink-soft hover:border-brand/30"
            }`}
          >
            {g ?? "الكل"}
          </button>
        ))}
      </div>
      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        {shown.map((l) => (
          <Link
            key={l.id}
            href={`/library/${country}/${l.id}`}
            className="glass group flex items-center gap-3 rounded-2xl p-4 transition hover:-translate-y-0.5 hover:border-brand/30"
          >
            <div className="min-w-0 flex-1">
              <div className="font-display font-semibold leading-7 text-ink">{l.titleAr}</div>
              <div className="mt-1 text-xs text-ink-dim">
                {l.type} · {l.group}
              </div>
            </div>
            <ArrowLeft className="size-5 shrink-0 text-ink-dim transition group-hover:text-brand" />
          </Link>
        ))}
        {shown.length === 0 && <p className="text-ink-dim">لا توجد نتائج.</p>}
      </div>
    </div>
  );
}
