"use client";

import { ArrowUp, BookOpen, FileText, Loader2, Sparkles, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { brand } from "@mawil/shared";
import type { AgentEvent, CitedArticle } from "@/lib/agent";

interface Turn {
  role: "user" | "assistant";
  content: string;
  articles?: CitedArticle[];
  error?: boolean;
}

const suggestions = [
  "كم مدة الإجازة السنوية للعامل؟",
  "كيف تُحسب مكافأة نهاية الخدمة إذا استقال العامل؟",
  "ما الحد الأدنى لعدد الشركاء في الشركة ذات المسؤولية المحدودة؟",
  "متى يجوز لصاحب العمل فسخ العقد دون مكافأة؟",
  "ما مسؤولية مدير الشركة تجاه الشركاء؟",
  "كم مدة فترة التجربة في عقد العمل؟",
];

export default function AskChat() {
  const [turns, setTurns] = useState<Turn[]>([]);
  const [input, setInput] = useState("");
  const [status, setStatus] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [open, setOpen] = useState<CitedArticle | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const started = useRef(false);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [turns, status]);

  // سؤال قادم من الصفحة الرئيسية: /ask?q=...
  useEffect(() => {
    const q = new URLSearchParams(window.location.search).get("q");
    if (q && !started.current) {
      started.current = true;
      window.history.replaceState(null, "", "/ask");
      void ask(q);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function ask(question: string) {
    const q = question.trim();
    if (!q || busy) return;
    const history: Turn[] = [...turns.filter((t) => !t.error), { role: "user", content: q }];
    setTurns((t) => [...t, { role: "user", content: q }]);
    setInput("");
    setBusy(true);
    setStatus("يقرأ السؤال…");

    try {
      const res = await fetch("/api/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: history.slice(-12).map(({ role, content }) => ({ role, content })),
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

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col px-4 pb-6">
      <div className="flex-1 space-y-6 py-8">
        {empty && (
          <div className="pt-6 text-center sm:pt-12">
            <div className="mx-auto flex size-16 items-center justify-center rounded-2xl bg-gradient-to-br from-gold-hi to-gold-lo shadow-[0_20px_50px_-15px_rgba(217,178,106,0.6)]">
              <Sparkles className="size-8 text-bg" />
            </div>
            <h1 className="mt-6 font-display text-4xl font-bold text-gold-gradient sm:text-5xl">
              {brand.agentNameAr}
            </h1>
            <p className="mx-auto mt-3 max-w-md leading-7 text-ink-soft">
              اسأل عن نظام العمل أو نظام الشركات، ويجيبك موئل من نصوص المواد مع الاستشهاد بها.
            </p>
            <div className="mt-8 grid gap-2 sm:grid-cols-2">
              {suggestions.map((s) => (
                <button
                  key={s}
                  onClick={() => ask(s)}
                  className="glass rounded-xl px-4 py-3 text-start text-sm leading-6 text-ink-soft transition hover:border-gold/40 hover:text-ink"
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}

        {turns.map((t, i) =>
          t.role === "user" ? (
            <div key={i} className="flex justify-start">
              <div className="max-w-[85%] rounded-2xl rounded-tr-sm border border-white/10 bg-white/[0.07] px-4 py-3 leading-7">
                {t.content}
              </div>
            </div>
          ) : (
            <Answer key={i} turn={t} onOpen={setOpen} />
          ),
        )}

        {busy && status && (
          <div className="flex items-center gap-3 text-sm text-gold-hi">
            <Loader2 className="size-4 animate-spin" />
            <span className="shimmer rounded-md px-1">{status}</span>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          void ask(input);
        }}
        className="gold-border glass sticky bottom-4 flex items-end gap-2 rounded-2xl p-2"
      >
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              void ask(input);
            }
          }}
          rows={1}
          placeholder="اكتب سؤالك عن نظام العمل أو نظام الشركات…"
          className="max-h-40 min-h-12 min-w-0 flex-1 resize-none bg-transparent px-3 py-3 leading-6 text-ink placeholder:text-ink-dim focus:outline-none"
        />
        <button
          type="submit"
          disabled={busy || !input.trim()}
          aria-label="أرسل"
          className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-gold-hi via-gold to-gold-lo text-bg transition disabled:opacity-40"
        >
          {busy ? <Loader2 className="size-5 animate-spin" /> : <ArrowUp className="size-5" />}
        </button>
      </form>
      <p className="mt-3 text-center text-xs text-ink-dim">{brand.disclaimerAr}</p>

      {open && <ArticleSheet article={open} onClose={() => setOpen(null)} />}
    </div>
  );
}

function Answer({ turn, onOpen }: { turn: Turn; onOpen: (a: CitedArticle) => void }) {
  if (turn.error) {
    return (
      <div className="rounded-2xl border border-red-400/30 bg-red-500/10 px-4 py-3 text-sm leading-7 text-red-200">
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
    <div className="glass rounded-3xl rounded-tl-sm p-5 sm:p-6">
      <div className="mb-3 flex items-center gap-2 text-sm text-gold">
        <Sparkles className="size-4" />
        {brand.nameAr}
      </div>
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
                  className="mx-0.5 inline-flex size-5 -translate-y-1 items-center justify-center rounded-md border border-gold/40 bg-gold/15 align-middle text-[11px] font-semibold text-gold-hi transition hover:bg-gold/30"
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
        <div className="mt-5 border-t border-white/10 pt-4">
          <div className="mb-3 flex items-center gap-2 text-xs text-ink-dim">
            <BookOpen className="size-3.5" />
            المواد المستشهد بها
          </div>
          <div className="flex flex-wrap gap-2">
            {articles.map((a, i) => (
              <button
                key={a.id}
                onClick={() => onOpen(a)}
                className="inline-flex items-center gap-2 rounded-lg border border-gold/25 bg-bg/50 px-3 py-1.5 text-xs text-gold-hi transition hover:border-gold/50"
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
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-sm sm:items-center" onClick={onClose}>
      <div
        className="gold-border glass max-h-[80vh] w-full max-w-2xl overflow-y-auto rounded-t-3xl bg-bg-2/95 p-6 sm:rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="font-display text-xl font-bold text-gold-hi">{article.label}</div>
            {article.title && <div className="mt-1 text-ink-soft">{article.title}</div>}
          </div>
          <button onClick={onClose} aria-label="إغلاق" className="rounded-lg p-1 text-ink-soft hover:text-ink">
            <X className="size-5" />
          </button>
        </div>
        <p className="mt-5 leading-8 whitespace-pre-line text-ink">{article.text}</p>
        <p className="mt-6 text-xs text-ink-dim">
          صفحة {article.page} من ملف المصدر. النص مستخرج آلياً وقد يحوي أخطاء يسيرة؛ يُرجع إلى المصدر الرسمي عند الاعتماد.
        </p>
      </div>
    </div>
  );
}
