"use client";

import { Bell, Check, ChevronDown, Globe, LogOut, Menu, MessageSquare, X } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import { brand } from "@mawil/shared";
import { supabase } from "@/lib/supabase/client";
import Logo from "./Logo";

const TRACK_EVENT = "mawil:track";
/** «المكتبة» و«الخدمات» والصفحة الرئيسية مفتوحة: نبدّل المسار مباشرة بدل الانتقال */
function onHashLink(e: React.MouseEvent, href: string, pathname: string) {
  if (pathname !== "/") return;
  if (href === "/") {
    // «الرئيسية» والصفحة مفتوحة: نعود للأعلى ونزيل القسم من الرابط
    e.preventDefault();
    history.replaceState(null, "", "/");
    window.scrollTo({ top: 0, behavior: "smooth" });
    window.dispatchEvent(new Event("mawil:hash"));
    return;
  }
  if (!href.startsWith("/#")) return;
  e.preventDefault();
  history.replaceState(null, "", href);
  window.dispatchEvent(new Event(TRACK_EVENT));
}
import { useAuth } from "./auth/AuthProvider";

const links = [
  { href: "/", label: "الرئيسية" },
  { href: "/#library", label: "المكتبة" },
  { href: "/#services", label: "الخدمات" },
  { href: "/about", label: "عن موئل" },
];

interface Note {
  id: string;
  title: string;
  body: string | null;
  href: string | null;
  read_at: string | null;
  created_at: string;
}

/** الهيدر داخل Suspense حتى لا يعطّل التوليد المسبق للصفحات المتغيرة */
export default function SiteHeader() {
  return (
    <Suspense fallback={<div className="sticky top-0 z-40 h-16 border-b border-ink/[0.06] bg-bg/85" />}>
      <Header />
    </Suspense>
  );
}

