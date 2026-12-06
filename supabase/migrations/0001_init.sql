-- موئل: قاعدة البيانات الأولى (الحسابات، مساحتي، الخدمات، المراسلات، الإدارة)
-- كل جدول محمي بسياسات صفوف (RLS): لا يرى المستخدم إلا بياناته.

create extension if not exists pgcrypto;

-- ───────── الملفات الشخصية ─────────
create table public.profiles (
  id uuid primary key references auth.users on delete cascade,
  email text,
  full_name text not null default '',
  account_type text not null default 'individual' check (account_type in ('individual', 'professional')),
  role text not null default 'user' check (role in ('user', 'admin')),
  usage text check (usage in ('individual', 'student', 'researcher', 'practitioner', 'business', 'other')),
  country text not null default 'sa',
  prefs jsonb not null default '{}'::jsonb,
  activity_enabled boolean not null default true,
  suspended boolean not null default false,
  deletion_requested_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- هل المستخدم الحالي مدير، ومع تحقق إضافي (aal2)؟
create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from profiles where id = auth.uid() and role = 'admin')
     and coalesce(auth.jwt() ->> 'aal', 'aal1') = 'aal2';
$$;

create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into profiles (id, email, full_name, account_type)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data ->> 'full_name', ''),
    case when new.raw_user_meta_data ->> 'account_type' = 'professional' then 'professional' else 'individual' end
  );
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- منع المستخدم من رفع صلاحياته بنفسه
create or replace function public.protect_profile() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is not null and not public.is_admin() then
    new.role := old.role;
    new.suspended := old.suspended;
    new.email := old.email;
  end if;
  new.updated_at := now();
  return new;
end $$;
create trigger protect_profile before update on public.profiles
  for each row execute function public.protect_profile();

alter table public.profiles enable row level security;
create policy "own profile read" on public.profiles for select using (id = auth.uid() or public.is_admin());
create policy "own profile update" on public.profiles for update using (id = auth.uid() or public.is_admin());

-- ───────── طلبات الانضمام المهنية ─────────
create table public.provider_applications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users on delete cascade,
  kind text not null check (kind in ('lawyer', 'translator', 'arbitrator', 'formation')),
  is_org boolean not null default false,
  display_name text not null default '',
  country text not null default 'sa',
  city text,
  specialties text[] not null default '{}',
  years_experience int,
  qualifications text,
  languages text[] not null default '{}',
  license_number text,
  license_authority text,
  bio text,
  services text,
  avatar_path text,
  status text not null default 'draft'
    check (status in ('draft', 'pending', 'needs_info', 'approved', 'rejected', 'suspended')),
  admin_note text,
  submitted_at timestamptz,
  reviewed_at timestamptz,
  reviewed_by uuid references auth.users,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- المختص لا يغيّر حالة طلبه إلا إلى «قيد المراجعة» عند الإرسال
create or replace function public.protect_application() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is not null and not public.is_admin() then
    if new.status is distinct from old.status
       and not (new.status = 'pending' and old.status in ('draft', 'needs_info', 'rejected')) then
      new.status := old.status;
    end if;
    if new.status = 'pending' and old.status <> 'pending' then new.submitted_at := now(); end if;
    new.admin_note := old.admin_note;
    new.reviewed_at := old.reviewed_at;
    new.reviewed_by := old.reviewed_by;
  end if;
  new.updated_at := now();
  return new;
end $$;
create trigger protect_application before update on public.provider_applications
  for each row execute function public.protect_application();

create or replace function public.application_insert_guard() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is not null and not public.is_admin() then
    if new.status not in ('draft', 'pending') then new.status := 'draft'; end if;
    if new.status = 'pending' then new.submitted_at := now(); end if;
    new.admin_note := null; new.reviewed_at := null; new.reviewed_by := null;
  end if;
  return new;
end $$;
create trigger application_insert_guard before insert on public.provider_applications
  for each row execute function public.application_insert_guard();

alter table public.provider_applications enable row level security;
create policy "own application" on public.provider_applications for select using (user_id = auth.uid() or public.is_admin());
create policy "create own application" on public.provider_applications for insert with check (user_id = auth.uid());
create policy "update own application" on public.provider_applications for update using (user_id = auth.uid() or public.is_admin());

-- الملف المهني العام: المعتمدون فقط، وبلا بيانات حساسة
create or replace view public.public_providers as
  select id, user_id, kind, is_org, display_name, country, city, specialties, years_experience,
         qualifications, languages, license_authority, bio, services, avatar_path,
         (license_number is not null) as license_verified, reviewed_at as verified_at
  from public.provider_applications where status = 'approved';
grant select on public.public_providers to anon, authenticated;

