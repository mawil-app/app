"use client";

import { Plus, Trash2, X } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { searchModes } from "@mawil/shared";
import { modeIcons } from "@/components/SearchComposer";
import { IconAttach, IconLaws, IconResearch, IconSearch } from "@/components/icons/MawilIcons";
import { uid, useWorkspace, workspace, type Note } from "@/lib/workspace";

const tabs = [
  { id: "conversations", label: "الأبحاث", icon: IconSearch },
  { id: "texts", label: "النصوص", icon: IconLaws },
  { id: "documents", label: "المستندات", icon: IconAttach },
  { id: "notes", label: "الملاحظات", icon: IconResearch },
] as const;
type Tab = (typeof tabs)[number]["id"];

const date = (t: number) => new Date(t).toLocaleDateString("ar-SA-u-ca-gregory", { day: "numeric", month: "short" });

export default function WorkspaceView() {
  const ws = useWorkspace();
  const [tab, setTab] = useState<Tab>("conversations");
  const [editing, setEditing] = useState<Omit<Note, "updatedAt"> | null>(null);

  return (
    <>
      <div role="tablist" className="mt-8 flex gap-1 overflow-x-auto border-b border-ink/10">
        {tabs.map((t) => {
          const on = t.id === tab;
          const n = ws[t.id].length;
          return (
            <button
              key={t.id}
              role="tab"
              aria-selected={on}
              onClick={() => setTab(t.id)}
              className={`relative flex shrink-0 items-center gap-2 px-4 py-3 text-sm transition ${
                on ? "font-semibold text-ink" : "text-ink-soft hover:text-ink"
              }`}
            >
              <t.icon className="size-5" />
              {t.label}
              {n > 0 && <span className="rounded-full bg-lav/30 px-1.5 text-[11px] text-brand">{n}</span>}
              {on && <span className="absolute inset-x-2 -bottom-px h-0.5 rounded-full bg-brand" />}
            </button>
          );
        })}
      </div>

      <div key={tab} className="fade-up mt-6">
        {tab === "conversations" &&
          (ws.conversations.length === 0 ? (
            <Empty text="احفظ أي بحث من صفحة البحث الذكي ليظهر هنا، وتعود إليه متى شئت." href="/" cta="ابدأ بحثاً" />
          ) : (
            <ul className="grid gap-3 sm:grid-cols-2">
              {ws.conversations.map((c) => {
                const Icon = modeIcons[c.mode];
                const cites = c.turns.reduce((n, t) => n + (t.articles?.length ?? 0), 0);
                return (
                  <Card key={c.id} onRemove={() => workspace.remove("conversations", c.id)}>
                    <Link href={`/ask?c=${c.id}`} className="block">
                      <div className="flex items-center gap-2 text-xs text-ink-dim">
                        <Icon className="size-4 text-brand" />
                        {searchModes.find((m) => m.id === c.mode)?.titleAr} · {date(c.savedAt)}
                      </div>
                      <div className="mt-2 line-clamp-2 font-semibold leading-7 text-ink">{c.title}</div>
                      <div className="mt-2 text-xs text-ink-dim">
                        {Math.ceil(c.turns.length / 2)} سؤال{cites > 0 && ` · ${cites} مادة مستشهد بها`}
                      </div>
                    </Link>
                  </Card>
                );
              })}
            </ul>
          ))}

        {tab === "texts" &&
          (ws.texts.length === 0 ? (
            <Empty text="احفظ المواد من المكتبة أو من مصادر الإجابات لتجمعها هنا." href="/#library" cta="تصفّح المكتبة" />
          ) : (
            <ul className="grid gap-3">
              {ws.texts.map((t) => (
                <Card key={t.id} onRemove={() => workspace.remove("texts", t.id)}>
                  <Link href={t.lawId ? `/library/sa/${t.lawId}#${t.id}` : "#"} className="block">
                    <div className="font-semibold text-brand">{t.label}</div>
                    {t.title && <div className="text-sm text-ink-soft">{t.title}</div>}
                    <p className="mt-2 line-clamp-3 text-sm leading-7 text-ink">{t.text}</p>
                    {t.sourceAr && <div className="mt-2 text-[11px] text-ink-dim">المصدر: {t.sourceAr}</div>}
                  </Link>
                  <button
                    onClick={() =>
                      setEditing({ id: uid(), title: "", body: "", ref: { kind: "text", id: t.id, label: t.label } })
                    }
                    className="mt-3 text-xs text-brand hover:underline"
                  >
                    + ملاحظة على هذه المادة
                  </button>
                </Card>
              ))}
            </ul>
          ))}

        {tab === "documents" &&
          (ws.documents.length === 0 ? (
            <Empty text="المستندات التي ترفعها للتحليل تُسجَّل هنا (الاسم والنوع فقط)." href="/" cta="حلّل مستنداً" />
          ) : (
            <ul className="grid gap-3 sm:grid-cols-2">
              {ws.documents.map((d) => (
                <Card key={d.id} onRemove={() => workspace.remove("documents", d.id)}>
                  <div className="flex items-center gap-3">
                    <IconAttach className="size-8 text-brand" />
                    <div className="min-w-0">
                      <div className="truncate font-semibold text-ink">{d.name}</div>
                      <div className="text-xs text-ink-dim">
                        {Math.max(1, Math.round(d.size / 1024))} ك.ب · {date(d.savedAt)}
                      </div>
                    </div>
                  </div>
                </Card>
              ))}
            </ul>
          ))}

        {tab === "notes" && (
          <>
            <button
              onClick={() => setEditing({ id: uid(), title: "", body: "" })}
              className="mb-4 flex items-center gap-1.5 rounded-xl bg-brand px-4 py-2.5 text-sm font-semibold text-ivory hover:bg-brand-lo"
            >
              <Plus className="size-4" />
              ملاحظة جديدة
            </button>
            {ws.notes.length === 0 ? (
              <Empty text="دوّن ملاحظاتك على المواد والأبحاث، أو أي فكرة تريد الرجوع إليها." />
            ) : (
              <ul className="grid gap-3 sm:grid-cols-2">
                {ws.notes.map((n) => (
                  <Card key={n.id} onRemove={() => workspace.remove("notes", n.id)}>
                    <button onClick={() => setEditing(n)} className="block w-full text-start">
                      <div className="font-semibold text-ink">{n.title || "بلا عنوان"}</div>
                      {n.ref && <div className="mt-0.5 text-xs text-brand">على: {n.ref.label}</div>}
                      <p className="mt-2 line-clamp-4 text-sm leading-7 whitespace-pre-line text-ink-soft">{n.body}</p>
                      <div className="mt-2 text-[11px] text-ink-dim">{date(n.updatedAt)}</div>
                    </button>
                  </Card>
                ))}
              </ul>
            )}
          </>
        )}
      </div>

      <p className="mt-10 rounded-xl bg-ivory px-4 py-3 text-xs leading-6 text-ink-soft">
        تُحفظ مساحتك الآن في هذا المتصفح فقط. عند فتح الحسابات تنتقل إلى حسابك وتصلك من أي جهاز.
      </p>

      {editing && (
        <NoteEditor
          note={editing}
          onClose={() => setEditing(null)}
          onSave={(n) => {
            workspace.upsertNote(n);
            setEditing(null);
            setTab("notes");
          }}
        />
      )}
    </>
  );
}

