"use client";

import { ArrowLeft, Loader2, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import type { AskEvent, CitedArticle } from "@mawil/shared";

/**
 * بحث ذكي جانبي دون مغادرة النص: لوحة جانبية على الشاشات الكبيرة، ونافذة سفلية قابلة للتوسع على الجوال.
 */
export default function MiniAsk({
  context,
  initial,
  onClose,
  onCite,
}: {
  /** المادة أو المقطع الذي يدور حوله السؤال */
  context: { label: string; text: string };
  /** سؤال يُرسل مباشرة (مثل: اشرح) */
  initial?: string;
  onClose: () => void;
  onCite: (a: CitedArticle) => void;
}) {
  const [turns, setTurns] = useState<{ role: "user" | "assistant"; content: string; articles?: CitedArticle[] }[]>([]);
  const [q, setQ] = useState("");
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");
  const [tall, setTall] = useState(false);
  const sent = useRef(false);
  const end = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (initial && !sent.current) {
      sent.current = true;
      void ask(initial);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => end.current?.scrollIntoView({ behavior: "smooth", block: "end" }), [turns, status]);
  useEffect(() => {
    const esc = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [onClose]);

  async function ask(question: string) {
    if (!question.trim() || busy) return;
    const first = turns.length === 0;
    const content = first ? `${question}\n\nالنص المقصود (${context.label}):\n«${context.text.slice(0, 2500)}»` : question;
    const history = [...turns, { role: "user" as const, content }];
    setTurns([...turns, { role: "user", content: question }]);
    setQ("");
    setBusy(true);
    setStatus("يقرأ النص…");
    let next = [...turns, { role: "user" as const, content: question }];
    try {
      const res = await fetch("/api/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: history.slice(-8).map(({ role, content }) => ({ role, content: content.slice(0, 4000) })), options: { mode: "search", scope: "all", countries: ["sa"] } }),
      });
      if (!res.ok || !res.body) throw new Error((await res.json().catch(() => ({}))).error ?? "تعذّر الاتصال.");
      const reader = res.body.getReader();
      const dec = new TextDecoder();
      let buf = "";
      for (;;) {
        const { value, done } = await reader.read();
        if (done) break;
        buf += dec.decode(value, { stream: true });
        const lines = buf.split("\n");
        buf = lines.pop() ?? "";
        for (const line of lines) {
          if (!line.trim()) continue;
          const e = JSON.parse(line) as AskEvent;
          if (e.type === "status") setStatus(e.text);
          if (e.type === "answer") next = [...next, { role: "assistant", content: e.text, articles: e.articles }];
          if (e.type === "error") next = [...next, { role: "assistant", content: e.message }];
          setTurns(next);
        }
      }
    } catch (err) {
      setTurns([...next, { role: "assistant", content: err instanceof Error ? err.message : "حدث خطأ." }]);
    } finally {
      setBusy(false);
      setStatus("");
    }
  }

  return (
    <div className="fixed inset-x-0 bottom-0 z-50 lg:inset-x-auto lg:inset-y-0 lg:left-0 lg:w-[420px]">
      <div
        className={`sheet flex flex-col rounded-t-3xl border-t border-ink/10 bg-bg-2 shadow-[0_-20px_60px_-30px_rgba(20,26,56,0.5)] lg:h-full lg:rounded-none lg:border-t-0 lg:border-e ${
          tall ? "h-[88dvh]" : "h-[60dvh]"
        }`}
      >
        <button onClick={() => setTall(!tall)} className="mx-auto mt-2 h-1.5 w-12 rounded-full bg-ink/15 lg:hidden" aria-label="توسيع" />
        <div className="flex items-start gap-3 border-b border-ink/[0.07] px-5 py-4">
          <div className="min-w-0 flex-1">
            <div className="text-xs text-mauve">اسأل موئل عن</div>
            <div className="truncate font-semibold text-ink">{context.label}</div>
          </div>
          <button onClick={onClose} aria-label="إغلاق" className="rounded-lg p-1 text-ink-soft hover:text-ink">
            <X className="size-5" />
          </button>
        </div>
        <div className="flex-1 space-y-4 overflow-y-auto px-5 py-4">
          {turns.length === 0 && <p className="text-sm leading-7 text-ink-soft">اسأل عن معنى النص، أو شروط تطبيقه، أو علاقته بغيره.</p>}
          {turns.map((t, i) =>
            t.role === "user" ? (
              <div key={i} className="ms-auto w-fit max-w-[90%] rounded-2xl rounded-tr-md bg-brand px-4 py-2.5 text-sm leading-7 text-ivory">
                {t.content}
              </div>
            ) : (
              <div key={i} className="fade-up answer text-sm leading-7 text-ink">
                <ReactMarkdown
                  components={{
                    a: ({ href, children }) => {
                      const a = t.articles?.find((x) => href === `#cite-${x.id}`);
                      return a ? (
                        <button onClick={() => onCite(a)} className="mx-0.5 rounded bg-lav/30 px-1 text-[11px] font-semibold text-brand">
                          {children}
                        </button>
                      ) : (
                        <a href={href}>{children}</a>
                      );
                    },
                  }}
                >
                  {t.content.replace(/\[\[([a-z0-9-]+)\]\]/g, (_, id: string) => {
                    const n = (t.articles ?? []).findIndex((a) => a.id === id);
                    return n >= 0 ? ` [${n + 1}](#cite-${id})` : "";
                  })}
                </ReactMarkdown>
              </div>
            ),
          )}
          {busy && (
            <div className="flex items-center gap-2 text-sm text-brand">
              <Loader2 className="size-4 animate-spin" />
              <span className="shimmer rounded px-1">{status}</span>
            </div>
          )}
          <div ref={end} />
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void ask(q);
          }}
          className="flex gap-2 border-t border-ink/[0.07] p-3"
        >
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="اكتب سؤالك عن هذا النص…"
            className="min-w-0 flex-1 rounded-xl border border-ink/10 bg-bg px-4 py-2.5 text-sm focus:border-brand/40 focus:outline-none"
          />
          <button disabled={busy || !q.trim()} aria-label="إرسال" className="flex size-10 items-center justify-center rounded-xl bg-brand text-ivory disabled:opacity-40">
            <ArrowLeft className="size-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
