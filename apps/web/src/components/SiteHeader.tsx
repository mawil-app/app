"use client";

import { Check, Globe, Menu, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { brand } from "@mawil/shared";
import Logo from "./Logo";

const links = [
  { href: "/", label: "الرئيسية" },
  { href: "/#library", label: "المكتبة" },
  { href: "/#services", label: "الخدمات" },
  { href: "/about", label: "عن موئل" },
];

export default function SiteHeader() {
  const pathname = usePathname();
  const [menu, setMenu] = useState(false);

  useEffect(() => setMenu(false), [pathname]);

  return (
    <header className="sticky top-0 z-40 border-b border-ink/[0.06] bg-bg/85 backdrop-blur-md">
      <nav className="mx-auto flex h-16 max-w-6xl items-center gap-6 px-5">
        <Link href="/" className="flex shrink-0 items-center gap-2">
          <Logo className="h-8 w-10" />
          <span className="font-brand text-xl font-semibold text-ink">{brand.nameArVocalized}</span>
        </Link>

        <div className="hidden items-center gap-1 md:flex">
          {links.map((l) => {
            const active = l.href === "/" ? pathname === "/" : !l.href.includes("#") && pathname.startsWith(l.href);
            return (
              <Link
                key={l.href}
                href={l.href}
                className={`relative rounded-lg px-3 py-2 text-[0.95rem] transition hover:text-ink ${
                  active ? "font-medium text-ink" : "text-ink-soft"
                }`}
              >
                {l.label}
                {active && <span className="absolute inset-x-3 -bottom-[13px] h-0.5 rounded-full bg-brand" />}
              </Link>
            );
          })}
        </div>

        <div className="ms-auto hidden items-center gap-2 md:flex">
          <LanguageMenu />
          <Link href="/workspace" className="rounded-lg px-3 py-2 text-sm text-ink-soft transition hover:text-ink">
            مساحتي
          </Link>
          <Link
            href="/join"
            className="rounded-lg px-3 py-2 text-sm font-medium text-brand transition hover:bg-lav/15"
          >
            انضم كمختص
          </Link>
          <span className="h-5 w-px bg-ink/10" />
          <Link href="/login" className="rounded-lg px-3 py-2 text-sm text-ink-soft transition hover:text-ink">
            تسجيل الدخول
          </Link>
          <Link
            href="/signup"
            className="rounded-xl bg-brand px-4 py-2 text-sm font-semibold text-ivory transition hover:bg-brand-lo active:scale-95"
          >
            إنشاء حساب
          </Link>
        </div>

        <button
          onClick={() => setMenu(!menu)}
          aria-label="القائمة"
          aria-expanded={menu}
          className="ms-auto rounded-lg p-2 text-ink md:hidden"
        >
          {menu ? <X className="size-6" /> : <Menu className="size-6" />}
        </button>
      </nav>

      {menu && (
        <div className="pop border-t border-ink/[0.06] bg-bg-2 px-5 pt-2 pb-5 md:hidden">
          {links.map((l) => (
            <Link key={l.href} href={l.href} onClick={() => setMenu(false)} className="block border-b border-ink/5 py-3 text-ink">
              {l.label}
            </Link>
          ))}
          <Link href="/workspace" className="block border-b border-ink/5 py-3 text-ink">
            مساحتي
          </Link>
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
          <div className="mt-4 flex items-center gap-2 text-sm text-ink-dim">
            <Globe className="size-4" />
            العربية · English قريباً
          </div>
        </div>
      )}
    </header>
  );
}

/** اختيار اللغة: العربية الآن، والإنجليزية لاحقاً */
function LanguageMenu() {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const off = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && setOpen(false);
    document.addEventListener("mousedown", off);
    return () => document.removeEventListener("mousedown", off);
  }, [open]);
  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen(!open)}
        aria-label="اللغة"
        className="flex items-center gap-1 rounded-lg px-2 py-2 text-sm text-ink-soft transition hover:text-ink"
      >
        <Globe className="size-4" />
        ع
      </button>
      {open && (
        <div className="pop absolute top-full end-0 mt-2 w-44 rounded-xl border border-ink/10 bg-bg-2 p-1 shadow-xl shadow-ink/10">
          <div className="flex items-center justify-between rounded-lg px-3 py-2 text-sm text-ink">
            العربية <Check className="size-4 text-brand" />
          </div>
          <div className="flex items-center justify-between rounded-lg px-3 py-2 text-sm text-ink-dim">
            English <span className="text-[11px]">قريباً</span>
          </div>
        </div>
      )}
    </div>
  );
}
