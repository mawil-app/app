import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { brand, countries, countryBySlug, librarySections } from "@mawil/shared";
import Flag from "@/components/Flag";
import LawList from "@/components/LawList";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import { LAWS, lawGroup } from "@/lib/laws";

export function generateStaticParams() {
  return countries.map((c) => ({ country: c.slug }));
}

export async function generateMetadata({ params }: PageProps<"/library/[country]">): Promise<Metadata> {
  const c = countryBySlug((await params).country);
  return { title: c ? `مكتبة ${c.nameAr} — ${brand.nameAr}` : brand.nameAr };
}

export default async function LibraryPage({ params }: PageProps<"/library/[country]">) {
  const c = countryBySlug((await params).country);
  if (!c) notFound();

  const laws = c.libraryReady
    ? Object.values(LAWS)
        .map((l) => ({ id: l.id, titleAr: l.titleAr, type: l.type, group: lawGroup(l) }))
        .sort((a, b) => a.titleAr.localeCompare(b.titleAr, "ar"))
    : [];

  return (
    <>
      <SiteHeader />
      <main className="mx-auto w-full max-w-5xl flex-1 px-5 py-10">
        <Link href="/#library" className="text-sm text-brand hover:underline">
          → المكتبة
        </Link>
        <div className="mt-4 flex items-center gap-4">
          <Flag slug={c.slug} className="h-10 w-14" />
          <div>
            <h1 className="font-display text-4xl font-bold text-ink">مكتبة {c.nameAr}</h1>
            <p className="mt-1 text-ink-soft">{librarySections[0].titleAr}</p>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap gap-2">
          {librarySections.map((s, i) => (
            <span
              key={s.id}
              className={`rounded-xl px-4 py-2 text-sm font-medium ${
                i === 0 && c.libraryReady ? "bg-brand text-ivory" : "bg-ivory text-ink-dim"
              }`}
            >
              {s.titleAr}
              {(i > 0 || !c.libraryReady) && " · قريباً"}
            </span>
          ))}
        </div>

        <div className="mt-8">
          {c.libraryReady ? (
            <LawList country={c.slug} laws={laws} />
          ) : (
            <div className="glass rounded-3xl p-10 text-center">
              <h2 className="font-display text-2xl font-bold text-ink">قريباً</h2>
              <p className="mt-2 text-ink-soft">نعمل على إضافة أنظمة {c.nameAr}. تصفّح الأنظمة السعودية حالياً.</p>
              <Link href="/library/sa" className="mt-5 inline-block rounded-xl bg-brand px-5 py-3 font-semibold text-ivory">
                مكتبة السعودية
              </Link>
            </div>
          )}
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
