import Link from "next/link";
import { brand } from "@mawil/shared";
import Logo from "./Logo";

export default function SiteFooter() {
  return (
    <footer className="mt-auto border-t border-ink/5 bg-ivory/60">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-5 py-8 text-sm text-ink-dim sm:flex-row">
        <div className="flex items-center gap-2">
          <Logo className="h-6 w-7" />
          <span className="font-brand font-semibold text-ink">{brand.nameArVocalized}</span>
          <span className="hidden sm:inline">— {brand.taglineArLight}</span>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2">
          <Link href="/sources" className="hover:text-ink">المصادر والمنهجية</Link>
          <Link href="/privacy" className="hover:text-ink">سياسة الخصوصية</Link>
          <span>{brand.disclaimerAr}</span>
        </div>
      </div>
    </footer>
  );
}
