"use client";

import { ArrowRight, Paperclip, ShieldCheck, X } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { ALL_CITIES, UNSURE, cities, legalScopes, serviceFields, services, type ProviderKind } from "@mawil/shared";
import RequireAuth from "@/components/auth/RequireAuth";
import { useAuth } from "@/components/auth/AuthProvider";
import { Field, Notice, Submit, TextArea } from "@/components/auth/ui";
import { supabase } from "@/lib/supabase/client";
import { logActivity } from "@/lib/workspace";

const ARB = {
  panel: { id: "panel", labelAr: "تشكيل الهيئة", options: ["محكّم فرد", "هيئة من ثلاثة محكّمين"] },
  method: { id: "method", labelAr: "آلية التعيين", options: ["ترشيح محكّمين عبر موئل", "اختيار متفق عليه بين الطرفين", "عبر مركز التحكيم"] },
};

/** «اطلب خدمة»: وصف الاحتياج ← المراجعة ← الإرسال، ثم استقبال العروض */
export default function RequestForm({ kind, country }: { kind: ProviderKind; country: string }) {
  return (
    <RequireAuth title="سجّل دخولك لإرسال الطلب" body="تتابع طلبك وعروض المختصين من مساحتك، ولا يرى بياناتك إلا من تختاره.">
      <Inner kind={kind} country={country} />
    </RequireAuth>
  );
}

