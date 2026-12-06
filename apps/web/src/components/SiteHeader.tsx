import Link from "next/link";
import { brand } from "@mawil/shared";
import Logo from "./Logo";

const links = [
  { href: "/#library", label: "المكتبة" },
  { href: "/#services", label: "الخدمات" },
  { href: "/ask", label: brand.agentNameAr },
];

export default function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-ink/5 bg-bg/80 backdrop-blur-md">
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-5 py-3">
        <Link href="/" className="flex items-center gap-2.5">
          <Logo className="h-9 w-11" />
          <span className="font-display text-2xl font-bold text-ink">{brand.nameAr}</span>
        </Link>
        <div className="flex items-center gap-1 text-sm sm:gap-2">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="rounded-lg px-2.5 py-2 text-ink-soft transition hover:bg-lav/20 hover:text-ink sm:px-3"
            >
              {l.label}
            </Link>
          ))}
        </div>
      </nav>
    </header>
  );
}
