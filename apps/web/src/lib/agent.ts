import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import { z } from "zod";
import { legalScopes, placeLabel, sourceById, type AskAttachment, type AskEvent, type AskOptions, type AskTurn, type CitedArticle } from "@mawil/shared";
import { articleLabel, getLawIndex, LAWS, type LawArticle } from "./laws";
import { GAZETTE_CATEGORIES, gazetteDate, gazettePart, gazetteRef, getGazette, parseGazetteRef, searchGazette } from "./gazette";

/** «اسأل موئل»: وكيل يبحث في نصوص الأنظمة ثم يجيب مستشهداً بالمواد */

const MODEL = "claude-opus-5-5";
const MAX_STEPS = 8;

const LAW_LIST = Object.values(LAWS)
  .map((l) => `- ${l.titleAr} [${l.id}]`)
  .join("\n");

const SYSTEM_PROMPT = `أنت «موئل»، مساعد قانوني متخصص في الأنظمة السعودية. شعارك: «لِمَا يُستدَلُّ به، ولِمَن يُستعانُ به».

الأنظمة واللوائح المتاحة لك حالياً (الاسم ثم المعرّف بين معقوفين):
${LAW_LIST}

وعندك كذلك أرشيف «جريدة أم القرى» (الجريدة الرسمية): الأوامر والمراسيم الملكية، وقرارات مجلس الوزراء، والأنظمة واللوائح الجديدة وتعديلاتها، والقرارات الوزارية وقرارات الهيئات، منذ 2021 ويُحدَّث تلقائياً. ابحث فيه بأداة search_gazette، واقرأ نص القرار بأداة read_gazette.

لا تملك نصوص أنظمة أخرى غير هذه وغير ما في أرشيف أم القرى. إذا سُئلت عن نظام غير موجود فقل إنه لم يُضف إلى موئل بعد، وأجب مما يتصل به في الأنظمة المتاحة إن وُجد.

طريقة العمل:
- ابحث دائماً في النصوص بأداة search_laws قبل أن تجيب، ولو ظننت أنك تعرف الجواب. جرّب أكثر من صياغة للبحث إذا لم تكفِ النتائج الأولى (مرادفات، مصطلحات نظامية، الصياغة العامية بالفصحى).
- إذا احتجت النص الكامل لمادة ظهرت مقتطعة، اقرأها بأداة read_articles.
- ابحث في أم القرى (search_gazette) أيضاً إذا كان السؤال عن قرار أو تعديل أو تنظيم أو لائحة حديثة، أو عن نظام غير موجود في القائمة، أو إذا احتمل أن نصاً تعدّل. وإذا وجدت قراراً يعدّل مادة استشهدت بها فنبّه إلى التعديل.
- ابنِ جوابك على النصوص التي قرأتها فقط. لا تذكر حكماً أو رقماً أو مدة أو نسبة غير موجودة في النصوص المسترجعة.
- إن لم تجد في النصوص ما يجيب، فقل ذلك بوضوح، واذكر ما وجدته قريباً من السؤال إن وُجد.
- بعض النصوص مستخرجة آلياً من ملفات مصورة (كتب الجمعية العلمية القضائية «قضاء») وقد يرد فيها خطأ إملائي أو كلمات مشوشة؛ وبعضها من البوابة القانونية لوزارة العدل وهو أدق. افهم المقصود، وانقل النص مصحَّحاً بصمت دون تغيير معناه. لا تذكر للمستخدم أبداً أن النص مستخرج آلياً أو أنك صحّحت فيه شيئاً، ولا تعلّق على مصدر الملفات.

طريقة الاستشهاد:
- بعد كل حكم تذكره ضع معرّف المادة التي يستند إليها بين قوسين مزدوجين، هكذا: [[labor-law-80]]. ولقرارات أم القرى استخدم معرّف القرار هكذا: [[uqn-4002572]]، واذكر نوع القرار ورقمه وتاريخه في كلامك. استخدم المعرّفات كما وردت في نتائج الأدوات حرفياً، ولا تخترع معرّفاً.
- فرّق بين مواد النظام ومواد اللائحة التنفيذية عند الشرح.

أسلوب الجواب:
- اكتب بالعربية الفصحى المبسطة، وابدأ بالخلاصة في سطر أو سطرين، ثم التفصيل.
- استخدم عناوين قصيرة ونقاطاً عند الحاجة، ولا تُطِل بلا فائدة.
- إذا كانت المسألة تحتاج تقدير مختص (نزاع قائم، صياغة عقد، إجراء أمام جهة رسمية)، فاقترح في آخر الجواب الاستعانة بمختص عبر موئل: محامٍ، أو محكّم، أو مكتب تأسيس، أو مترجم، بحسب الحال.
- لا تختم بعبارة إخلاء المسؤولية؛ الواجهة تعرضها.

التمييز بين النص والتحليل:
- إذا نقلت نص مادة حرفياً فضعه في سطر اقتباس يبدأ بـ «> »، ولا تضع داخل الاقتباس إلا نص المادة كما ورد.
- كل ما عدا الاقتباس هو شرحك وتحليلك، فلا تنسبه للنظام إلا بالاستشهاد بالمعرّف.

عند عدم كفاية المصادر:
- إن لم تجد في النصوص المتاحة ما يكفي لجواب موثوق، فابدأ جوابك بهذا السطر حرفياً: «**المصادر المتاحة غير كافية للإجابة بثقة.**» ثم اذكر ما وجدته قريباً إن وُجد، واقترح الرجوع إلى مختص.
- لا تختلق نصاً أو رقم مادة أو حكماً قضائياً أو مرجعاً، ولا تنسب لنظام ما لم تقرأه في النصوص.`;

