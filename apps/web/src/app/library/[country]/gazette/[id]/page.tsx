import type { Metadata } from "next";
import { ExternalLink } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { brand } from "@mawil/shared";
import SaveButton from "@/components/SaveButton";
import Shell from "@/components/Shell";
import { GAZETTE_SOURCE, gazetteDate, gazetteRef, getGazette } from "@/lib/gazette";

async function load(params: PageProps<"/library/[country]/gazette/[id]">["params"]) {
  const { country, id } = await params;
  if (country !== "sa" || !/^\d+$/.test(id)) return null;
  try {
    return await getGazette(Number(id));
  } catch {
    return null;
  }
}

export async function generateMetadata({ params }: PageProps<"/library/[country]/gazette/[id]">): Promise<Metadata> {
  const doc = await load(params);
  return { title: doc ? `${doc.title} — ${GAZETTE_SOURCE.nameAr} — ${brand.nameAr}` : brand.nameAr };
}

/** سطر عنوان داخل النص: باب، فصل، مادة، أولاً… */
const HEADING = /^(الباب|الفصل|الفرع|القسم|المادة|أولاً|أولًا|ثانياً|ثانيًا|ثالثاً|ثالثًا|رابعاً|رابعًا|خامساً|خامسًا)\b[^.،]{0,60}:?$/;

export default function GazetteDocPage({ params }: PageProps<"/library/[country]/gazette/[id]">) {
  return (
    <Shell width="max-w-4xl">
      <Suspense fallback={<div className="shimmer h-96 rounded-3xl bg-ivory" />}>
        <GazetteDoc params={params} />
      </Suspense>
    </Shell>
  );
}

async function GazetteDoc({ params }: { params: PageProps<"/library/[country]/gazette/[id]">["params"] }) {
  const doc = await load(params);
  if (!doc) notFound();

  const lines = doc.body.split("\n");
  const facts: [string, string][] = [
    ["النوع", doc.category ?? "قرار"],
    ...(doc.subtitle ? ([["أداة الإصدار", doc.subtitle]] as [string, string][]) : []),
    ["تاريخ النشر في الجريدة", gazetteDate(doc)],
    ["المصدر", `${GAZETTE_SOURCE.nameAr} (الجريدة الرسمية)`],
  ];

  return (
    <>
      <Link href="/library/sa/gazette" className="text-sm text-brand hover:underline">
        → القرارات والتعاميم
      </Link>

      <header className="mt-4 rounded-3xl bg-ivory p-6 sm:p-8">
        <div className="text-sm text-mauve">{doc.category ?? "قرار"} · جريدة أم القرى</div>
        <h1 className="mt-2 font-display text-2xl font-bold leading-snug text-ink sm:text-3xl">{doc.title}</h1>

        <dl className="mt-6 grid gap-x-8 gap-y-3 text-sm sm:grid-cols-2">
          {facts.map(([k, v]) => (
            <div key={k} className="flex flex-col gap-0.5">
              <dt className="text-xs text-ink-dim">{k}</dt>
              <dd className="text-ink">{v}</dd>
            </div>
          ))}
        </dl>

        <div className="mt-6 flex flex-wrap items-center gap-2">
          <Link
            href={`/ask?q=${encodeURIComponent(`اشرح لي «${doc.title}» المنشور في أم القرى، وما الذي تغيّر به`)}`}
            className="rounded-xl bg-brand px-4 py-2.5 text-sm font-semibold text-ivory hover:bg-brand-lo"
          >
            اسأل موئل عن هذا القرار
          </Link>
          <a
            href={doc.url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 rounded-xl border border-ink/10 bg-bg-2 px-4 py-2.5 text-sm text-ink-soft hover:text-ink"
          >
            <ExternalLink className="size-4" />
            المصدر الرسمي
          </a>
          <SaveButton
            item={{
              kind: "article",
              ref_id: gazetteRef(doc.id),
              title: `أم القرى: ${doc.title}`,
              body: doc.body.slice(0, 1500),
              meta: { title: doc.subtitle, sourceAr: GAZETTE_SOURCE.nameAr, sourceUrl: doc.url, href: `/library/sa/gazette/${doc.id}` },
            }}
            label="احفظ القرار"
            savedLabel="محفوظ في مساحتي"
            className="rounded-xl border border-ink/10 bg-bg-2 !px-4 !py-2.5 !text-sm"
          />
        </div>
      </header>

      <article className="glass mt-6 rounded-3xl p-6 leading-8 text-ink sm:p-8">
        {lines.map((l, i) =>
          HEADING.test(l.trim()) ? (
            <h2 key={i} className="mt-5 mb-1 font-display text-lg font-semibold text-brand first:mt-0">
              {l}
            </h2>
          ) : (
            <p key={i} className="mb-2">
              {l}
            </p>
          ),
        )}
      </article>

      <p className="mt-6 text-xs leading-6 text-ink-dim">
        النص منقول كما نُشر في {GAZETTE_SOURCE.nameAr}. يُرجع إلى العدد المنشور أو الموقع الرسمي عند الاعتماد.
      </p>
    </>
  );
}
