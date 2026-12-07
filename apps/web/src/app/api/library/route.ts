import { LAWS, lawGroup } from "@/lib/laws";

/** فهرس المكتبة لتطبيق الجوال */
export async function GET() {
  const laws = Object.values(LAWS)
    .map((l) => ({ id: l.id, titleAr: l.titleAr, type: l.type, group: lawGroup(l), articles: l.articles }))
    .sort((a, b) => a.titleAr.localeCompare(b.titleAr, "ar"));
  return Response.json({ laws }, { headers: { "Cache-Control": "public, s-maxage=86400, stale-while-revalidate=604800" } });
}
