"use client";

import { BadgeCheck, Clock, FileText, Lock, Upload, X } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  applicationStatus,
  cities,
  countries,
  countryBySlug,
  LANGUAGES,
  providerKinds,
  providerSpecialties,
  requestStatus,

  type ProviderKind,
} from "@mawil/shared";
import RequireAuth from "@/components/auth/RequireAuth";
import { useAuth, type Application } from "@/components/auth/AuthProvider";
import { Field, Notice, Submit, TextArea } from "@/components/auth/ui";
import { supabase } from "@/lib/supabase/client";

interface Req {
  id: string;
  kind: ProviderKind;
  country: string;
  city: string | null;
  scope: string | null;
  specialties: string[];
  title: string;
  description: string;
  status: string;
  target_provider: string | null;
  created_at: string;
  user_id: string;
}
interface Offer {
  id: string;
  request_id: string;
  offer_type: string;
  price: number | null;
  currency: string | null;
  status: string;
  created_at: string;
  service_requests: Pick<Req, "title" | "status" | "country" | "user_id"> | null;
}

const date = (t: string) => new Date(t).toLocaleDateString("ar-SA-u-ca-gregory", { day: "numeric", month: "short", year: "numeric" });

export default function ProDashboard() {
  return (
    <RequireAuth title="سجّل دخولك إلى لوحة العمل" body="لوحة العمل خاصة بالمختصين المسجّلين في موئل.">
      <Inner />
    </RequireAuth>
  );
}

function Inner() {
  const { profile, application, user } = useAuth();
  const params = useSearchParams();
  const router = useRouter();
  const approved = application?.status === "approved";
  const kind = (application?.kind ?? (user?.user_metadata?.provider_kind as ProviderKind | undefined) ?? "lawyer") as ProviderKind;
  const isArb = kind === "arbitrator";

  const tabs = [
    { id: "overview", label: "نظرة عامة" },
    { id: "profile", label: "الملف المهني" },
    { id: "incoming", label: isArb ? "طلبات الترشيح" : "طلبات مطابقة", locked: !approved },
    { id: "offers", label: isArb ? "ردودي على الترشيحات" : "عروضي", locked: !approved },
    { id: "work", label: "الأعمال والعملاء", locked: !approved },
  ];
  const tab = params.get("tab") ?? (application && application.status !== "draft" ? "overview" : "profile");
  const go = (t: string) => router.replace(`/pro?tab=${t}`, { scroll: false });

  if (profile && profile.account_type !== "professional") {
    return (
      <div className="mx-auto max-w-md py-16 text-center">
        <h1 className="font-display text-2xl font-semibold text-ink">لوحة العمل للمختصين</h1>
        <p className="mt-2 leading-7 text-ink-soft">حسابك حساب مستفيد. لتقديم خدماتك في موئل، أنشئ حساباً مهنياً ببريد آخر.</p>
        <Link href="/workspace" className="mt-6 inline-block rounded-xl bg-brand px-5 py-2.5 font-semibold text-ivory">
          إلى مساحتي
        </Link>
      </div>
    );
  }

  return (
    <div>
      <header className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="text-sm text-mauve">{providerKinds.find((k) => k.kind === kind)?.titleAr}</div>
          <h1 className="font-display text-3xl font-semibold text-ink">لوحة العمل</h1>
        </div>
        {application && <StatusPill status={application.status} />}
      </header>
      <nav className="mb-6 flex gap-1 overflow-x-auto border-b border-ink/[0.07]">
        {tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => go(t.id)}
            className={`flex shrink-0 items-center gap-1.5 border-b-2 px-4 py-2.5 text-sm transition ${
              tab === t.id ? "border-brand font-semibold text-ink" : "border-transparent text-ink-soft hover:text-ink"
            }`}
          >
            {t.locked && <Lock className="size-3 text-ink-dim" />}
            {t.label}
          </button>
        ))}
        <Link href="/messages" className="shrink-0 px-4 py-2.5 text-sm text-ink-soft hover:text-ink">
          المراسلات
        </Link>
      </nav>
      <div key={tab} className="fade-up">
        {tab === "profile" ? (
          <ProfileForm kind={kind} />
        ) : !approved && tab !== "overview" ? (
          <Locked />
        ) : tab === "incoming" ? (
          <Incoming isArb={isArb} />
        ) : tab === "offers" ? (
          <MyOffers />
        ) : tab === "work" ? (
          <Work />
        ) : (
          <Overview go={go} isArb={isArb} />
        )}
      </div>
    </div>
  );
}

