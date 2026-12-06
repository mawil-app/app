"""استيراد الأنظمة من البوابة القانونية لوزارة العدل (laws.moj.gov.sa).

البوابة تعرض النص الرسمي مقسماً مادةً مادة، فلا نحتاج OCR.

الاستخدام:
  python3 scripts/laws/import_moj.py fetch <dir>      # ينزّل الفهرس وتفاصيل كل نظام إلى <dir>
  python3 scripts/laws/import_moj.py build <dir> <out.json>
"""

import html
import json
import re
import sys
import time
import urllib.request
from pathlib import Path

API = "https://laws-gateway.moj.gov.sa/apis/legislations/v1"
HEADERS = {
    "Accept": "application/json",
    "Content-Type": "application/json",
    "User-Agent": "Mozilla/5.0",
    "Origin": "https://laws.moj.gov.sa",
    "Referer": "https://laws.moj.gov.sa/",
}

# معرّفات ثابتة مقروءة للأنظمة المهمة (البقية تأخذ moj-<رقم>)
SLUGS = {
    "نظام المعاملات المدنية": "civil",
    "نظام الإثبات": "evidence",
    "الأدلة الإجرائية لنظام الإثبات": "evidence-guide",
    "ضوابط إجراءات الإثبات إلكترونياً": "evidence-e",
    "نظام الأحوال الشخصية": "personal",
    "لائحة نظام الأحوال الشخصية": "personal-reg",
    "نظام التحكيم": "arbitration",
    "اللائحة التنفيذية لنظام التحكيم": "arbitration-reg",
    "نظام المرافعات الشرعية": "procedure",
    "اللوائح التنفيذية لنظام المرافعات الشرعية": "procedure-reg",
    "نظام الإجراءات الجزائية": "criminal-procedure",
    "اللائحة التنفيذية لنظام الإجراءات الجزائية": "criminal-procedure-reg",
    "نظام الإفلاس": "bankruptcy",
    "اللائحة التنفيذية لنظام الإفلاس": "bankruptcy-reg",
    "نظام المحاكم التجارية": "commercial-courts",
    "اللائحة التنفيذية لنظام المحاكم التجارية": "commercial-courts-reg",
    "نظام التنفيذ ١٤٤٧هـ": "enforcement",
    "اللائحة التنفيذية لنظام التنفيذ ١٤٤٨هـ": "enforcement-reg",
    "نظام المحاماة": "advocacy",
    "اللائحة التنفيذية لنظام المحاماة ١٤٤٦هـ": "advocacy-reg",
    "قواعد السلوك المهني للمحامين": "advocacy-conduct",
    "نظام التوثيق": "notarization",
    "اللائحة التنفيذية لنظام التوثيق": "notarization-reg",
    "نظام التكاليف القضائية": "court-fees",
    "اللائحة التنفيذية لنظام التكاليف القضائية": "court-fees-reg",
    "نظام القضاء": "judiciary",
    "نظام مكافحة غسل الأموال": "aml",
    "نظام مكافحة جرائم الإرهاب وتمويله": "terrorism",
    "نظام التسجيل العيني للعقار.": "real-estate-registration",
    "اللائحة التنفيذية لنظام التسجيل العيني للعقار.": "real-estate-registration-reg",
    "نظام تملك غير السعوديين للعقار لعام ١٤٤٧هـ": "foreign-ownership",
    "اللائحة التنفيذية لنظام تملك غير السعوديين للعقار": "foreign-ownership-reg",
    "نظام ملكية الوحدات العقارية وفرزها وإدارتها": "strata",
    "نظام الرهن العقاري المسجل": "mortgage",
    "نظام التمويل العقاري": "real-estate-finance",
    "نظام الأحداث": "juveniles",
    "نظام حماية المبلغين والشهود والخبراء والضحايا": "witness-protection",
    "نظام نزع ملكية العقارات للمصلحة العامة ووضع اليد المؤقت على العقارات": "expropriation",
}

# نسخ أقدم حلّت محلها نسخ أحدث موجودة في البوابة
SUPERSEDED = {"نظام التنفيذ", "اللائحة التنفيذية لنظام التنفيذ"}