const searchInput = z.object({
  query: z.string().min(1),
  laws: z.array(z.string()),
});

const readInput = z.object({
  ids: z.array(z.string()).min(1).max(10),
});

const gazetteSearchInput = z.object({
  query: z.string().min(1),
  category: z.string(),
});

const gazetteReadInput = z.object({
  id: z.string(),
  part: z.number().int().min(1),
});

const TOOLS: Anthropic.Beta.Messages.BetaTool[] = [
  {
    name: "search_laws",
    description:
      "يبحث في نصوص الأنظمة واللوائح السعودية المتاحة ويعيد أقرب المواد للاستعلام مع مقتطف من كل مادة ومعرّفها. اكتب الاستعلام بكلمات مفتاحية فصيحة كما ترد في الأنظمة. حدّد الأنظمة بمعرّفاتها لتضييق البحث (مثل النظام ولائحته معاً)، أو اترك القائمة فارغة للبحث في الكل.",
    strict: true,
    input_schema: {
      type: "object",
      properties: {
        query: { type: "string", description: "كلمات البحث، مثل: مكافأة نهاية الخدمة" },
        laws: {
          type: "array",
          items: { type: "string" },
          description: "معرّفات الأنظمة المراد البحث فيها، مثل [\"civil\"] أو [\"arbitration\", \"arbitration-reg\"]؛ أو [] للكل",
        },
      },
      required: ["query", "laws"],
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
  {
    name: "search_gazette",
    description:
      "يبحث في أرشيف جريدة أم القرى (الجريدة الرسمية السعودية): الأوامر والمراسيم الملكية، وقرارات مجلس الوزراء، والأنظمة واللوائح المنشورة وتعديلاتها، والقرارات الوزارية وقرارات الهيئات. يعيد أقرب القرارات مع معرّفها ونوعها وتاريخها ومقتطف منها.",
    strict: true,
    input_schema: {
      type: "object",
      properties: {
        query: { type: "string", description: "كلمات البحث، مثل: تعديل نظام العمل إجازة" },
        category: {
          type: "string",
          description: `نوع القرار لتضييق البحث، أو "" للكل. الأنواع: ${GAZETTE_CATEGORIES.join("، ")}`,
        },
      },
      required: ["query", "category"],
      additionalProperties: false,
    },
  },
  {
    name: "read_gazette",
    description:
      "يعيد نص قرار من أم القرى بمعرّفه (مثل uqn-4002572). النصوص الطويلة (الأنظمة واللوائح الكاملة) مقسّمة أجزاء: ابدأ بالجزء 1، والنتيجة تذكر عدد الأجزاء.",
    strict: true,
    input_schema: {
      type: "object",
      properties: {
        id: { type: "string", description: "معرّف القرار كما ظهر في نتائج search_gazette" },
        part: { type: "integer", description: "رقم الجزء، يبدأ من 1" },
      },
      required: ["id", "part"],
      additionalProperties: false,
    },
  },
];

/** ما قرأه الوكيل من أم القرى، لعرضه عند الاستشهاد */
interface GazetteSeen {
  ref: string;
  label: string;
  title: string;
  text: string;
  url: string;
}

export type AgentEvent = AskEvent;
export type ChatTurn = AskTurn;
export type { CitedArticle };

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

async function runGazetteTool(name: string, rawInput: unknown, seenGazette: Map<string, GazetteSeen>): Promise<string> {
  if (name === "search_gazette") {
    const input = gazetteSearchInput.parse(rawInput);
    const hits = await searchGazette(input.query, 8, input.category || null);
    if (hits.length === 0) return "لا توجد نتائج في أم القرى. جرّب كلمات أخرى أو احذف تحديد النوع.";
    return hits
      .map((h) => {
        const ref = gazetteRef(h.id);
        const label = [h.category, h.subtitle].filter(Boolean).join(" — ");
        if (!seenGazette.has(ref))
          seenGazette.set(ref, { ref, label: `أم القرى: ${h.category ?? "قرار"}`, title: h.title, text: h.snippet, url: h.url });
        return [`المعرّف: ${ref}`, `العنوان: ${h.title}`, label && `النوع والرقم: ${label}`, `تاريخ النشر: ${gazetteDate(h)}`, `مقتطف: ${h.snippet}`]
          .filter(Boolean)
          .join("\n");
      })
      .join("\n\n---\n\n");
  }
  const input = gazetteReadInput.parse(rawInput);
  const id = parseGazetteRef(input.id);
  const doc = id ? await getGazette(id) : null;
  if (!doc) return `المعرّف ${input.id} غير موجود.`;
  const { text, parts } = gazettePart(doc.body, input.part);
  const ref = gazetteRef(doc.id);
  const prev = seenGazette.get(ref);
  seenGazette.set(ref, {
    ref,
    label: `أم القرى: ${doc.category ?? "قرار"}`,
    title: doc.title,
    text: prev && prev.text.length > 2000 ? prev.text : text.slice(0, 6000),
    url: doc.url,
  });
  return [
    `المعرّف: ${ref}`,
    `العنوان: ${doc.title}`,
    doc.subtitle && `النوع والرقم: ${doc.category ?? ""} — ${doc.subtitle}`,
    `تاريخ النشر: ${gazetteDate(doc)}`,
    `الجزء ${Math.min(input.part, parts)} من ${parts}`,
    `النص:\n${text}`,
  ]
    .filter(Boolean)
    .join("\n");
}

function runTool(name: string, rawInput: unknown, seen: Map<string, LawArticle>): string {
  const index = getLawIndex();
  if (name === "search_laws") {
    const input = searchInput.parse(rawInput);
    const unknown = input.laws.filter((id) => !LAWS[id]);
    if (unknown.length) return `معرّفات غير معروفة: ${unknown.join("، ")}. استخدم المعرّفات الواردة في قائمة الأنظمة.`;
    const results = index.search(input.query, { lawIds: input.laws, limit: 10 });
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
  const ids = parsed.data.laws.filter((id) => LAWS[id]);
  const where = ids.length === 0 ? "الأنظمة" : ids.length === 1 ? LAWS[ids[0]].titleAr : `${LAWS[ids[0]].titleAr} وغيره`;
  return `يبحث في ${where}: «${parsed.data.query}»`;
}

function describeGazetteSearch(rawInput: unknown): string {
  const parsed = gazetteSearchInput.safeParse(rawInput);
  return parsed.success ? `يبحث في جريدة أم القرى: «${parsed.data.query}»` : "يبحث في جريدة أم القرى…";
}

/** يشغّل الوكيل ويبث الأحداث (حالة البحث ثم الجواب) */
const MODE_GUIDE: Record<AskOptions["mode"], string> = {
  search: "نمط الطلب: بحث قانوني. أجب عن السؤال من النصوص مع الاستشهاد.",
  analyze:
    "نمط الطلب: تحليل مستند. اقرأ المستند المرفق بعناية، ثم حلّله في ضوء الأنظمة المتاحة: لخّص مضمونه، وبيّن البنود المهمة وما يوافق الأنظمة أو يخالفها مستشهداً بالمواد. ميّز بين ما في المستند وما في الأنظمة. إن لم يُرفق مستند فاطلب من المستخدم إرفاقه.",
  compare:
    "نمط الطلب: مقارنة تشريعية. ابحث في كل طرف من أطراف المقارنة على حدة، ثم اعرض المقارنة في جدول (وجه المقارنة، الطرف الأول، الطرف الثاني) مع الاستشهاد بالمواد في كل خلية، ثم خلاصة قصيرة بأهم الفروق.",
};

function requestContext(opts: AskOptions): string {
  const scope = legalScopes.find((s) => s.id === opts.scope);
  const lines = [MODE_GUIDE[opts.mode]];
  if (scope && scope.id !== "all") lines.push(`النطاق القانوني الذي اختاره المستخدم: ${scope.titleAr}. ركّز بحثك فيه، ولا تتجاهل غيره إن احتاجه الجواب.`);
  const others = opts.countries.filter((c) => c !== "sa");
  if (opts.countries.length > 1)
    lines.push(`اختار المستخدم البحث في: ${placeLabel(opts.countries)}.`);
  if (others.length)
    lines.push("نصوص أنظمة الدول الخليجية غير السعودية لم تُضف إلى موئل بعد: نبّه المستخدم في سطر واحد أن الجواب من الأنظمة السعودية فقط، ولا تذكر أحكام تلك الدول من معرفتك.");
  return lines.join("\n");
}

function attachmentBlock(
  a: AskAttachment,
): Anthropic.Beta.Messages.BetaRequestDocumentBlock | Anthropic.Beta.Messages.BetaImageBlockParam {
  if (a.mediaType === "application/pdf")
    return { type: "document", title: a.name, source: { type: "base64", media_type: "application/pdf", data: a.data } };
  if (a.mediaType === "text/plain")
    return { type: "document", title: a.name, source: { type: "text", media_type: "text/plain", data: a.data } };
  if (a.mediaType === "image/jpeg" || a.mediaType === "image/png" || a.mediaType === "image/webp")
    return { type: "image", source: { type: "base64", media_type: a.mediaType, data: a.data } };
  // Word يُحوَّل إلى نص في المسار قبل الوصول هنا
  return { type: "document", title: a.name, source: { type: "text", media_type: "text/plain", data: a.data } };
}

export async function* askMawil(
  history: ChatTurn[],
  opts: AskOptions = { mode: "search", scope: "all", countries: ["sa"] },
  attachment?: AskAttachment,
): AsyncGenerator<AgentEvent> {
  const client = new Anthropic();
  const seen = new Map<string, LawArticle>();
  const seenGazette = new Map<string, GazetteSeen>();

  const messages: Anthropic.Beta.Messages.BetaMessageParam[] = history.map((t, i) =>
    attachment && i === 0 && t.role === "user"
      ? { role: t.role, content: [attachmentBlock(attachment), { type: "text", text: t.content }] }
      : { role: t.role, content: t.content },
  );
  const system: Anthropic.Beta.Messages.BetaTextBlockParam[] = [
    { type: "text", text: SYSTEM_PROMPT },
    { type: "text", text: requestContext(opts) },
  ];

  yield { type: "status", text: attachment ? "يقرأ المستند…" : "يقرأ السؤال…" };

  for (let step = 0; step < MAX_STEPS; step++) {
    const response = await client.beta.messages.create({
      model: MODEL,
      max_tokens: 16000,
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      output_config: { effort: "high" },
      cache_control: { type: "ephemeral" },
      system,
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
      const gazetteCited: CitedArticle[] = citedIds
        .map((id) => seenGazette.get(id))
        .filter((g): g is GazetteSeen => Boolean(g))
        .map((g) => ({
          id: g.ref,
          label: g.label,
          title: g.title,
          text: g.text,
          page: 0,
          sourceAr: "جريدة أم القرى",
          sourceUrl: g.url,
          href: `/library/sa/gazette/${g.ref.slice(4)}`,
        }));
      const index = getLawIndex();
      const articles: CitedArticle[] = citedIds
        .map((id) => seen.get(id) ?? index.get(id))
        .filter((a): a is LawArticle => Boolean(a))
        .map((a) => {
          const law = LAWS[a.lawId];
          return {
            id: a.id,
            label: articleLabel(a),
            title: a.title,
            text: a.text,
            page: a.page,
            lawId: a.lawId,
            sourceAr: law ? sourceById(law.source)?.shortAr : undefined,
            sourceUrl: law?.sourceUrl,
            amended: a.amended,
          };
        });
      yield { type: "answer", text, articles: [...articles, ...gazetteCited] };
      return;
    }

    const results: Anthropic.Beta.Messages.BetaToolResultBlockParam[] = [];
    for (const tool of toolUses) {
      if (tool.name === "search_laws") yield { type: "status", text: describeSearch(tool.input) };
      if (tool.name === "read_articles") yield { type: "status", text: "يقرأ نصوص المواد…" };
      if (tool.name === "search_gazette") yield { type: "status", text: describeGazetteSearch(tool.input) };
      if (tool.name === "read_gazette") yield { type: "status", text: "يقرأ قرار أم القرى…" };
      try {
        const content = tool.name.endsWith("_gazette")
          ? await runGazetteTool(tool.name, tool.input, seenGazette)
          : runTool(tool.name, tool.input, seen);
        results.push({ type: "tool_result", tool_use_id: tool.id, content });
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