function StatusPill({ status }: { status: Application["status"] }) {
  const s = applicationStatus[status];
  const c = { neutral: "bg-ink/5 text-ink-soft", wait: "bg-amber-50 text-amber-800", warn: "bg-orange-50 text-orange-800", ok: "bg-emerald-50 text-emerald-800", bad: "bg-red-50 text-red-800" }[s.tone];
  return <span className={`rounded-full px-3 py-1 text-sm font-medium ${c}`}>{s.titleAr}</span>;
}

function Locked() {
  return (
    <div className="rounded-3xl bg-ivory px-6 py-14 text-center">
      <Lock className="mx-auto size-6 text-ink-dim" />
      <p className="mt-3 text-ink-soft">يُفتح هذا القسم بعد اعتماد ملفك المهني.</p>
    </div>
  );
}

function Overview({ go, isArb }: { go: (t: string) => void; isArb: boolean }) {
  const { application } = useAuth();
  const [stats, setStats] = useState<{ incoming: number; sent: number; active: number; done: number } | null>(null);

  useEffect(() => {
    if (application?.status !== "approved") return;
    const db = supabase();
    Promise.all([
      db.from("service_requests").select("id", { count: "exact", head: true }).eq("status", "open"),
      db.from("offers").select("status, service_requests(status)"),
    ]).then(([r, o]) => {
      const offers = (o.data ?? []) as unknown as { status: string; service_requests: { status: string } | null }[];
      setStats({
        incoming: r.count ?? 0,
        sent: offers.filter((x) => x.status === "sent").length,
        active: offers.filter((x) => x.status === "accepted" && x.service_requests?.status === "in_progress").length,
        done: offers.filter((x) => x.status === "accepted" && x.service_requests?.status === "completed").length,
      });
    });
  }, [application?.status]);

  if (!application || application.status === "draft") {
    return (
      <Card>
        <h2 className="font-display text-xl font-semibold text-ink">أكمل ملفك المهني</h2>
        <p className="mt-2 leading-7 text-ink-soft">أدخل بياناتك وارفع وثائق الترخيص، ثم أرسل الملف للمراجعة. لا تظهر في دليل المختصين قبل الاعتماد.</p>
        <button onClick={() => go("profile")} className="mt-5 rounded-xl bg-brand px-5 py-2.5 font-semibold text-ivory">
          أكمل الملف
        </button>
      </Card>
    );
  }

  const s = application.status;
  return (
    <div className="space-y-5">
      {s !== "approved" && (
        <Card>
          <div className="flex items-start gap-3">
            <Clock className="mt-1 size-5 shrink-0 text-mauve" />
            <div>
              <h2 className="font-semibold text-ink">
                {s === "pending" && "ملفك قيد المراجعة"}
                {s === "needs_info" && "نحتاج منك استكمال بعض البيانات"}
                {s === "rejected" && "لم يُعتمد الملف"}
                {s === "suspended" && "الحساب المهني معلّق"}
              </h2>
              <p className="mt-1 text-sm leading-7 text-ink-soft">
                {s === "pending" && "يراجع فريق موئل بياناتك ووثائقك، وستصلك رسالة عند صدور القرار."}
                {s === "needs_info" && "عدّل ملفك بحسب الملاحظة ثم أعد إرساله."}
                {s === "rejected" && "يمكنك تعديل الملف وإعادة إرساله."}
                {s === "suspended" && "تواصل مع فريق موئل لمعرفة السبب."}
              </p>
              {application.admin_note && <div className="mt-3 rounded-xl bg-ivory px-4 py-3 text-sm text-ink">ملاحظة المراجعة: {application.admin_note}</div>}
            </div>
          </div>
        </Card>
      )}
      {s === "approved" && (
        <>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
            <Stat label={isArb ? "ترشيحات جديدة" : "طلبات مطابقة"} value={stats?.incoming} onClick={() => go("incoming")} />
            <Stat label={isArb ? "ردود بانتظار القرار" : "عروض بانتظار القرار"} value={stats?.sent} onClick={() => go("offers")} />
            <Stat label="قيد التنفيذ" value={stats?.active} onClick={() => go("work")} />
            <Stat label="مكتملة" value={stats?.done} onClick={() => go("work")} />
          </div>
          <Card>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-ink">
                <BadgeCheck className="size-5 text-brand" />
                ملفك منشور في دليل المختصين
              </div>
              <Link href={`/specialists/${application.id}`} className="text-sm text-brand hover:underline">
                معاينة ملفي العام
              </Link>
            </div>
          </Card>
        </>
      )}
      <div className="grid gap-3 md:grid-cols-2">
        <Soon title="مشاركة المستندات الآمنة" body="مساحة مستندات مشتركة مع العميل لكل عمل." />
        <Soon title="الاشتراك المهني" body="باقات للمختصين بمزايا إضافية." />
      </div>
    </div>
  );
}

