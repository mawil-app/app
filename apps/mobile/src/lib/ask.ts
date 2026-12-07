import { fetch } from "expo/fetch";
import { brand, type AskEvent, type AskTurn, type SearchMode } from "@mawil/shared";

/** يرسل السؤال إلى خادم موئل ويستقبل الأحداث أولاً بأول (NDJSON) */
export async function streamAsk(
  messages: AskTurn[],
  onEvent: (event: AskEvent) => void,
  signal?: AbortSignal,
  mode: SearchMode = "search",
): Promise<void> {
  const res = await fetch(`${brand.siteUrl}/api/ask`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/x-ndjson" },
    body: JSON.stringify({ messages: messages.slice(-12), options: { mode, scope: "all", countries: ["sa"] } }),
    signal,
  });

  if (!res.ok || !res.body) {
    let message = "تعذّر الاتصال بالخادم. تأكد من اتصالك بالإنترنت.";
    try {
      const data = (await res.json()) as { error?: string };
      if (data.error) message = data.error;
    } catch {}
    throw new Error(message);
  }

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split("\n");
    buffer = lines.pop() ?? "";
    for (const line of lines) {
      if (line.trim()) onEvent(JSON.parse(line) as AskEvent);
    }
  }
  if (buffer.trim()) onEvent(JSON.parse(buffer) as AskEvent);
}