-- مستندات التحقق (خاصة: للمختص والإدارة فقط)
create table public.provider_documents (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users on delete cascade,
  path text not null,
  name text not null,
  kind text not null default 'license',
  created_at timestamptz not null default now()
);
alter table public.provider_documents enable row level security;
create policy "own docs" on public.provider_documents for select using (user_id = auth.uid() or public.is_admin());
create policy "add own docs" on public.provider_documents for insert with check (user_id = auth.uid());
create policy "delete own docs" on public.provider_documents for delete using (user_id = auth.uid());

-- ───────── مساحتي ─────────
create table public.folders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users on delete cascade default auth.uid(),
  title text not null,
  description text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.folders enable row level security;
create policy "own folders" on public.folders for all using (user_id = auth.uid()) with check (user_id = auth.uid());

create table public.conversations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users on delete cascade default auth.uid(),
  folder_id uuid references public.folders on delete set null,
  title text not null default '',
  options jsonb not null default '{}'::jsonb,
  turns jsonb not null default '[]'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.conversations enable row level security;
create policy "own conversations" on public.conversations for all using (user_id = auth.uid()) with check (user_id = auth.uid());

-- عنصر محفوظ: مادة، نظام، إجابة، حكم، بحث، مختص، ملاحظة، مستند
create table public.saved_items (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users on delete cascade default auth.uid(),
  folder_id uuid references public.folders on delete set null,
  kind text not null check (kind in ('article', 'law', 'answer', 'ruling', 'research', 'provider', 'note', 'document', 'quote')),
  ref_id text,
  title text not null default '',
  body text,
  meta jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index on public.saved_items (user_id, kind);
alter table public.saved_items enable row level security;
create policy "own items" on public.saved_items for all using (user_id = auth.uid()) with check (user_id = auth.uid());

-- سجل النشاط (لـ«استكمل من حيث توقفت»)، يتحكم فيه المستخدم ويحذفه
create table public.activity (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users on delete cascade default auth.uid(),
  kind text not null check (kind in ('search', 'law', 'article', 'request')),
  ref_id text,
  title text not null,
  href text not null,
  created_at timestamptz not null default now()
);
create index on public.activity (user_id, created_at desc);
alter table public.activity enable row level security;
create policy "own activity" on public.activity for all using (user_id = auth.uid()) with check (user_id = auth.uid());

-- ───────── الخدمات ─────────
create table public.service_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users on delete cascade default auth.uid(),
  kind text not null check (kind in ('lawyer', 'translator', 'arbitrator', 'formation')),
  country text not null,
  city text,
  scope text,
  specialties text[] not null default '{}',
  details jsonb not null default '{}'::jsonb,
  title text not null,
  description text not null,
  -- ما وافق المستخدم على مشاركته من بحثه (لا يُشارك تلقائياً)
  shared_context text,
  target_provider uuid references public.provider_applications on delete set null,
  status text not null default 'open' check (status in ('draft', 'open', 'in_progress', 'completed', 'cancelled')),
  accepted_offer uuid,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.service_requests enable row level security;

create or replace function public.my_provider() returns public.provider_applications
language sql stable security definer set search_path = public as $$
  select * from provider_applications where user_id = auth.uid() and status = 'approved';
$$;

create table public.offers (
  id uuid primary key default gen_random_uuid(),
  request_id uuid not null references public.service_requests on delete cascade,
  provider_id uuid not null references public.provider_applications on delete cascade,
  provider_user uuid not null references auth.users on delete cascade default auth.uid(),
  -- عرض سعر، أو (للتحكيم) قبول ترشيح مع إقرار الاستقلالية والحياد
  offer_type text not null default 'quote' check (offer_type in ('quote', 'appointment')),
  price numeric,
  currency text default 'SAR',
  duration_days int,
  message text not null,
  disclosure text,
  status text not null default 'sent' check (status in ('sent', 'accepted', 'declined', 'withdrawn')),
  created_at timestamptz not null default now(),
  unique (request_id, provider_id)
);
alter table public.offers enable row level security;

-- دوال مساعدة للسياسات (تتجنب التداخل الدائري بين سياسات الجداول)
create or replace function public.owns_request(rid uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from service_requests where id = rid and user_id = auth.uid());
$$;
create or replace function public.provider_sees_request(rid uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from service_requests r join provider_applications p
      on p.user_id = auth.uid() and p.status = 'approved' and p.kind = r.kind
    where r.id = rid and (
      (r.status = 'open' and (r.target_provider is null or r.target_provider = p.id))
      or exists (select 1 from offers o where o.request_id = r.id and o.provider_id = p.id)
    )
  );
$$;
create or replace function public.accepted_provider_for(rid uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from service_requests r join offers o on o.id = r.accepted_offer
    where r.id = rid and o.provider_user = auth.uid()
  );
$$;
create or replace function public.is_approved_provider(pid uuid, uid uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from provider_applications where id = pid and user_id = uid and status = 'approved');
$$;

-- يرى المختص المعتمد الطلبات المفتوحة في تخصصه، أو الموجهة إليه، أو التي قدّم لها عرضاً
create policy "requests: owner" on public.service_requests for all using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "requests: matching providers" on public.service_requests for select using (public.provider_sees_request(id));

create policy "offers: provider" on public.offers for all using (provider_user = auth.uid()) with check (
  provider_user = auth.uid() and public.is_approved_provider(provider_id, auth.uid())
);
create policy "offers: request owner reads" on public.offers for select using (public.owns_request(request_id));
create policy "offers: request owner decides" on public.offers for update using (public.owns_request(request_id));

-- مرفقات الطلبات
create table public.request_files (
  id uuid primary key default gen_random_uuid(),
  request_id uuid not null references public.service_requests on delete cascade,
  user_id uuid not null references auth.users on delete cascade default auth.uid(),
  path text not null,
  name text not null,
  created_at timestamptz not null default now()
);
alter table public.request_files enable row level security;
create policy "request files: owner" on public.request_files for all using (user_id = auth.uid()) with check (user_id = auth.uid());
-- المختص يرى المرفقات بعد قبول عرضه فقط
create policy "request files: accepted provider" on public.request_files for select using (public.accepted_provider_for(request_id));

-- ───────── المراسلات ─────────
create table public.threads (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references auth.users on delete cascade,
  provider_user uuid not null references auth.users on delete cascade,
  provider_id uuid references public.provider_applications on delete set null,
  request_id uuid references public.service_requests on delete set null,
  subject text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (client_id, provider_user, request_id)
);
alter table public.threads enable row level security;
create policy "threads: parties" on public.threads for select using (auth.uid() in (client_id, provider_user));
-- العميل يبدأ المحادثة مع مختص معتمد
create policy "threads: client starts" on public.threads for insert with check (
  client_id = auth.uid() and public.is_approved_provider(provider_id, provider_user)
);

create table public.messages (
  id uuid primary key default gen_random_uuid(),
  thread_id uuid not null references public.threads on delete cascade,
  sender_id uuid not null references auth.users on delete cascade default auth.uid(),
  body text not null check (length(body) between 1 and 8000),
  created_at timestamptz not null default now()
);
create index on public.messages (thread_id, created_at);
alter table public.messages enable row level security;
create policy "messages: parties read" on public.messages for select using (
  exists (select 1 from threads t where t.id = thread_id and auth.uid() in (t.client_id, t.provider_user))
);
create policy "messages: parties write" on public.messages for insert with check (
  sender_id = auth.uid()
  and exists (select 1 from threads t where t.id = thread_id and auth.uid() in (t.client_id, t.provider_user))
);

-- ───────── الإشعارات ─────────
create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users on delete cascade,
  title text not null,
  body text,
  href text,
  read_at timestamptz,
  created_at timestamptz not null default now()
);
create index on public.notifications (user_id, created_at desc);
alter table public.notifications enable row level security;
create policy "own notifications" on public.notifications for select using (user_id = auth.uid());
create policy "mark read" on public.notifications for update using (user_id = auth.uid());
create policy "own notifications delete" on public.notifications for delete using (user_id = auth.uid());

