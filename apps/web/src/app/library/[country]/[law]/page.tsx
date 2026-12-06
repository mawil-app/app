import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { brand } from "@mawil/shared";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import { LAWS, articleLabel, lawArticles, lawGroup } from "@/lib/laws";

export function generateStaticParams() {
  return Object.keys(LAWS).map((law) => ({ country: "sa", law }));
}

export async function generateMetadata({ params }: PageProps<"/library/[country]/[law]">): Promise<Metadata> {
  const law = LAWS[(await params).law];
  return { title: law ? `${law.titleAr} — ${brand.nameAr}` : brand.nameAr };
}

export default async function LawPage({ params }: PageProps<"/library/[country]/[law]">) {
  const { country, law: id } = await params;
  const law = LAWS[id];
  if (country !== "sa" || !law) notFound();
  const articles = lawArticles(id);

  let lastSection = "";
  return (
    <>
      <SiteHeader />
      <main className="mx-auto w-full max-w-3xl flex-1 px-5 py-10">
        <Link href={`/library/${country}`} className="text-sm text-brand hover:underline">
          → مكتبة السعودية
        </Link>
        <div className="mt-4 rounded-3xl bg-ivory p-6 sm:p-8">
          <div className="text-sm text-mauve">
            {law.type} · {lawGroup(law)}
          </div>
          <h1 className="mt-2 font-display text-3xl font-bold leading-snug text-ink sm:text-4xl">{law.titleAr}</h1>
          {law.issuance && <p className="mt-3 text-sm text-ink-soft">{law.issuance}</p>}
          <div className="mt-5 flex flex-wrap gap-3">
            <Link
              href={`/ask?q=${encodeURIComponent(`لخّص لي أهم أحكام ${law.titleAr}`)}`}
              className="rounded-xl bg-brand px-4 py-2.5 text-sm font-semibold text-ivory hover:bg-brand-lo"
            >
              اسأل موئل عن هذا النظام
            </Link>
            {law.sourceUrl && (
              <a
                href={law.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-xl border border-ink/10 bg-bg-2 px-4 py-2.5 text-sm text-ink-soft hover:text-ink"
              >
                المصدر الرسمي
              </a>
            )}
          </div>
          <p className="mt-4 text-xs text-ink-dim">
            {law.source === "moj"
              ? "المصدر: البوابة القانونية لوزارة العدل."
              : "المصدر: إصدارات الجمعية العلمية القضائية السعودية (قضاء)، والنص مستخرج آلياً وقد يحوي أخطاء يسيرة."}
          </p>
        </div>

        <div className="mt-8 space-y-4">
          {articles.map((a) => {
            const showSection = a.section && a.section !== lastSection;
            lastSection = a.section || lastSection;
            return (
              <div key={a.id}>
                {showSection && (
                  <h2 className="mt-10 mb-4 border-r-4 border-lav pr-3 font-display text-lg font-semibold text-brand">
                    {a.section}
                  </h2>
                )}
                <article id={a.id} className="glass scroll-mt-24 rounded-2xl p-5">
                  <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                    <h3 className="font-display font-bold text-ink">{articleLabel(a).split(" — ").pop()}</h3>
                    {a.kind === "regulation" && a.sourceTitle && a.sourceTitle !== law.titleAr && (
                      <span className="text-xs text-mauve">{a.sourceTitle}</span>
                    )}
                    {a.title && <span className="text-sm text-ink-soft">{a.title}</span>}
                    {a.amended && (
                      <span className="rounded-full bg-lav/25 px-2 py-0.5 text-[11px] text-mauve">معدّلة</span>
                    )}
                  </div>
                  <p className="mt-3 leading-8 whitespace-pre-line text-ink">{a.text}</p>
                </article>
              </div>
            );
          })}
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
