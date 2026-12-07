import type { SearchMode } from "@mawil/shared";
import { router } from "expo-router";

/** يفتح «اسأل موئل» بسؤال اختياري */
export function openAsk(q?: string, mode: SearchMode = "search") {
  router.push({ pathname: "/ask", params: { ...(q?.trim() ? { q: q.trim() } : {}), mode } });
}
