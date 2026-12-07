import type { Metadata } from "next";
import { ArrowLeft, ExternalLink, Search } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { brand } from "@mawil/shared";
import Flag from "@/components/Flag";
import LibraryTabs from "@/components/LibraryTabs";
import Shell from "@/components/Shell";
import { GAZETTE_CATEGORIES, GAZETTE_SOURCE, gazetteDate, listGazette, searchGazette, type GazetteItem } from "@/lib/gazette";

export const metadata: Metadata = { title: `القرارات والتعاميم — جريدة أم القرى — ${brand.nameAr}` };

const PER_PAGE = 30;

export default function GazettePage(props: PageProps<"/library/[country]/gazette">) {
  return (
    <Shell>
      <Suspense fallback={<div className="shimmer h-96 rounded-3xl bg-ivory" />}>
        <GazetteContent {...props} />
      </Suspense>
    </Shell>
  );
}

async function GazetteContent({ params, searchParams }: PageProps<"/library/[country]/gazette">) {
  if ((await params).country !== "sa") notFound();
  const sp = await searchParams;
  const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";
  const q = one(sp.q).trim();
  const cat = GAZETTE_CATEGORIES.find((c) => c === one(sp.cat)) ?? null;
  const page = Math.max(1, Number(one(sp.page)) || 1);

  let items: (GazetteItem & { snippet?: string })[] = [];
  let total = 0;
  let failed = false;
  try {
    if (q) {
      items = await searchGazette(q, 30, cat);
      total = items.length;
    } else {
      const r = await listGazette({ category: cat, page, perPage: PER_PAGE });
      items = r.items;
      total = r.total;
    }
  } catch (e) {
    console.error("gazette list failed", e);
    failed = true;
  }

  const href = (next: { cat?: string | null; page?: number; q?: string }) => {
    const u = new URLSearchParams();
    const nq = next.q ?? q;
    const ncat = next.cat === undefined ? cat : next.cat;
    if (nq) u.set("q", nq);
    if (ncat) u.set("cat", ncat);
    if (next.page && next.page > 1) u.set("page", String(next.page));
    const s = u.toString();
    return `/library/sa/gazette${s ? `?${s}` : ""}`;
  };
  const pages = q ? 1 : Math.max(1, Math.ceil(total / PER_PAGE));

  return (
    <>
      <Link href="/#library" className="text-sm text-brand hover:underline">
        → المكتبة
      </Link>
      <div className="mt-4 flex items-center gap-4">
        <Flag slug="sa" className="h-10 w-14" />
        <div>
          <h1 className="font-display text-4xl font-bold text-ink">مكتبة السعودية</h1>
          <p className="mt-1 text-ink-soft">القرارات والتعاميم المنشورة في جريدة أم القرى</p>
        </div>
      </div>

      <LibraryTabs country="sa" ready active="circulars" />

      <p className="mt-6 text-sm leading-7 text-ink-soft">
        الأوامر والمراسيم الملكية، وقرارات مجلس الوزراء، والأنظمة واللوائح وتعديلاتها، والقرارات الوزارية وقرارات الهيئات، كما نُشرت في{" "}
        <a href={GAZETTE_SOURCE.url} target="_blank" rel="noopener noreferrer" className="text-brand hover:underline">
          {GAZETTE_SOURCE.nameAr}
        </a>{" "}
        (الجريدة الرسمية). تُحدَّث تلقائياً عند نشر الجديد.
      </p>

      <form action="/library/sa/gazette" className="glass mt-5 flex items-center gap-2 rounded-2xl px-4">
        <Search className="size-5 shrink-0 text-ink-dim" />
        <input
          name="q"
          defaultValue={q}
          placeholder="ابحث في القرارات: تعديل نظام العمل، رسوم الأراضي البيضاء…"
          className="min-w-0 flex-1 bg-transparent py-3.5 text-ink placeholder:text-ink-dim focus:outline-none"
        />
        {cat && <input type="hidden" name="cat" value={cat} />}
        <button className="shrink-0 rounded-xl bg-brand px-4 py-2 text-sm font-semibold text-ivory hover:bg-brand-lo">بحث</button>
      </form>

      <div className="mt-4 flex flex-wrap gap-2">
        {[null, ...GAZETTE_CATEGORIES].map((c) => (
          <Link
            key={c ?? "all"}
            href={href({ cat: c, page: 1 })}
            className={`rounded-full border px-3.5 py-1.5 text-sm transition ${
              cat === c ? "border-brand bg-brand text-ivory" : "border-ink/10 bg-bg-2 text-ink-soft hover:border-brand/30"
            }`}
          >
            {c ?? "الكل"}
          </Link>
        ))}
      </div>

      {q && (
        <div className="mt-6 flex items-center justify-between gap-3 text-sm text-ink-soft">
          <span>
            {items.length ? `أقرب ${items.length} نتيجة لـ «${q}»` : `لا توجد نتائج لـ «${q}»`}
            {cat ? ` في ${cat}` : ""}
          </span>
          <Link href={href({ q: "", page: 1 })} className="text-brand hover:underline">
            مسح البحث
          </Link>
        </div>
      )}

      {failed ? (
        <div className="glass mt-6 rounded-3xl p-10 text-center text-ink-soft">تعذّر تحميل القرارات الآن. حاول بعد قليل.</div>
      ) : (
        <div className="mt-6 grid gap-3">
          {items.map((it) => (
            <Link
              key={it.id}
              href={`/library/sa/gazette/${it.id}`}
              className="glass group flex items-start gap-3 rounded-2xl p-4 transition hover:-translate-y-0.5 hover:border-brand/30"
            >
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-mauve">
                  {it.category && <span className="rounded-md bg-lav/25 px-2 py-0.5 font-medium text-brand">{it.category}</span>}
                  <span>{gazetteDate(it)}</span>
                </div>
                <div className="mt-1.5 font-display text-[1.05rem] font-semibold leading-7 text-ink">{it.title}</div>
                {it.subtitle && <div className="mt-0.5 text-sm text-ink-soft">{it.subtitle}</div>}
                {it.snippet && <p className="mt-2 line-clamp-3 text-sm leading-7 text-ink-soft">{it.snippet}</p>}
              </div>
              <ArrowLeft className="mt-1 size-5 shrink-0 text-brand transition group-hover:-translate-x-1" />
            </Link>
          ))}
          {!q && items.length === 0 && (
            <div className="glass rounded-3xl p-10 text-center text-ink-soft">لا توجد قرارات في هذا القسم بعد.</div>
          )}
        </div>
      )}

      {pages > 1 && (
        <nav className="mt-8 flex items-center justify-center gap-3 text-sm">
          {page > 1 && (
            <Link href={href({ page: page - 1 })} className="rounded-xl border border-ink/10 bg-bg-2 px-4 py-2 text-brand">
              → الأحدث
            </Link>
          )}
          <span className="text-ink-dim">
            صفحة {page} من {pages}
          </span>
          {page < pages && (
            <Link href={href({ page: page + 1 })} className="rounded-xl border border-ink/10 bg-bg-2 px-4 py-2 text-brand">
              الأقدم ←
            </Link>
          )}
        </nav>
      )}

      <p className="mt-10 flex items-center gap-1.5 text-xs text-ink-dim">
        <ExternalLink className="size-3.5" />
        المصدر: {GAZETTE_SOURCE.nameAr}، الجريدة الرسمية للمملكة العربية السعودية. يُرجع إلى النص المنشور عند الاعتماد.
      </p>
    </>
  );
}
