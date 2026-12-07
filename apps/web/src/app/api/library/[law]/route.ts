import { LAWS, articleLabel, lawArticles } from "@/lib/laws";

/** نظام واحد بمواده لتطبيق الجوال */
export async function GET(_req: Request, ctx: RouteContext<"/api/library/[law]">) {
  const { law } = await ctx.params;
  const meta = LAWS[law];
  if (!meta) return Response.json({ error: "غير موجود" }, { status: 404 });
  const articles = lawArticles(law).map((a) => ({
    id: a.id,
    label: articleLabel(a),
    numberLabel: a.numberLabel,
    kind: a.kind,
    title: a.title,
    section: a.section,
    text: a.text,
    amended: a.amended ?? false,
  }));
  return Response.json(
    { law: { id: meta.id, titleAr: meta.titleAr, type: meta.type, summary: meta.summary ?? "", issuance: meta.issuance ?? "" }, articles },
    { headers: { "Cache-Control": "public, s-maxage=86400, stale-while-revalidate=604800" } },
  );
}
