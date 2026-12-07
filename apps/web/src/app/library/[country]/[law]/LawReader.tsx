"use client";

import { BookOpen, Check, Copy, Link2, ListTree, MessageSquareText, Scale, Search, Sparkles, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import type { CitedArticle } from "@mawil/shared";
import MiniAsk from "@/components/MiniAsk";
import SaveButton from "@/components/SaveButton";
import { articleItem, logActivity, loginHref, saveItem } from "@/lib/workspace";
import { useAuth } from "@/components/auth/AuthProvider";
import { useRouter } from "next/navigation";

export interface ReaderArticle {
  id: string;
  heading: string;
  label: string;
  title: string;
  section: string;
  sourceTitle: string | null;
  text: string;
  page: number;
  amended: boolean;
}

interface Related {
  id: string;
  lawId: string;
  label: string;
  title: string;
  law: string;
  text: string;
}

type Panel =
  | { type: "ask"; article: ReaderArticle; text: string; initial?: string }
  | { type: "related"; article: ReaderArticle }
  | { type: "rulings"; article: ReaderArticle };

export default function LawReader({
  lawId,
  lawTitle,
  sourceAr,
  sourceUrl,
  articles,
}: {
  lawId: string;
  lawTitle: string;
  sourceAr: string;
  sourceUrl?: string;
  articles: ReaderArticle[];
}) {
  const [q, setQ] = useState("");
  const [toc, setToc] = useState(false);
  const [panel, setPanel] = useState<Panel | null>(null);
  const [sel, setSel] = useState<{ article: ReaderArticle; text: string; x: number; y: number } | null>(null);
  const [active, setActive] = useState<string | null>(null);

  useEffect(() => {
    void logActivity({ kind: "law", title: lawTitle, href: `/library/sa/${lawId}`, ref_id: lawId });
  }, [lawId, lawTitle]);

  // إبراز المادة القادمة من رابط (#المعرّف)
  useEffect(() => {
    const id = decodeURIComponent(window.location.hash.slice(1));
    if (id) setActive(id);
  }, []);

  const sections = useMemo(() => {
    const seen = new Map<string, string>();
    for (const a of articles) if (a.section && !seen.has(a.section)) seen.set(a.section, a.id);
    return [...seen].map(([title, first]) => ({ title, first }));
  }, [articles]);

  const needle = q.trim();
  const shown = useMemo(
    () => (needle ? articles.filter((a) => `${a.heading} ${a.title} ${a.text}`.includes(needle)) : articles),
    [articles, needle],
  );

  // شريط «استكشف النص» عند تحديد جزء من مادة
  useEffect(() => {
    const onUp = () => {
      const s = window.getSelection();
      const text = s?.toString().trim() ?? "";
      if (!s || s.isCollapsed || text.length < 3) return setSel(null);
      const el = (s.anchorNode?.parentElement as HTMLElement | null)?.closest("[data-article]") as HTMLElement | null;
      const article = el && articles.find((a) => a.id === el.dataset.article);
      if (!article) return setSel(null);
      const r = s.getRangeAt(0).getBoundingClientRect();
      setSel({ article, text, x: r.left + r.width / 2, y: r.top });
    };
    document.addEventListener("mouseup", onUp);
    document.addEventListener("touchend", onUp);
    return () => {
      document.removeEventListener("mouseup", onUp);
      document.removeEventListener("touchend", onUp);
    };
  }, [articles]);

  const cite = (a: ReaderArticle): CitedArticle => ({
    id: a.id,
    label: a.label,
    title: a.title,
    text: a.text,
    page: a.page,
    lawId,
    sourceAr,
    sourceUrl,
    amended: a.amended,
  });

  let lastSection = "";

  return (
    <div className="gap-8 lg:grid lg:grid-cols-[minmax(0,1fr)_260px]">
      <div className="min-w-0">
        {/* البحث داخل النظام */}
        <div className="sticky top-16 z-20 -mx-1 mb-5 flex gap-2 bg-bg/90 px-1 py-3 backdrop-blur">
          <label className="relative flex-1">
            <Search className="absolute inset-y-0 start-3 my-auto size-4 text-ink-dim" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="ابحث داخل هذا النظام"
              className="w-full rounded-xl border border-ink/10 bg-bg-2 py-2.5 ps-9 pe-20 text-sm focus:border-brand/40 focus:outline-none focus:ring-4 focus:ring-lav/20"
            />
            {needle && (
              <span className="absolute inset-y-0 end-3 my-auto flex h-fit items-center gap-1 text-xs text-ink-dim">
                {shown.length} مادة
                <button onClick={() => setQ("")} aria-label="مسح"><X className="size-3.5" /></button>
              </span>
            )}
          </label>
          {sections.length > 0 && (
            <button onClick={() => setToc(true)} className="flex items-center gap-1.5 rounded-xl border border-ink/10 bg-bg-2 px-3 text-sm text-ink-soft lg:hidden">
              <ListTree className="size-4" />
              الفهرس
            </button>
          )}
        </div>

        <div className="space-y-4">
          {shown.map((a) => {
            const showSection = !needle && a.section && a.section !== lastSection;
            lastSection = a.section || lastSection;
            const on = active === a.id;
            return (
              <div key={a.id}>
                {showSection && (
                  <h2 id={`s-${a.id}`} className="mt-10 mb-4 scroll-mt-32 border-r-4 border-lav pr-3 font-display text-lg font-semibold text-brand">
                    {a.section}
                  </h2>
                )}
                <article
                  id={a.id}
                  data-article={a.id}
                  onClick={() => setActive(a.id)}
                  className={`group scroll-mt-32 rounded-2xl border bg-bg-2 p-5 transition ${
                    on ? "border-brand/40 shadow-[0_18px_40px_-30px_rgba(30,38,72,0.6)]" : "border-ink/[0.06] hover:border-brand/20"
                  }`}
                >
                  <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                    <h3 className="font-display font-bold text-ink">{a.heading}</h3>
                    {a.sourceTitle && <span className="text-xs text-mauve">{a.sourceTitle}</span>}
                    {a.title && <span className="text-sm text-ink-soft">{a.title}</span>}
                    {a.amended && <span className="rounded-full bg-lav/25 px-2 py-0.5 text-[11px] text-mauve">معدّلة</span>}
                  </div>
                  <p className="mt-3 leading-8 whitespace-pre-line text-ink">
                    <Highlight text={a.text} q={needle} />
                  </p>

                  {/* أدوات المادة */}
                  <div className="mt-3 flex flex-wrap items-center gap-0.5 border-t border-ink/[0.06] pt-2.5 text-xs">
                    <span className="me-auto text-[11px] text-ink-dim">المصدر: {sourceAr}</span>
                    <Tool icon={Sparkles} onClick={() => setPanel({ type: "ask", article: a, text: a.text, initial: `اشرح ${a.label} بلغة مبسطة، مع أمثلة إن أمكن.` })}>
                      اشرح
                    </Tool>
                    <Tool icon={Link2} onClick={() => setPanel({ type: "related", article: a })}>النصوص المرتبطة</Tool>
                    <Tool icon={Scale} onClick={() => setPanel({ type: "rulings", article: a })}>الأحكام المرتبطة</Tool>
                    <QuoteBtn label={a.label} lawTitle={lawTitle} sourceAr={sourceAr} url={sourceUrl} text={a.text} />
                    <Tool icon={MessageSquareText} onClick={() => setPanel({ type: "ask", article: a, text: a.text })}>اسأل موئل</Tool>
                    <SaveButton item={{ ...articleItem(cite(a)), ref_id: a.id }} />
                  </div>
                </article>
              </div>
            );
          })}
          {shown.length === 0 && <p className="py-12 text-center text-ink-soft">لا توجد مواد تطابق «{needle}».</p>}
        </div>
      </div>

      {/* الفهرس */}
      <aside className="hidden lg:block">
        <div className="sticky top-20 max-h-[calc(100dvh-6rem)] overflow-y-auto pb-6">
          <Toc sections={sections} onGo={() => setQ("")} />
        </div>
      </aside>
      {toc && (
        <div className="fixed inset-0 z-50 bg-ink/30 backdrop-blur-sm lg:hidden" onClick={() => setToc(false)}>
          <div className="sheet absolute inset-x-0 bottom-0 max-h-[75dvh] overflow-y-auto rounded-t-3xl bg-bg-2 p-5" onClick={(e) => e.stopPropagation()}>
            <Toc sections={sections} onGo={() => { setQ(""); setToc(false); }} />
          </div>
        </div>
      )}

      {/* شريط التحديد */}
      {sel && (
        <SelectionBar
          sel={sel}
          lawId={lawId}
          lawTitle={lawTitle}
          sourceAr={sourceAr}
          url={sourceUrl}
          onClose={() => setSel(null)}
          onAsk={(initial) => {
            setPanel({ type: "ask", article: sel.article, text: sel.text, initial });
            setSel(null);
          }}
          onPanel={(type) => {
            setPanel({ type, article: sel.article });
            setSel(null);
          }}
        />
      )}

      {panel?.type === "ask" && (
        <MiniAsk
          key={panel.article.id + panel.text.length}
          context={{ label: panel.article.label, text: panel.text }}
          initial={panel.initial}
          onClose={() => setPanel(null)}
          onCite={(c) => {
            if (c.lawId === lawId) {
              setActive(c.id);
              document.getElementById(c.id)?.scrollIntoView({ behavior: "smooth", block: "center" });
            } else window.location.href = c.href ?? `/library/sa/${c.lawId}#${c.id}`;
          }}
        />
      )}
      {panel && panel.type !== "ask" && (
        <SidePanel
          title={panel.type === "related" ? "النصوص المرتبطة" : "الأحكام المرتبطة"}
          subtitle={panel.article.label}
          onClose={() => setPanel(null)}
        >
          {panel.type === "related" ? (
            <RelatedList
              id={panel.article.id}
              onGo={(r) => {
                setPanel(null);
                if (r.lawId === lawId) {
                  setQ("");
                  setActive(r.id);
                  setTimeout(() => document.getElementById(r.id)?.scrollIntoView({ behavior: "smooth", block: "center" }), 50);
                } else window.location.href = `/library/sa/${r.lawId}#${r.id}`;
              }}
            />
          ) : (
            <div className="rounded-2xl bg-ivory p-5 text-sm leading-7 text-ink-soft">
              لا تتوفر بعد أحكام ومبادئ قضائية مرتبطة بهذه المادة. نعمل على إضافة الأحكام وربطها بالمواد، وستظهر هنا عند توفرها.
            </div>
          )}
        </SidePanel>
      )}
    </div>
  );
}

function Toc({ sections, onGo }: { sections: { title: string; first: string }[]; onGo: () => void }) {
  if (!sections.length) return null;
  return (
    <nav>
      <div className="mb-2 flex items-center gap-2 text-xs font-semibold text-ink-dim">
        <BookOpen className="size-4" />
        الأبواب والفصول
      </div>
      <ul className="space-y-0.5 border-s border-ink/10">
        {sections.map((s) => (
          <li key={s.first}>
            <a
              href={`#s-${s.first}`}
              onClick={onGo}
              className="-ms-px block border-s-2 border-transparent py-1.5 ps-3 text-[13px] leading-6 text-ink-soft transition hover:border-brand hover:text-ink"
            >
              {s.title}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

function Highlight({ text, q }: { text: string; q: string }) {
  if (!q) return <>{text}</>;
  const parts = text.split(q);
  return (
    <>
      {parts.map((p, i) => (
        <span key={i}>
          {p}
          {i < parts.length - 1 && <mark className="rounded bg-lav/50 px-0.5 text-ink">{q}</mark>}
        </span>
      ))}
    </>
  );
}

function Tool({ icon: Icon, onClick, children }: { icon: typeof Sparkles; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        onClick();
      }}
      className="flex items-center gap-1 rounded-lg px-2 py-1.5 text-ink-dim transition hover:bg-ink/[0.04] hover:text-brand"
    >
      <Icon className="size-3.5" />
      <span className="hidden sm:inline">{children}</span>
    </button>
  );
}

function quoteText(text: string, label: string, lawTitle: string, sourceAr: string, url?: string) {
  return `«${text}»\n— ${label}، ${lawTitle}. المصدر: ${sourceAr}${url ? ` (${url})` : ""}`;
}

function QuoteBtn(p: { label: string; lawTitle: string; sourceAr: string; url?: string; text: string }) {
  const [done, setDone] = useState(false);
  return (
    <Tool
      icon={done ? Check : Copy}
      onClick={async () => {
        await navigator.clipboard.writeText(quoteText(p.text, p.label, p.lawTitle, p.sourceAr, p.url));
        setDone(true);
        setTimeout(() => setDone(false), 1500);
      }}
    >
      {done ? "نُسخ" : "اقتبس"}
    </Tool>
  );
}

function SelectionBar({
  sel,
  lawId,
  lawTitle,
  sourceAr,
  url,
  onClose,
  onAsk,
  onPanel,
}: {
  sel: { article: ReaderArticle; text: string; x: number; y: number };
  lawId: string;
  lawTitle: string;
  sourceAr: string;
  url?: string;
  onClose: () => void;
  onAsk: (initial?: string) => void;
  onPanel: (t: "related" | "rulings") => void;
}) {
  const { user } = useAuth();
  const router = useRouter();
  const [note, setNote] = useState<string | null>(null);
  const ref = useRef<HTMLDivElement>(null);
  const left = Math.min(Math.max(sel.x, 170), (typeof window !== "undefined" ? window.innerWidth : 400) - 170);
  return (
    <div
      ref={ref}
      onMouseUp={(e) => e.stopPropagation()}
      onTouchEnd={(e) => e.stopPropagation()}
      style={{ left, top: Math.max(72, sel.y - 52) }}
      className="pop fixed z-40 flex -translate-x-1/2 items-center gap-0.5 rounded-xl bg-brand-lo p-1 text-xs text-ivory shadow-xl"
    >
      {note ? (
        <span className="px-3 py-1.5">{note}</span>
      ) : (
        <>
          <BarBtn onClick={() => onAsk(`اشرح هذا المقطع من ${sel.article.label}: «${sel.text}»`)}>اشرح</BarBtn>
          <BarBtn onClick={() => onPanel("related")}>المرتبطة</BarBtn>
          <BarBtn onClick={() => onPanel("rulings")}>الأحكام</BarBtn>
          <BarBtn
            onClick={async () => {
              if (!user) return router.push(loginHref());
              await saveItem({
                kind: "quote",
                title: sel.article.label,
                body: sel.text,
                ref_id: sel.article.id,
                meta: { lawId, sourceAr },
              });
              setNote("حُفظ في مساحتي");
              setTimeout(onClose, 1200);
            }}
          >
            احفظ
          </BarBtn>
          <BarBtn
            onClick={async () => {
              await navigator.clipboard.writeText(quoteText(sel.text, sel.article.label, lawTitle, sourceAr, url));
              setNote("نُسخ مع المرجع");
              setTimeout(onClose, 1200);
            }}
          >
            اقتبس
          </BarBtn>
          <BarBtn onClick={() => onAsk()}>اسأل موئل</BarBtn>
        </>
      )}
    </div>
  );
}

function BarBtn({ children, onClick }: { children: React.ReactNode; onClick: () => void }) {
  return (
    <button onClick={onClick} className="rounded-lg px-2.5 py-1.5 font-medium transition hover:bg-ivory/15">
      {children}
    </button>
  );
}

function SidePanel({ title, subtitle, onClose, children }: { title: string; subtitle: string; onClose: () => void; children: React.ReactNode }) {
  useEffect(() => {
    const esc = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [onClose]);
  return (
    <div className="fixed inset-x-0 bottom-0 z-50 lg:inset-x-auto lg:inset-y-0 lg:left-0 lg:w-[400px]">
      <div className="sheet flex max-h-[70dvh] flex-col rounded-t-3xl border-t border-ink/10 bg-bg-2 shadow-2xl lg:h-full lg:max-h-none lg:rounded-none lg:border-e lg:border-t-0">
        <div className="flex items-start gap-3 border-b border-ink/[0.07] px-5 py-4">
          <div className="min-w-0 flex-1">
            <div className="font-semibold text-ink">{title}</div>
            <div className="truncate text-xs text-mauve">{subtitle}</div>
          </div>
          <button onClick={onClose} aria-label="إغلاق" className="rounded-lg p-1 text-ink-soft hover:text-ink">
            <X className="size-5" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-5">{children}</div>
      </div>
    </div>
  );
}

function RelatedList({ id, onGo }: { id: string; onGo: (r: Related) => void }) {
  const [items, setItems] = useState<Related[] | null>(null);
  useEffect(() => {
    fetch(`/api/related?id=${encodeURIComponent(id)}`)
      .then((r) => r.json())
      .then((d) => setItems(d.items ?? []))
      .catch(() => setItems([]));
  }, [id]);
  if (!items) return <div className="shimmer h-24 rounded-xl bg-ivory" />;
  if (!items.length) return <p className="text-sm text-ink-soft">لم نجد نصوصاً قريبة.</p>;
  return (
    <ul className="space-y-2">
      {items.map((r) => (
        <li key={r.id}>
          <button onClick={() => onGo(r)} className="w-full rounded-xl border border-ink/8 p-3 text-start transition hover:border-brand/30">
            <div className="text-sm font-semibold text-ink">{r.label}</div>
            {r.title && <div className="text-xs text-ink-soft">{r.title}</div>}
            <p className="mt-1 line-clamp-2 text-xs leading-5 text-ink-dim">{r.text}</p>
          </button>
        </li>
      ))}
      <li className="pt-2 text-[11px] leading-5 text-ink-dim">النصوص المرتبطة مقترحة آلياً بحسب قرب المعنى، وليست ربطاً نظامياً معتمداً.</li>
    </ul>
  );
}