function Inner({ kind, country }: { kind: ProviderKind; country: string }) {
  const params = useSearchParams();
  const router = useRouter();
  const { user } = useAuth();
  const config = serviceFields[kind];
  const isArb = kind === "arbitrator";
  const fields = isArb ? [...config.fields, ARB.panel, ARB.method] : config.fields;

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [scope, setScope] = useState(params.get("scope") ?? "all");
  const [city, setCity] = useState(params.get("city") ?? ALL_CITIES);
  const [picks, setPicks] = useState<Record<string, string[]>>(() =>
    Object.fromEntries(fields.map((f) => [f.id, (params.get(f.id) ?? "").split("،").filter(Boolean)])),
  );
  const [parties, setParties] = useState("");
  const from = params.get("from");
  const [shareContext, setShareContext] = useState(false);
  const [context, setContext] = useState(from ? `سؤالي في البحث الذكي: ${from}` : "");
  const [files, setFiles] = useState<File[]>([]);
  const [target, setTarget] = useState<{ id: string; display_name: string } | null>(null);
  const [review, setReview] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const to = params.get("to");
    if (!to) return;
    supabase()
      .from("public_providers")
      .select("id, display_name")
      .eq("id", to)
      .maybeSingle()
      .then(({ data }) => setTarget(data));
  }, [params]);

  const toggle = (id: string, v: string, multi: boolean) =>
    setPicks((p) => {
      const cur = p[id] ?? [];
      if (cur.includes(v)) return { ...p, [id]: cur.filter((x) => x !== v) };
      if (v === UNSURE || !multi) return { ...p, [id]: [v] };
      return { ...p, [id]: [...cur.filter((x) => x !== UNSURE), v] };
    });

  const details: Record<string, string> = Object.fromEntries(
    fields.map((f) => [f.labelAr, (picks[f.id] ?? []).join("، ")]).filter(([, v]) => v),
  );
  if (isArb && parties.trim()) details["أطراف النزاع (لفحص تعارض المصالح)"] = parties.trim();
  const specialties = (picks.spec ?? picks.dispute ?? picks.doc ?? []).filter((s) => s !== UNSURE);
  const service = services.find((s) => s.kind === kind)!;

  async function submit() {
    setBusy(true);
    setError(null);
    const db = supabase();
    const { data: req, error } = await db
      .from("service_requests")
      .insert({
        kind,
        country,
        city: city !== ALL_CITIES ? city : null,
        scope: scope !== "all" ? scope : null,
        specialties,
        details,
        title: title.trim(),
        description: description.trim(),
        shared_context: shareContext && context.trim() ? context.trim() : null,
        target_provider: target?.id ?? null,
      })
      .select("id")
      .single();
    if (error || !req) {
      setBusy(false);
      return setError("تعذّر إرسال الطلب. حاول مرة أخرى.");
    }
    for (const f of files) {
      const path = `${user!.id}/${req.id}/${crypto.randomUUID()}-${f.name.replace(/[^\w.\-]+/g, "_")}`;
      const up = await db.storage.from("requests").upload(path, f);
      if (!up.error) await db.from("request_files").insert({ request_id: req.id, path, name: f.name });
    }
    void logActivity({ kind: "request", title: title.trim(), href: `/requests/${req.id}`, ref_id: req.id });
    router.replace(`/requests/${req.id}?new=1`);
  }

  if (review) {
    return (
      <div className="fade-up mx-auto max-w-2xl">
        <button onClick={() => setReview(false)} className="flex items-center gap-1 text-sm text-brand hover:underline">
          <ArrowRight className="size-4" /> تعديل الطلب
        </button>
        <h2 className="mt-4 font-display text-2xl font-semibold text-ink">راجع طلبك قبل الإرسال</h2>
        <div className="mt-5 space-y-4 rounded-3xl border border-ink/8 bg-bg-2 p-6">
          <Row k="الخدمة" v={`${service.titleAr}${target ? ` · طلب مباشر إلى ${target.display_name}` : ""}`} />
          <Row k="العنوان" v={title} />
          {scope !== "all" && <Row k="النطاق القانوني" v={legalScopes.find((s) => s.id === scope)?.titleAr ?? ""} />}
          {city !== ALL_CITIES && <Row k={config.cityLabelAr ?? "المدينة"} v={city} />}
          {Object.entries(details).map(([k, v]) => <Row key={k} k={k} v={v} />)}
          <Row k="الوصف" v={description} />
          {shareContext && context && <Row k="من بحثك (بموافقتك)" v={context} />}
          {files.length > 0 && <Row k="المرفقات" v={files.map((f) => f.name).join("، ")} />}
        </div>
        <div className="mt-4 flex gap-3 rounded-2xl bg-ivory p-4 text-sm leading-7 text-ink-soft">
          <ShieldCheck className="mt-1 size-5 shrink-0 text-brand" />
          <span>
            {target ? `يرى ${target.display_name}` : "يرى المختصون المعتمدون في هذا التخصص"} العنوانَ والوصفَ والمتطلبات فقط.
            المرفقات لا تظهر إلا للمختص الذي تقبل عرضه.{isArb && " ويُطلب من المحكّم إقرار باستقلاله وعدم تعارض المصالح قبل ترشيحه."}
          </span>
        </div>
        {error && <div className="mt-4"><Notice>{error}</Notice></div>}
        <Submit busy={busy} className="mt-6">إرسال الطلب</Submit>
      </div>
    );
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        if (title.trim().length < 4 || description.trim().length < 15) return setError("اكتب عنواناً ووصفاً واضحين (١٥ حرفاً على الأقل للوصف).");
        setError(null);
        setReview(true);
      }}
      className="fade-up mx-auto max-w-2xl space-y-6"
    >
      {target && <Notice tone="info">طلب مباشر إلى: <b>{target.display_name}</b></Notice>}
      <Field label="عنوان مختصر للطلب" value={title} onChange={(e) => setTitle(e.target.value)} placeholder={isArb ? "مثال: نزاع في عقد مقاولات" : "مثال: مراجعة عقد عمل"} required />

      {(kind === "lawyer" || isArb) && (
        <div>
          <Label>النطاق القانوني</Label>
          <div className="flex flex-wrap gap-2">
            {legalScopes.map((s) => (
              <Chip key={s.id} on={scope === s.id} onClick={() => setScope(s.id)}>{s.titleAr}</Chip>
            ))}
          </div>
        </div>
      )}

      {config.cityLabelAr && (
        <div>
          <Label>{config.cityLabelAr} (اختياري)</Label>
          <div className="flex flex-wrap gap-2">
            {[ALL_CITIES, ...(cities[country] ?? [])].map((c) => (
              <Chip key={c} on={city === c} onClick={() => setCity(c)}>{c}</Chip>
            ))}
          </div>
        </div>
      )}

      {fields.map((f) => (
        <div key={f.id}>
          <Label>
            {f.labelAr}
            {"multi" in f && f.multi && <span className="font-normal"> · يمكن اختيار أكثر من خيار</span>}
          </Label>
          <div className="flex flex-wrap gap-2">
            {[...f.options, ...("unsure" in f && f.unsure ? [UNSURE] : [])].map((o) => (
              <Chip key={o} on={(picks[f.id] ?? []).includes(o)} onClick={() => toggle(f.id, o, Boolean("multi" in f && f.multi))}>{o}</Chip>
            ))}
          </div>
        </div>
      ))}

      {isArb && (
        <Field
          label="أسماء أطراف النزاع (اختياري)"
          hint="تُستخدم لفحص تعارض المصالح لدى المحكّمين فقط."
          value={parties}
          onChange={(e) => setParties(e.target.value)}
        />
      )}

      <TextArea
        label={isArb ? "وصف النزاع" : "صف احتياجك"}
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        rows={6}
        placeholder="اكتب بلغتك العادية، ولا يلزمك معرفة المصطلح القانوني."
        required
      />

      {from && (
        <div className="rounded-2xl border border-ink/8 bg-bg-2 p-4">
          <label className="flex items-start gap-2 text-sm text-ink">
            <input type="checkbox" checked={shareContext} onChange={(e) => setShareContext(e.target.checked)} className="mt-1 accent-[var(--color-brand)]" />
            شارك هذا من بحثك مع المختص (لن يُشارك دون موافقتك، وتستطيع تعديله)
          </label>
          {shareContext && <textarea value={context} onChange={(e) => setContext(e.target.value)} rows={3} className="mt-3 w-full rounded-xl border border-ink/10 bg-bg px-3 py-2 text-sm leading-6" />}
        </div>
      )}

      <div>
        <Label>المرفقات (اختياري)</Label>
        <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-dashed border-ink/20 px-4 py-3 text-sm text-ink-soft transition hover:border-brand/50 hover:text-brand">
          <Paperclip className="size-4" />
          أرفق مستندات (حتى ١٠ ميغابايت لكل ملف)
          <input
            type="file"
            multiple
            className="hidden"
            onChange={(e) => {
              const list = [...(e.target.files ?? [])].filter((f) => f.size <= 10 * 1024 * 1024);
              setFiles((cur) => [...cur, ...list].slice(0, 6));
              e.target.value = "";
            }}
          />
        </label>
        {files.length > 0 && (
          <ul className="mt-2 flex flex-wrap gap-2">
            {files.map((f, k) => (
              <li key={k} className="flex items-center gap-1.5 rounded-lg bg-lav/20 px-2.5 py-1 text-xs text-ink">
                {f.name}
                <button type="button" onClick={() => setFiles(files.filter((_, j) => j !== k))} aria-label="إزالة"><X className="size-3" /></button>
              </li>
            ))}
          </ul>
        )}
      </div>

      {error && <Notice>{error}</Notice>}
      <Submit>مراجعة الطلب</Submit>
    </form>
  );
}

function Label({ children }: { children: React.ReactNode }) {
  return <div className="mb-2.5 text-sm font-medium text-ink">{children}</div>;
}

function Chip({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button type="button" onClick={onClick} aria-pressed={on} className={`rounded-xl border px-3 py-1.5 text-sm transition active:scale-95 ${on ? "pop border-brand/40 bg-lav/25 font-medium text-brand" : "border-ink/10 text-ink-soft hover:border-brand/30"}`}>
      {children}
    </button>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <div className="grid gap-1 sm:grid-cols-[160px_1fr]">
      <div className="text-xs text-ink-dim">{k}</div>
      <div className="text-sm leading-7 whitespace-pre-line text-ink">{v}</div>
    </div>
  );
}
