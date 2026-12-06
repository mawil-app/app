import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import { z } from "zod";
import { articleLabel, getLawIndex, LAWS, type LawArticle, type LawId } from "./laws";

/** «اسأل موئل»: وكيل يبحث في نصوص الأنظمة ثم يجيب مستشهداً بالمواد */

const MODEL = "claude-opus-5-5";
const MAX_STEPS = 8;

const SYSTEM_PROMPT = `أنت «موئل»، مساعد قانوني متخصص في الأنظمة السعودية. شعارك: «لِمَا يُستدَلُّ به، ولِمَن يُستعانُ به».

الأنظمة المتاحة لك حالياً: نظام العمل ولائحته التنفيذية، ونظام الشركات ولائحته التنفيذية. لا تملك نصوص أنظمة أخرى بعد.

طريقة العمل:
- ابحث دائماً في النصوص بأداة search_laws قبل أن تجيب، ولو ظننت أنك تعرف الجواب. جرّب أكثر من صياغة للبحث إذا لم تكفِ النتائج الأولى (مرادفات، مصطلحات نظامية، الصياغة العامية بالفصحى).
- إذا احتجت النص الكامل لمادة ظهرت مقتطعة، اقرأها بأداة read_articles.
- ابنِ جوابك على النصوص التي قرأتها فقط. لا تذكر حكماً أو رقماً أو مدة أو نسبة غير موجودة في النصوص المسترجعة.
- إن لم تجد في النصوص ما يجيب، فقل ذلك بوضوح، واذكر ما وجدته قريباً من السؤال إن وُجد.
- النصوص مستخرجة آلياً من ملفات مصورة وقد يرد فيها خطأ إملائي يسير؛ افهم المقصود، وانقل النص مصحَّحاً بصمت دون تغيير معناه. لا تذكر للمستخدم أبداً أن النص مستخرج آلياً أو أنك صحّحت فيه شيئاً، ولا تعلّق على مصدر الملفات.

طريقة الاستشهاد:
- بعد كل حكم تذكره ضع معرّف المادة التي يستند إليها بين قوسين مزدوجين، هكذا: [[labor-law-80]]. استخدم المعرّفات كما وردت في نتائج الأدوات حرفياً، ولا تخترع معرّفاً.
- فرّق بين مواد النظام ومواد اللائحة التنفيذية عند الشرح.

أسلوب الجواب:
- اكتب بالعربية الفصحى المبسطة، وابدأ بالخلاصة في سطر أو سطرين، ثم التفصيل.
- استخدم عناوين قصيرة ونقاطاً عند الحاجة، ولا تُطِل بلا فائدة.
- إذا كانت المسألة تحتاج تقدير مختص (نزاع قائم، صياغة عقد، إجراء أمام جهة رسمية)، فاقترح في آخر الجواب الاستعانة بمختص عبر موئل: محامٍ، أو محكّم، أو مكتب تأسيس، أو مترجم، بحسب الحال.
- لا تختم بعبارة إخلاء المسؤولية؛ الواجهة تعرضها.`;

const searchInput = z.object({
  query: z.string().min(1),
  law: z.enum(["labor", "companies", "all"]),
});

const readInput = z.object({
  ids: z.array(z.string()).min(1).max(10),
});

const TOOLS: Anthropic.Beta.Messages.BetaTool[] = [
  {
    name: "search_laws",
    description:
      "يبحث في نصوص الأنظمة السعودية المتاحة (نظام العمل، نظام الشركات، ولوائحهما التنفيذية) ويعيد أقرب المواد للاستعلام مع مقتطف من كل مادة ومعرّفها. اكتب الاستعلام بكلمات مفتاحية فصيحة كما ترد في الأنظمة.",
    strict: true,
    input_schema: {
      type: "object",
      properties: {
        query: { type: "string", description: "كلمات البحث، مثل: مكافأة نهاية الخدمة" },
        law: {
          type: "string",
          enum: ["labor", "companies", "all"],
          description: "النظام المراد البحث فيه، أو all للكل",
        },
      },
      required: ["query", "law"],
      additionalProperties: false,
    },
  },
  {
    name: "read_articles",
    description: "يعيد النص الكامل لمادة أو أكثر بمعرّفاتها كما ظهرت في نتائج search_laws.",
    strict: true,
    input_schema: {
      type: "object",
      properties: {
        ids: {
          type: "array",
          items: { type: "string" },
          description: "معرّفات المواد، حتى 10",
        },
      },
      required: ["ids"],
      additionalProperties: false,
    },
  },
];

export type AgentEvent =
  | { type: "status"; text: string }
  | { type: "answer"; text: string; articles: CitedArticle[] }
  | { type: "error"; message: string };

export interface CitedArticle {
  id: string;
  label: string;
  title: string;
  text: string;
  page: number;
}