function Card({ children }: { children: React.ReactNode }) {
  return <div className="rounded-3xl border border-ink/8 bg-bg-2 p-6">{children}</div>;
}
function Stat({ label, value, onClick }: { label: string; value?: number; onClick: () => void }) {
  return (
    <button onClick={onClick} className="rounded-2xl border border-ink/8 bg-bg-2 p-5 text-start transition hover:border-brand/30">
      <div className="font-display text-3xl font-semibold text-ink">{value ?? "·"}</div>
      <div className="mt-1 text-sm text-ink-soft">{label}</div>
    </button>
  );
}
function Soon({ title, body }: { title: string; body: string }) {
  return (
    <div className="rounded-2xl border border-dashed border-ink/12 p-5">
      <div className="flex items-center justify-between">
        <span className="font-semibold text-ink">{title}</span>
        <span className="rounded-full bg-lav/25 px-2 py-0.5 text-[11px] text-brand">قيد التطوير</span>
      </div>
      <p className="mt-1 text-sm text-ink-soft">{body}</p>
    </div>
  );
}

/* ───────── الملف المهني ───────── */

interface Doc {
  id: string;
  name: string;
  path: string;
}

function ProfileForm({ kind: initialKind }: { kind: ProviderKind }) {
  const { user, profile, application, refresh } = useAuth();
  const db = supabase();
  const a = application as (Application & Record<string, unknown>) | null;
  const [f, setF] = useState({
    kind: (a?.kind ?? initialKind) as ProviderKind,
    is_org: Boolean(a?.is_org),
    display_name: (a?.display_name as string) || profile?.full_name || "",
    country: (a?.country as string) ?? "sa",
    city: (a?.city as string) ?? "",
    specialties: (a?.specialties as string[]) ?? [],
    years_experience: a?.years_experience != null ? String(a.years_experience) : "",
    qualifications: (a?.qualifications as string) ?? "",
    languages: (a?.languages as string[]) ?? ["العربية"],
    license_number: (a?.license_number as string) ?? "",
    license_authority: (a?.license_authority as string) ?? "",
    bio: (a?.bio as string) ?? "",
    services: (a?.services as string) ?? "",
  });
  const [avatar, setAvatar] = useState<string | null>((a?.avatar_path as string) ?? null);
  const [docs, setDocs] = useState<Doc[]>([]);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ tone: "ok" | "error"; text: string } | null>(null);
  const status = application?.status ?? "draft";
  const editable = status !== "pending" && status !== "suspended";
  const meta = providerKinds.find((k) => k.kind === f.kind)!;
  const set = <K extends keyof typeof f>(k: K, v: (typeof f)[K]) => setF((x) => ({ ...x, [k]: v }));
  const toggle = (k: "specialties" | "languages", v: string) => set(k, f[k].includes(v) ? f[k].filter((x) => x !== v) : [...f[k], v]);

  const loadDocs = useCallback(async () => {
    const { data } = await db.from("provider_documents").select("id, name, path").order("created_at");
    setDocs((data as Doc[]) ?? []);
  }, [db]);
  useEffect(() => void loadDocs(), [loadDocs]);

  async function save(submit: boolean) {
    setMsg(null);
    if (submit) {
      if (!f.display_name.trim() || !f.specialties.length || !f.license_number.trim() || !f.license_authority.trim()) {
        return setMsg({ tone: "error", text: "أكمل الاسم والتخصصات ورقم الترخيص وجهته قبل الإرسال." });
      }
      if (!docs.length) return setMsg({ tone: "error", text: "ارفع وثيقة واحدة على الأقل للتحقق من الترخيص." });
    }
    setBusy(true);
    const row = {
      ...f,
      user_id: user!.id,
      city: f.city || null,
      years_experience: f.years_experience ? Number(f.years_experience) : null,
      avatar_path: avatar,
      ...(submit ? { status: "pending" } : {}),
    };
    const { error } = application
      ? await db.from("provider_applications").update(row).eq("id", application.id)
      : await db.from("provider_applications").insert(row);
    setBusy(false);
    if (error) return setMsg({ tone: "error", text: "تعذّر الحفظ. حاول مرة أخرى." });
    await refresh();
    setMsg({ tone: "ok", text: submit ? "أُرسل ملفك للمراجعة. سنبلغك بالنتيجة." : "حُفظت المسودة." });
  }

  async function uploadDoc(file: File) {
    if (file.size > 10 * 1024 * 1024) return setMsg({ tone: "error", text: "الحد الأقصى للملف ١٠ ميغابايت." });
    const path = `${user!.id}/${Date.now()}-${file.name.replace(/[^\w.\-]+/g, "_")}`;
    const up = await db.storage.from("verification").upload(path, file);
    if (up.error) return setMsg({ tone: "error", text: "تعذّر رفع الملف." });
    await db.from("provider_documents").insert({ user_id: user!.id, path, name: file.name });
    void loadDocs();
  }
  async function removeDoc(d: Doc) {
    await db.storage.from("verification").remove([d.path]);
    await db.from("provider_documents").delete().eq("id", d.id);
    void loadDocs();
  }
  async function uploadAvatar(file: File) {
    if (!file.type.startsWith("image/") || file.size > 3 * 1024 * 1024) return setMsg({ tone: "error", text: "الصورة يجب أن تكون أقل من ٣ ميغابايت." });
    const path = `${user!.id}/avatar-${Date.now()}`;
    const up = await db.storage.from("avatars").upload(path, file, { upsert: true });
    if (!up.error) setAvatar(path);
  }
  const avatarSrc = useMemo(() => (avatar ? db.storage.from("avatars").getPublicUrl(avatar).data.publicUrl : null), [avatar, db]);

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        void save(true);
      }}
      className="grid gap-6 lg:grid-cols-[1fr_300px]"
    >
      <fieldset disabled={!editable || busy} className="space-y-6">
        {!editable && <Notice tone="info">{status === "pending" ? "ملفك قيد المراجعة، ولا يمكن تعديله الآن." : "الحساب المهني معلّق."}</Notice>}
        {application?.admin_note && status === "needs_info" && <Notice tone="info">ملاحظة المراجعة: {application.admin_note}</Notice>}

        <Card>
          <h2 className="mb-4 font-semibold text-ink">الهوية المهنية</h2>
          <div className="mb-4 grid grid-cols-2 gap-2 md:grid-cols-4">
            {providerKinds.map((k) => (
              <button type="button" key={k.kind} onClick={() => set("kind", k.kind)} className={chip(f.kind === k.kind, true)} disabled={Boolean(application && status !== "draft")}>
                {k.titleAr.split(" أو ")[0]}
              </button>
            ))}
          </div>
          <div className="mb-4 flex gap-2">
            <button type="button" onClick={() => set("is_org", false)} className={chip(!f.is_org)}>فرد</button>
            <button type="button" onClick={() => set("is_org", true)} className={chip(f.is_org)}>{meta.orgAr}</button>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <Field label={f.is_org ? "اسم المنشأة" : "الاسم المهني"} value={f.display_name} onChange={(e) => set("display_name", e.target.value)} required />
            <Field label="سنوات الخبرة" type="number" min={0} max={70} value={f.years_experience} onChange={(e) => set("years_experience", e.target.value)} />
            <label className="block">
              <span className="mb-1.5 block text-sm font-medium text-ink">الدولة</span>
              <select value={f.country} onChange={(e) => setF((x) => ({ ...x, country: e.target.value, city: "" }))} className={select}>
                {countries.map((c) => (
                  <option key={c.slug} value={c.slug}>{c.nameAr}</option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="mb-1.5 block text-sm font-medium text-ink">المدينة (اختياري)</span>
              <select value={f.city} onChange={(e) => set("city", e.target.value)} className={select}>
                <option value="">جميع المدن</option>
                {(cities[f.country] ?? []).map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </label>
          </div>
        </Card>

        <Card>
          <h2 className="mb-1 font-semibold text-ink">{f.kind === "arbitrator" ? "مجالات النزاع" : "التخصصات"}</h2>
          <p className="mb-3 text-xs text-ink-dim">اختر ما يناسب، ويمكن اختيار أكثر من واحد.</p>
          <div className="flex flex-wrap gap-2">
            {providerSpecialties[f.kind].map((s) => (
              <button type="button" key={s} onClick={() => toggle("specialties", s)} className={chip(f.specialties.includes(s))}>{s}</button>
            ))}
          </div>
          <h2 className="mt-6 mb-3 font-semibold text-ink">اللغات</h2>
          <div className="flex flex-wrap gap-2">
            {LANGUAGES.map((s) => (
              <button type="button" key={s} onClick={() => toggle("languages", s)} className={chip(f.languages.includes(s))}>{s}</button>
            ))}
          </div>
        </Card>

        <Card>
          <h2 className="mb-4 font-semibold text-ink">الترخيص والمؤهلات</h2>
          <div className="grid gap-4 md:grid-cols-2">
            <Field label={meta.licenseAr} value={f.license_number} onChange={(e) => set("license_number", e.target.value)} hint="لا يظهر للعامة، ويُستخدم للتحقق فقط" />
            <Field label="جهة الترخيص" value={f.license_authority} onChange={(e) => set("license_authority", e.target.value)} placeholder="مثال: وزارة العدل" />
          </div>
          <div className="mt-4 space-y-4">
            <TextArea label="المؤهلات" rows={3} value={f.qualifications} onChange={(e) => set("qualifications", e.target.value)} placeholder="الشهادات والعضويات المهنية" />
            <TextArea label="نبذة تعريفية" rows={4} value={f.bio} onChange={(e) => set("bio", e.target.value)} maxLength={1500} />
            <TextArea label="الخدمات التي تقدمها" rows={3} value={f.services} onChange={(e) => set("services", e.target.value)} placeholder="سطر لكل خدمة" />
          </div>
        </Card>
      </fieldset>

      <aside className="space-y-5">
        <Card>
          <h2 className="mb-3 font-semibold text-ink">{f.is_org ? "الشعار" : "الصورة"}</h2>
          <div className="flex items-center gap-4">
            <div className="flex size-16 items-center justify-center overflow-hidden rounded-2xl bg-ivory text-xl font-semibold text-brand">
              {avatarSrc ? <img src={avatarSrc} alt="" className="size-full object-cover" /> : f.display_name.charAt(0) || "؟"}
            </div>
            {editable && (
              <label className="cursor-pointer text-sm text-brand hover:underline">
                رفع صورة
                <input type="file" accept="image/*" className="sr-only" onChange={(e) => e.target.files?.[0] && uploadAvatar(e.target.files[0])} />
              </label>
            )}
          </div>
        </Card>
        <Card>
          <h2 className="font-semibold text-ink">وثائق التحقق</h2>
          <p className="mt-1 mb-3 text-xs leading-5 text-ink-dim">الترخيص والهوية المهنية. تطّلع عليها الإدارة فقط ولا تظهر في ملفك العام.</p>
          <ul className="space-y-2">
            {docs.map((d) => (
              <li key={d.id} className="flex items-center gap-2 rounded-xl bg-ivory px-3 py-2 text-sm">
                <FileText className="size-4 shrink-0 text-brand" />
                <span className="min-w-0 flex-1 truncate">{d.name}</span>
                {editable && (
                  <button type="button" onClick={() => removeDoc(d)} aria-label="حذف" className="text-ink-dim hover:text-ink">
                    <X className="size-4" />
                  </button>
                )}
              </li>
            ))}
          </ul>
          {editable && (
            <label className="mt-3 flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-ink/15 py-3 text-sm text-ink-soft hover:border-brand/40 hover:text-brand">
              <Upload className="size-4" />
              رفع وثيقة
              <input type="file" accept=".pdf,image/*" className="sr-only" onChange={(e) => e.target.files?.[0] && uploadDoc(e.target.files[0])} />
            </label>
          )}
        </Card>
        {msg && <Notice tone={msg.tone}>{msg.text}</Notice>}
        {editable && (
          <div className="space-y-2">
            <Submit busy={busy}>{status === "approved" ? "حفظ التعديلات" : "إرسال للمراجعة"}</Submit>
            {status !== "approved" && (
              <button type="button" onClick={() => save(false)} disabled={busy} className="w-full rounded-xl border border-ink/10 py-3 text-sm text-ink-soft hover:text-ink">
                حفظ كمسودة
              </button>
            )}
          </div>
        )}
      </aside>
    </form>
  );
}

const select = "w-full rounded-xl border border-ink/12 bg-bg px-4 py-3 text-ink focus:border-brand/50 focus:outline-none";
const chip = (on: boolean, block = false) =>
  `${block ? "py-2.5" : "py-1.5"} rounded-full border px-4 text-sm transition active:scale-95 disabled:opacity-60 ${
    on ? "border-brand bg-brand text-ivory" : "border-ink/10 bg-bg-2 text-ink-soft hover:border-brand/30"
  }`;

/* ───────── الطلبات والعروض ───────── */

function Incoming({ isArb }: { isArb: boolean }) {
  const [list, setList] = useState<Req[] | null>(null);
  useEffect(() => {
    const db = supabase();
    Promise.all([db.from("service_requests").select("*").eq("status", "open").order("created_at", { ascending: false }), db.from("offers").select("request_id")]).then(
      ([r, o]) => {
        const done = new Set((o.data ?? []).map((x) => x.request_id));
        setList(((r.data as Req[]) ?? []).filter((x) => !done.has(x.id)));
      },
    );
  }, []);
  if (!list) return <div className="shimmer h-40 rounded-3xl bg-ivory" />;
  if (!list.length) return <Empty text={isArb ? "لا ترشيحات جديدة الآن." : "لا طلبات جديدة تطابق تخصصك الآن. سنبلغك عند وصول طلب."} />;
  return (
    <div className="space-y-3">
      {isArb && <Notice tone="info">قبل قبول أي ترشيح، تحقق من عدم وجود تعارض مصالح مع أطراف النزاع، وأفصح عن أي ظرف قد يثير شكاً في حيادك.</Notice>}
      {list.map((r) => (
        <Link key={r.id} href={`/requests/${r.id}`} className="block rounded-2xl border border-ink/8 bg-bg-2 p-5 transition hover:border-brand/30">
          <div className="flex flex-wrap items-center gap-2 text-xs text-ink-dim">
            <span>{countryBySlug(r.country)?.nameAr}{r.city ? ` · ${r.city}` : ""}</span>
            <span>·</span>
            <span>{date(r.created_at)}</span>
            {r.target_provider && <span className="rounded-full bg-lav/25 px-2 py-0.5 text-brand">موجّه إليك</span>}
          </div>
          <div className="mt-1.5 font-semibold text-ink">{r.title}</div>
          <p className="mt-1 line-clamp-2 text-sm leading-6 text-ink-soft">{r.description}</p>
          {r.specialties.length > 0 && (
            <div className="mt-2 flex flex-wrap gap-1.5">
              {r.specialties.map((s) => (
                <span key={s} className="rounded-full bg-ivory px-2.5 py-0.5 text-xs text-ink-soft">{s}</span>
              ))}
            </div>
          )}
        </Link>
      ))}
    </div>
  );
}

function useMyOffers() {
  const [list, setList] = useState<Offer[] | null>(null);
  useEffect(() => {
    supabase()
      .from("offers")
      .select("id, request_id, offer_type, price, currency, status, created_at, service_requests(title, status, country, user_id)")
      .order("created_at", { ascending: false })
      .then(({ data }) => setList((data as unknown as Offer[]) ?? []));
  }, []);
  return list;
}

const offerStatus: Record<string, string> = { sent: "بانتظار قرار العميل", accepted: "مقبول", declined: "لم يُقبل", withdrawn: "مسحوب" };

function MyOffers() {
  const list = useMyOffers();
  if (!list) return <div className="shimmer h-40 rounded-3xl bg-ivory" />;
  if (!list.length) return <Empty text="لم ترسل عروضاً بعد." />;
  return (
    <ul className="divide-y divide-ink/[0.06] rounded-2xl border border-ink/8 bg-bg-2">
      {list.map((o) => (
        <li key={o.id}>
          <Link href={`/requests/${o.request_id}`} className="flex flex-wrap items-center gap-3 px-5 py-4 hover:bg-ink/[0.02]">
            <div className="min-w-0 flex-1">
              <div className="truncate font-medium text-ink">{o.service_requests?.title ?? "طلب"}</div>
              <div className="text-xs text-ink-dim">{date(o.created_at)}{o.price != null ? ` · ${o.price} ${o.currency ?? ""}` : ""}</div>
            </div>
            <span className="rounded-full bg-ivory px-3 py-1 text-xs text-ink-soft">{offerStatus[o.status] ?? o.status}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

function Work() {
  const list = useMyOffers();
  if (!list) return <div className="shimmer h-40 rounded-3xl bg-ivory" />;
  const acc = list.filter((o) => o.status === "accepted");
  const active = acc.filter((o) => o.service_requests?.status === "in_progress");
  const done = acc.filter((o) => o.service_requests?.status === "completed");
  const clients = new Set(acc.map((o) => o.service_requests?.user_id)).size;
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-3 gap-3">
        <Stat label="قيد التنفيذ" value={active.length} onClick={() => {}} />
        <Stat label="مكتملة" value={done.length} onClick={() => {}} />
        <Stat label="العملاء" value={clients} onClick={() => {}} />
      </div>
      {[
        ["قيد التنفيذ", active],
        ["مكتملة", done],
      ].map(([t, l]) => (
        <section key={t as string}>
          <h2 className="mb-2 font-semibold text-ink">{t as string}</h2>
          {(l as Offer[]).length ? (
            <ul className="divide-y divide-ink/[0.06] rounded-2xl border border-ink/8 bg-bg-2">
              {(l as Offer[]).map((o) => (
                <li key={o.id}>
                  <Link href={`/requests/${o.request_id}`} className="flex items-center justify-between px-5 py-4 hover:bg-ink/[0.02]">
                    <span className="truncate text-ink">{o.service_requests?.title}</span>
                    <span className="text-xs text-ink-dim">{requestStatus[o.service_requests?.status ?? ""]}</span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-ink-dim">لا شيء هنا بعد.</p>
          )}
        </section>
      ))}
    </div>
  );
}

function Empty({ text }: { text: string }) {
  return <div className="rounded-3xl bg-ivory px-6 py-14 text-center text-ink-soft">{text}</div>;
}
