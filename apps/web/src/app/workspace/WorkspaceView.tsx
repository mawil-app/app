"use client";

import { Download, FolderPlus, Loader2, MoreHorizontal, Plus, Search, Trash2, Upload, X } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { requestStatus, services, suggestedFolders } from "@mawil/shared";
import RequireAuth from "@/components/auth/RequireAuth";
import { useAuth } from "@/components/auth/AuthProvider";
import { IconAttach, IconLaws, IconLawyer, IconRequest, IconResearch, IconSearch } from "@/components/icons/MawilIcons";
import { supabase } from "@/lib/supabase/client";
import { itemKindLabel, type ConversationRow, type Folder, type ItemKind, type SavedItem } from "@/lib/workspace";

type View =
  | { type: "all" }
  | { type: "folder"; id: string }
  | { type: "conversations" }
  | { type: "kind"; kinds: ItemKind[]; label: string }
  | { type: "requests" };

const kindViews: { kinds: ItemKind[]; label: string; icon: typeof IconLaws }[] = [
  { kinds: ["article", "law", "ruling", "research"], label: "النصوص والمراجع", icon: IconLaws },
  { kinds: ["answer", "quote"], label: "الإجابات", icon: IconSearch },
  { kinds: ["note"], label: "الملاحظات", icon: IconResearch },
  { kinds: ["document"], label: "المستندات", icon: IconAttach },
  { kinds: ["provider"], label: "المختصون المفضلون", icon: IconLawyer },
];

interface RequestRow {
  id: string;
  kind: string;
  title: string;
  status: string;
  created_at: string;
}

const date = (t: string) => new Date(t).toLocaleDateString("ar-SA-u-ca-gregory", { day: "numeric", month: "short" });

export default function WorkspaceView() {
  return (
    <RequireAuth title="مساحتي للمسجّلين" body="أنشئ حساباً لتجمع أبحاثك ونصوصك وملاحظاتك في ملفات منظمة وتصلك من أي جهاز.">
      <Inner />
    </RequireAuth>
  );
}

