import { LAWS, articleLabel, getLawIndex } from "@/lib/laws";

/** النصوص المرتبطة بمادة: أقرب المواد إليها في المعنى من الأنظمة المتاحة */
export async function GET(req: Request) {
  const id = new URL(req.url).searchParams.get("id") ?? "";
  const index = getLawIndex();
  const a = index.get(id);
  if (!a) return Response.json({ items: [] }, { status: 404 });
  const query = `${a.title} ${a.text.slice(0, 220)}`;
  const items = index
    .search(query, { limit: 12 })
    .filter((r) => r.id !== a.id)
    .slice(0, 6)
    .map((r) => ({ id: r.id, lawId: r.lawId, label: articleLabel(r), title: r.title, law: LAWS[r.lawId]?.titleAr ?? "", text: r.text.slice(0, 220) }));
  return Response.json({ items }, { headers: { "Cache-Control": "public, max-age=86400" } });
}
