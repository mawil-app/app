"""أرشيف جريدة أم القرى: يمرّ على أرقام المواد في واجهة الموقع ويرسل قرارات قسم «قرارات وأنظمة» لدالة uqn-sync.

1) المسح (من أي جهاز يصل لموقع أم القرى):
   python3 backfill.py scan 1 27500 ids.json
   يحفظ أرقام المواد التابعة للقسم 21 مع تواريخها.

2) الإرسال (عبر واجهة Supabase الإدارية، والدالة تجلب النص وتحفظه):
   SUPABASE_ACCESS_TOKEN=... python3 backfill.py send ids.json
   يرسل دفعات من 20 رقماً عبر pg_net ويتجاوز المحفوظ مسبقاً.
"""
import concurrent.futures as cf
import json
import os
import sys
import time
import urllib.request

REF = "bdshcwmliutjpuixwvcz"
UA = {"User-Agent": "MawilGazetteSync/1.0 (+https://mawil-app.com)"}


def article(n):
    for _ in range(3):
        try:
            req = urllib.request.Request(f"https://www.uqn.gov.sa/api/article/{n}/json", headers=UA)
            with urllib.request.urlopen(req, timeout=30) as r:
                a = json.load(r).get("articles") or []
                return n, (a[0]["section_id"], a[0]["publish_time"]) if a else None
        except Exception:
            time.sleep(2)
    return n, "err"


def scan(lo, hi, out):
    found, errors = {}, []
    with cf.ThreadPoolExecutor(8) as ex:
        for n, v in ex.map(article, range(lo, hi)):
            if v == "err":
                errors.append(n)
            elif v and v[0] == 21:
                found[n] = v[1]
    json.dump({"ids": found, "errors": errors}, open(out, "w"), ensure_ascii=False)
    print(f"decisions: {len(found)}, errors: {len(errors)}")


def sql(query):
    req = urllib.request.Request(
        f"https://api.supabase.com/v1/projects/{REF}/database/query",
        data=json.dumps({"query": query}).encode(),
        headers={"Authorization": f"Bearer {os.environ.get('SUPABASE_ACCESS_TOKEN', 'proxy-injected')}", "Content-Type": "application/json"},
        method="POST",
    )
    with urllib.request.urlopen(req, timeout=60) as r:
        return json.load(r)


def send(path, batch=20, parallel=4):
    ids = sorted(int(n) for n in json.load(open(path))["ids"])
    have = {r["np_id"] for r in sql("select np_id from public.gazette where np_id is not null")}
    todo = [n for n in ids if n not in have]
    print(f"to fetch: {len(todo)} of {len(ids)}")
    pending = []
    for i in range(0, len(todo), batch):
        chunk = todo[i : i + batch]
        body = json.dumps({"np_ids": chunk}).replace("'", "''")
        rid = sql(
            "select net.http_post(url := 'https://" + REF + ".supabase.co/functions/v1/uqn-sync', "
            "headers := jsonb_build_object('x-sync-key', (select decrypted_secret from vault.decrypted_secrets where name = 'uqn_sync_key'), 'Content-Type', 'application/json'), "
            f"body := '{body}'::jsonb, timeout_milliseconds := 150000) as id"
        )[0]["id"]
        pending.append(rid)
        while len(pending) >= parallel:
            time.sleep(10)
            done = sql(f"select id, status_code, left(content, 200) c from net._http_response where id in ({','.join(map(str, pending))})")
            for d in done:
                if d["status_code"] is not None or d.get("c") is not None:
                    pending.remove(d["id"])
                    print(i, d["status_code"], d["c"], flush=True)
    while pending:
        time.sleep(10)
        done = sql(f"select id, status_code, left(content, 200) c from net._http_response where id in ({','.join(map(str, pending))})")
        for d in done:
            pending.remove(d["id"])
            print("final", d["status_code"], d["c"], flush=True)


if __name__ == "__main__":
    if sys.argv[1] == "scan":
        scan(int(sys.argv[2]), int(sys.argv[3]), sys.argv[4])
    else:
        send(sys.argv[2])