function Inner() {
  const { user, profile } = useAuth();
  const db = supabase();
  const [view, setView] = useState<View>({ type: "all" });
  useEffect(() => {
    const id = new URLSearchParams(window.location.search).get("folder");
    if (id) setView({ type: "folder", id });
  }, []);
  const [folders, setFolders] = useState<Folder[]>([]);
  const [items, setItems] = useState<SavedItem[]>([]);
  const [convs, setConvs] = useState<ConversationRow[]>([]);
  const [requests, setRequests] = useState<RequestRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState("");
  const [editing, setEditing] = useState<Partial<SavedItem> | null>(null);
  const [newFolder, setNewFolder] = useState(false);
  const [menu, setMenu] = useState(false);

  const load = useCallback(async () => {
    const [f, i, c, r] = await Promise.all([
      db.from("folders").select("*").order("updated_at", { ascending: false }),
      db.from("saved_items").select("*").order("created_at", { ascending: false }).limit(500),
      db.from("conversations").select("id, title, folder_id, options, updated_at").order("updated_at", { ascending: false }).limit(200),
      db.from("service_requests").select("id, kind, title, status, created_at").order("created_at", { ascending: false }),
    ]);
    setFolders((f.data as Folder[]) ?? []);
    setItems((i.data as SavedItem[]) ?? []);
    setConvs((c.data as ConversationRow[]) ?? []);
    setRequests((r.data as RequestRow[]) ?? []);
    setLoading(false);
  }, [db]);

  useEffect(() => {
    void load();
  }, [load]);

  const folder = view.type === "folder" ? folders.find((f) => f.id === view.id) : undefined;
  const needle = q.trim();

  const shownItems = useMemo(() => {
    let list = items;
    if (view.type === "folder") list = list.filter((i) => i.folder_id === view.id);
    else if (view.type === "kind") list = list.filter((i) => view.kinds.includes(i.kind));
    else if (view.type !== "all") list = [];
    if (needle) list = list.filter((i) => `${i.title} ${i.body ?? ""}`.includes(needle));
    return list;
  }, [items, view, needle]);

  const shownConvs = useMemo(() => {
    let list = convs;
    if (view.type === "folder") list = list.filter((c) => c.folder_id === view.id);
    else if (view.type !== "all" && view.type !== "conversations") list = [];
    if (needle) list = list.filter((c) => c.title.includes(needle));
    return view.type === "all" && !needle ? list.slice(0, 6) : list;
  }, [convs, view, needle]);

  async function moveItem(id: string, folderId: string | null, isConv = false) {
    await db.from(isConv ? "conversations" : "saved_items").update({ folder_id: folderId }).eq("id", id);
    if (folderId) await db.from("folders").update({ updated_at: new Date().toISOString() }).eq("id", folderId);
    void load();
  }

  async function remove(id: string, isConv = false) {
    if (!confirm("حذف هذا العنصر؟")) return;
    await db.from(isConv ? "conversations" : "saved_items").delete().eq("id", id);
    void load();
  }

  function exportRefs() {
    const list = shownItems.filter((i) => i.kind !== "note");
    const lines = list.map((i, n) => `${n + 1}. ${i.title}${i.meta?.sourceAr ? ` — المصدر: ${i.meta.sourceAr}` : ""}`);
    const body = `${folder ? `ملف: ${folder.title}` : "مراجعي في موئل"}\n\n${lines.join("\n")}\n`;
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([body], { type: "text/plain;charset=utf-8" }));
    a.download = `${folder?.title ?? "مراجع موئل"}.txt`;
    a.click();
  }

  async function upload(file: File) {
    if (file.size > 10 * 1024 * 1024) return alert("الحد الأقصى ١٠ ميغابايت.");
    const path = `${user!.id}/docs/${crypto.randomUUID()}-${file.name.replace(/[^\w.\-]+/g, "_")}`;
    const { error } = await db.storage.from("requests").upload(path, file);
    if (error) return alert("تعذّر رفع الملف.");
    await db.from("saved_items").insert({
      kind: "document",
      title: file.name,
      folder_id: folder?.id ?? null,
      meta: { path, size: file.size, type: file.type },
    });
    void load();
  }

  const title =
    view.type === "all" ? "نظرة عامة" : view.type === "folder" ? folder?.title : view.type === "conversations" ? "المحادثات" : view.type === "requests" ? "طلبات الخدمات" : view.label;

  return (
    <div className="mt-6 gap-8 lg:grid lg:grid-cols-[240px_minmax(0,1fr)]">
      {/* التنقل */}
      <aside className="mb-6 lg:mb-0">
        <button onClick={() => setMenu(!menu)} className="mb-3 flex w-full items-center justify-between rounded-xl border border-ink/10 bg-bg-2 px-4 py-2.5 text-sm text-ink lg:hidden">
          {title}
          <MoreHorizontal className="size-4" />
        </button>
        <nav className={`${menu ? "block" : "hidden"} space-y-5 lg:block`}>
          <div className="space-y-0.5">
            <NavBtn on={view.type === "all"} onClick={() => { setView({ type: "all" }); setMenu(false); }}>نظرة عامة</NavBtn>
            <NavBtn on={view.type === "conversations"} onClick={() => { setView({ type: "conversations" }); setMenu(false); }}>
              المحادثات <Count n={convs.length} />
            </NavBtn>
            {kindViews.map((k) => (
              <NavBtn
                key={k.label}
                on={view.type === "kind" && view.label === k.label}
                onClick={() => { setView({ type: "kind", kinds: k.kinds, label: k.label }); setMenu(false); }}
              >
                {k.label} <Count n={items.filter((i) => k.kinds.includes(i.kind)).length} />
              </NavBtn>
            ))}
            <NavBtn on={view.type === "requests"} onClick={() => { setView({ type: "requests" }); setMenu(false); }}>
              طلبات الخدمات <Count n={requests.length} />
            </NavBtn>
          </div>
          <div>
            <div className="mb-2 flex items-center justify-between px-3 text-xs font-semibold text-ink-dim">
              الملفات البحثية
              <button onClick={() => setNewFolder(true)} aria-label="ملف بحثي جديد" className="rounded p-1 text-brand hover:bg-lav/20">
                <FolderPlus className="size-4" />
              </button>
            </div>
            {folders.length === 0 && (
              <div className="px-3">
                <p className="text-xs leading-6 text-ink-dim">مقترحة لك:</p>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {suggestedFolders(profile?.usage, profile?.goals).map((t) => (
                    <button
                      key={t}
                      onClick={async () => {
                        const { data } = await db.from("folders").insert({ title: t }).select().single();
                        await load();
                        if (data) setView({ type: "folder", id: data.id });
                      }}
                      className="rounded-full border border-dashed border-brand/30 px-2.5 py-1 text-xs text-brand hover:bg-lav/15"
                    >
                      + {t}
                    </button>
                  ))}
                </div>
              </div>
            )}
            <div className="space-y-0.5">
              {folders.map((f) => (
                <NavBtn key={f.id} on={view.type === "folder" && view.id === f.id} onClick={() => { setView({ type: "folder", id: f.id }); setMenu(false); }}>
                  <span className="truncate">{f.title}</span>
                  <Count n={items.filter((i) => i.folder_id === f.id).length + convs.filter((c) => c.folder_id === f.id).length} />
                </NavBtn>
              ))}
            </div>
          </div>
        </nav>
      </aside>

      <section className="min-w-0">
        <div className="flex flex-wrap items-center gap-3">
          <div className="min-w-0 flex-1">
            <h2 className="font-display text-2xl font-semibold text-ink">{title}</h2>
            {folder?.description && <p className="mt-1 text-sm text-ink-soft">{folder.description}</p>}
          </div>
          <label className="relative block w-full sm:w-64">
            <Search className="absolute inset-y-0 start-3 my-auto size-4 text-ink-dim" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="ابحث في محفوظاتك"
              className="w-full rounded-xl border border-ink/10 bg-bg-2 py-2.5 ps-9 pe-3 text-sm focus:border-brand/40 focus:outline-none"
            />
          </label>
        </div>

        <div className="mt-4 flex flex-wrap gap-2 text-sm">
          <ActionBtn onClick={() => setEditing({ kind: "note", title: "", body: "", folder_id: folder?.id ?? null })}>
            <Plus className="size-4" /> ملاحظة
          </ActionBtn>
          <label className="flex cursor-pointer items-center gap-1.5 rounded-lg border border-ink/10 bg-bg-2 px-3 py-2 text-ink-soft transition hover:border-brand/40 hover:text-brand">
            <Upload className="size-4" /> مستند
            <input type="file" className="hidden" onChange={(e) => e.target.files?.[0] && upload(e.target.files[0])} />
          </label>
          <ActionBtn onClick={exportRefs}>
            <Download className="size-4" /> تصدير المراجع
          </ActionBtn>
          {folder && (
            <ActionBtn
              onClick={async () => {
                if (!confirm("حذف الملف؟ تبقى عناصره محفوظة خارج الملف.")) return;
                await db.from("folders").delete().eq("id", folder.id);
                setView({ type: "all" });
                void load();
              }}
            >
              <Trash2 className="size-4" /> حذف الملف
            </ActionBtn>
          )}
        </div>

        {loading ? (
          <div className="flex justify-center py-16 text-brand"><Loader2 className="size-6 animate-spin" /></div>
        ) : view.type === "requests" ? (
          <RequestsList requests={requests} />
        ) : (
          <div key={JSON.stringify(view)} className="fade-up mt-6 space-y-8">
            {shownConvs.length > 0 && (
              <div>
                {view.type !== "conversations" && <SubTitle>المحادثات البحثية</SubTitle>}
                <ul className="grid gap-3 sm:grid-cols-2">
                  {shownConvs.map((c) => (
                    <Card key={c.id} folders={folders} folderId={c.folder_id} onMove={(f) => moveItem(c.id, f, true)} onRemove={() => remove(c.id, true)}>
                      <Link href={`/ask?c=${c.id}`} className="block">
                        <div className="text-xs text-ink-dim">محادثة · {date(c.updated_at)}</div>
                        <div className="mt-1.5 line-clamp-2 font-semibold leading-7 text-ink">{c.title}</div>
                        <div className="mt-2 text-xs font-medium text-brand">استكمل البحث ←</div>
                      </Link>
                    </Card>
                  ))}
                </ul>
              </div>
            )}

            {view.type === "all" && requests.length > 0 && (
              <div>
                <SubTitle>طلبات الخدمات</SubTitle>
                <RequestsList requests={requests.slice(0, 3)} />
              </div>
            )}

            {shownItems.length > 0 && (
              <div>
                {view.type === "all" || view.type === "folder" ? <SubTitle>المحفوظات</SubTitle> : null}
                <ul className="grid gap-3">
                  {shownItems.map((i) => (
                    <Card key={i.id} folders={folders} folderId={i.folder_id} onMove={(f) => moveItem(i.id, f)} onRemove={() => remove(i.id)}>
                      <ItemBody item={i} onEdit={() => setEditing(i)} />
                    </Card>
                  ))}
                </ul>
              </div>
            )}

            {shownItems.length === 0 && shownConvs.length === 0 && (
              <div className="rounded-2xl border border-dashed border-ink/15 px-6 py-14 text-center">
                <p className="mx-auto max-w-sm leading-7 text-ink-soft">
                  {needle
                    ? "لا نتائج مطابقة."
                    : view.type === "folder"
                      ? "الملف فارغ. انقل إليه المواد والإجابات والمحادثات من قائمة كل عنصر، أو أضف ملاحظة."
                      : "احفظ المواد من المكتبة، والإجابات من البحث الذكي، لتظهر هنا."}
                </p>
                {!needle && (
                  <div className="mt-4 flex justify-center gap-4 text-sm font-semibold">
                    <Link href="/ask" className="text-brand hover:underline">ابدأ بحثاً</Link>
                    <Link href="/#library" className="text-brand hover:underline">تصفّح المكتبة</Link>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </section>

      {newFolder && (
        <Modal title="ملف بحثي جديد" onClose={() => setNewFolder(false)}>
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const f = new FormData(e.currentTarget);
              const { data } = await db
                .from("folders")
                .insert({ title: String(f.get("title")).trim(), description: String(f.get("desc")).trim() || null })
                .select()
                .single();
              setNewFolder(false);
              await load();
              if (data) setView({ type: "folder", id: data.id });
            }}
            className="space-y-3"
          >
            <input name="title" required autoFocus placeholder="مثال: المسؤولية المدنية" className={inputCls} />
            <input name="desc" placeholder="وصف مختصر (اختياري)" className={inputCls} />
            <button className="w-full rounded-xl bg-brand py-3 font-semibold text-ivory hover:bg-brand-lo">إنشاء</button>
          </form>
        </Modal>
      )}

      {editing && (
        <Modal title={editing.kind === "note" ? "ملاحظة" : itemKindLabel[editing.kind as ItemKind]} onClose={() => setEditing(null)}>
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const f = new FormData(e.currentTarget);
              const patch = { title: String(f.get("title")).trim() || "بلا عنوان", body: String(f.get("body")), updated_at: new Date().toISOString() };
              if (editing.id) await db.from("saved_items").update(patch).eq("id", editing.id);
              else await db.from("saved_items").insert({ ...patch, kind: "note", folder_id: editing.folder_id ?? null });
              setEditing(null);
              void load();
            }}
            className="space-y-3"
          >
            <input name="title" defaultValue={editing.title} placeholder="العنوان" className={inputCls} autoFocus />
            <textarea name="body" defaultValue={editing.body ?? ""} rows={8} placeholder="اكتب ملاحظتك…" className={`${inputCls} resize-y leading-7`} />
            <button className="w-full rounded-xl bg-brand py-3 font-semibold text-ivory hover:bg-brand-lo">حفظ</button>
          </form>
        </Modal>
      )}
    </div>
  );
}

const inputCls = "w-full rounded-xl border border-ink/10 bg-bg px-4 py-3 text-ink focus:border-brand/40 focus:outline-none";

function ItemBody({ item, onEdit }: { item: SavedItem; onEdit: () => void }) {
  const meta = item.meta as { lawId?: string; sourceAr?: string; path?: string; size?: number; href?: string; providerId?: string };
  const href =
    item.kind === "article" && meta.href ? meta.href
    : item.kind === "article" && meta.lawId ? `/library/sa/${meta.lawId}#${item.ref_id}`
    : item.kind === "law" ? `/library/sa/${item.ref_id}`
    : item.kind === "provider" ? `/specialists/${item.ref_id}`
    : null;
  const content = (
    <>
      <div className="flex items-center gap-2 text-xs text-ink-dim">
        <span className="rounded bg-lav/25 px-1.5 py-0.5 text-brand">{itemKindLabel[item.kind]}</span>
        {date(item.created_at)}
        {meta.sourceAr && <span>· المصدر: {meta.sourceAr}</span>}
      </div>
      <div className="mt-1.5 font-semibold leading-7 text-ink">{item.title}</div>
      {item.body && <p className="mt-1 line-clamp-3 text-sm leading-7 whitespace-pre-line text-ink-soft">{item.body}</p>}
    </>
  );
  if (item.kind === "document" && meta.path)
    return (
      <button
        className="block w-full text-start"
        onClick={async () => {
          const { data } = await supabase().storage.from("requests").createSignedUrl(meta.path!, 120);
          if (data) window.open(data.signedUrl, "_blank", "noopener");
        }}
      >
        {content}
      </button>
    );
  if (item.kind === "note") return <button onClick={onEdit} className="block w-full text-start">{content}</button>;
  return href ? <Link href={href} className="block">{content}</Link> : <div>{content}</div>;
}

function RequestsList({ requests }: { requests: RequestRow[] }) {
  if (!requests.length)
    return (
      <div className="mt-6 rounded-2xl border border-dashed border-ink/15 px-6 py-12 text-center text-ink-soft">
        لا طلبات بعد. <Link href="/#services" className="font-semibold text-brand">اطلب خدمة</Link>
      </div>
    );
  return (
    <ul className="mt-4 grid gap-3">
      {requests.map((r) => (
        <li key={r.id}>
          <Link href={`/requests/${r.id}`} className="flex items-center gap-4 rounded-2xl border border-ink/8 bg-bg-2 p-4 transition hover:border-brand/30">
            <IconRequest className="size-8 shrink-0 text-brand" />
            <div className="min-w-0 flex-1">
              <div className="truncate font-semibold text-ink">{r.title}</div>
              <div className="text-xs text-ink-dim">
                {services.find((s) => s.kind === r.kind)?.titleAr} · {date(r.created_at)}
              </div>
            </div>
            <span className="rounded-full bg-ivory px-2.5 py-1 text-xs text-ink-soft">{requestStatus[r.status]}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

function Card({
  children,
  folders,
  folderId,
  onMove,
  onRemove,
}: {
  children: React.ReactNode;
  folders: Folder[];
  folderId: string | null;
  onMove: (folderId: string | null) => void;
  onRemove: () => void;
}) {
  return (
    <li className="group rounded-2xl border border-ink/8 bg-bg-2 p-4 transition hover:border-brand/30">
      {children}
      <div className="mt-3 flex items-center gap-2 border-t border-ink/[0.06] pt-2.5 text-xs">
        <select
          value={folderId ?? ""}
          onChange={(e) => onMove(e.target.value || null)}
          aria-label="نقل إلى ملف"
          className="max-w-44 rounded-md bg-transparent py-1 text-ink-dim hover:text-ink focus:outline-none"
        >
          <option value="">بلا ملف</option>
          {folders.map((f) => (
            <option key={f.id} value={f.id}>
              {f.title}
            </option>
          ))}
        </select>
        <button onClick={onRemove} aria-label="حذف" className="ms-auto rounded-md p-1 text-ink-dim hover:bg-red-50 hover:text-red-700">
          <Trash2 className="size-4" />
        </button>
      </div>
    </li>
  );
}

function NavBtn({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      className={`flex w-full items-center justify-between gap-2 rounded-xl px-3 py-2 text-start text-sm transition ${
        on ? "bg-brand text-ivory" : "text-ink-soft hover:bg-ink/[0.04] hover:text-ink"
      }`}
    >
      {children}
    </button>
  );
}

function Count({ n }: { n: number }) {
  return n > 0 ? <span className="text-[11px] opacity-70">{n}</span> : null;
}

function SubTitle({ children }: { children: React.ReactNode }) {
  return <h3 className="mb-3 text-sm font-semibold text-ink-dim">{children}</h3>;
}

function ActionBtn({ children, onClick }: { children: React.ReactNode; onClick: () => void }) {
  return (
    <button onClick={onClick} className="flex items-center gap-1.5 rounded-lg border border-ink/10 bg-bg-2 px-3 py-2 text-ink-soft transition hover:border-brand/40 hover:text-brand">
      {children}
    </button>
  );
}

export function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
  useEffect(() => {
    const esc = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [onClose]);
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-ink/30 backdrop-blur-sm sm:items-center" onClick={onClose}>
      <div onClick={(e) => e.stopPropagation()} className="sheet w-full max-w-lg rounded-t-3xl bg-bg-2 p-6 shadow-2xl sm:rounded-3xl">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-display text-lg font-semibold text-ink">{title}</h2>
          <button onClick={onClose} aria-label="إغلاق" className="rounded-lg p-1 text-ink-soft hover:text-ink">
            <X className="size-5" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