function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, profile, application, unread, signOut, refresh } = useAuth();
  const [menu, setMenu] = useState(false);
  // الخط الأزرق يتبع القسم المفتوح في الرئيسية (#library أو #services)
  const [hash, setHash] = useState("");
  useEffect(() => {
    const read = () => setHash(window.location.hash);
    read();
    for (const ev of ["hashchange", "popstate", TRACK_EVENT, "mawil:hash"]) window.addEventListener(ev, read);
    return () => {
      for (const ev of ["hashchange", "popstate", TRACK_EVENT, "mawil:hash"]) window.removeEventListener(ev, read);
    };
  }, [pathname]);

  useEffect(() => setMenu(false), [pathname]);

  const isPro = profile?.account_type === "professional";
  const isAdmin = profile?.role === "admin";
  const accountLinks = [
    { href: "/workspace", label: "مساحتي" },
    { href: "/messages", label: "المراسلات" },
    ...(isPro ? [{ href: "/pro", label: "لوحة العمل المهنية" }] : []),
    ...(isAdmin ? [{ href: "/admin", label: "إدارة المنصة" }] : []),
    { href: "/account", label: "حسابي والإعدادات" },
  ];

  async function logout() {
    await signOut();
    router.replace("/");
  }

  return (
    <header className="sticky top-0 z-40 border-b border-ink/[0.06] bg-bg/85 backdrop-blur-md">
      <nav className="mx-auto flex h-16 max-w-6xl items-center gap-6 px-5">
        <Link href="/" className="flex shrink-0 items-center gap-2">
          <Logo className="h-8 w-10" />
          <span className="font-brand text-xl font-semibold text-ink">{brand.nameArVocalized}</span>
        </Link>

        <div className="hidden items-center gap-1 md:flex">
          {[...links, ...(user ? [{ href: isPro ? "/pro" : "/workspace", label: isPro ? "لوحة العمل" : "مساحتي" }] : [])].map((l) => {
            const onHome = pathname === "/";
            const active =
              l.href === "/"
                ? onHome && hash !== "#library" && hash !== "#services"
                : l.href.startsWith("/#")
                  ? onHome && hash === l.href.slice(1)
                  : pathname.startsWith(l.href);
            return (
              <Link
                key={l.href}
                href={l.href}
                onClick={(e) => onHashLink(e, l.href, pathname)}
                className={`relative rounded-lg px-3 py-2 text-[0.95rem] transition hover:text-ink ${active ? "font-medium text-ink" : "text-ink-soft"}`}
              >
                {l.label}
                {active && <span className="absolute inset-x-3 -bottom-[13px] h-0.5 rounded-full bg-brand" />}
              </Link>
            );
          })}
        </div>

        <div className="ms-auto flex items-center gap-1.5">
          {user ? (
            <>
              <Link href="/messages" aria-label="المراسلات" className="hidden rounded-lg p-2 text-ink-soft transition hover:bg-ink/[0.04] hover:text-ink sm:block">
                <MessageSquare className="size-5" />
              </Link>
              <Notifications unread={unread} onRead={refresh} />
              <Dropdown
                label={
                  <span className="flex items-center gap-2">
                    <span className="flex size-8 items-center justify-center rounded-full bg-brand font-semibold text-ivory">
                      {(profile?.full_name || user.email || "؟").trim().charAt(0)}
                    </span>
                    <ChevronDown className="hidden size-4 text-ink-dim md:block" />
                  </span>
                }
                ariaLabel="قائمة الحساب"
              >
                <div className="border-b border-ink/[0.06] px-3 py-2.5">
                  <div className="truncate text-sm font-semibold text-ink">{profile?.full_name || "حسابي"}</div>
                  <div className="truncate text-xs text-ink-dim" dir="ltr">{user.email}</div>
                  {isPro && application && (
                    <div className="mt-1 text-[11px] text-mauve">
                      {application.status === "approved" ? "مختص معتمد" : "الحساب المهني قيد المراجعة"}
                    </div>
                  )}
                </div>
                {accountLinks.map((l) => (
                  <Link key={l.href} href={l.href} className="block rounded-lg px-3 py-2 text-sm text-ink hover:bg-ink/[0.04]">
                    {l.label}
                  </Link>
                ))}
                <button onClick={logout} className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm text-ink-soft hover:bg-ink/[0.04]">
                  <LogOut className="size-4" />
                  تسجيل الخروج
                </button>
              </Dropdown>
            </>
          ) : (
            <div className="hidden items-center gap-2 md:flex">
              <LanguageMenu />
              <Link href="/join" className="rounded-lg px-3 py-2 text-sm font-medium text-brand transition hover:bg-lav/15">
                انضم كمختص
              </Link>
              <span className="h-5 w-px bg-ink/10" />
              <Link href="/login" className="rounded-lg px-3 py-2 text-sm text-ink-soft transition hover:text-ink">
                تسجيل الدخول
              </Link>
              <Link href="/signup" className="rounded-xl bg-brand px-4 py-2 text-sm font-semibold text-ivory transition hover:bg-brand-lo active:scale-95">
                إنشاء حساب
              </Link>
            </div>
          )}
          <button onClick={() => setMenu(!menu)} aria-label="القائمة" aria-expanded={menu} className="rounded-lg p-2 text-ink md:hidden">
            {menu ? <X className="size-6" /> : <Menu className="size-6" />}
          </button>
        </div>
      </nav>

      {menu && (
        <div className="pop max-h-[calc(100dvh-4rem)] overflow-y-auto border-t border-ink/[0.06] bg-bg-2 px-5 pt-2 pb-5 md:hidden">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              onClick={(e) => {
                setMenu(false);
                onHashLink(e, l.href, pathname);
              }}
              className="block border-b border-ink/5 py-3 text-ink"
            >
              {l.label}
            </Link>
          ))}
          {user ? (
            <div className="mt-4">
              <div className="mb-1 text-xs font-semibold text-ink-dim">حسابي</div>
              {accountLinks.map((l) => (
                <Link key={l.href} href={l.href} className="block py-2.5 text-ink">
                  {l.label}
                </Link>
              ))}
              <button onClick={logout} className="mt-2 text-sm text-ink-soft underline">
                تسجيل الخروج
              </button>
            </div>
          ) : (
            <>
              <Link href="/join" className="block py-3 font-medium text-brand">
                انضم كمختص
              </Link>
              <div className="mt-2 grid grid-cols-2 gap-2">
                <Link href="/login" className="rounded-xl border border-ink/10 py-2.5 text-center text-ink">
                  تسجيل الدخول
                </Link>
                <Link href="/signup" className="rounded-xl bg-brand py-2.5 text-center font-semibold text-ivory">
                  إنشاء حساب
                </Link>
              </div>
            </>
          )}
          <div className="mt-4 flex items-center gap-2 text-sm text-ink-dim">
            <Globe className="size-4" />
            العربية · English قريباً
          </div>
        </div>
      )}
    </header>
  );
}

