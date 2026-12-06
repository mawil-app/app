"use client";

import { Bookmark, Check } from "lucide-react";
import type { CitedArticle } from "@mawil/shared";
import { useWorkspace, workspace } from "@/lib/workspace";

/** حفظ مادة في «مساحتي» */
export default function SaveArticleButton({ article }: { article: CitedArticle }) {
  const ws = useWorkspace();
  const saved = ws.texts.some((t) => t.id === article.id);
  return (
    <button
      type="button"
      onClick={() => workspace.toggleText(article)}
      aria-pressed={saved}
      className={`flex items-center gap-1 rounded-md px-2 py-1 text-xs transition ${
        saved ? "bg-lav/25 text-brand" : "text-ink-dim hover:bg-ink/[0.04] hover:text-brand"
      }`}
    >
      {saved ? <Check className="size-3.5" /> : <Bookmark className="size-3.5" />}
      {saved ? "محفوظة" : "احفظ"}
    </button>
  );
}
