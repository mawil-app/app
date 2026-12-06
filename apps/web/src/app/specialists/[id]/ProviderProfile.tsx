"use client";

import { BadgeCheck, Flag as FlagIcon, Languages, MapPin, MessageSquare, Send } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { countries, providerKinds } from "@mawil/shared";
import SaveButton from "@/components/SaveButton";
import { useAuth } from "@/components/auth/AuthProvider";
import { AccountsSoon } from "@/components/auth/RequireAuth";
import { Avatar } from "@/components/services/ProviderDirectory";
import type { PublicProvider } from "@/components/services/types";
import { accountsEnabled, supabase } from "@/lib/supabase/client";
import { loginHref } from "@/lib/workspace";

export default function ProviderProfile({ id }: { id: string }) {
  const { user } = useAuth();
  const router = useRouter();
  const [p, setP] = useState<PublicProvider | null | undefined>(undefined);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!accountsEnabled) return;
    supabase().from("public_providers").select("*").eq("id", id).maybeSingle().then(({ data }) => setP(data as PublicProvider | null));
  }, [id]);

  if (!accountsEnabled) return <AccountsSoon />;
  if (p === undefined) return <div className="shimmer h-64 rounded-3xl bg-ivory" />;
  if (p === null) return <p className="py-20 text-center text-ink-soft">هذا الملف غير متاح.</p>;

  const kind = providerKinds.find((k) => k.kind === p.kind)!;
  const country = countries.find((c) => c.slug === p.country);
  const isArb = p.kind === "arbitrator";
  const self = user?.id === p.user_id;

  async function contact() {
    if (!user) return router.push(loginHref());
    setBusy(true);
    const db = supabase();
    const { data: existing } = await db.from("threads").select("id").eq("provider_id", p!.id).is("request_id", null).maybeSingle();
    if (existing) return router.push(`/messages/${existing.id}`);
    const { data, error } = await db
      .from("threads")
      .insert({ client_id: user.id, provider_user: p!.user_id, provider_id: p!.id, subject: `تواصل مع ${p!.display_name}` })
      .select("id")
      .single();
    setBusy(false);
    if (!error && data) router.push(`/messages/${data.id}`);
  }

  async function report() {
    if (!user) return router.push(loginHref());
    const reason = prompt("سبب البلاغ:");
    if (!reason?.trim()) return;
    await supabase().from("reports").insert({ target_type: "provider", target_id: p!.id, reason: reason.trim() });
    alert("وصل البلاغ إلى فريق موئل. شكراً لك.");
  }

  return (
    <div className="fade-up">
      <div className="rounded-3xl border border-ink/8 bg-bg-2 p-6 sm:p-8">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
          <Avatar p={p} size="size-24" />
          <div className="min-w-0 flex-1">
            <div className="text-sm text-mauve">{p.is_org ? kind.orgAr : kind.titleAr}</div>
            <h1 className="mt-1 flex items-center gap-2 font-display text-3xl font-bold text-ink">
              {p.display_name}
              {p.license_verified && <BadgeCheck className="size-6 text-brand" />}
            </h1>
            <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm text-ink-soft">
              <span className="flex items-center gap-1"><MapPin className="size-4" />{country?.nameAr}{p.city && ` · ${p.city}`}</span>
              {p.languages.length > 0 && <span className="flex items-center gap-1"><Languages className="size-4" />{p.languages.join("، ")}</span>}
              {p.years_experience != null && <span>خبرة {p.years_experience} سنة</span>}
            </div>
            {p.license_verified && (
              <div className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-brand/10 px-3 py-1 text-xs text-brand">
                <BadgeCheck className="size-3.5" />
                تحقّق موئل من الترخيص{p.license_authority && ` · ${p.license_authority}`}
              </div>
            )}
          </div>
        </div>

        {!self && (
          <div className="mt-6 flex flex-wrap gap-2">
            <Link href={`/services/${p.kind}/request/${p.country}?to=${p.id}`} className="flex items-center gap-1.5 rounded-xl bg-brand px-5 py-2.5 text-sm font-semibold text-ivory hover:bg-brand-lo">
              <Send className="size-4" />
              {isArb ? "اطلب تعيينه محكّماً" : "أرسل طلب خدمة مباشر"}
            </Link>
            {!isArb && (
              <button onClick={contact} disabled={busy} className="flex items-center gap-1.5 rounded-xl border border-ink/10 px-5 py-2.5 text-sm text-ink hover:border-brand/40">
                <MessageSquare className="size-4" />
                تواصل داخل موئل
              </button>
            )}
            <SaveButton item={{ kind: "provider", ref_id: p.id, title: p.display_name, meta: { kind: p.kind } }} label="احفظ الملف" className="rounded-xl border border-ink/10 !px-4 !py-2.5 !text-sm" />
          </div>
        )}
        {isArb && <p className="mt-3 text-xs leading-6 text-ink-dim">حفاظاً على الحياد، لا يتواصل المحكّم مع أي طرف قبل تعيينه وإقراره بالاستقلالية.</p>}
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-2">
        {p.bio && <Section title="نبذة مهنية" wide>{p.bio}</Section>}
        {p.specialties.length > 0 && (
          <Section title="التخصصات">
            <div className="flex flex-wrap gap-1.5">{p.specialties.map((s) => <span key={s} className="rounded-lg bg-ivory px-2.5 py-1 text-sm text-ink">{s}</span>)}</div>
          </Section>
        )}
        {p.services && <Section title="الخدمات المقدمة">{p.services}</Section>}
        {p.qualifications && <Section title="المؤهلات">{p.qualifications}</Section>}
        <Section title="الأبحاث والمقالات">
          <span className="text-ink-dim">لا توجد منشورات بعد.</span>
        </Section>
      </div>

      {!self && (
        <button onClick={report} className="mt-6 flex items-center gap-1.5 text-xs text-ink-dim hover:text-red-700">
          <FlagIcon className="size-3.5" /> الإبلاغ عن هذا الملف
        </button>
      )}
    </div>
  );
}

function Section({ title, children, wide = false }: { title: string; children: React.ReactNode; wide?: boolean }) {
  return (
    <section className={`rounded-2xl border border-ink/8 bg-bg-2 p-5 ${wide ? "md:col-span-2" : ""}`}>
      <h2 className="mb-2 text-sm font-semibold text-ink-dim">{title}</h2>
      <div className="leading-8 whitespace-pre-line text-ink">{children}</div>
    </section>
  );
}