function Card({ children, onRemove }: { children: React.ReactNode; onRemove: () => void }) {
  return (
    <li className="group relative rounded-2xl border border-ink/8 bg-bg-2 p-4 pe-10 transition hover:border-brand/30">
      {children}
      <button
        onClick={onRemove}
        aria-label="حذف"
        className="absolute top-3 end-3 rounded-md p-1 text-ink-dim opacity-60 transition hover:bg-red-50 hover:text-red-700 group-hover:opacity-100"
      >
        <Trash2 className="size-4" />
      </button>
    </li>
  );
}

function Empty({ text, href, cta }: { text: string; href?: string; cta?: string }) {
  return (
    <div className="rounded-2xl border border-dashed border-ink/15 px-6 py-12 text-center">
      <p className="mx-auto max-w-sm leading-7 text-ink-soft">{text}</p>
      {href && cta && (
        <Link href={href} className="mt-4 inline-block text-sm font-semibold text-brand hover:underline">
          {cta}
        </Link>
      )}
    </div>
  );
}

function NoteEditor({
  note,
  onClose,
  onSave,
}: {
  note: Omit<Note, "updatedAt">;
  onClose: () => void;
  onSave: (n: Omit<Note, "updatedAt">) => void;
}) {
  const [title, setTitle] = useState(note.title);
  const [body, setBody] = useState(note.body);
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-ink/30 backdrop-blur-sm sm:items-center" onClick={onClose}>
      <form
        onClick={(e) => e.stopPropagation()}
        onSubmit={(e) => {
          e.preventDefault();
          if (title.trim() || body.trim()) onSave({ ...note, title: title.trim(), body });
        }}
        className="sheet w-full max-w-lg rounded-t-3xl bg-bg-2 p-6 shadow-2xl sm:rounded-3xl"
      >
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-semibold text-ink">ملاحظة</h2>
          <button type="button" onClick={onClose} aria-label="إغلاق" className="rounded-lg p-1 text-ink-soft hover:text-ink">
            <X className="size-5" />
          </button>
        </div>
        {note.ref && <div className="mt-1 text-xs text-brand">على: {note.ref.label}</div>}
        <input
          autoFocus
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="العنوان"
          className="mt-4 w-full rounded-xl border border-ink/10 bg-bg px-4 py-3 text-ink focus:border-brand/40 focus:outline-none"
        />
        <textarea
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder="اكتب ملاحظتك…"
          rows={6}
          className="mt-3 w-full resize-none rounded-xl border border-ink/10 bg-bg px-4 py-3 leading-7 text-ink focus:border-brand/40 focus:outline-none"
        />
        <button className="mt-4 w-full rounded-xl bg-brand py-3 font-semibold text-ivory hover:bg-brand-lo">حفظ</button>
      </form>
    </div>
  );
}
