"use client";

import { Folder, MessageSquare, Search, BookOpen, FileText } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { personalShortcuts, requestStatus } from "@mawil/shared";
import { supabase } from "@/lib/supabase/client";
import { useAuth } from "./auth/AuthProvider";

interface Item {
  key: string;
  icon: typeof Folder;
  label: string;
  title: string;
  href: string;
}

/** «استكمل من حيث توقفت»: يظهر للمسجّلين فقط، ومن بياناتهم وحدهم */
export default function ContinueStrip() {
  const { user, profile } = useAuth();
  const [items, setItems] = useState<Item[]>([]);

  useEffect(() => {
    if (!user) return setItems([]);
    const db = supabase();
    Promise.all([
      db.from("activity").select("kind, title, href").order("created_at", { ascending: false }).limit(3),
      db.from("conversations").select("id, title").order("updated_at", { ascending: false }).limit(2),
      db.from("folders").select("id, title").order("updated_at", { ascending: false }).limit(2),
      db.from("service_requests").select("id, title, status").in("status", ["open", "in_progress"]).eq("user_id", user.id).limit(2),
    ]).then(([a, c, f, r]) => {
      const out: Item[] = [];
      for (const x of a.data ?? [])
        out.push({ key: `a${x.href}`, icon: x.kind === "search" ? Search : BookOpen, label: x.kind === "search" ? "آخر بحث" : "آخر ما قرأت", title: x.title, href: x.href });
      for (const x of c.data ?? []) out.push({ key: `c${x.id}`, icon: MessageSquare, label: "محادثة", title: x.title, href: `/ask?c=${x.id}` });
      for (const x of f.data ?? []) out.push({ key: `f${x.id}`, icon: Folder, label: "مجلد بحث", title: x.title, href: `/workspace?folder=${x.id}` });
      for (const x of r.data ?? []) out.push({ key: `r${x.id}`, icon: FileText, label: requestStatus[x.status], title: x.title, href: `/requests/${x.id}` });
      setItems(out.slice(0, 6));
    });
  }, [user]);

  const shortcuts = profile?.personalized_at ? personalShortcuts(profile.usage, profile.goals) : [];
  if (!user || (!items.length && !shortcuts.length)) return null;
  return (
    <>
    {items.length > 0 && (
    <section className="fade-up mt-10">
      <div className="mb-3 flex items-baseline justify-between px-1">
        <h2 className="font-display text-lg font-semibold text-ink">
          استكمل من حيث توقفت{profile?.full_name ? `، ${profile.full_name.split(" ")[0]}` : ""}
        </h2>
        <Link href="/account?tab=privacy" className="text-xs text-ink-dim hover:text-ink">
          التحكم بالسجل
        </Link>
      </div>
      <div className="-mx-1 flex snap-x gap-3 overflow-x-auto px-1 pb-2">
        {items.map(({ key, icon: Icon, label, title, href }) => (
          <Link
            key={key}
            href={href}
            className="group w-56 shrink-0 snap-start rounded-2xl border border-ink/8 bg-bg-2 p-4 transition hover:-translate-y-0.5 hover:border-brand/30"
          >
            <div className="flex items-center gap-1.5 text-xs text-mauve">
              <Icon className="size-3.5" />
              {label}
            </div>
            <div className="mt-1.5 line-clamp-2 text-sm leading-6 text-ink group-hover:text-brand">{title}</div>
          </Link>
        ))}
      </div>
    </section>
    )}
    {shortcuts.length > 0 && (
      <section className="fade-up mt-8">
        <h2 className="mb-3 px-1 font-display text-lg font-semibold text-ink">
          {items.length ? "مقترح لك" : `مقترح لك${profile?.full_name ? `، ${profile.full_name.split(" ")[0]}` : ""}`}
        </h2>
        <div className="grid gap-3 sm:grid-cols-3">
          {shortcuts.map((s) => (
            <Link key={s.id} href={s.href} className="group rounded-2xl bg-ivory p-4 ring-1 ring-ink/5 transition hover:-translate-y-0.5 hover:ring-brand/30">
              <div className="font-semibold text-ink group-hover:text-brand">{s.titleAr}</div>
              <div className="mt-1 text-xs leading-5 text-ink-soft">{s.hintAr}</div>
            </Link>
          ))}
        </div>
      </section>
    )}
    </>
  );
}
