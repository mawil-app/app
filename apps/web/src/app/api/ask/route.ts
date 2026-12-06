import Anthropic from "@anthropic-ai/sdk";
import { z } from "zod";
import mammoth from "mammoth";
import { DOCX, GCC_SLUGS, type AskAttachment } from "@mawil/shared";
import { askMawil, type AgentEvent } from "@/lib/agent";

const body = z.object({
  messages: z
    .array(z.object({ role: z.enum(["user", "assistant"]), content: z.string().min(1).max(4000) }))
    .min(1)
    .max(20),
  options: z
    .object({
      mode: z.enum(["search", "analyze", "compare"]),
      scope: z.string().max(40),
      countries: z.array(z.enum(GCC_SLUGS as [string, ...string[]])).min(1).max(6),
    })
    .optional(),
  attachment: z
    .object({
      name: z.string().max(200),
      mediaType: z.enum(["application/pdf", "text/plain", "image/jpeg", "image/png", "image/webp", DOCX]),
      // base64 لملف حتى 3 ميغابايت تقريباً
      data: z.string().min(1).max(4_200_000),
    })
    .optional(),
});

export const maxDuration = 300;

/** يبث أحداث «اسأل موئل» بصيغة NDJSON: سطر JSON لكل حدث */
export async function POST(req: Request) {
  const parsed = body.safeParse(await req.json().catch(() => null));
  if (!parsed.success || parsed.data.messages.at(-1)?.role !== "user") {
    return Response.json({ error: "طلب غير صالح" }, { status: 400 });
  }
  if (!process.env.ANTHROPIC_API_KEY) {
    return Response.json(
      { error: "«اسأل موئل» غير مفعّل بعد: مفتاح Claude API غير مضبوط على الخادم." },
      { status: 503 },
    );
  }

  // ملفات Word تُحوَّل إلى نص قبل إرسالها للوكيل
  let attachment: AskAttachment | undefined = parsed.data.attachment;
  if (attachment?.mediaType === DOCX) {
    try {
      const { value } = await mammoth.extractRawText({ buffer: Buffer.from(attachment.data, "base64") });
      if (!value.trim()) throw new Error("empty");
      attachment = { name: attachment.name, mediaType: "text/plain", data: value.slice(0, 400_000) };
    } catch {
      return Response.json({ error: "تعذّرت قراءة ملف Word. جرّب حفظه بصيغة PDF." }, { status: 400 });
    }
  }

  const encoder = new TextEncoder();
  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      const send = (e: AgentEvent) => controller.enqueue(encoder.encode(`${JSON.stringify(e)}\n`));
      try {
        for await (const event of askMawil(parsed.data.messages, parsed.data.options, attachment)) send(event);
      } catch (err) {
        console.error("ask failed", err);
        let message = "حدث خطأ غير متوقع. حاول مرة أخرى.";
        if (err instanceof Anthropic.AuthenticationError) message = "مفتاح Claude API غير صحيح.";
        else if (err instanceof Anthropic.RateLimitError) message = "ضغط كبير حالياً، حاول بعد قليل.";
        else if (err instanceof Anthropic.APIError && err.status === 400 && /credit/i.test(err.message))
          message = "رصيد حساب Claude API انتهى.";
        send({ type: "error", message });
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: { "Content-Type": "application/x-ndjson; charset=utf-8", "Cache-Control": "no-store" },
  });
}
