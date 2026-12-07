-- Email support@mawil-app.com on every new signup (profile row insert).
-- Uses pg_net (async HTTP) + a send-only Resend key stored in Vault as 'resend_notify'.
create extension if not exists pg_net;

create or replace function public.notify_new_signup()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  k text;
  esc_name text := replace(replace(replace(coalesce(new.full_name, '—'), '&', '&amp;'), '<', '&lt;'), '>', '&gt;');
  esc_mail text := replace(replace(replace(coalesce(new.email, '—'), '&', '&amp;'), '<', '&lt;'), '>', '&gt;');
  kind text := case new.account_type::text
                 when 'individual' then 'فرد'
                 when 'professional' then 'مختص'
                 else coalesce(new.account_type::text, '—') end;
begin
  select decrypted_secret into k from vault.decrypted_secrets where name = 'resend_notify' limit 1;
  if k is null then return new; end if;

  perform net.http_post(
    url := 'https://api.resend.com/emails',
    headers := jsonb_build_object('Authorization', 'Bearer ' || k, 'Content-Type', 'application/json'),
    body := jsonb_build_object(
      'from', 'موئل <no-reply@mawil-app.com>',
      'to', jsonb_build_array('support@mawil-app.com'),
      'subject', 'تسجيل جديد: ' || coalesce(new.full_name, new.email, 'مستخدم'),
      'html',
        '<div dir="rtl" style="font-family:sans-serif;line-height:1.8">'
        || '<h2 style="margin:0 0 12px">حساب جديد في موئل</h2>'
        || '<p><b>الاسم:</b> ' || esc_name || '</p>'
        || '<p><b>الإيميل:</b> ' || esc_mail || '</p>'
        || '<p><b>نوع الحساب:</b> ' || kind || '</p>'
        || '<p><b>الوقت:</b> ' || to_char(now() at time zone 'Asia/Riyadh', 'YYYY-MM-DD HH24:MI') || ' (الرياض)</p>'
        || '</div>'
    )
  );
  return new;
exception when others then
  return new; -- never block a signup because of the notification
end;
$$;

revoke all on function public.notify_new_signup() from public, anon, authenticated;

drop trigger if exists notify_new_signup on public.profiles;
create trigger notify_new_signup
  after insert on public.profiles
  for each row execute function public.notify_new_signup();
