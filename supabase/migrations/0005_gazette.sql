-- جريدة أم القرى: القرارات والأنظمة المنشورة (قسم «قرارات وأنظمة»)
-- تُملأ من دالة uqn-sync (تلقائياً) ومن سكربت الأرشيف scripts/gazette/backfill.py

-- تطبيع عربي خفيف للبحث: إزالة التشكيل والتطويل وتوحيد الألف
create or replace function public.ar_norm(t text)
returns text
language sql
immutable
parallel safe
set search_path = ''
as $$
  select translate(
    regexp_replace(coalesce(t, ''), '[ً-ْٰـ]', '', 'g'),
    'أإآٱ',
    'اااا'
  )
$$;

create table if not exists public.gazette (
  id bigint primary key,              -- رقم المادة في موقع أم القرى (cms_article_id)
  np_id bigint unique,                -- رقمها في واجهة الموقع البرمجية
  title text not null,
  subtitle text,                      -- مثل: قرار وزير المالية رقم (443) وتاريخ 1448/06/12هـ
  category text,                      -- قرارات وزارية، مراسيم ملكية، لوائح وأنظمة…
  body text not null,
  hijri_date text,
  published_at timestamptz,
  url text not null,
  fetched_at timestamptz not null default now(),
  fts tsvector generated always as (
    setweight(to_tsvector('arabic'::regconfig, public.ar_norm(title || ' ' || coalesce(subtitle, ''))), 'A')
    || setweight(to_tsvector('arabic'::regconfig, public.ar_norm(left(body, 200000))), 'B')
  ) stored
);

create index if not exists gazette_fts_idx on public.gazette using gin (fts);
create index if not exists gazette_published_idx on public.gazette (published_at desc);
create index if not exists gazette_category_idx on public.gazette (category);

alter table public.gazette enable row level security;
drop policy if exists "gazette is public" on public.gazette;
create policy "gazette is public" on public.gazette for select to anon, authenticated using (true);

-- بحث مرتّب بالصلة (أي كلمة من كلمات السؤال)، مع مقتطف حول الكلمات المطابقة
create or replace function public.search_gazette(q text, lim int default 10, cat text default null)
returns table (
  id bigint, title text, subtitle text, category text, hijri_date text,
  published_at timestamptz, url text, snippet text, rank real
)
language sql
stable
set search_path = ''
as $$
  with words as (
    select distinct w from unnest(tsvector_to_array(to_tsvector('arabic'::regconfig, public.ar_norm(q)))) as w
  ),
  terms as (select string_agg(quote_literal(w), ' | ') as tq, array_agg(to_tsquery('arabic'::regconfig, quote_literal(w))) as each_q from words),
  -- كلمات السؤال كما كُتبت (لإبراز المقتطف من النص الأصلي بهمزاته)
  raw_terms as (
    select string_agg(distinct quote_literal(w), ' | ') as tq
    from unnest(tsvector_to_array(to_tsvector('arabic'::regconfig, q || ' ' || public.ar_norm(q)))) as w
  ),
  query as (
    select to_tsquery('arabic'::regconfig, terms.tq) as tsq, to_tsquery('arabic'::regconfig, raw_terms.tq) as hq, terms.each_q
    from terms, raw_terms where terms.tq is not null
  ),
  hits as (
    -- الأولوية لما يطابق كلمات أكثر من السؤال، ثم لكثافة المطابقة
    select g.*, query.hq,
           (select count(*) from unnest(query.each_q) t where g.fts @@ t) as matched,
           ts_rank_cd(g.fts, query.tsq, 1) as r
    from public.gazette g, query
    where g.fts @@ query.tsq and (cat is null or g.category = cat)
    order by matched desc, r desc, g.published_at desc
    limit least(greatest(lim, 1), 30)
  )
  select h.id, h.title, h.subtitle, h.category, h.hijri_date, h.published_at, h.url,
         ts_headline('arabic'::regconfig, left(h.body, 60000), h.hq,
                     'MaxWords=60, MinWords=25, MaxFragments=2, FragmentDelimiter=" … ", StartSel="", StopSel=""') as snippet,
         (h.matched + h.r)::real as rank
  from hits h
  order by h.matched desc, h.r desc, h.published_at desc
$$;

grant execute on function public.search_gazette(text, int, text) to anon, authenticated;
grant execute on function public.ar_norm(text) to anon, authenticated;
