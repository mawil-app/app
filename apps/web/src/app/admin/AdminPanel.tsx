"use client";

import { FileText, Loader2, ShieldCheck } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import {
  applicationStatus,
  countries,
  countryBySlug,
  legalSources,
  providerKinds,
  requestStatus,
  services,
  sourceTypeLabel,
  type ApplicationStatus,
} from "@mawil/shared";
import RequireAuth from "@/components/auth/RequireAuth";
import { useAuth } from "@/components/auth/AuthProvider";
import { arError, Field, Notice, Submit } from "@/components/auth/ui";
import { supabase } from "@/lib/supabase/client";

const date = (t: string | null) => (t ? new Date(t).toLocaleString("ar-SA-u-ca-gregory", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }) : "—");
const kindAr = (k: string) => providerKinds.find((p) => p.kind === k)?.titleAr ?? k;

async function audit(action: string, target_type: string, target_id: string, detail: Record<string, unknown> = {}) {
  await supabase().from("admin_audit").insert({ action, target_type, target_id, detail });
}

export default function AdminPanel() {
  return (
    <RequireAuth title="دخول الإدارة" body="هذه الصفحة لفريق إدارة موئل فقط.">
      <Gate />
    </RequireAuth>
  );
}

function Gate() {
  const { profile, ready } = useAuth();
  const [aal, setAal] = useState<"aal1" | "aal2" | null>(null);

  const check = useCallback(async () => {
    const { data } = await supabase().auth.mfa.getAuthenticatorAssuranceLevel();
    setAal((data?.currentLevel as "aal1" | "aal2") ?? "aal1");
  }, []);
  useEffect(() => void check(), [check]);

  if (!ready || !profile || aal === null) return <Spinner />;
  if (profile.role !== "admin") {
    return (
      <div className="mx-auto max-w-md py-20 text-center">
        <h1 className="font-display text-2xl font-semibold text-ink">غير مصرّح</h1>
        <p className="mt-2 text-ink-soft">هذه الصفحة لفريق الإدارة فقط.</p>
      </div>
    );
  }
  if (aal !== "aal2") return <Mfa onDone={check} />;
  return <Panel />;
}

function Spinner() {
  return (
    <div className="flex justify-center py-24 text-brand">
      <Loader2 className="size-6 animate-spin" />
    </div>
  );
}

/** التحقق الثنائي: تسجيل تطبيق المصادقة أول مرة، ثم إدخال الرمز في كل دخول */
function Mfa({ onDone }: { onDone: () => Promise<void> }) {
  const mfa = supabase().auth.mfa;
  const [factorId, setFactorId] = useState<string | null>(null);
  const [qr, setQr] = useState<string | null>(null);
  const [secret, setSecret] = useState<string | null>(null);
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      const { data } = await mfa.listFactors();
      const verified = data?.totp?.[0];
      if (verified) return setFactorId(verified.id);
      // احذف أي تسجيل سابق لم يكتمل ثم ابدأ من جديد
      for (const f of data?.all ?? []) if (f.status !== "verified") await mfa.unenroll({ factorId: f.id });
      const { data: en, error } = await mfa.enroll({ factorType: "totp", friendlyName: "Mawil admin" });
      if (error || !en) return setErr(arError(error?.message));
      setFactorId(en.id);
      setQr(en.totp.qr_code);
      setSecret(en.totp.secret);
    })();
  }, [mfa]);

  async function verify(e: React.FormEvent) {
    e.preventDefault();
    if (!factorId) return;
    setBusy(true);
    setErr(null);
    const { error } = await mfa.challengeAndVerify({ factorId, code: code.trim() });
    setBusy(false);
    if (error) return setErr(arError(error.message));
    await onDone();
  }

  return (
    <div className="fade-up mx-auto max-w-sm py-12">
      <ShieldCheck className="mx-auto size-10 text-brand" />
      <h1 className="mt-3 text-center font-display text-2xl font-semibold text-ink">تحقق إضافي</h1>
      <p className="mt-2 text-center text-sm leading-7 text-ink-soft">
        {qr ? "امسح الرمز بتطبيق مصادقة (مثل Google Authenticator أو Microsoft Authenticator)، ثم أدخل الرمز المكوّن من ٦ أرقام." : "أدخل الرمز من تطبيق المصادقة."}
      </p>
      {qr && (
        <div className="mt-5 rounded-2xl bg-white p-4">
          <img src={qr} alt="رمز التسجيل" className="mx-auto size-48" />
          {secret && <div className="mt-2 break-all text-center font-mono text-[11px] text-ink-dim" dir="ltr">{secret}</div>}
        </div>
      )}
      <form onSubmit={verify} className="mt-5 space-y-3">
        <Field label="الرمز" inputMode="numeric" autoComplete="one-time-code" maxLength={6} value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))} dir="ltr" required />
        {err && <Notice>{err}</Notice>}
        <Submit busy={busy || !factorId}>تحقق</Submit>
      </form>
    </div>
  );
}