function Dropdown({ label, ariaLabel, children, wide = false }: { label: React.ReactNode; ariaLabel: string; children: React.ReactNode; wide?: boolean }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const path = usePathname();
  useEffect(() => setOpen(false), [path]);
  useEffect(() => {
    if (!open) return;
    const off = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && setOpen(false);
    document.addEventListener("mousedown", off);
    return () => document.removeEventListener("mousedown", off);
  }, [open]);
  return (
    <div ref={ref} className="relative">
      <button onClick={() => setOpen(!open)} aria-label={ariaLabel} aria-expanded={open} className="rounded-lg p-1 transition hover:bg-ink/[0.04]">
        {label}
      </button>
      {open && (
        <div className={`pop absolute top-full end-0 z-50 mt-2 rounded-xl border border-ink/10 bg-bg-2 p-1 shadow-xl shadow-ink/10 ${wide ? "w-80" : "w-60"}`}>
          {children}
        </div>
      )}
    </div>
  );
}

function Notifications({ unread, onRead }: { unread: number; onRead: () => Promise<void> }) {
  const [items, setItems] = useState<Note[] | null>(null);
  const load = async () => {
    const { data } = await supabase().from("notifications").select("*").order("created_at", { ascending: false }).limit(12);
    setItems((data as Note[]) ?? []);
    if (unread) {
      await supabase().from("notifications").update({ read_at: new Date().toISOString() }).is("read_at", null);
      void onRead();
    }
  };
  return (
    <div onClick={() => items === null && void load()}>
      <Dropdown
        wide
        ariaLabel="الإشعارات"
        label={
          <span className="relative block p-1 text-ink-soft">
            <Bell className="size-5" />
            {unread > 0 && (
              <span className="absolute -top-0.5 -end-0.5 flex min-w-4 items-center justify-center rounded-full bg-brand px-1 text-[10px] font-semibold text-ivory">
                {unread}
              </span>
            )}
          </span>
        }
      >
        <div className="px-3 py-2 text-sm font-semibold text-ink">الإشعارات</div>
        {items === null ? (
          <div className="shimmer mx-2 mb-2 h-16 rounded-lg bg-ivory" />
        ) : items.length === 0 ? (
          <p className="px-3 pb-3 text-sm text-ink-dim">لا إشعارات بعد.</p>
        ) : (
          <ul className="max-h-80 overflow-y-auto">
            {items.map((n) => (
              <li key={n.id}>
                <Link href={n.href ?? "#"} className="flex gap-2 rounded-lg px-3 py-2.5 hover:bg-ink/[0.04]">
                  {!n.read_at ? <span className="mt-2 size-1.5 shrink-0 rounded-full bg-brand" /> : <Check className="mt-1 size-3 shrink-0 text-ink-dim" />}
                  <span className="min-w-0">
                    <span className="block text-sm text-ink">{n.title}</span>
                    {n.body && <span className="block truncate text-xs text-ink-dim">{n.body}</span>}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </Dropdown>
    </div>
  );
}

/** اختيار اللغة: العربية الآن، والإنجليزية لاحقاً */
function LanguageMenu() {
  return (
    <Dropdown
      ariaLabel="اللغة"
      label={
        <span className="flex items-center gap-1 px-1 py-1 text-sm text-ink-soft">
          <Globe className="size-4" />ع
        </span>
      }
    >
      <div className="flex items-center justify-between rounded-lg px-3 py-2 text-sm text-ink">
        العربية <Check className="size-4 text-brand" />
      </div>
      <div className="flex items-center justify-between rounded-lg px-3 py-2 text-sm text-ink-dim">
        English <span className="text-[11px]">قريباً</span>
      </div>
    </Dropdown>
  );
}
