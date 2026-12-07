import Link from "next/link";
import { librarySectionHref, librarySections, type LibrarySection } from "@mawil/shared";

/** أقسام مكتبة الدولة: المتاح رابط، والباقي «قريباً» */
export default function LibraryTabs({ country, ready, active }: { country: string; ready: boolean; active: LibrarySection }) {
  return (
    <div className="mt-6 flex flex-wrap gap-2">
      {librarySections.map((s) => {
        const href = librarySectionHref(country, s.id, ready);
        const cls = "rounded-xl px-4 py-2 text-sm font-medium transition";
        if (!href)
          return (
            <span key={s.id} className={`${cls} bg-ivory text-ink-dim`}>
              {s.titleAr} · قريباً
            </span>
          );
        return (
          <Link
            key={s.id}
            href={href}
            aria-current={s.id === active ? "page" : undefined}
            className={`${cls} ${s.id === active ? "bg-brand text-ivory" : "bg-bg-2 text-brand ring-1 ring-ink/8 hover:ring-brand/30"}`}
          >
            {s.titleAr}
          </Link>
        );
      })}
    </div>
  );
}
