"use client";

import { BadgeCheck, CheckCircle2, FileText, MessageSquare, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { legalScopes, requestStatus, services } from "@mawil/shared";
import RequireAuth from "@/components/auth/RequireAuth";
import { useAuth } from "@/components/auth/AuthProvider";
import { Field, Notice, Submit, TextArea } from "@/components/auth/ui";
import { Avatar } from "@/components/services/ProviderDirectory";
import type { PublicProvider } from "@/components/services/types";
import { supabase } from "@/lib/supabase/client";

interface Req {
  id: string;
  user_id: string;
  kind: string;
  country: string;
  city: string | null;
  scope: string | null;
  details: Record<string, string>;
  title: string;
  description: string;
  shared_context: string | null;
  status: string;
  accepted_offer: string | null;
  target_provider: string | null;
  created_at: string;
}

interface Offer {
  id: string;
  provider_id: string;
  provider_user: string;
  offer_type: "quote" | "appointment";
  price: number | null;
  currency: string | null;
  duration_days: number | null;
  message: string;
  disclosure: string | null;
  status: string;
  created_at: string;
}

export default function RequestView({ id }: { id: string }) {
  return (
    <RequireAuth>
      <Inner id={id} />
    </RequireAuth>
  );
}

function Inner({ id }: { id: string }) {
  const { user, application } = useAuth();
  const db = supabase();
  const [req, setReq] = useState<Req | null | undefined>(undefined);
  const [offers, setOffers] = useState<Offer[]>([]);
  const [providers, setProviders] = useState<Record<string, PublicProvider>>({});
  const [files, setFiles] = useState<{ id: string; name: string; path: string }[]>([]);
  const [thread, setThread] = useState<string | null>(null);
  const [isNew, setIsNew] = useState(false);

  const load = useCallback(async () => {
    const { data } = await db.from("service_requests").select("*").eq("id", id).maybeSingle();
    setReq((data as Req) ?? null);
    if (!data) return;
    const [o, f, t] = await Promise.all([
      db.from("offers").select("*").eq("request_id", id).order("created_at"),
      db.from("request_files").select("id, name, path").eq("request_id", id),
      db.from("threads").select("id").eq("request_id", id).maybeSingle(),
    ]);
    const list = (o.data as Offer[]) ?? [];
    setOffers(list);
    setFiles(f.data ?? []);
    setThread(t.data?.id ?? null);
    if (list.length) {
      const { data: ps } = await db.from("public_providers").select("*").in("id", list.map((x) => x.provider_id));
      setProviders(Object.fromEntries(((ps as PublicProvider[]) ?? []).map((p) => [p.id, p])));
    }
  }, [db, id]);

  useEffect(() => {
    void load();
    setIsNew(new URLSearchParams(window.location.search).has("new"));
  }, [load]);

  if (req === undefined) return <div className="shimmer h-64 rounded-3xl bg-ivory" />;
  if (req === null) return <p className="py-20 text-center text-ink-soft">هذا الطلب غير متاح لك.</p>;

  const owner = req.user_id === user?.id;
  const service = services.find((s) => s.kind === req.kind)!;
  const isArb = req.kind === "arbitrator";
  const mine = offers.find((o) => o.provider_user === user?.id);

  return (
    <div className="fade-up">
      {isNew && <div className="mb-6"><Notice tone="ok">أُرسل طلبك. ستصلك العروض هنا وفي الإشعارات.</Notice></div>}
      <div className="flex flex-wrap items-start gap-3">
        <div className="min-w-0 flex-1">
          <div className="text-sm text-mauve">{service.titleAr}</div>
          <h1 className="mt-1 font-display text-3xl font-bold text-ink">{req.title}</h1>
        </div>
        <span className="rounded-full bg-ivory px-3 py-1.5 text-sm text-ink-soft ring-1 ring-ink/5">{requestStatus[req.status]}</span>
      </div>

      <div className="mt-6 gap-6 lg:grid lg:grid-cols-[minmax(0,1fr)_300px]">
        <div className="space-y-6">
          <section className="rounded-3xl border border-ink/8 bg-bg-2 p-6">
            <p className="leading-8 whitespace-pre-line text-ink">{req.description}</p>
            <dl className="mt-5 grid gap-3 border-t border-ink/[0.06] pt-5 text-sm sm:grid-cols-2">
              {req.scope && <Fact k="النطاق القانوني" v={legalScopes.find((s) => s.id === req.scope)?.titleAr ?? req.scope} />}
              {req.city && <Fact k="المدينة" v={req.city} />}
              {Object.entries(req.details).map(([k, v]) => <Fact key={k} k={k} v={v} />)}
            </dl>
            {req.shared_context && (
              <div className="mt-5 rounded-xl bg-ivory p-4 text-sm leading-7 text-ink-soft">
                <div className="mb-1 text-xs font-semibold text-ink">شاركه العميل من بحثه</div>
                {req.shared_context}
              </div>
            )}
            {files.length > 0 && (
              <div className="mt-5">
                <div className="mb-2 text-xs font-semibold text-ink-dim">المرفقات</div>
                <div className="flex flex-wrap gap-2">
                  {files.map((f) => (
                    <button
                      key={f.id}
                      onClick={async () => {
                        const { data } = await db.storage.from("requests").createSignedUrl(f.path, 120);
                        if (data) window.open(data.signedUrl, "_blank", "noopener");
                      }}
                      className="flex items-center gap-1.5 rounded-lg border border-ink/10 px-3 py-1.5 text-sm text-ink hover:border-brand/40"
                    >
                      <FileText className="size-4 text-brand" />
                      {f.name}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </section>

          {owner && (
            <section>
              <h2 className="mb-3 font-display text-xl font-semibold text-ink">
                {isArb ? "ترشيحات المحكّمين" : "العروض"} {offers.length > 0 && <span className="text-base text-ink-dim">({offers.length})</span>}
              </h2>
              {offers.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-ink/15 px-6 py-10 text-center text-sm leading-7 text-ink-soft">
                  لم تصل عروض بعد. نُعلمك فور وصول أول عرض.
                </div>
              ) : (
                <OffersCompare offers={offers} providers={providers} isArb={isArb} decided={Boolean(req.accepted_offer)} onChange={load} />
              )}
            </section>
          )}

          {!owner && application?.status === "approved" && (
            <ProviderOffer req={req} mine={mine} providerId={application.id} onDone={load} />
          )}
        </div>

        <aside className="mt-6 space-y-3 lg:mt-0">
          {thread && (
            <Link href={`/messages/${thread}`} className="flex items-center gap-2 rounded-2xl bg-brand p-4 font-semibold text-ivory hover:bg-brand-lo">
              <MessageSquare className="size-5" />
              المراسلات حول الطلب
            </Link>
          )}
          {owner && req.status === "in_progress" && (
            <button
              onClick={async () => {
                if (!confirm("تأكيد اكتمال الخدمة؟")) return;
                await db.from("service_requests").update({ status: "completed" }).eq("id", req.id);
                void load();
              }}
              className="flex w-full items-center gap-2 rounded-2xl border border-ink/10 bg-bg-2 p-4 text-sm text-ink hover:border-brand/40"
            >
              <CheckCircle2 className="size-5 text-brand" />
              تأكيد اكتمال الخدمة
            </button>
          )}
          {owner && req.status === "open" && (
            <button
              onClick={async () => {
                if (!confirm("إلغاء الطلب؟")) return;
                await db.from("service_requests").update({ status: "cancelled" }).eq("id", req.id);
                void load();
              }}
              className="w-full rounded-2xl border border-ink/10 p-3 text-sm text-ink-soft hover:text-red-700"
            >
              إلغاء الطلب
            </button>
          )}
          <div className="flex gap-2 rounded-2xl bg-ivory p-4 text-xs leading-6 text-ink-soft">
            <ShieldCheck className="size-4 shrink-0 text-brand" />
            المرفقات والمراسلات لا تظهر إلا لك وللمختص الذي تقبل عرضه. الاتفاق النهائي على الأتعاب بينكما، والمدفوعات عبر موئل قيد التطوير.
          </div>
        </aside>
      </div>
    </div>
  );
}

function OffersCompare({
  offers,
  providers,
  isArb,
  decided,
  onChange,
}: {
  offers: Offer[];
  providers: Record<string, PublicProvider>;
  isArb: boolean;
  decided: boolean;
  onChange: () => void;
}) {
  const db = supabase();
  return (
    <div className="space-y-3">
      {offers.map((o) => {
        const p = providers[o.provider_id];
        return (
          <article key={o.id} className={`rounded-2xl border bg-bg-2 p-5 transition ${o.status === "accepted" ? "border-brand ring-4 ring-lav/25" : "border-ink/8"}`}>
            <div className="flex items-start gap-4">
              {p && <Avatar p={p} size="size-12" />}
              <div className="min-w-0 flex-1">
                <Link href={`/specialists/${o.provider_id}`} className="flex items-center gap-1.5 font-semibold text-ink hover:text-brand">
                  {p?.display_name ?? "مختص"}
                  {p?.license_verified && <BadgeCheck className="size-4 text-brand" />}
                </Link>
                <div className="text-xs text-ink-dim">
                  {p?.city} {p?.years_experience != null && `· خبرة ${p.years_experience} سنة`}
                </div>
              </div>
              {!isArb && o.price != null && (
                <div className="text-end">
                  <div className="font-display text-xl font-bold text-ink">
                    {Number(o.price).toLocaleString("ar-SA")} <span className="text-sm font-normal">{o.currency === "SAR" ? "ر.س" : o.currency}</span>
                  </div>
                  {o.duration_days && <div className="text-xs text-ink-dim">خلال {o.duration_days} يوم</div>}
                </div>
              )}
            </div>
            <p className="mt-3 text-sm leading-7 whitespace-pre-line text-ink-soft">{o.message}</p>
            {o.disclosure && (
              <div className="mt-3 flex gap-2 rounded-xl bg-ivory p-3 text-xs leading-6 text-ink-soft">
                <ShieldCheck className="size-4 shrink-0 text-brand" />
                <span><b className="text-ink">إقرار الاستقلالية والحياد:</b> {o.disclosure}</span>
              </div>
            )}
            <div className="mt-4 flex items-center gap-2">
              {o.status === "accepted" ? (
                <span className="flex items-center gap-1 text-sm font-semibold text-brand"><CheckCircle2 className="size-4" />مقبول</span>
              ) : o.status === "declined" ? (
                <span className="text-sm text-ink-dim">مرفوض</span>
              ) : !decided ? (
                <>
                  <button
                    onClick={async () => {
                      if (!confirm(isArb ? "تأكيد تعيين هذا المحكّم؟" : "قبول هذا العرض؟ ستُفتح المراسلات مع المختص ويطّلع على المرفقات.")) return;
                      await db.from("offers").update({ status: "accepted" }).eq("id", o.id);
                      onChange();
                    }}
                    className="rounded-xl bg-brand px-4 py-2 text-sm font-semibold text-ivory hover:bg-brand-lo"
                  >
                    {isArb ? "تعيين" : "قبول العرض"}
                  </button>
                  <button
                    onClick={async () => {
                      await db.from("offers").update({ status: "declined" }).eq("id", o.id);
                      onChange();
                    }}
                    className="rounded-xl px-4 py-2 text-sm text-ink-soft hover:text-ink"
                  >
                    رفض
                  </button>
                </>
              ) : null}
            </div>
          </article>
        );
      })}
    </div>
  );
}

function ProviderOffer({ req, mine, providerId, onDone }: { req: Req; mine?: Offer; providerId: string; onDone: () => void }) {
  const isArb = req.kind === "arbitrator";
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (mine)
    return (
      <section className="rounded-3xl border border-ink/8 bg-bg-2 p-6">
        <h2 className="font-display text-lg font-semibold text-ink">{isArb ? "ردّك على الترشيح" : "عرضك"}</h2>
        <p className="mt-2 text-sm text-ink-soft">
          الحالة: {mine.status === "sent" ? "بانتظار قرار العميل" : mine.status === "accepted" ? "مقبول" : mine.status === "declined" ? "مرفوض" : "مسحوب"}
        </p>
        <p className="mt-3 text-sm leading-7 whitespace-pre-line text-ink">{mine.message}</p>
        {mine.status === "sent" && (
          <button
            onClick={async () => {
              await supabase().from("offers").update({ status: "withdrawn" }).eq("id", mine.id);
              onDone();
            }}
            className="mt-4 text-sm text-ink-soft underline hover:text-red-700"
          >
            سحب العرض
          </button>
        )}
      </section>
    );
  if (req.status !== "open") return null;

  return (
    <section className="rounded-3xl border border-ink/8 bg-bg-2 p-6">
      <h2 className="font-display text-lg font-semibold text-ink">{isArb ? "قبول الترشيح" : "قدّم عرضك"}</h2>
      {isArb && <p className="mt-1 text-sm leading-7 text-ink-soft">التحكيم ليس سوق أسعار: تُقرّ أولاً باستقلالك وحيادك، وتُتفق الأتعاب وفق قواعد التحكيم أو المركز المختص.</p>}
      <form
        className="mt-4 space-y-4"
        onSubmit={async (e) => {
          e.preventDefault();
          const f = new FormData(e.currentTarget);
          if (isArb && !f.get("indep")) return setError("يلزم الإقرار بالاستقلالية وعدم تعارض المصالح.");
          setBusy(true);
          const { error } = await supabase()
            .from("offers")
            .insert({
              request_id: req.id,
              provider_id: providerId,
              offer_type: isArb ? "appointment" : "quote",
              price: isArb ? null : Number(f.get("price")) || null,
              duration_days: isArb ? null : Number(f.get("days")) || null,
              message: String(f.get("message")).trim(),
              disclosure: isArb ? String(f.get("disclosure")).trim() || "لا توجد علاقة بأي من الأطراف أو ظروف تثير الشك في استقلالي وحيادي." : null,
            });
          setBusy(false);
          if (error) return setError("تعذّر إرسال العرض.");
          onDone();
        }}
      >
        {!isArb && (
          <div className="grid gap-4 sm:grid-cols-2">
            <Field name="price" type="number" min={0} label="الأتعاب (ر.س)" required />
            <Field name="days" type="number" min={1} label="مدة التنفيذ (أيام)" />
          </div>
        )}
        <TextArea name="message" label={isArb ? "خبرتك في هذا النوع من المنازعات وإتاحتك" : "رسالتك للعميل"} required rows={4} />
        {isArb && (
          <>
            <TextArea name="disclosure" label="الإفصاح عن أي علاقة أو ظرف قد يثير الشك (اتركه فارغاً إن لم يوجد)" rows={3} />
            <label className="flex items-start gap-2 text-sm leading-6 text-ink">
              <input type="checkbox" name="indep" className="mt-1 accent-[var(--color-brand)]" />
              أُقرّ باستقلالي وحيادي تجاه أطراف النزاع، وبعدم وجود تعارض مصالح، وأتعهد بالإفصاح عن أي ظرف يطرأ.
            </label>
          </>
        )}
        {error && <Notice>{error}</Notice>}
        <Submit busy={busy}>{isArb ? "قبول الترشيح وإرسال الإقرار" : "إرسال العرض"}</Submit>
      </form>
    </section>
  );
}

function Fact({ k, v }: { k: string; v: string }) {
  return (
    <div>
      <dt className="text-xs text-ink-dim">{k}</dt>
      <dd className="text-ink">{v}</dd>
    </div>
  );
}
