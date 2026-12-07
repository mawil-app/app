-- تشغيل مزامنة أم القرى كل ثلاث ساعات (الدالة uqn-sync، والمفتاح في Vault باسم uqn_sync_key)
create extension if not exists pg_cron;

select cron.unschedule(jobid) from cron.job where jobname = 'uqn-sync';

select cron.schedule(
  'uqn-sync',
  '17 */3 * * *',
  $$
  select net.http_post(
    url := 'https://bdshcwmliutjpuixwvcz.supabase.co/functions/v1/uqn-sync',
    headers := jsonb_build_object(
      'x-sync-key', (select decrypted_secret from vault.decrypted_secrets where name = 'uqn_sync_key'),
      'Content-Type', 'application/json'
    ),
    body := '{}'::jsonb,
    timeout_milliseconds := 150000
  );
  $$
);
