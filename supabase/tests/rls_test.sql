-- اختبار صلاحيات: مستفيد، مختص، مدير
\set ON_ERROR_STOP on
grant select, insert, update, delete on all tables in schema public to authenticated;
grant select on all tables in schema storage to authenticated;

insert into auth.users (id, email, raw_user_meta_data) values
 ('00000000-0000-0000-0000-00000000000a', 'client@test', '{"full_name":"عميل","account_type":"individual"}'),
 ('00000000-0000-0000-0000-00000000000b', 'pro@test', '{"full_name":"محامٍ","account_type":"professional"}'),
 ('00000000-0000-0000-0000-00000000000c', 'admin@test', '{"full_name":"مدير"}'),
 ('00000000-0000-0000-0000-00000000000d', 'other@test', '{}');
update profiles set role = 'admin' where email = 'admin@test';
select email, account_type, role from profiles order by email;

create or replace function as_user(u text, aal text default 'aal1') returns void language plpgsql as $$
begin
  perform set_config('request.jwt.claim.sub', u, true);
  perform set_config('request.jwt.claims', json_build_object('sub', u, 'aal', aal)::text, true);
  execute 'set local role authenticated';
end $$;

begin;
-- العميل يحاول ترقية نفسه لمدير: يجب أن يُرفض بصمت
select as_user('00000000-0000-0000-0000-00000000000a');
update profiles set role = 'admin', full_name = 'عميل ١' where id = auth.uid();
select 'self-promote blocked' as test, role = 'user' as ok from profiles where id = auth.uid();
select 'client sees only self' as test, count(*) = 1 as ok from profiles;
insert into folders (title) values ('المسؤولية المدنية');
insert into service_requests (kind, country, title, description) values ('lawyer', 'sa', 'نزاع عمالي', 'وصف خاص');
commit;

begin;
-- المختص يتقدم ويحاول اعتماد نفسه
select as_user('00000000-0000-0000-0000-00000000000b');
insert into provider_applications (user_id, kind, display_name, status) values (auth.uid(), 'lawyer', 'مكتب', 'approved');
select 'pro cannot self-approve' as test, status = 'draft' as ok from provider_applications;
update provider_applications set status = 'pending';
select 'pro can submit' as test, status = 'pending' as ok from provider_applications;
select 'pending pro sees no requests' as test, count(*) = 0 as ok from service_requests;
select 'pro cannot see client folders' as test, count(*) = 0 as ok from folders;
commit;

begin;
-- المدير بلا تحقق إضافي لا يرى شيئاً
select as_user('00000000-0000-0000-0000-00000000000c', 'aal1');
select 'admin without mfa blocked' as test, count(*) = 1 as ok from profiles;
commit;

begin;
select as_user('00000000-0000-0000-0000-00000000000c', 'aal2');
select 'admin with mfa sees all' as test, count(*) = 4 as ok from profiles;
update provider_applications set status = 'approved', admin_note = 'مرحباً';
select 'admin cannot read request content' as test, count(*) = 0 as ok from service_requests;
select 'admin overview works' as test, count(*) = 1 as ok from admin_requests_overview();
select 'admin stats' as test, (admin_stats() ->> 'users')::int = 4 as ok;
commit;

begin;
select as_user('00000000-0000-0000-0000-00000000000b');
select 'approved pro sees open request' as test, count(*) = 1 as ok from service_requests;
insert into offers (request_id, provider_id, price, message)
  select r.id, p.id, 1500, 'أستطيع المساعدة' from service_requests r, provider_applications p;
select 'pro got approval notice' as test, count(*) = 1 as ok from notifications;
commit;

begin;
select as_user('00000000-0000-0000-0000-00000000000d');
select 'stranger sees no requests/offers' as test, (select count(*) from service_requests) + (select count(*) from offers) = 0 as ok;
select 'public providers visible' as test, count(*) = 1 as ok from public_providers;
commit;

begin;
select as_user('00000000-0000-0000-0000-00000000000a');
select 'client sees offer' as test, count(*) = 1 as ok from offers;
update offers set status = 'accepted';
select 'request in progress' as test, status = 'in_progress' as ok from service_requests;
select 'thread created' as test, count(*) = 1 as ok from threads;
insert into messages (thread_id, body) select id, 'مرحباً' from threads;
commit;

begin;
select as_user('00000000-0000-0000-0000-00000000000b');
select 'pro reads message' as test, count(*) = 1 as ok from messages;
select 'pro notified of message' as test, count(*) >= 1 as ok from notifications where title = 'رسالة جديدة';
commit;

begin;
select as_user('00000000-0000-0000-0000-00000000000d');
select 'stranger cannot read messages' as test, count(*) = 0 as ok from messages;
commit;
