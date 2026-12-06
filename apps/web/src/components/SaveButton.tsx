"use client";

import { Bookmark, BookmarkCheck } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { loginHref, useSaved, type ItemKind, type saveItem } from "@/lib/workspace";

/** زر حفظ موحّد في «مساحتي» (يطلب الدخول لغير المسجّلين) */
export default function SaveButton({
  item,
  label = "احفظ",
  savedLabel = "محفوظ",
  className = "",
}: {
  item: Parameters<typeof saveItem>[0] & { kind: ItemKind; ref_id: string };
  label?: string;
  savedLabel?: string;
  className?: string;
}) {
  const router = useRouter();
  const { saved, toggle, signedIn } = useSaved(item.kind, item.ref_id);
  const [busy, setBusy] = useState(false);
  return (
    <button
      type="button"
      disabled={busy}
      aria-pressed={saved}
      onClick={async () => {
        if (!signedIn) return router.push(loginHref());
        setBusy(true);
        await toggle(item).catch(() => {});
        setBusy(false);
      }}
      className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs transition ${
        saved ? "bg-lav/25 text-brand" : "text-ink-dim hover:bg-ink/[0.04] hover:text-brand"
      } ${className}`}
    >
      {saved ? <BookmarkCheck className="size-4" /> : <Bookmark className="size-4" />}
      {saved ? savedLabel : label}
    </button>
  );
}