def request(path, body=None):
    data = json.dumps(body).encode() if body is not None else None
    req = urllib.request.Request(API + path, data=data, headers=HEADERS)
    for attempt in range(3):
        try:
            return json.load(urllib.request.urlopen(req, timeout=90))
        except Exception:
            if attempt == 2:
                raise
            time.sleep(3)


def fetch(out_dir: Path):
    out_dir.mkdir(parents=True, exist_ok=True)
    body = {
        "pageNumber": 1, "pageSize": 100, "keyword": "", "detailsKeyword": "", "LegalStatue": None,
        "classificationId": None, "sortingBy": 7, "statuteIssueDateFrom": None, "statuteIssueDateTo": None,
        "statuteName": "", "statutePublishDateFrom": None, "statutePublishDateTo": None, "statuteType": None,
        "isSearch": False, "identityNumber": "",
    }
    items = []
    while True:
        model = request("/statute/section-search", body)["model"]
        items += model["collection"]
        if body["pageNumber"] >= model["totalPages"]:
            break
        body["pageNumber"] += 1
    (out_dir / "index.json").write_text(json.dumps(items, ensure_ascii=False))
    for x in items:
        f = out_dir / f"{x['serial']}.json"
        if not f.exists():
            f.write_text(json.dumps(request(f"/statute/get-Statute-gateway-Detail?Serial={x['serial']}&identityNumber="), ensure_ascii=False))
            time.sleep(0.8)
    print(f"{len(items)} documents in {out_dir}")


# ---------- الأرقام الترتيبية ----------

def norm(s: str) -> str:
    s = re.sub(r"[ً-ٰٟـ]", "", s)
    s = re.sub("[إأآٱ]", "ا", s)
    return s.replace("ى", "ي").replace("ة", "ه").replace("ؤ", "و").replace("ئ", "ي")


UNITS = {"الاولي": 1, "الاول": 1, "الحاديه": 1, "الحادي": 1, "الثانيه": 2, "الثاني": 2, "الثالثه": 3, "الثاثه": 3, "الثالث": 3,
         "الرابعه": 4, "الرابع": 4, "الخامسه": 5, "الخامس": 5, "السادسه": 6, "السادس": 6, "السابعه": 7, "السابع": 7,
         "الثامنه": 8, "الثامن": 8, "التاسعه": 9, "التاسع": 9, "العاشره": 10, "العاشر": 10}
TENS = {f"ال{w}{e}": n for w, n in [("عشر", 20), ("ثلاث", 30), ("اربع", 40), ("خمس", 50), ("ست", 60), ("سبع", 70), ("ثمان", 80), ("تسع", 90)] for e in ("ون", "ين")}
HUNDREDS = {"المايه": 100, "الماه": 100, "المايتين": 200, "المايتان": 200, "المئتين": 200}
for w, n in [("ثلاث", 300), ("اربع", 400), ("خمس", 500), ("ست", 600), ("سبع", 700), ("ثمان", 800), ("تسع", 900)]:
    HUNDREDS[f"ال{w}مايه"] = n
    HUNDREDS[f"ال{w}ماه"] = n


def parse_ordinal(words: str):
    toks = [t.strip(":،,.()") for t in norm(words).split()]
    total, got, i = 0, False, 0
    while i < len(toks):
        t = toks[i]
        bare = t[1:] if t.startswith("و") and t[1:] in {**TENS, **UNITS} else t
        if bare in UNITS:
            total += UNITS[bare]
            got = True
            if i + 1 < len(toks) and toks[i + 1] in ("عشره", "عشر"):
                total += 10
                i += 1
        elif bare in TENS:
            total += TENS[bare]
            got = True
        elif t == "بعد" and i + 1 < len(toks) and toks[i + 1] in HUNDREDS:
            total += HUNDREDS[toks[i + 1]]
            i += 1
        elif t in HUNDREDS and not got:
            total += HUNDREDS[t]
            got = True
        elif t in ("مكرر", "مكررا"):
            pass
        else:
            break
        i += 1
    return total if got else None


DIGITS = str.maketrans("٠١٢٣٤٥٦٧٨٩", "0123456789")