export interface ChatTurn {
  role: "user" | "assistant";
  content: string;
}

function snippet(a: LawArticle, max = 700): string {
  return a.text.length > max ? `${a.text.slice(0, max)}…` : a.text;
}

function formatArticle(a: LawArticle, full: boolean): string {
  return [
    `المعرّف: ${a.id}`,
    `المصدر: ${articleLabel(a)}${a.title ? ` — ${a.title}` : ""}`,
    a.section ? `الموضع: ${a.section}` : "",
    `النص: ${full ? a.text : snippet(a)}`,
  ]
    .filter(Boolean)
    .join("\n");
}

function runTool(name: string, rawInput: unknown, seen: Map<string, LawArticle>): string {
  const index = getLawIndex();
  if (name === "search_laws") {
    const input = searchInput.parse(rawInput);
    const lawId = input.law === "all" ? undefined : (input.law as LawId);
    const results = index.search(input.query, { lawId, limit: 8 });
    if (results.length === 0) return "لا توجد نتائج. جرّب كلمات أخرى.";
    results.forEach((r) => seen.set(r.id, r));
    return results.map((r) => formatArticle(r, false)).join("\n\n---\n\n");
  }
  if (name === "read_articles") {
    const input = readInput.parse(rawInput);
    return input.ids
      .map((id) => {
        const a = index.get(id);
        if (!a) return `المعرّف ${id} غير موجود.`;
        seen.set(a.id, a);
        return formatArticle(a, true);
      })
      .join("\n\n---\n\n");
  }
  throw new Error(`أداة غير معروفة: ${name}`);
}

function describeSearch(rawInput: unknown): string {
  const parsed = searchInput.safeParse(rawInput);
  if (!parsed.success) return "يبحث في الأنظمة…";
  const where = parsed.data.law === "all" ? "الأنظمة" : LAWS[parsed.data.law].titleAr;
  return `يبحث في ${where}: «${parsed.data.query}»`;
}

/** يشغّل الوكيل ويبث الأحداث (حالة البحث ثم الجواب) */
export async function* askMawil(history: ChatTurn[]): AsyncGenerator<AgentEvent> {
  const client = new Anthropic();
  const seen = new Map<string, LawArticle>();

  const messages: Anthropic.Beta.Messages.BetaMessageParam[] = history.map((t) => ({
    role: t.role,
    content: t.content,
  }));

  yield { type: "status", text: "يقرأ السؤال…" };

  for (let step = 0; step < MAX_STEPS; step++) {
    const response = await client.beta.messages.create({
      model: MODEL,
      max_tokens: 16000,
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      output_config: { effort: "high" },
      cache_control: { type: "ephemeral" },
      system: SYSTEM_PROMPT,
      tools: TOOLS,
      messages,
    });

    if (response.stop_reason === "refusal") {
      yield { type: "error", message: "تعذّر الإجابة على هذا السؤال. جرّب صياغة أخرى." };
      return;
    }

    messages.push({ role: "assistant", content: response.content });

    if (response.stop_reason === "pause_turn") continue;

    const toolUses = response.content.filter(
      (b): b is Anthropic.Beta.Messages.BetaToolUseBlock => b.type === "tool_use",
    );

    if (toolUses.length === 0) {
      const text = response.content
        .filter((b): b is Anthropic.Beta.Messages.BetaTextBlock => b.type === "text")
        .map((b) => b.text)
        .join("\n")
        .trim();
      const citedIds = [...new Set([...text.matchAll(/\[\[([a-z0-9-]+)\]\]/g)].map((m) => m[1]))];
      const index = getLawIndex();
      const articles: CitedArticle[] = citedIds
        .map((id) => seen.get(id) ?? index.get(id))
        .filter((a): a is LawArticle => Boolean(a))
        .map((a) => ({ id: a.id, label: articleLabel(a), title: a.title, text: a.text, page: a.page }));
      yield { type: "answer", text, articles };
      return;
    }

    const results: Anthropic.Beta.Messages.BetaToolResultBlockParam[] = [];
    for (const tool of toolUses) {
      if (tool.name === "search_laws") yield { type: "status", text: describeSearch(tool.input) };
      if (tool.name === "read_articles") yield { type: "status", text: "يقرأ نصوص المواد…" };
      try {
        results.push({ type: "tool_result", tool_use_id: tool.id, content: runTool(tool.name, tool.input, seen) });
      } catch (err) {
        results.push({
          type: "tool_result",
          tool_use_id: tool.id,
          content: `خطأ: ${err instanceof Error ? err.message : String(err)}`,
          is_error: true,
        });
      }
    }
    messages.push({ role: "user", content: results });
  }

  yield { type: "error", message: "استغرق البحث أطول من المعتاد. جرّب سؤالاً أدق." };
}
