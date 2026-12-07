"use client";

import { Check, Copy, Download, ExternalLink, FileText, History, Loader2, UserRound, X } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import {
  brand,
  legalScopes,
  placeLabel,
  personalQuestions,
  searchModes,
  type AskEvent as AgentEvent,
  type AskAttachment,
  type CitedArticle,
} from "@mawil/shared";
import SaveButton from "@/components/SaveButton";
import SearchComposer, { modeIcons, type ComposerState } from "@/components/SearchComposer";
import { useAuth } from "@/components/auth/AuthProvider";
import { IconAttach, IconLaws } from "@/components/icons/MawilIcons";
import { takePendingAsk } from "@/lib/pendingAsk";
import { supabase } from "@/lib/supabase/client";
import { articleItem, logActivity, loginHref, saveItem, type ConversationRow } from "@/lib/workspace";

interface Turn {
  role: "user" | "assistant";
  content: string;
  articles?: CitedArticle[];
  error?: boolean;
  mode?: ComposerState["mode"];
  attachmentName?: string;
}

const EMPTY: ComposerState = { q: "", mode: "search", scope: "all", countries: ["sa"] };

/** مساحة البحث القانوني الذكي: السؤال والجواب في المنتصف، والمصادر بجانب كل جواب */
export default function AskChat() {
  const { user } = useAuth();
  const [turns, setTurns] = useState<Turn[]>([]);
  const [composer, setComposer] = useState<ComposerState>(EMPTY);
  // المرفق يبقى مع المحادثة ليُرسل مع كل سؤال لاحق
  const [doc, setDoc] = useState<AskAttachment | undefined>();
  const [status, setStatus] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [open, setOpen] = useState<CitedArticle | null>(null);
  const [convId, setConvId] = useState<string | null>(null);
  const [recent, setRecent] = useState<ConversationRow[]>([]);
  const { profile } = useAuth();
  const personal = profile?.personalized_at ? personalQuestions(profile.usage, profile.goals) : [];
  const bottomRef = useRef<HTMLDivElement>(null);
  const started = useRef(false);

  useEffect(() => {
    if (turns.length) bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [turns, status]);

  // طلب قادم من صفحة أخرى، أو رابط ?q= أو استكمال محادثة ?c=
  useEffect(() => {
    if (started.current) return;
    started.current = true;
    const pending = takePendingAsk();
    if (pending) {
      void ask({ ...pending.options, q: pending.q, attachment: pending.attachment });
      return;
    }
    const params = new URLSearchParams(window.location.search);
    const scope = params.get("scope");
    const mode = params.get("mode");
    const base = {
      ...EMPTY,
      scope: legalScopes.some((s) => s.id === scope) ? scope! : "all",
      mode: searchModes.some((m) => m.id === mode) ? (mode as typeof EMPTY.mode) : EMPTY.mode,
    };
    setComposer(base);
    const c = params.get("c");
    if (c) {
      void resume(c);
      return;
    }
    const q = params.get("q");
    if (q) {
      window.history.replaceState(null, "", "/ask");
      void ask({ ...base, q });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // آخر المحادثات للاستكمال
  useEffect(() => {
    if (!user) return setRecent([]);
    supabase()
      .from("conversations")
      .select("id, title, options, updated_at")
      .order("updated_at", { ascending: false })
      .limit(4)
      .then(({ data }) => setRecent((data as ConversationRow[]) ?? []));
  }, [user, convId]);

  async function resume(id: string) {
    const { data } = await supabase().from("conversations").select("*").eq("id", id).maybeSingle();
    window.history.replaceState(null, "", "/ask");
    if (!data) return;
    const row = data as ConversationRow;
    setConvId(row.id);
    setTurns(row.turns);
    setComposer({
      ...EMPTY,
      mode: (row.options.mode as ComposerState["mode"]) ?? "search",
      scope: row.options.scope ?? "all",
      countries: row.options.countries ?? ["sa"],
    });
  }

  /** حفظ المحادثة في الحساب تلقائياً بعد كل جواب */
  async function persist(all: Turn[], s: ComposerState, id: string | null): Promise<string | null> {
    if (!user) return null;
    const clean = all.filter((t) => !t.error).map(({ role, content, articles }) => ({ role, content, articles }));
    const options = { mode: s.mode, scope: s.scope, countries: s.countries };
    const db = supabase();
    if (id) {
      await db.from("conversations").update({ turns: clean, options, updated_at: new Date().toISOString() }).eq("id", id);
      return id;
    }
    const title = clean.find((t) => t.role === "user")?.content.slice(0, 100) ?? "بحث";
    const { data } = await db.from("conversations").insert({ title, options, turns: clean }).select("id").single();
    if (data) void logActivity({ kind: "search", title, href: `/ask?c=${data.id}`, ref_id: data.id });
    return data?.id ?? null;
  }

  async function ask(s: ComposerState) {
    const attachment = s.attachment ?? doc;
    const q =
      s.q.trim() ||
      (attachment ? (s.mode === "compare" ? "قارن هذا المستند بالأنظمة ذات الصلة" : "حلّل هذا المستند") : "");
    if (!q || busy) return;
    if (s.attachment) setDoc(s.attachment);
    const userTurn: Turn = { role: "user", content: q, mode: s.mode, attachmentName: s.attachment?.name };
    const history = [...turns.filter((t) => !t.error), userTurn];
    let all = [...turns, userTurn];
    setTurns(all);
    setComposer({ ...s, q: "", attachment: undefined });
    setBusy(true);
    setStatus(attachment ? "يقرأ المستند…" : "يقرأ السؤال…");

    try {
      const res = await fetch("/api/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: history.slice(-12).map(({ role, content }) => ({ role, content })),
          options: { mode: s.mode, scope: s.scope, countries: s.countries },
          attachment: history.length <= 12 ? attachment : undefined,
        }),
      });
      if (!res.ok || !res.body) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error ?? "تعذّر الاتصال بالخادم.");
      }
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      for (;;) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() ?? "";
        for (const line of lines) {
          if (!line.trim()) continue;
          const event = JSON.parse(line) as AgentEvent;
          if (event.type === "status") setStatus(event.text);
          if (event.type === "answer") all = [...all, { role: "assistant", content: event.text, articles: event.articles }];
          if (event.type === "error") all = [...all, { role: "assistant", content: event.message, error: true }];
          setTurns(all);
        }
      }
      const id = await persist(all, s, convId);
      if (id) setConvId(id);
    } catch (err) {
      setTurns((t) => [...t, { role: "assistant", content: err instanceof Error ? err.message : "حدث خطأ.", error: true }]);
    } finally {
      setBusy(false);
      setStatus(null);
    }
  }

  function reset() {
    setTurns([]);
    setConvId(null);
    setDoc(undefined);
    setComposer({ ...EMPTY, scope: composer.scope, countries: composer.countries });
  }

  const empty = turns.length === 0 && !busy;
  const scope = legalScopes.find((x) => x.id === composer.scope);

  if (empty) {
    return (
      <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col justify-center px-4 py-10">
        <div className="fade-up text-center">
          <h1 className="font-display text-3xl font-semibold text-ink sm:text-4xl">البحث القانوني الذكي</h1>
          <p className="mx-auto mt-2 max-w-md leading-7 text-ink-soft">
            {searchModes.find((m) => m.id === composer.mode)?.hintAr}
          </p>
        </div>
        <div className="fade-up mt-8" style={{ animationDelay: "60ms" }}>
          <SearchComposer variant="hero" state={composer} onChange={setComposer} onSubmit={() => void ask(composer)} busy={busy} />
        </div>
        {personal.length > 0 && composer.mode === "search" && !composer.q && (
          <div className="fade-up mt-8" style={{ animationDelay: "90ms" }}>
            <div className="mb-3 text-sm font-medium text-ink-dim">مقترحة لك بحسب اهتماماتك</div>
            <div className="flex flex-wrap gap-2">
              {personal.map((q) => (
                <button
                  key={q}
                  onClick={() => void ask({ ...composer, q })}
                  className="rounded-full border border-brand/20 bg-bg-2 px-4 py-2 text-sm text-ink-soft transition hover:border-brand/40 hover:text-ink"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>
        )}
        {recent.length > 0 && (
          <div className="fade-up mt-10" style={{ animationDelay: "120ms" }}>
            <div className="mb-3 flex items-center gap-2 text-sm font-medium text-ink-dim">
              <History className="size-4" />
              استكمل بحثاً سابقاً
            </div>
            <div className="grid gap-2 sm:grid-cols-2">
              {recent.map((c) => (
                <button
                  key={c.id}
                  onClick={() => void resume(c.id)}
                  className="truncate rounded-xl border border-ink/8 bg-bg-2 px-4 py-3 text-start text-sm text-ink-soft transition hover:border-brand/30 hover:text-ink"
                >
                  {c.title}
                </button>
              ))}
            </div>
          </div>
        )}
        <p className="mt-10 text-center text-xs text-ink-dim">{brand.disclaimerAr}</p>
      </div>
    );
  }

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col px-4 pb-4">
      {/* شريط السياق */}
      <div className={`${ROW} pt-5`}>
        <div className="flex flex-wrap items-center gap-2 text-xs text-ink-dim">
          <span className="rounded-md bg-ivory px-2 py-1 text-ink-soft">{scope?.titleAr}</span>
          <span className="rounded-md bg-ivory px-2 py-1 text-ink-soft">{placeLabel(composer.countries)}</span>
          {doc && (
            <span className="flex items-center gap-1.5 rounded-md bg-lav/20 px-2 py-1 text-ink-soft">
              <IconAttach className="size-3.5" />
              {doc.name}
              <button aria-label="إزالة المستند" onClick={() => setDoc(undefined)} className="hover:text-ink">
                <X className="size-3" />
              </button>
            </span>
          )}
          <span className="ms-auto flex items-center gap-3">
            {user ? (
              convId && <span className="flex items-center gap-1 text-brand"><Check className="size-3.5" />محفوظة في مساحتي</span>
            ) : (
              <Link href={loginHref()} className="text-brand hover:underline">سجّل الدخول لحفظ أبحاثك</Link>
            )}
            <button onClick={reset} className="rounded-lg px-2 py-1 text-ink-soft hover:bg-ink/[0.04] hover:text-ink">
              بحث جديد
            </button>
          </span>
        </div>
      </div>

      <div className="flex-1 space-y-6 py-6">
        {turns.map((t, i) =>
          t.role === "user" ? (
            <div key={i} className={ROW}>
              <UserTurn turn={t} />
            </div>
          ) : (
            <Answer key={i} turn={t} question={turns[i - 1]?.content ?? ""} scope={composer.scope} country={composer.countries[0]} onOpen={setOpen} />
          ),
        )}
        {busy && status && (
          <div className={ROW}>
            <div className="fade-up flex items-center gap-3 rounded-xl bg-bg-2 px-4 py-3 text-sm text-brand ring-1 ring-ink/5">
              <Loader2 className="size-4 animate-spin" />
              <span className="shimmer rounded-md px-1">{status}</span>
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      <div className={`${ROW} sticky bottom-3 z-20`}>
        <div>
          <SearchComposer variant="dock" state={composer} onChange={setComposer} onSubmit={() => void ask(composer)} busy={busy} />
          <p className="mt-2 text-center text-xs text-ink-dim">{brand.disclaimerAr}</p>
        </div>
      </div>

      {open && <ArticleSheet article={open} onClose={() => setOpen(null)} />}
    </div>
  );
}

/** كل صف بعمودين على الشاشات الكبيرة: المحتوى، ثم المصادر بجانبه */
const ROW = "lg:grid lg:grid-cols-[minmax(0,1fr)_300px] lg:gap-6";

function UserTurn({ turn }: { turn: Turn }) {
  const Icon = turn.mode ? modeIcons[turn.mode] : null;
  return (
    <div className="fade-up flex justify-start">
      <div className="max-w-[85%] rounded-2xl rounded-tr-md bg-brand px-4 py-3 leading-7 text-ivory">
        {(Icon || turn.attachmentName) && (
          <div className="mb-1 flex items-center gap-2 text-xs text-lav">
            {Icon && <Icon className="size-4" />}
            {searchModes.find((m) => m.id === turn.mode)?.titleAr}
            {turn.attachmentName && <span>· {turn.attachmentName}</span>}
          </div>
        )}
        {turn.content}
      </div>
    </div>
  );
}

/** نص الجواب مع قائمة المراجع (للنسخ والتصدير) */
function plainWithRefs(content: string, articles: CitedArticle[]) {
  const order = new Map(articles.map((a, i) => [a.id, i + 1]));
  const body = content.replace(/\[\[([a-z0-9-]+)\]\]/g, (_, id: string) => (order.has(id) ? ` [${order.get(id)}]` : ""));
  const refs = articles.map((a, i) => `[${i + 1}] ${a.label}${a.title ? ` — ${a.title}` : ""}${a.sourceAr ? ` (المصدر: ${a.sourceAr})` : ""}`);
  return `${body}\n\n${refs.length ? `المراجع:\n${refs.join("\n")}\n\n` : ""}— من موئل · ${brand.disclaimerAr}`;
}

function Answer({
  turn,
  question,
  scope,
  country,
  onOpen,
}: {
  turn: Turn;
  question: string;
  scope: string;
  country: string;
  onOpen: (a: CitedArticle) => void;
}) {
  const { user } = useAuth();
  const router = useRouter();
  const cardRef = useRef<HTMLDivElement>(null);
  const [copied, setCopied] = useState(false);
  const [saved, setSaved] = useState<string | null>(null);

  if (turn.error) {
    return (
      <div className={ROW}>
        <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm leading-7 text-red-700">{turn.content}</div>
      </div>
    );
  }
  const articles = turn.articles ?? [];
  const order = new Map(articles.map((a, i) => [a.id, i + 1]));
  const md = turn.content.replace(/\[\[([a-z0-9-]+)\]\]/g, (_, id: string) => (order.has(id) ? ` [${order.get(id)}](#cite-${id})` : ""));
  const text = plainWithRefs(turn.content, articles);

  async function save() {
    if (!user) return router.push(loginHref());
    // إن حدّد المستخدم جزءاً من الجواب يُحفظ الجزء فقط
    const sel = window.getSelection();
    const part = sel && !sel.isCollapsed && cardRef.current?.contains(sel.anchorNode) ? sel.toString().trim() : "";
    await saveItem({
      kind: part ? "quote" : "answer",
      title: question.slice(0, 120) || "إجابة",
      body: part || text,
      meta: { question, articles: articles.map((a) => ({ id: a.id, label: a.label, lawId: a.lawId })) },
    });
    setSaved(part ? "حُفظ الجزء المحدد" : "حُفظت الإجابة");
    setTimeout(() => setSaved(null), 2200);
  }

  function exportFile() {
    const blob = new Blob([`السؤال: ${question}\n\n${text}`], { type: "text/plain;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `موئل - ${question.slice(0, 40) || "إجابة"}.txt`;
    a.click();
    URL.revokeObjectURL(a.href);
  }

  const kind = scope === "disputes" ? "arbitrator" : "lawyer";

  return (
    <div className={`${ROW} fade-up`}>
      <div className="self-start">
        <div ref={cardRef} className="rounded-3xl rounded-tl-md border border-ink/8 bg-bg-2 p-5 shadow-[0_18px_40px_-30px_rgba(30,38,72,0.4)] sm:p-6">
          <div className="mb-3 flex items-center gap-2 text-[11px] font-medium text-mauve">
            <span className="size-1.5 rounded-full bg-mauve" />
            تحليل موئل · النصوص النظامية المنقولة حرفياً تظهر في إطار
          </div>
          {articles.length === 0 && (
            <div className="mb-4 rounded-xl bg-ivory px-4 py-2.5 text-sm text-ink-soft">
              لم يستند هذا الجواب إلى نص من المكتبة؛ تعامل معه بحذر وارجع إلى مختص.
            </div>
          )}
          <div className="answer leading-8 text-ink">
            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              components={{
                blockquote: ({ children }) => (
                  <blockquote className="my-4 rounded-xl border-s-4 border-brand bg-ivory/70 px-4 py-3 not-italic">
                    <span className="mb-1 block text-[11px] font-semibold text-brand">نص نظامي</span>
                    {children}
                  </blockquote>
                ),
                a: ({ href, children }) => {
                  const id = href?.startsWith("#cite-") ? href.slice(6) : null;
                  const article = id ? articles.find((a) => a.id === id) : undefined;
                  if (!article) return <a href={href}>{children}</a>;
                  return (
                    <button
                      type="button"
                      onClick={() => onOpen(article)}
                      title={article.label}
                      className="mx-0.5 inline-flex size-5 -translate-y-1 items-center justify-center rounded-md bg-lav/30 align-middle text-[11px] font-semibold text-brand transition hover:bg-brand hover:text-ivory"
                    >
                      {children}
                    </button>
                  );
                },
              }}
            >
              {md}
            </ReactMarkdown>
          </div>
        </div>

        {/* أدوات الجواب */}
        <div className="mt-2 flex flex-wrap items-center gap-1 px-1 text-xs">
          <ToolBtn
            onClick={async () => {
              await navigator.clipboard.writeText(text);
              setCopied(true);
              setTimeout(() => setCopied(false), 1600);
            }}
          >
            {copied ? <Check className="size-4" /> : <Copy className="size-4" />}
            {copied ? "نُسخت" : "نسخ مع المراجع"}
          </ToolBtn>
          <ToolBtn onClick={exportFile}>
            <Download className="size-4" />
            تصدير
          </ToolBtn>
          <ToolBtn onClick={save} title="حدّد جزءاً من النص لحفظه وحده">
            <FileText className="size-4" />
            {saved ?? "احفظ في مساحتي"}
          </ToolBtn>
          <Link
            href={`/services/${kind}/request/${country}?scope=${scope}&from=${encodeURIComponent(question.slice(0, 300))}`}
            className="ms-auto flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 font-medium text-brand transition hover:bg-lav/20"
          >
            <UserRound className="size-4" />
            استعن بمختص
          </Link>
        </div>
      </div>

      {articles.length > 0 && (
        <aside className="mt-3 lg:mt-0">
          <div className="lg:sticky lg:top-20">
            <div className="mb-2 flex items-center gap-2 text-xs font-semibold text-ink-soft">
              <IconLaws className="size-4 text-brand" />
              مصادر هذه الإجابة
            </div>
            <ol className="flex gap-2 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible">
              {articles.map((a, i) => (
                <li key={a.id} className="w-64 shrink-0 lg:w-auto">
                  <button
                    onClick={() => onOpen(a)}
                    className="group flex w-full gap-3 rounded-xl border border-ink/8 bg-bg-2 p-3 text-start transition hover:border-brand/30"
                  >
                    <span className="flex size-6 shrink-0 items-center justify-center rounded-md bg-lav/30 text-xs font-semibold text-brand group-hover:bg-brand group-hover:text-ivory">
                      {i + 1}
                    </span>
                    <span className="min-w-0">
                      <span className="block text-sm font-semibold leading-6 text-ink">{a.label}</span>
                      {a.title && <span className="mt-0.5 line-clamp-1 block text-xs text-ink-soft">{a.title}</span>}
                      {a.sourceAr && (
                        <span className="mt-1.5 inline-flex items-center gap-1 rounded bg-ivory px-1.5 py-0.5 text-[11px] text-ink-dim">
                          المصدر: {a.sourceAr}
                          {a.amended && <span className="text-mauve">· معدّلة</span>}
                        </span>
                      )}
                    </span>
                  </button>
                </li>
              ))}
            </ol>
          </div>
        </aside>
      )}
    </div>
  );
}

function ToolBtn({ children, onClick, title }: { children: React.ReactNode; onClick: () => void; title?: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={title}
      className="flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-ink-dim transition hover:bg-ink/[0.04] hover:text-ink"
    >
      {children}
    </button>
  );
}

function ArticleSheet({ article, onClose }: { article: CitedArticle; onClose: () => void }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-ink/30 backdrop-blur-sm sm:items-center" onClick={onClose}>
      <div
        role="dialog"
        aria-label={article.label}
        className="sheet max-h-[80vh] w-full max-w-2xl overflow-y-auto rounded-t-3xl bg-bg-2 p-6 shadow-2xl sm:rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="font-display text-xl font-semibold text-brand">{article.label}</div>
            {article.title && <div className="mt-1 text-ink-soft">{article.title}</div>}
          </div>
          <button onClick={onClose} aria-label="إغلاق" className="rounded-lg p-1 text-ink-soft hover:text-ink">
            <X className="size-5" />
          </button>
        </div>
        <p className="mt-5 leading-8 whitespace-pre-line text-ink">{article.text}</p>
        <div className="mt-6 rounded-xl bg-ivory px-4 py-3 text-xs leading-6 text-ink-soft">
          <span className="font-semibold text-ink">المصدر: </span>
          {article.sourceAr ?? "البوابة القانونية لوزارة العدل"} · يُرجع إلى المصدر الرسمي عند الاعتماد.
          {article.href && " النص المعروض هنا هو الجزء الذي قرأه موئل، والنص الكامل في المكتبة."}
        </div>
        <div className="mt-4 flex flex-wrap gap-2 text-sm">
          <SaveButton item={{ ...articleItem(article), ref_id: article.id }} label="احفظ المادة" savedLabel="محفوظة" className="border border-ink/10 !text-sm" />
          {(article.href || article.lawId) && (
            <Link
              href={article.href ?? `/library/sa/${article.lawId}#${article.id}`}
              className="flex items-center gap-1.5 rounded-lg border border-ink/10 px-3 py-1.5 text-ink-soft transition hover:text-ink"
            >
              <IconLaws className="size-4" />
              افتح في المكتبة
            </Link>
          )}
          {article.sourceUrl && (
            <a
              href={article.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 rounded-lg border border-ink/10 px-3 py-1.5 text-ink-soft transition hover:text-ink"
            >
              <ExternalLink className="size-4" />
              المصدر الرسمي
            </a>
          )}
        </div>
      </div>
    </div>
  );
}