create or replace function public.notify(uid uuid, t text, b text, h text) returns void
language sql security definer set search_path = public as $$
  insert into notifications (user_id, title, body, href) values (uid, t, b, h);
$$;
revoke execute on function public.notify(uuid, text, text, text) from public, anon, authenticated;

create or replace function public.on_offer() returns trigger
language plpgsql security definer set search_path = public as $$
declare r service_requests;
begin
  select * into r from service_requests where id = new.request_id;
  if tg_op = 'INSERT' then
    perform notify(r.user_id, 'وصلك عرض جديد', r.title, '/requests/' || r.id);
  elsif new.status = 'accepted' and old.status <> 'accepted' then
    update service_requests set status = 'in_progress', accepted_offer = new.id where id = r.id;
    insert into threads (client_id, provider_user, provider_id, request_id, subject)
      values (r.user_id, new.provider_user, new.provider_id, r.id, r.title)
      on conflict do nothing;
    perform notify(new.provider_user, 'قُبل عرضك', r.title, '/pro');
  end if;
  return new;
end $$;
create trigger on_offer after insert or update on public.offers for each row execute function public.on_offer();

create or replace function public.on_application_status() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if new.status is distinct from old.status and new.status in ('approved', 'rejected', 'needs_info', 'suspended') then
    perform notify(new.user_id,
      case new.status
        when 'approved' then 'تم اعتماد حسابك المهني'
        when 'rejected' then 'لم يُعتمد طلب الانضمام'
        when 'needs_info' then 'طلب الانضمام يحتاج استكمال بيانات'
        else 'عُلّق حسابك المهني' end,
      new.admin_note, '/pro');
  end if;
  if new.status = 'pending' and old.status is distinct from 'pending' then
    insert into notifications (user_id, title, body, href)
      select id, 'طلب انضمام جديد', new.display_name, '/admin/applications' from profiles where role = 'admin';
  end if;
  return new;