const tabs = [
  ["stats", "الإحصاءات"],
  ["applications", "طلبات الاعتماد"],
  ["users", "المستخدمون"],
  ["requests", "طلبات الخدمة"],
  ["reports", "البلاغات"],
  ["content", "المحتوى والمصادر"],
  ["audit", "سجل العمليات"],
] as const;

function Panel() {
  const params = useSearchParams();
  const router = useRouter();
  const tab = params.get("tab") ?? "stats";
  return (
    <div>
      <header className="mb-6 flex items-center gap-2">
        <ShieldCheck className="size-6 text-brand" />
        <h1 className="font-display text-3xl font-semibold text-ink">إدارة المنصة</h1>
      </header>
      <nav className="mb-6 flex gap-1 overflow-x-auto border-b border-ink/[0.07]">
        {tabs.map(([id, label]) => (
          <button
            key={id}
            onClick={() => router.replace(`/admin?tab=${id}`, { scroll: false })}
            className={`shrink-0 border-b-2 px-4 py-2.5 text-sm transition ${tab === id ? "border-brand font-semibold text-ink" : "border-transparent text-ink-soft hover:text-ink"}`}
          >
            {label}
          </button>
        ))}
      </nav>
      <div key={tab} className="fade-up">
        {tab === "applications" ? <Applications /> : tab === "users" ? <Users /> : tab === "requests" ? <Requests /> : tab === "reports" ? <Reports /> : tab === "content" ? <Content /> : tab === "audit" ? <Audit /> : <Stats />}
      </div>
    </div>
  );
}

function Stats() {
  const [s, setS] = useState<Record<string, number> | null>(null);
  useEffect(() => {
    supabase().rpc("admin_stats").then(({ data }) => setS((data as Record<string, number>) ?? {}));
  }, []);
  if (!s) return <Spinner />;
  const labels: Record<string, string> = {
    users: "إجمالي الحسابات",
    individuals: "حسابات المستفيدين",
    professionals: "الحسابات المهنية",
    pending: "ملفات بانتظار المراجعة",
    approved: "مختصون معتمدون",
    requests: "طلبات الخدمة",
    open_requests: "طلبات مفتوحة",
    offers: "العروض",
    reports: "بلاغات مفتوحة",
    conversations: "محادثات البحث",
  };
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {Object.entries(s).map(([k, v]) => (
          <div key={k} className="rounded-2xl border border-ink/8 bg-bg-2 p-5">
            <div className="font-display text-3xl font-semibold text-ink">{v}</div>
            <div className="mt-1 text-sm text-ink-soft">{labels[k] ?? k}</div>
          </div>
        ))}
      </div>
      <div className="rounded-2xl border border-dashed border-ink/12 p-5 text-sm text-ink-soft">
        الاشتراكات والمدفوعات وتقارير الاستخدام التفصيلية: <span className="text-brand">قيد التطوير</span>
      </div>
    </div>
  );
}

interface App {
  id: string;
  user_id: string;
  kind: string;
  is_org: boolean;
  display_name: string;
  country: string;
  city: string | null;
  specialties: string[];
  years_experience: number | null;
  qualifications: string | null;
  languages: string[];
  license_number: string | null;
  license_authority: string | null;
  bio: string | null;
  services: string | null;
  status: ApplicationStatus;
  admin_note: string | null;
  submitted_at: string | null;
}

