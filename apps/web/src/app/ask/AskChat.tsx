"use client";

import { FileText, Loader2, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import {
  brand,
  countries,
  legalScopes,
  searchModes,
  type AskEvent as AgentEvent,
  type AskAttachment,
  type CitedArticle,
} from "@mawil/shared";
import Flag from "@/components/Flag";
import SearchComposer, { modeIcons, type ComposerState } from "@/components/SearchComposer";
import { IconAttach, IconLaws } from "@/components/icons/MawilIcons";
import { takePendingAsk } from "@/lib/pendingAsk";

interface Turn {
  role: "user" | "assistant";
  content: string;
  articles?: CitedArticle[];
  error?: boolean;
  mode?: ComposerState["mode"];
  attachmentName?: string;
}

/** مساحة النتائج: السؤال والجواب في المنتصف، والمصادر بجانبه */
export default function AskChat() {
  const [turns, setTurns] = useState<Turn[]>([]);
  const [composer, setComposer] = useState<ComposerState>({ q: "", mode: "search", scope: "all", country: "sa" });
  // المرفق يبقى مع المحادثة ليُرسل مع كل سؤال لاحق
  const [doc, setDoc] = useState<AskAttachment | undefined>();
  const [status, setStatus] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [open, setOpen] = useState<CitedArticle | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const started = useRef(false);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [turns, status]);

  // طلب قادم من الرئيسية (في الذاكرة) أو من رابط /ask?q=...
  useEffect(() => {
    if (started.current) return;
    started.current = true;
    const pending = takePendingAsk();
    if (pending) {
      void ask({ ...pending.options, q: pending.q, attachment: pending.attachment });
      return;
    }
    const q = new URLSearchParams(window.location.search).get("q");
    if (q) {
      window.history.replaceState(null, "", "/ask");
      void ask({ ...composer, q });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function ask(s: ComposerState) {
    const attachment = s.attachment ?? doc;
    const q =
      s.q.trim() ||
      (attachment ? (s.mode === "compare" ? "قارن هذا المستند بالأنظمة ذات الصلة" : "حلّل هذا المستند") : "");
    if (!q || busy) return;
    if (s.attachment) setDoc(s.attachment);
    const userTurn: Turn = { role: "user", content: q, mode: s.mode, attachmentName: s.attachment?.name };
    const history = [...turns.filter((t) => !t.error), userTurn];
    setTurns((t) => [...t, userTurn]);
    setComposer({ ...s, q: "", attachment: undefined });
    setBusy(true);
    setStatus(attachment ? "يقرأ المستند…" : "يقرأ السؤال…");

    try {
      const res = await fetch("/api/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: history.slice(-12).map(({ role, content }) => ({ role, content })),
          options: { mode: s.mode, scope: s.scope, country: s.country },
          // المرفق يُربط بأول سؤال في المحادثة المرسلة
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
          if (event.type === "answer")
            setTurns((t) => [...t, { role: "assistant", content: event.text, articles: event.articles }]);
          if (event.type === "error")
            setTurns((t) => [...t, { role: "assistant", content: event.message, error: true }]);
        }
      }
    } catch (err) {
      setTurns((t) => [
        ...t,
        { role: "assistant", content: err instanceof Error ? err.message : "حدث خطأ.", error: true },
      ]);
    } finally {
      setBusy(false);
      setStatus(null);
    }
  }

  const empty = turns.length === 0 && !busy;
  const sources = dedupe(turns.flatMap((t) => t.articles ?? []).reverse());
  const scope = legalScopes.find((x) => x.id === composer.scope);
  const country = countries.find((c) => c.slug === composer.country);

  return (
    <div className="mx-auto grid w-full max-w-6xl flex-1 gap-6 px-4 pb-4 lg:grid-cols-[minmax(0,1fr)_300px]">
      <div className="flex min-w-0 flex-col">
        {/* شريط السياق: النطاق والدولة والمستند */}
        <div className="flex flex-wrap items-center gap-2 pt-5 text-xs text-ink-dim">
          <span className="rounded-md bg-ivory px-2 py-1">{scope?.titleAr}</span>
          {country && (
            <span className="flex items-center gap-1.5 rounded-md bg-ivory px-2 py-1">
              <Flag slug={country.slug} className="h-3 w-4" />
              {country.nameAr}
            </span>
          )}
          {doc && (
            <span className="flex items-center gap-1.5 rounded-md bg-lav/20 px-2 py-1 text-ink-soft">
              <IconAttach className="size-3.5" />
              {doc.name}
              <button aria-label="إزالة المستند" onClick={() => setDoc(undefined)} className="hover:text-ink">
                <X className="size-3" />
              </button>
            </span>
          )}
        </div>

        <div className="flex-1 space-y-6 py-6">
          {empty && (
            <div className="fade-up pt-6 text-center sm:pt-12">
              <h1 className="font-display text-3xl font-semibold text-ink">{brand.agentNameAr}</h1>
              <p className="mx-auto mt-2 max-w-md leading-7 text-ink-soft">
                {searchModes.find((m) => m.id === composer.mode)?.hintAr}
              </p>
              <div className="mx-auto mt-6 grid max-w-2xl gap-2 sm:grid-cols-2">
                {searchModes
                  .find((m) => m.id === composer.mode)!
                  .suggestions.map((s) => (
                    <button
                      key={s}
                      onClick={() => ask({ ...composer, q: s })}
                      className="rounded-xl border border-ink/10 bg-bg-2 px-4 py-3 text-start text-sm leading-6 text-ink-soft transition hover:border-brand/30 hover:text-ink"
                    >
                      {s}
                    </button>
                  ))}
              </div>
            </div>
          )}

          {turns.map((t, i) =>
            t.role === "user" ? (
              <UserTurn key={i} turn={t} />
            ) : (
              <Answer key={i} turn={t} onOpen={setOpen} />
            ),
          )}

          {busy && status && (
            <div className="fade-up flex items-center gap-3 rounded-xl bg-bg-2 px-4 py-3 text-sm text-brand ring-1 ring-ink/5">
              <Loader2 className="size-4 animate-spin" />
              <span className="shimmer rounded-md px-1">{status}</span>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        <div className="sticky bottom-3 z-20">
          <SearchComposer
            variant="dock"
            state={composer}
            onChange={setComposer}
            onSubmit={() => void ask(composer)}
            busy={busy}
          />
          <p className="mt-2 text-center text-xs text-ink-dim">{brand.disclaimerAr}</p>
        </div>
      </div>

      {/* المصادر */}
      <aside className="hidden lg:block">
        <div className="sticky top-20 pt-5">
          <div className="flex items-center gap-2 text-sm font-semibold text-ink">
            <IconLaws className="size-5 text-brand" />
            المصادر
          </div>
          {sources.length === 0 ? (
            <p className="mt-3 text-sm leading-7 text-ink-dim">تظهر هنا المواد النظامية التي يستند إليها الجواب، وتفتح أي مادة بضغطة.</p>
          ) : (
            <ul className="mt-3 max-h-[calc(100dvh-8rem)] space-y-2 overflow-y-auto pb-6">
              {sources.map((a) => (
                <li key={a.id} className="fade-up">
                  <button
                    onClick={() => setOpen(a)}
                    className="w-full rounded-xl border border-ink/8 bg-bg-2 p-3 text-start transition hover:border-brand/30"
                  >
                    <div className="text-sm font-semibold leading-6 text-brand">{a.label}</div>
                    <div className="mt-1 line-clamp-2 text-xs leading-5 text-ink-soft">{a.title || a.text}</div>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </aside>

      {open && <ArticleSheet article={open} onClose={() => setOpen(null)} />}
    </div>
  );
}

function dedupe(list: CitedArticle[]): CitedArticle[] {
  const seen = new Set<string>();
  return list.filter((a) => !seen.has(a.id) && seen.add(a.id));
}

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

function Answer({ turn, onOpen }: { turn: Turn; onOpen: (a: CitedArticle) => void }) {
  if (turn.error) {
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm leading-7 text-red-700">
        {turn.content}
      </div>
    );
  }
  const articles = turn.articles ?? [];
  const order = new Map(articles.map((a, i) => [a.id, i + 1]));
  // [[id]] ← رابط مرقّم يفتح نص المادة
  const md = turn.content.replace(/\[\[([a-z0-9-]+)\]\]/g, (_, id: string) =>
    order.has(id) ? ` [${order.get(id)}](#cite-${id})` : "",
  );

  return (
    <div className="fade-up rounded-3xl rounded-tl-md border border-ink/8 bg-bg-2 p-5 shadow-[0_18px_40px_-30px_rgba(30,38,72,0.4)] sm:p-6">
      <div className="answer leading-8 text-ink">
        <ReactMarkdown
          remarkPlugins={[remarkGfm]}
          components={{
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

      {articles.length > 0 && (
        <div className="mt-5 border-t border-ink/8 pt-4 lg:hidden">
          <div className="mb-3 text-xs text-ink-dim">المواد المستشهد بها</div>
          <div className="flex flex-wrap gap-2">
            {articles.map((a, i) => (
              <button
                key={a.id}
                onClick={() => onOpen(a)}
                className="inline-flex items-center gap-2 rounded-lg border border-ink/10 bg-ivory/60 px-3 py-1.5 text-xs text-brand transition hover:border-brand/40"
              >
                <span className="font-semibold">{i + 1}</span>
                <FileText className="size-3.5" />
                {a.label}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function ArticleSheet({ article, onClose }: { article: CitedArticle; onClose: () => void }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-ink/30 backdrop-blur-sm sm:items-center"
      onClick={onClose}
    >
      <div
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
        <p className="mt-6 text-xs text-ink-dim">
          {article.page > 0
            ? `صفحة ${article.page} من ملف المصدر. النص مستخرج آلياً وقد يحوي أخطاء يسيرة؛ يُرجع إلى المصدر الرسمي عند الاعتماد.`
            : "المصدر: البوابة القانونية لوزارة العدل. يُرجع إلى المصدر الرسمي عند الاعتماد."}
        </p>
      </div>
    </div>
  );
}
