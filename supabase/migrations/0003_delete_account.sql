-- حذف الحساب فوراً من داخل الموقع أو التطبيق (تشترطه أبل)
-- يحذف المستخدم الحالي من auth.users، وتُحذف بياناته المرتبطة تلقائياً (on delete cascade)

alter table public.provider_applications drop constraint if exists provider_applications_reviewed_by_fkey;
alter table public.provider_applications
  add constraint provider_applications_reviewed_by_fkey foreign key (reviewed_by) references auth.users on delete set null;

create or replace function public.delete_my_account()
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if auth.uid() is null then
    raise exception 'not authenticated';
  end if;
  delete from storage.objects where owner_id = auth.uid()::text;
  delete from auth.users where id = auth.uid();
end;
$$;

revoke all on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;