function Applications() {
  const [filter, setFilter] = useState<ApplicationStatus | "all">("pending");
  const [list, setList] = useState<App[] | null>(null);
  const [open, setOpen] = useState<App | null>(null);

  const load = useCallback(async () => {
    let q = supabase().from("provider_applications").select("*").neq("status", "draft").order("submitted_at", { ascending: false });
    if (filter !== "all") q = q.eq("status", filter);
    const { data } = await q;
    setList((data as App[]) ?? []);
  }, [filter]);
  useEffect(() => void load(), [load]);

  if (open) return <AppDetail app={open} back={() => (setOpen(null), void load())} />;
  return (
    <div>
      <div className="mb-4 flex flex-wrap gap-2">
        {(["pending", "needs_info", "approved", "rejected", "suspended", "all"] as const).map((s) => (
          <button key={s} onClick={() => setFilter(s)} className={`rounded-full border px-3.5 py-1.5 text-sm ${filter === s ? "border-brand bg-brand text-ivory" : "border-ink/10 text-ink-soft"}`}>
            {s === "all" ? "الكل" : applicationStatus[s].titleAr}
          </button>
        ))}
      </div>
      {!list ? (
        <Spinner />
      ) : !list.length ? (
        <p className="rounded-2xl bg-ivory px-6 py-10 text-center text-ink-soft">لا ملفات في هذه الحالة.</p>
      ) : (
        <ul className="divide-y divide-ink/[0.06] rounded-2xl border border-ink/8 bg-bg-2">
          {list.map((a) => (
            <li key={a.id}>
              <button onClick={() => setOpen(a)} className="flex w-full flex-wrap items-center gap-3 px-5 py-4 text-start hover:bg-ink/[0.02]">
                <div className="min-w-0 flex-1">
                  <div className="font-medium text-ink">{a.display_name || "بلا اسم"}</div>
                  <div className="text-xs text-ink-dim">
                    {kindAr(a.kind)} · {countryBySlug(a.country)?.nameAr} · أُرسل {date(a.submitted_at)}
                  </div>
                </div>
                <span className="rounded-full bg-ivory px-3 py-1 text-xs text-ink-soft">{applicationStatus[a.status].titleAr}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function AppDetail({ app, back }: { app: App; back: () => void }) {
  const db = supabase();
  const [docs, setDocs] = useState<{ id: string; name: string; url: string | null }[]>([]);
  const [note, setNote] = useState(app.admin_note ?? "");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  useEffect(() => {
    db.from("provider_documents")
      .select("id, name, path")
      .eq("user_id", app.user_id)
      .then(async ({ data }) => {
        const rows = data ?? [];
        const signed = await Promise.all(rows.map((d) => db.storage.from("verification").createSignedUrl(d.path, 600)));
        setDocs(rows.map((d, i) => ({ id: d.id, name: d.name, url: signed[i].data?.signedUrl ?? null })));
      });
  }, [db, app.user_id]);

  async function decide(status: ApplicationStatus) {
    if ((status === "needs_info" || status === "rejected") && !note.trim()) return setMsg("اكتب ملاحظة توضح المطلوب أو السبب.");
    setBusy(true);
    const { data: u } = await db.auth.getUser();
    const { error } = await db
      .from("provider_applications")
      .update({ status, admin_note: note.trim() || null, reviewed_at: new Date().toISOString(), reviewed_by: u.user?.id })
      .eq("id", app.id);
    if (!error) await audit(`application:${status}`, "provider_application", app.id, { note: note.trim() || null });
    setBusy(false);
    if (error) return setMsg("تعذّر الحفظ.");
    back();
  }

  const row = (k: string, v: React.ReactNode) =>
    v ? (
      <div className="grid grid-cols-[140px_1fr] gap-3 border-b border-ink/[0.05] py-2.5 text-sm">
        <span className="text-ink-dim">{k}</span>
        <span className="whitespace-pre-line text-ink">{v}</span>
      </div>
    ) : null;

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
      <div className="rounded-3xl border border-ink/8 bg-bg-2 p-6">
        <button onClick={back} className="mb-4 text-sm text-brand hover:underline">← كل الطلبات</button>
        <h2 className="font-display text-2xl font-semibold text-ink">{app.display_name}</h2>
        <div className="mb-4 text-sm text-mauve">{kindAr(app.kind)}{app.is_org ? " · منشأة" : ""}</div>
        {row("الدولة والمدينة", `${countryBySlug(app.country)?.nameAr ?? app.country}${app.city ? ` · ${app.city}` : ""}`)}
        {row("التخصصات", app.specialties.join("، "))}
        {row("سنوات الخبرة", app.years_experience)}
        {row("اللغات", app.languages.join("، "))}
        {row("رقم الترخيص", app.license_number)}
        {row("جهة الترخيص", app.license_authority)}
        {row("المؤهلات", app.qualifications)}
        {row("النبذة", app.bio)}
        {row("الخدمات", app.services)}
      </div>
      <aside className="space-y-5">
        <div className="rounded-3xl border border-ink/8 bg-bg-2 p-5">
          <h3 className="mb-3 font-semibold text-ink">وثائق التحقق</h3>
          {docs.length ? (
            <ul className="space-y-2">
              {docs.map((d) => (
                <li key={d.id}>
                  <a href={d.url ?? "#"} target="_blank" rel="noreferrer" className="flex items-center gap-2 rounded-xl bg-ivory px-3 py-2 text-sm text-ink hover:text-brand">
                    <FileText className="size-4 shrink-0 text-brand" />
                    <span className="truncate">{d.name}</span>
                  </a>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-ink-dim">لا وثائق مرفوعة.</p>
          )}
          <p className="mt-3 text-[11px] text-ink-dim">الروابط مؤقتة (١٠ دقائق).</p>
        </div>
        <div className="space-y-3 rounded-3xl border border-ink/8 bg-bg-2 p-5">
          <label className="block">
            <span className="mb-1.5 block text-sm font-medium text-ink">ملاحظة للمختص</span>
            <textarea value={note} onChange={(e) => setNote(e.target.value)} rows={3} className="w-full rounded-xl border border-ink/12 bg-bg px-3 py-2 text-sm" />
          </label>
          {msg && <Notice>{msg}</Notice>}
          <button disabled={busy} onClick={() => decide("approved")} className="w-full rounded-xl bg-brand py-2.5 font-semibold text-ivory disabled:opacity-50">اعتماد</button>
          <div className="grid grid-cols-2 gap-2">
            <button disabled={busy} onClick={() => decide("needs_info")} className="rounded-xl border border-ink/10 py-2.5 text-sm text-ink">طلب استكمال</button>
            <button disabled={busy} onClick={() => decide("rejected")} className="rounded-xl border border-red-200 py-2.5 text-sm text-red-700">رفض</button>
          </div>
          {app.status === "approved" && (
            <button disabled={busy} onClick={() => decide("suspended")} className="w-full rounded-xl border border-red-200 py-2.5 text-sm text-red-700">تعليق الحساب المهني</button>
          )}
        </div>
      </aside>
    </div>
  );
}

interface ProfileRow {
  id: string;
  email: string | null;
  full_name: string;
  account_type: string;
  role: string;
  suspended: boolean;
  deletion_requested_at: string | null;
  created_at: string;
}

function Users() {
  const [list, setList] = useState<ProfileRow[] | null>(null);
  const [q, setQ] = useState("");
  const [only, setOnly] = useState<"all" | "individual" | "professional" | "deletion">("all");
  const load = useCallback(async () => {
    const { data } = await supabase().from("profiles").select("id, email, full_name, account_type, role, suspended, deletion_requested_at, created_at").order("created_at", { ascending: false }).limit(500);
    setList((data as ProfileRow[]) ?? []);
  }, []);
  useEffect(() => void load(), [load]);

  async function toggle(p: ProfileRow) {
    if (p.role === "admin") return;
    await supabase().from("profiles").update({ suspended: !p.suspended }).eq("id", p.id);
    await audit(p.suspended ? "user:unsuspend" : "user:suspend", "profile", p.id);
    void load();
  }

  if (!list) return <Spinner />;
  const t = q.trim().toLowerCase();
  const shown = list.filter(
    (p) =>
      (only === "all" || (only === "deletion" ? p.deletion_requested_at : p.account_type === only)) &&
      (!t || p.full_name.toLowerCase().includes(t) || (p.email ?? "").toLowerCase().includes(t)),
  );
  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="ابحث بالاسم أو البريد" className="min-w-0 flex-1 rounded-xl border border-ink/10 bg-bg px-4 py-2 text-sm" />
        {(
          [
            ["all", "الكل"],
            ["individual", "مستفيدون"],
            ["professional", "مهنيون"],
            ["deletion", "طلبات حذف"],
          ] as const
        ).map(([id, l]) => (
          <button key={id} onClick={() => setOnly(id)} className={`rounded-full border px-3.5 py-1.5 text-sm ${only === id ? "border-brand bg-brand text-ivory" : "border-ink/10 text-ink-soft"}`}>
            {l}
          </button>
        ))}
      </div>
      <div className="overflow-x-auto rounded-2xl border border-ink/8 bg-bg-2">
        <table className="w-full min-w-[640px] text-sm">
          <thead className="bg-ivory text-ink-dim">
            <tr>
              <th className="px-4 py-2.5 text-start font-medium">الاسم</th>
              <th className="px-4 py-2.5 text-start font-medium">البريد</th>
              <th className="px-4 py-2.5 text-start font-medium">النوع</th>
              <th className="px-4 py-2.5 text-start font-medium">التسجيل</th>
              <th className="px-4 py-2.5" />
            </tr>
          </thead>
          <tbody className="divide-y divide-ink/[0.05]">
            {shown.map((p) => (
              <tr key={p.id}>
                <td className="px-4 py-3 text-ink">
                  {p.full_name || "—"}
                  {p.role === "admin" && <span className="ms-2 rounded bg-lav/30 px-1.5 text-[11px] text-brand">إدارة</span>}
                  {p.deletion_requested_at && <span className="ms-2 rounded bg-red-50 px-1.5 text-[11px] text-red-700">طلب حذف</span>}
                </td>
                <td className="px-4 py-3 text-ink-soft" dir="ltr">{p.email}</td>
                <td className="px-4 py-3 text-ink-soft">{p.account_type === "professional" ? "مهني" : "مستفيد"}</td>
                <td className="px-4 py-3 text-ink-dim">{date(p.created_at)}</td>
                <td className="px-4 py-3 text-end">
                  {p.role !== "admin" && (
                    <button onClick={() => toggle(p)} className={`text-xs ${p.suspended ? "text-brand" : "text-red-700"} hover:underline`}>
                      {p.suspended ? "إلغاء التعليق" : "تعليق"}
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-3 text-xs text-ink-dim">تُنفَّذ طلبات حذف الحساب يدوياً حالياً بعد التحقق، والأتمتة قيد التطوير.</p>
    </div>
  );
}

function Requests() {
  const [list, setList] = useState<{ id: string; kind: string; country: string; status: string; offers: number; created_at: string }[] | null>(null);
  useEffect(() => {
    supabase().rpc("admin_requests_overview").then(({ data }) => setList(data ?? []));
  }, []);
  if (!list) return <Spinner />;
  return (
    <div>
      <Notice tone="info">تعرض الإدارة حالة الطلبات فقط، دون وصفها أو مرفقاتها، حفاظاً على خصوصية المستخدمين.</Notice>
      <div className="mt-4 overflow-x-auto rounded-2xl border border-ink/8 bg-bg-2">
        <table className="w-full min-w-[560px] text-sm">
          <thead className="bg-ivory text-ink-dim">
            <tr>
              {["الخدمة", "الدولة", "الحالة", "العروض", "التاريخ"].map((h) => (
                <th key={h} className="px-4 py-2.5 text-start font-medium">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-ink/[0.05]">
            {list.map((r) => (
              <tr key={r.id}>
                <td className="px-4 py-3 text-ink">{services.find((s) => s.kind === r.kind)?.titleAr ?? kindAr(r.kind)}</td>
                <td className="px-4 py-3 text-ink-soft">{countryBySlug(r.country)?.nameAr}</td>
                <td className="px-4 py-3 text-ink-soft">{requestStatus[r.status]}</td>
                <td className="px-4 py-3 text-ink-soft">{r.offers}</td>
                <td className="px-4 py-3 text-ink-dim">{date(r.created_at)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {!list.length && <p className="p-6 text-center text-ink-dim">لا طلبات بعد.</p>}
      </div>
    </div>
  );
}

function Reports() {
  const [list, setList] = useState<{ id: string; target_type: string; target_id: string; reason: string; status: string; created_at: string }[] | null>(null);
  const load = useCallback(async () => {
    const { data } = await supabase().from("reports").select("*").order("created_at", { ascending: false });
    setList(data ?? []);
  }, []);
  useEffect(() => void load(), [load]);
  async function set(id: string, status: "resolved" | "dismissed") {
    await supabase().from("reports").update({ status }).eq("id", id);
    await audit(`report:${status}`, "report", id);
    void load();
  }
  if (!list) return <Spinner />;
  if (!list.length) return <p className="rounded-2xl bg-ivory px-6 py-10 text-center text-ink-soft">لا بلاغات.</p>;
  return (
    <ul className="space-y-3">
      {list.map((r) => (
        <li key={r.id} className="rounded-2xl border border-ink/8 bg-bg-2 p-5">
          <div className="text-xs text-ink-dim">
            {r.target_type === "provider" ? (
              <a href={`/specialists/${r.target_id}`} className="text-brand hover:underline">ملف مختص</a>
            ) : (
              r.target_type
            )}{" "}
            · {date(r.created_at)} · {r.status === "open" ? "مفتوح" : r.status === "resolved" ? "عولج" : "مستبعد"}
          </div>
          <p className="mt-1 text-ink">{r.reason}</p>
          {r.status === "open" && (
            <div className="mt-3 flex gap-2">
              <button onClick={() => set(r.id, "resolved")} className="rounded-lg bg-brand px-3 py-1.5 text-sm text-ivory">عولج</button>
              <button onClick={() => set(r.id, "dismissed")} className="rounded-lg border border-ink/10 px-3 py-1.5 text-sm text-ink-soft">استبعاد</button>
            </div>
          )}
        </li>
      ))}
    </ul>
  );
}

function Content() {
  return (
    <div className="space-y-6">
      <Notice tone="info">إدارة المحتوى من اللوحة (إضافة وتعديل) قيد التطوير. حالياً تُحدَّث النصوص والمصادر عبر فريق التطوير.</Notice>
      <section>
        <h2 className="mb-2 font-semibold text-ink">الدول</h2>
        <div className="flex flex-wrap gap-2">
          {countries.map((c) => (
            <span key={c.slug} className="rounded-full border border-ink/10 px-3 py-1 text-sm text-ink-soft">{c.nameAr}</span>
          ))}
        </div>
      </section>
      <section>
        <h2 className="mb-2 font-semibold text-ink">الخدمات والتخصصات</h2>
        <div className="grid gap-3 md:grid-cols-2">
          {providerKinds.map((k) => (
            <div key={k.kind} className="rounded-2xl border border-ink/8 bg-bg-2 p-4 text-sm text-ink">{k.titleAr}</div>
          ))}
        </div>
      </section>
      <section>
        <h2 className="mb-2 font-semibold text-ink">مصادر المكتبة</h2>
        <ul className="divide-y divide-ink/[0.06] rounded-2xl border border-ink/8 bg-bg-2">
          {legalSources.map((s) => (
            <li key={s.id} className="flex flex-wrap items-center gap-2 px-5 py-3 text-sm">
              <span className="flex-1 text-ink">{s.nameAr}</span>
              <span className="rounded-full bg-ivory px-2.5 py-0.5 text-xs text-ink-soft">{sourceTypeLabel[s.type]}</span>
              <span className="text-xs text-ink-dim">آخر تحقق: {s.verifiedAt}</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

function Audit() {
  const [list, setList] = useState<{ id: number; action: string; target_type: string; target_id: string; detail: Record<string, unknown>; created_at: string }[] | null>(null);
  useEffect(() => {
    supabase().from("admin_audit").select("*").order("created_at", { ascending: false }).limit(200).then(({ data }) => setList(data ?? []));
  }, []);
  if (!list) return <Spinner />;
  if (!list.length) return <p className="rounded-2xl bg-ivory px-6 py-10 text-center text-ink-soft">لا عمليات مسجّلة.</p>;
  return (
    <ul className="divide-y divide-ink/[0.06] rounded-2xl border border-ink/8 bg-bg-2 text-sm">
      {list.map((a) => (
        <li key={a.id} className="flex flex-wrap gap-3 px-5 py-3">
          <span className="w-36 text-ink-dim">{date(a.created_at)}</span>
          <span className="font-mono text-xs text-ink" dir="ltr">{a.action}</span>
          <span className="text-ink-soft">{a.target_type}</span>
          {typeof a.detail?.note === "string" && <span className="text-ink-soft">«{a.detail.note}»</span>}
        </li>
      ))}
    </ul>
  );
}
