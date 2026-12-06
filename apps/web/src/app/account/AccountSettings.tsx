"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { countries } from "@mawil/shared";
import RequireAuth from "@/components/auth/RequireAuth";
import { useAuth } from "@/components/auth/AuthProvider";
import { NewPasswordForm } from "@/components/auth/PasswordForms";
import { Field, Notice, Submit } from "@/components/auth/ui";
import { supabase } from "@/lib/supabase/client";
import { PersonalizeFlow } from "@/components/Personalize";

const sections = [
  { id: "profile", label: "البيانات الشخصية" },
  { id: "usage", label: "التخصيص" },
  { id: "security", label: "كلمة المرور" },
  { id: "privacy", label: "الخصوصية والبيانات" },
] as const;

export default function AccountSettings() {
  return (
    <RequireAuth>
      <Inner />
    </RequireAuth>
  );
}

function Inner() {
  const [tab, setTab] = useState<(typeof sections)[number]["id"]>("profile");
  useEffect(() => {
    const t = new URLSearchParams(window.location.search).get("tab");
    const hit = sections.find((s) => s.id === t);
    if (hit) setTab(hit.id);
  }, []);
  return (
    <div className="mt-6 gap-8 md:grid md:grid-cols-[200px_1fr]">
      <nav className="mb-6 flex gap-1 overflow-x-auto md:mb-0 md:flex-col">
        {sections.map((s) => (
          <button
            key={s.id}
            onClick={() => setTab(s.id)}
            className={`shrink-0 rounded-xl px-4 py-2.5 text-start text-sm transition ${
              tab === s.id ? "bg-brand text-ivory" : "text-ink-soft hover:bg-ink/[0.04] hover:text-ink"
            }`}
          >
            {s.label}
          </button>
        ))}
      </nav>
      <div key={tab} className="fade-up">
        {tab === "profile" && <ProfileForm />}
        {tab === "usage" && <PersonalizeFlow embedded />}
        {tab === "security" && <NewPasswordForm after="stay" />}
        {tab === "privacy" && <Privacy />}
      </div>
    </div>
  );
}

function ProfileForm() {
  const { user, profile, refresh } = useAuth();
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  return (
    <form
      className="max-w-md space-y-4"
      onSubmit={async (e) => {
        e.preventDefault();
        const f = new FormData(e.currentTarget);
        setBusy(true);
        await supabase()
          .from("profiles")
          .update({ full_name: String(f.get("name")).trim(), country: String(f.get("country")) })
          .eq("id", user!.id);
        await refresh();
        setBusy(false);
        setDone(true);
      }}
    >
      <Field name="name" label="الاسم الكامل" defaultValue={profile?.full_name} required />
      <Field label="البريد الإلكتروني" value={user?.email ?? ""} disabled dir="ltr" readOnly />
      <label className="block">
        <span className="mb-1.5 block text-sm font-medium text-ink">الدولة</span>
        <select
          name="country"
          defaultValue={profile?.country ?? "sa"}
          className="w-full rounded-xl border border-ink/12 bg-bg px-4 py-3 text-ink focus:border-brand/50 focus:outline-none"
        >
          {countries.map((c) => (
            <option key={c.slug} value={c.slug}>
              {c.nameAr}
            </option>
          ))}
        </select>
      </label>
      <div className="text-sm text-ink-dim">
        نوع الحساب: {profile?.account_type === "professional" ? "مهني" : "مستفيد"}
        {profile?.role === "admin" && " · مدير المنصة"}
      </div>
      {done && <Notice tone="ok">حُفظت البيانات.</Notice>}
      <Submit busy={busy} className="w-auto px-8">
        حفظ
      </Submit>
    </form>
  );
}

function Privacy() {
  const { user, profile, refresh, signOut } = useAuth();
  const router = useRouter();
  const [msg, setMsg] = useState<string | null>(null);
  const db = supabase();

  async function toggleActivity() {
    await db.from("profiles").update({ activity_enabled: !profile?.activity_enabled }).eq("id", user!.id);
    await refresh();
  }

  return (
    <div className="max-w-xl space-y-6">
      <Row
        title="سجل النشاط"
        body="نحفظ آخر ما بحثت عنه وقرأته لتستكمل من حيث توقفت. تستطيع إيقافه أو حذفه."
      >
        <button onClick={toggleActivity} className="rounded-lg border border-ink/10 px-3 py-2 text-sm text-ink hover:border-brand/40">
          {profile?.activity_enabled ? "إيقاف السجل" : "تشغيل السجل"}
        </button>
        <button
          onClick={async () => {
            await db.from("activity").delete().eq("user_id", user!.id);
            setMsg("حُذف سجل النشاط.");
          }}
          className="rounded-lg border border-ink/10 px-3 py-2 text-sm text-ink hover:border-red-300 hover:text-red-700"
        >
          حذف السجل
        </button>
      </Row>
      <Row title="محادثات البحث" body="حذف جميع محادثات البحث الذكي المحفوظة في حسابك.">
        <button
          onClick={async () => {
            if (!confirm("حذف جميع المحادثات؟ لا يمكن التراجع.")) return;
            await db.from("conversations").delete().eq("user_id", user!.id);
            setMsg("حُذفت المحادثات.");
          }}
          className="rounded-lg border border-ink/10 px-3 py-2 text-sm text-ink hover:border-red-300 hover:text-red-700"
        >
          حذف المحادثات
        </button>
      </Row>
      <Row
        title="حذف الحساب والبيانات"
        body={
          profile?.deletion_requested_at
            ? "استلمنا طلب الحذف، وسيُحذف حسابك وبياناتك خلال ٣٠ يوماً كحد أقصى."
            : "نحذف حسابك وجميع بياناتك المحفوظة. لا يمكن التراجع بعد التنفيذ."
        }
      >
        {!profile?.deletion_requested_at && (
          <button
            onClick={async () => {
              if (!confirm("تأكيد طلب حذف الحساب وجميع البيانات؟")) return;
              await db.from("profiles").update({ deletion_requested_at: new Date().toISOString() }).eq("id", user!.id);
              await refresh();
            }}
            className="rounded-lg bg-red-700 px-3 py-2 text-sm font-semibold text-white hover:bg-red-800"
          >
            طلب حذف الحساب
          </button>
        )}
      </Row>
      {msg && <Notice tone="ok">{msg}</Notice>}
      <button
        onClick={async () => {
          await signOut();
          router.replace("/");
        }}
        className="text-sm text-ink-soft underline hover:text-ink"
      >
        تسجيل الخروج
      </button>
    </div>
  );
}

function Row({ title, body, children }: { title: string; body: string; children: React.ReactNode }) {
  return (
    <div className="rounded-2xl border border-ink/8 bg-bg-2 p-5">
      <div className="font-semibold text-ink">{title}</div>
      <p className="mt-1 text-sm leading-7 text-ink-soft">{body}</p>
      <div className="mt-3 flex flex-wrap gap-2">{children}</div>
    </div>
  );
}
