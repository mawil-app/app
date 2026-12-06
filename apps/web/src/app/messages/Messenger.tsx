"use client";

import { ArrowLeft, ArrowRight, Lock } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import RequireAuth from "@/components/auth/RequireAuth";
import { useAuth } from "@/components/auth/AuthProvider";
import { supabase } from "@/lib/supabase/client";

interface Thread {
  id: string;
  client_id: string;
  provider_user: string;
  provider_id: string | null;
  request_id: string | null;
  subject: string;
  updated_at: string;
}
interface Msg {
  id: string;
  sender_id: string;
  body: string;
  created_at: string;
}

const time = (t: string) => new Date(t).toLocaleString("ar-SA-u-ca-gregory", { hour: "2-digit", minute: "2-digit", day: "numeric", month: "short" });

export default function Messenger({ threadId }: { threadId?: string }) {
  return (
    <RequireAuth>
      <Inner threadId={threadId} />
    </RequireAuth>
  );
}

function Inner({ threadId }: { threadId?: string }) {
  const { user } = useAuth();
  const db = supabase();
  const [threads, setThreads] = useState<Thread[] | null>(null);
  const [names, setNames] = useState<Record<string, string>>({});

  useEffect(() => {
    db.from("threads")
      .select("*")
      .order("updated_at", { ascending: false })
      .then(async ({ data }) => {
        const list = (data as Thread[]) ?? [];
        setThreads(list);
        const ids = list.map((t) => t.provider_id).filter(Boolean) as string[];
        if (ids.length) {
          const { data: ps } = await db.from("public_providers").select("id, display_name").in("id", ids);
          setNames(Object.fromEntries((ps ?? []).map((p) => [p.id, p.display_name])));
        }
      });
  }, [db, threadId]);

  const active = threads?.find((t) => t.id === threadId);
  const other = (t: Thread) => (t.client_id === user?.id ? (t.provider_id && names[t.provider_id]) || "المختص" : "العميل");

  return (
    <div className="grid h-[calc(100dvh-10rem)] min-h-[480px] overflow-hidden rounded-3xl border border-ink/8 bg-bg-2 md:grid-cols-[280px_1fr]">
      <aside className={`${threadId ? "hidden md:block" : ""} overflow-y-auto border-e border-ink/[0.07]`}>
        <div className="px-5 py-4 font-display text-lg font-semibold text-ink">المراسلات</div>
        {threads === null ? (
          <div className="shimmer mx-4 h-16 rounded-xl bg-ivory" />
        ) : threads.length === 0 ? (
          <p className="px-5 text-sm leading-7 text-ink-soft">لا مراسلات بعد. تبدأ المراسلة عند قبول عرض، أو من ملف مختص.</p>
        ) : (
          <ul>
            {threads.map((t) => (
              <li key={t.id}>
                <Link
                  href={`/messages/${t.id}`}
                  className={`block border-s-2 px-5 py-3 transition ${t.id === threadId ? "border-brand bg-lav/15" : "border-transparent hover:bg-ink/[0.03]"}`}
                >
                  <div className="truncate text-sm font-semibold text-ink">{other(t)}</div>
                  <div className="truncate text-xs text-ink-dim">{t.subject}</div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </aside>
      <section className={`${threadId ? "" : "hidden md:flex"} flex min-h-0 flex-col`}>
        {active ? (
          <Chat thread={active} title={other(active)} />
        ) : (
          <div className="flex flex-1 items-center justify-center p-8 text-center text-sm text-ink-soft">
            {threadId && threads ? "هذه المحادثة غير متاحة." : "اختر محادثة"}
          </div>
        )}
      </section>
    </div>
  );
}

function Chat({ thread, title }: { thread: Thread; title: string }) {
  const { user } = useAuth();
  const db = supabase();
  const [msgs, setMsgs] = useState<Msg[]>([]);
  const [text, setText] = useState("");
  const end = useRef<HTMLDivElement>(null);

  const load = useCallback(async () => {
    const { data } = await db.from("messages").select("*").eq("thread_id", thread.id).order("created_at");
    setMsgs((data as Msg[]) ?? []);
  }, [db, thread.id]);

  useEffect(() => {
    void load();
    const t = setInterval(load, 5000);
    return () => clearInterval(t);
  }, [load]);
  useEffect(() => end.current?.scrollIntoView({ block: "end" }), [msgs.length]);

  async function send(e: React.FormEvent) {
    e.preventDefault();
    const body = text.trim();
    if (!body) return;
    setText("");
    setMsgs((m) => [...m, { id: `tmp-${Date.now()}`, sender_id: user!.id, body, created_at: new Date().toISOString() }]);
    await db.from("messages").insert({ thread_id: thread.id, body });
    void load();
  }

  return (
    <>
      <div className="flex items-center gap-3 border-b border-ink/[0.07] px-5 py-3.5">
        <Link href="/messages" className="text-ink-soft md:hidden" aria-label="رجوع">
          <ArrowRight className="size-5" />
        </Link>
        <div className="min-w-0 flex-1">
          <div className="truncate font-semibold text-ink">{title}</div>
          <div className="truncate text-xs text-ink-dim">{thread.subject}</div>
        </div>
        {thread.request_id && (
          <Link href={`/requests/${thread.request_id}`} className="text-xs text-brand hover:underline">
            الطلب
          </Link>
        )}
      </div>
      <div className="flex-1 space-y-2 overflow-y-auto px-5 py-4">
        <div className="mx-auto mb-4 flex w-fit items-center gap-1.5 rounded-full bg-ivory px-3 py-1 text-[11px] text-ink-dim">
          <Lock className="size-3" />
          المحادثة خاصة بطرفيها
        </div>
        {msgs.map((m) => {
          const me = m.sender_id === user?.id;
          return (
            <div key={m.id} className={`flex ${me ? "justify-start" : "justify-end"}`}>
              <div className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-sm leading-7 ${me ? "rounded-tr-md bg-brand text-ivory" : "rounded-tl-md bg-ivory text-ink"}`}>
                <div className="whitespace-pre-line">{m.body}</div>
                <div className={`mt-0.5 text-[10px] ${me ? "text-lav" : "text-ink-dim"}`}>{time(m.created_at)}</div>
              </div>
            </div>
          );
        })}
        <div ref={end} />
      </div>
      <form onSubmit={send} className="flex gap-2 border-t border-ink/[0.07] p-3">
        <input value={text} onChange={(e) => setText(e.target.value)} placeholder="اكتب رسالتك…" maxLength={8000} className="min-w-0 flex-1 rounded-xl border border-ink/10 bg-bg px-4 py-2.5 text-sm focus:border-brand/40 focus:outline-none" />
        <button disabled={!text.trim()} aria-label="إرسال" className="flex size-11 items-center justify-center rounded-xl bg-brand text-ivory disabled:opacity-40">
          <ArrowLeft className="size-4" />
        </button>
      </form>
    </>
  );
}
