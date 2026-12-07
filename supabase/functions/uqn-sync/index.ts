// مزامنة جريدة أم القرى (قسم «قرارات وأنظمة») إلى جدول public.gazette
//
// POST بدون جسم: يقرأ موجز RSS للقسم ويضيف ما لم يُحفظ بعد (يشغّله pg_cron دورياً).
// POST {"np_ids":[...]}: يجلب مواد بأرقامها في واجهة الموقع (للأرشيف، من scripts/gazette/backfill.py).
// يتطلب الترويسة x-sync-key مساوية للسر SYNC_KEY.

import { createClient } from "npm:@supabase/supabase-js@2";

const SITE = "https://www.uqn.gov.sa";
const DECISIONS_FEED = `${SITE}/rssFeed/21`;
const DECISIONS_SECTION = 21;
const UA = { "User-Agent": "MawilGazetteSync/1.0 (+https://mawil-app.com)" };

const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, {
  auth: { persistSession: false },
});

function decode(s: string): string {
  return s
    .replace(/&nbsp;/g, " ")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&amp;/g, "&");
}

function htmlToText(html: string): string {
  return decode(
    html
      .replace(/<(script|style)[\s\S]*?<\/\1>/gi, "")
      .replace(/<br\s*\/?>/gi, "\n")
      .replace(/<\/(p|div|li|h[1-6]|tr|table)>/gi, "\n")
      .replace(/<\/t[dh]>/gi, " | ")
      .replace(/<[^>]+>/g, ""),
  )
    .replace(/[‎‏‪-‮]/g, "")
    .replace(/[ \t ]+/g, " ")
    .split("\n")
    .map((l) => l.trim().replace(/\s*\|\s*$/, ""))
    .filter(Boolean)
    .join("\n");
}

const pick = (re: RegExp, s: string) => {
  const m = s.match(re);
  return m ? htmlToText(m[1]).trim() : null;
};

interface Item {
  id: number;
  np_id: number | null;
  title: string;
  subtitle: string | null;
  category: string | null;
  body: string;
  hijri_date: string | null;
  published_at: string | null;
  url: string;
}

/** يقرأ صفحة القرار ويستخرج حقوله */
async function fetchItem(url: string, publishedAt: string | null, knownId?: number): Promise<Item | null> {
  const res = await fetch(url, { headers: UA });
  if (!res.ok) return null;
  const html = await res.text();
  const id = knownId ?? Number(url.match(/\/(\d+)(?:[/?#]|$)/)?.[1]);
  const bodyHtml = html.match(/<article id="article-content"[^>]*>([\s\S]*?)<\/article>/)?.[1];
  const title = pick(/<h1 class="article-title">([\s\S]*?)<\/h1>/, html);
  if (!id || !bodyHtml || !title) return null;
  const crumbs = [...html.matchAll(/class="breadcrumbs-title breadcrumbs-section" title="([^"]+)"/g)].map((m) => decode(m[1]));
  const dates = html.match(/<div class="date-item">\s*<span>\s*([\d-]+)\s*الموافق\s*([\d-]+)/);
  let published = publishedAt;
  if (!published && dates) {
    const [d, m, y] = dates[2].split("-");
    published = `${y}-${m}-${d}T12:00:00+03:00`;
  }
  return {
    id,
    np_id: Number(html.match(/api\/article\/(\d+)\/json/)?.[1]) || null,
    title,
    subtitle: pick(/<p class="article-subtitle">([\s\S]*?)<\/p>/, html),
    category: crumbs[1] ?? crumbs[0] ?? null,
    body: htmlToText(bodyHtml),
    hijri_date: dates ? dates[1].split("-").map((x, i) => (i ? x.padStart(2, "0") : x)).join("/") : null,
    published_at: published,
    url,
  };
}

async function save(items: Item[]) {
  if (!items.length) return;
  const { error } = await db.from("gazette").upsert(items.map((i) => ({ ...i, fetched_at: new Date().toISOString() })));
  if (error) throw new Error(error.message);
}

/** الجديد من موجز RSS */
async function syncFeed() {
  const feedRes = await fetch(DECISIONS_FEED, { headers: UA });
  const xml = await feedRes.text();
  if (!feedRes.ok || !xml.includes("<item>")) throw new Error(`feed ${feedRes.status}: ${xml.slice(0, 200)}`);
  const tag = (block: string, name: string) =>
    block.match(new RegExp(`<${name}>\\s*(?:<!\\[CDATA\\[)?\\s*([\\s\\S]*?)\\s*(?:\\]\\]>)?\\s*</${name}>`))?.[1] ?? "";
  const entries = [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)]
    .map((m) => {
      const url = tag(m[1], "link");
      const date = new Date(tag(m[1], "pubDate"));
      return { url, date: isNaN(+date) ? null : date.toISOString(), id: Number(url.match(/(\d+)\/?$/)?.[1]) };
    })
    .filter((e) => e.id && e.url.startsWith(SITE));
  const { data: have } = await db.from("gazette").select("id").in("id", entries.map((e) => e.id));
  const known = new Set((have ?? []).map((r) => Number(r.id)));
  const fresh = entries.filter((e) => !known.has(e.id));
  const items: Item[] = [];
  for (const e of fresh) {
    const it = await fetchItem(e.url, e.date);
    if (it) items.push(it);
  }
  await save(items);
  return { feed: entries.length, added: items.length, failed: fresh.length - items.length };
}

/** مواد بأرقامها في الواجهة البرمجية (للأرشيف) */
async function syncIds(npIds: number[]) {
  const items: Item[] = [];
  let skipped = 0;
  for (const np of npIds) {
    const r = await fetch(`${SITE}/api/article/${np}/json`, { headers: UA });
    const a = r.ok ? (await r.json()).articles?.[0] : null;
    if (!a || a.section_id !== DECISIONS_SECTION || !a.permalink) {
      skipped++;
      continue;
    }
    const it = await fetchItem(a.permalink, a.publish_time ? `${a.publish_time.replace(" ", "T")}+03:00` : null, Number(a.cms_article_id));
    if (it) items.push({ ...it, np_id: np, category: a.sub_section_name || it.category });
  }
  await save(items);
  return { checked: npIds.length, added: items.length, skipped };
}

Deno.serve(async (req) => {
  if (req.headers.get("x-sync-key") !== Deno.env.get("SYNC_KEY")) return new Response("forbidden", { status: 403 });
  try {
    const body = req.headers.get("content-type")?.includes("json") ? await req.json().catch(() => ({})) : {};
    const npIds: number[] = Array.isArray(body?.np_ids) ? body.np_ids.map(Number).filter(Boolean).slice(0, 80) : [];
    const result = npIds.length ? await syncIds(npIds) : await syncFeed();
    return Response.json({ ok: true, ...result });
  } catch (e) {
    return Response.json({ ok: false, error: String(e) }, { status: 500 });
  }
});