end $$;
create trigger on_application_status after update on public.provider_applications
  for each row execute function public.on_application_status();

create or replace function public.on_message() returns trigger
language plpgsql security definer set search_path = public as $$
declare t threads;
begin
  select * into t from threads where id = new.thread_id;
  update threads set updated_at = now() where id = t.id;
  perform notify(case when new.sender_id = t.client_id then t.provider_user else t.client_id end,
    'رسالة جديدة', left(new.body, 120), '/messages/' || t.id);
  return new;
end $$;
create trigger on_message after insert on public.messages for each row execute function public.on_message();

-- ───────── البلاغات والإدارة ─────────
create table public.reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid not null references auth.users on delete cascade default auth.uid(),
  target_type text not null,
  target_id text not null,
  reason text not null,
  status text not null default 'open' check (status in ('open', 'resolved', 'dismissed')),
  created_at timestamptz not null default now()
);
alter table public.reports enable row level security;
create policy "report create" on public.reports for insert with check (reporter_id = auth.uid());
create policy "report read" on public.reports for select using (reporter_id = auth.uid() or public.is_admin());
create policy "report admin" on public.reports for update using (public.is_admin());

create table public.admin_audit (
  id bigint generated always as identity primary key,
  admin_id uuid not null references auth.users default auth.uid(),
  action text not null,
  target_type text not null,
  target_id text not null,
  detail jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
alter table public.admin_audit enable row level security;
create policy "audit admin read" on public.admin_audit for select using (public.is_admin());
create policy "audit admin write" on public.admin_audit for insert with check (public.is_admin() and admin_id = auth.uid());

-- نظرة الإدارة على الطلبات: الحالة فقط، دون الوصف والمرفقات
create or replace function public.admin_requests_overview()
returns table (id uuid, kind text, country text, status text, offers bigint, created_at timestamptz)
language sql stable security definer set search_path = public as $$
  select r.id, r.kind, r.country, r.status, (select count(*) from offers o where o.request_id = r.id), r.created_at
  from service_requests r where public.is_admin() order by r.created_at desc limit 200;
$$;

create or replace function public.admin_stats() returns jsonb
language sql stable security definer set search_path = public as $$
  select case when public.is_admin() then jsonb_build_object(
    'users', (select count(*) from profiles),
    'individuals', (select count(*) from profiles where account_type = 'individual'),
    'professionals', (select count(*) from profiles where account_type = 'professional'),
    'pending', (select count(*) from provider_applications where status = 'pending'),
    'approved', (select count(*) from provider_applications where status = 'approved'),
    'requests', (select count(*) from service_requests),
    'open_requests', (select count(*) from service_requests where status = 'open'),
    'conversations', (select count(*) from conversations),
    'reports', (select count(*) from reports where status = 'open')
  ) else null end;
$$;

-- ───────── التخزين ─────────
insert into storage.buckets (id, name, public) values ('verification', 'verification', false) on conflict do nothing;
insert into storage.buckets (id, name, public) values ('requests', 'requests', false) on conflict do nothing;
insert into storage.buckets (id, name, public) values ('avatars', 'avatars', true) on conflict do nothing;

-- كل مستخدم يرفع داخل مجلد باسم معرّفه
create policy "verification own" on storage.objects for all
  using (bucket_id = 'verification' and ((storage.foldername(name))[1] = auth.uid()::text or public.is_admin()))
  with check (bucket_id = 'verification' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "requests own" on storage.objects for all
  using (bucket_id = 'requests' and (storage.foldername(name))[1] = auth.uid()::text)
  with check (bucket_id = 'requests' and (storage.foldername(name))[1] = auth.uid()::text);
create or replace function public.can_read_request_file(p text) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from request_files f where f.path = p and public.accepted_provider_for(f.request_id));
$$;
create policy "requests accepted provider" on storage.objects for select using (
  bucket_id = 'requests' and public.can_read_request_file(name)
);
create policy "avatars read" on storage.objects for select using (bucket_id = 'avatars');
create policy "avatars own" on storage.objects for insert with check (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "avatars update" on storage.objects for update using (bucket_id = 'avatars' and (storage.foldername(name))[1] = auth.uid()::text);