def article_number(sequence: str):
    """«المادة الحادية والعشرون:» ← (21, "(21)")؛ «١/٢» ← (None, "1/2")"""
    s = sequence.strip().rstrip(":").strip()
    s = re.sub(r"(\S)(وال)", r"\1 \2", s)  # «السادسةوالعشرون»
    s = re.sub(r"^المادية\b", "المادة", s)
    m = re.match(r"^(المادة|القاعدة|البند)\s+(.*)$", s)
    if m:
        n = parse_ordinal(m.group(2))
        if n:
            bis = " مكرر" if "مكرر" in m.group(2) else ""
            return n, f"({n}{bis})", m.group(1)
        return None, s, m.group(1)
    n = parse_ordinal(s)
    if n:
        return n, f"({n})", "المادة"
    digits = s.translate(DIGITS)
    if re.fullmatch(r"\d+", digits):
        return int(digits), f"({digits})", "المادة"
    return None, digits, ""


def html_to_text(h: str) -> str:
    if not h:
        return ""
    h = re.sub(r"(?i)<br\s*/?>", "\n", h)
    h = re.sub(r"(?i)</(p|div|li|tr|h\d)>", "\n", h)
    h = re.sub(r"(?i)<li[^>]*>", "- ", h)
    h = re.sub(r"<[^>]+>", "", h)
    h = html.unescape(h).replace("\xa0", " ")
    lines = [re.sub(r"[ \t]+", " ", ln).strip() for ln in h.split("\n")]
    return "\n".join(ln for ln in lines if ln)


def build(src: Path, out: Path):
    index = json.loads((src / "index.json").read_text())
    laws, articles, used = [], [], set()
    for i, x in enumerate(index):
        model = json.loads((src / f"{x['serial']}.json").read_text())["model"]
        name = re.sub(r"\s+", " ", model["name"]).strip()
        if model.get("legalStatueName") != "ساري" or name in SUPERSEDED:
            continue
        slug = SLUGS.get(name) or SLUGS.get(name.rstrip(".")) or f"moj-{i}"
        assert slug not in used, slug
        used.add(slug)
        kind = "law" if model.get("legalType") == "نظام" else "regulation"
        count = 0

        def walk(items, path):
            nonlocal count
            for it in items or []:
                t = str(it.get("type"))
                if t == "1":
                    if str(it.get("isCancelled")) == "True":
                        continue
                    text = html_to_text(it.get("text") or "")
                    if not text:
                        continue
                    n, label, word = article_number(it.get("sequence") or "")
                    count += 1
                    articles.append({
                        "id": f"{slug}-{count}",
                        "lawId": slug,
                        "kind": kind,
                        "number": n,
                        "numberLabel": label if word in ("", "المادة") else f"{word} {label}",
                        "sourceTitle": name if kind == "regulation" else None,
                        "title": (it.get("name") or "").strip(),
                        "section": " — ".join(path),
                        "text": text,
                        "page": 0,
                        "amended": it.get("legalStatusName") not in (None, "اصلية"),
                    })
                else:
                    head = " ".join(p for p in [(it.get("sequence") or "").strip().rstrip(":"), (it.get("name") or "").strip()] if p)
                    walk(it.get("items"), path + ([head] if head else []))

        walk(model.get("statuteStructure"), [])
        if count == 0:
            continue
        laws.append({
            "id": slug,
            "titleAr": name,
            "type": model.get("legalType") or "",
            "kind": kind,
            "category": model.get("classificationName") or "",
            "issuance": model.get("issuanceDepartmentTool") or "",
            "summary": re.sub(r"\s+", " ", model.get("summary") or "").strip(),
            "sourceUrl": f"https://laws.moj.gov.sa/ar/legislation/{x['serial']}",
            "articles": count,
        })
    out.write_text(json.dumps({"source": "laws.moj.gov.sa", "laws": laws, "articles": articles}, ensure_ascii=False))
    print(f"{len(laws)} laws, {len(articles)} articles -> {out}")


if __name__ == "__main__":
    cmd = sys.argv[1]
    if cmd == "fetch":
        fetch(Path(sys.argv[2]))
    elif cmd == "build":
        build(Path(sys.argv[2]), Path(sys.argv[3]))
