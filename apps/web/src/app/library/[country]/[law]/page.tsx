import type { Metadata } from "next";
import { ExternalLink } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { brand, sourceById, sourceTypeLabel } from "@mawil/shared";
import SaveButton from "@/components/SaveButton";
import Shell from "@/components/Shell";
import { LAWS, articleLabel, lawArticles, lawGroup } from "@/lib/laws";
import LawReader, { type ReaderArticle } from "./LawReader";

export function generateStaticParams() {
  return Object.keys(LAWS).map((law) => ({ country: "sa", law }));
}

export async function generateMetadata({ params }: PageProps<"/library/[country]/[law]">): Promise<Metadata> {
  const law = LAWS[(await params).law];
  return { title: law ? `${law.titleAr} — ${brand.nameAr}` : brand.nameAr };
}

const REG = "اللائحة التنفيذية ل";

/** الأنظمة واللوائح المرتبطة: النظام ولائحته في الاتجاهين */
function relatedLaws(id: string) {
  const me = LAWS[id];
  const base = me.titleAr.startsWith(REG) ? me.titleAr.slice(REG.length) : me.titleAr;
  return Object.values(LAWS).filter(
    (l) => l.id !== id && (l.titleAr.startsWith(REG + base) || (me.titleAr.startsWith(REG) && base.startsWith(l.titleAr.replace(/\s*[٠-٩\d]+هـ$/, "")))),
  );
}

const fmt = (d: string) => new Date(d).toLocaleDateString("ar-SA-u-ca-gregory", { day: "numeric", month: "long", year: "numeric" });

export default async function LawPage({ params }: PageProps<"/library/[country]/[law]">) {
  const { country, law: id } = await params;
  const law = LAWS[id];
  if (country !== "sa" || !law) notFound();
  const source = sourceById(law.source)!;
  const raw = lawArticles(id);
  const amended = raw.some((a) => a.amended);
  const related = relatedLaws(id);

  const articles: ReaderArticle[] = raw.map((a) => ({
    id: a.id,
    heading: articleLabel(a).split(" — ").pop() ?? "",
    label: articleLabel(a),
    title: a.title,
    section: a.section,
    sourceTitle: a.kind === "regulation" && a.sourceTitle && a.sourceTitle !== law.titleAr ? a.sourceTitle : null,
    text: a.text,
    page: a.page,
    amended: Boolean(a.amended),
  }));

  const facts: [string, React.ReactNode][] = [
    ["الجهة الناشرة", <>{source.nameAr} <Badge tone={source.type}>{sourceTypeLabel[source.type]}</Badge></>],
    ...(law.issuance ? ([["أداة الإصدار", law.issuance]] as [string, string][]) : []),
    ["حالة النفاذ", <><Badge tone="ok">نافذ</Badge>{amended && <span className="ms-2 text-xs text-mauve">يتضمن مواد معدّلة</span>}</>],
    ["آخر تحقق من النص", fmt(source.verifiedAt)],
  ];

  return (
    <Shell width="max-w-6xl">
      <Link href={`/library/${country}`} className="text-sm text-brand hover:underline">
        → مكتبة السعودية
      </Link>

      <header className="mt-4 rounded-3xl bg-ivory p-6 sm:p-8">
        <div className="text-sm text-mauve">
          {law.type} · {lawGroup(law)}
        </div>
        <h1 className="mt-2 font-display text-3xl font-bold leading-snug text-ink sm:text-4xl">{law.titleAr}</h1>

        <dl className="mt-6 grid gap-x-8 gap-y-3 text-sm sm:grid-cols-2">
          {facts.map(([k, v]) => (
            <div key={k} className="flex flex-col gap-0.5">
              <dt className="text-xs text-ink-dim">{k}</dt>
              <dd className="text-ink">{v}</dd>
            </div>
          ))}
        </dl>

        {related.length > 0 && (
          <div className="mt-5 flex flex-wrap items-center gap-2 text-sm">
            <span className="text-xs text-ink-dim">نصوص مرتبطة:</span>
            {related.map((r) => (
              <Link key={r.id} href={`/library/sa/${r.id}`} className="rounded-lg bg-bg-2 px-3 py-1.5 text-brand ring-1 ring-ink/5 hover:ring-brand/30">
                {r.titleAr}
              </Link>
            ))}
          </div>
        )}
        <p className="mt-3 text-xs text-ink-dim">الأحكام والمبادئ القضائية المرتبطة تظهر هنا عند إضافتها إلى المكتبة.</p>

        <div className="mt-6 flex flex-wrap items-center gap-2">
          <Link
            href={`/ask?q=${encodeURIComponent(`لخّص لي أهم أحكام ${law.titleAr}`)}`}
            className="rounded-xl bg-brand px-4 py-2.5 text-sm font-semibold text-ivory hover:bg-brand-lo"
          >
            اسأل موئل عن هذا النظام
          </Link>
          <a
            href={law.sourceUrl ?? source.url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 rounded-xl border border-ink/10 bg-bg-2 px-4 py-2.5 text-sm text-ink-soft hover:text-ink"
          >
            <ExternalLink className="size-4" />
            المصدر الأصلي
          </a>
          <SaveButton
            item={{ kind: "law", ref_id: law.id, title: law.titleAr, meta: { sourceAr: source.shortAr } }}
            label="احفظ النظام"
            savedLabel="محفوظ في مساحتي"
            className="rounded-xl border border-ink/10 bg-bg-2 !px-4 !py-2.5 !text-sm"
          />
        </div>
      </header>

      <p className="mt-6 mb-2 text-xs text-ink-dim">حدّد أي جزء من نص المادة لتشرحه أو تقتبسه أو تسأل عنه.</p>
      <LawReader lawId={law.id} lawTitle={law.titleAr} sourceAr={source.shortAr} sourceUrl={law.sourceUrl} articles={articles} />
    </Shell>
  );
}

function Badge({ tone, children }: { tone: "official" | "scholarly" | "ok"; children: React.ReactNode }) {
  const c = { official: "bg-brand/10 text-brand", scholarly: "bg-lav/30 text-ink-soft", ok: "bg-emerald-50 text-emerald-800" }[tone];
  return <span className={`ms-1 inline-block rounded-full px-2 py-0.5 text-[11px] font-medium ${c}`}>{children}</span>;
}
