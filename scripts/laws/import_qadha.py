"""استيراد أنظمة من كتب «قضاء» المصورة (PDF) بعد OCR، لأي نظام.

الخطوات لكل كتاب:
  1. OCR لكل صفحة إلى <ocr_dir>/<slug>/page-NNNN.txt (انظر README).
  2. عناوين المواد من طبقة النص: layer_headings.py <pdf> <heads_dir>/<slug>.json
  3. python3 import_qadha.py <books.json> <ocr_dir> <heads_dir> <out.json>

books.json: قائمة كتب، لكل كتاب slug والعنوان، واختيارياً segments لكتب تجمع أكثر من نظام:
  {"slug": "zakat-tax", "title": "...", "segments": [
      {"from": 8, "id": "zakat", "title": "نظام جباية الزكاة", "type": "نظام"},
      {"from": 103, "id": "vat", "title": "نظام ضريبة القيمة المضافة", "type": "نظام"},
      {"from": 300, "skip": true}]}
الصفحات قبل أول segment تُتجاهل (مقدمات)، و skip يتجاهل نطاقاً مكرراً في مصدر آخر.
"""

import json
import re
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
from parse_ocr import SECTION, clean_lines, layer_number, norm, parse_ordinal  # noqa: E402


def segment_for(book, page):
    segs = book.get("segments") or [{"from": 1, "id": book["slug"], "title": book["title"], "type": book.get("type", "نظام")}]
    cur = None
    for s in segs:
        if page >= s["from"]:
            cur = s
    return cur


def parse_book(book, ocr_dir: Path, heads_path: Path):
    pages = sorted((ocr_dir / book["slug"]).glob("page-*.txt"))
    layer = json.loads(heads_path.read_text())
    articles = []
    cur = None
    section = ""
    pending_section = None
    seg = None

    def close():
        nonlocal cur
        if cur:
            text = "\n".join(cur.pop("lines")).strip()
            text = re.sub(r"\n{3,}", "\n\n", text)
            cut = re.search(r"\n[^\n]{0,12}(هذا نص الماده|هذا نص المادة)[^\n]*ونصها السابق", text)
            if cut:
                text = text[: cut.start()].strip()
            # التشكيل في ناتج OCR غير موثوق، فنحذفه
            text = re.sub(r"[\u064B-\u0652\u0670]", "", text)
            if len(text) > 15:
                cur["text"] = text
                articles.append(cur)
        cur = None

    for page_path in pages:
        page_no = int(page_path.stem.split("-")[1])
        s = segment_for(book, page_no)
        if s is not seg:
            close()
            seg, section = s, ""
        if not seg or seg.get("skip"):
            continue
        raw = page_path.read_text()
        heads = sum(1 for l in raw.splitlines() if norm(l).lstrip(" ‎‏").startswith("الماده"))
        if heads > 9 or "سجل اصدار" in norm(raw) or "النوع وثيقه الاصدار" in norm(raw):
            continue
        L = [dict(h, num=layer_number(h)) for h in (layer[page_no - 1] if page_no - 1 < len(layer) else [])]
        j = 0
        for line in clean_lines(raw):
            n = norm(line).strip(" -")
            if not line:
                if cur:
                    cur["lines"].append("")
                continue
            if pending_section is not None:
                if re.match(r"^\S{0,2}\s*الماده", n):
                    section, pending_section = pending_section, None
                else:
                    section = f"{pending_section} — {line}" if len(line) < 70 else pending_section
                    pending_section = None
                    continue
            if SECTION.match(n) and len(n) < 40:
                close()
                pending_section = line.strip(" :")
                continue
            m = re.match(r"^\S{0,2}\s*الماده\s*(.*)$", n)
            if not m and book.get("sideNotes"):
                # عناوين جانبية في الهامش تلتصق بأول السطر في OCR
                m = re.match(r"^.{0,30}?\s(?:\d\s)?الماده\s+(.*)$", n)
                if m and not re.match(r"^\S+\s*:", m.group(1).split(" ", 1)[-1] if False else m.group(1)) and ":" not in m.group(1)[:30]:
                    m = None
            match = None
            if m and len(n) < 140 and j < len(L):
                rest = m.group(1)
                ordv = parse_ordinal(rest)
                is_paren = bool(re.match(r"^[\s\(\)‎‏:]*[\(\)]", rest))
                for k in range(j, min(j + 3, len(L))):
                    h = L[k]
                    if ordv and h["num"] == ordv[0]:
                        match = (k, h, ordv[1])
                        break
                    if is_paren and h["digit"] is not None and k == j:
                        match = (k, h, 0)
                        break
                if not match and ":" in n[:60] and len(n) < 90 and not re.search(r"(من|في) (النظام|اللايحه|هذا)", n[:40]):
                    match = (j, L[j], len(ordv and rest.split()[: ordv[1]] or []))
            if not match and m and len(n) < 90 and ":" in n[:45]:
                rest = m.group(1)
                ordv = parse_ordinal(rest)
                paren = re.match(r"^[\s\(\)‎‏:]*\(?\s*(\d+)\s*\)", rest.translate(str.maketrans("٠١٢٣٤٥٦٧٨٩", "0123456789")))
                if ordv or paren:
                    num = ordv[0] if ordv else int(paren.group(1))
                    match = (j - 1, {"kind": "law" if ordv else "regulation", "num": num, "bis": "مكرر" in rest[:25]}, ordv[1] if ordv else 0)
            if not match:
                if cur:
                    cur["lines"].append(line)
                continue
            k, h, used = match
            j = k + 1
            close()
            orig_rest = re.sub(r"^\S{0,2}\s*المادة\s*", "", line.replace("‎", "").replace("‏", ""))
            after = orig_rest.split(":", 1)[1] if ":" in orig_rest[:40] else " ".join(orig_rest.split()[used:])
            title = re.sub(r"^[\s:()مكرر]*", "", after).strip(" :")
            if len(title) < 4 or not re.search(r"[ء-ي]{3}", title):
                title = ""
            seg_is_law = seg.get("type", "نظام") == "نظام"
            kind = "law" if (h["kind"] == "law" and seg_is_law) else "regulation"
            if seg.get("forceKind"):
                kind = seg["forceKind"]
            cur = {
                "lawId": seg["id"],
                "kind": kind,
                "number": h["num"],
                "bis": h["bis"],
                "sourceTitle": None if kind == "law" else (seg["title"] if not seg_is_law else seg.get("regTitle", f"اللائحة التنفيذية ل{seg['title']}")),
                "title": title,
                "section": section if kind == "law" else "",
                "page": page_no,
                "lines": [],
            }
    close()
    return articles


def main(books_path, ocr_dir, heads_dir, out_path):
    books = json.loads(Path(books_path).read_text())
    laws, out, ids = [], [], {}
    for book in books:
        arts = parse_book(book, Path(ocr_dir), Path(heads_dir) / f"{book['slug']}.json")
        segs, seen = [], set()
        for s in book.get("segments") or [{"id": book["slug"], "title": book["title"], "type": book.get("type", "نظام")}]:
            if not s.get("skip") and s["id"] not in seen:
                seen.add(s["id"])
                segs.append(s)
        for s in segs:
            mine = [a for a in arts if a["lawId"] == s["id"]]
            if not mine:
                print("  no articles for", s["id"])
                continue
            reg_titles = sorted({a["sourceTitle"] for a in mine if a["sourceTitle"]})
            meta = {
                "id": s["id"],
                "titleAr": s["title"],
                "type": s.get("type", "نظام"),
                "category": book.get("category", ""),
                "regulationTitleAr": reg_titles[0] if reg_titles else None,
                "summary": f"{s['title']}" + (" ولائحته التنفيذية" if any(a["kind"] == "regulation" for a in mine) and s.get("type", "نظام") == "نظام" else "") + ". من إصدارات الجمعية العلمية القضائية السعودية (قضاء).",
                "articles": len(mine),
            }
            laws.append({k: v for k, v in meta.items() if v is not None})
            for a in mine:
                base = f"{a['lawId']}-{'law' if a['kind'] == 'law' else 'reg'}"
                num = a["number"]
                key = f"{base}-{num if num is not None else 'x'}{'-bis' if a['bis'] else ''}"
                ids[key] = ids.get(key, 0) + 1
                if ids[key] > 1:
                    key = f"{key}-{ids[key]}"
                label = str(num) if num is not None else "(غير مقروء)"
                if a["bis"]:
                    label += " مكرر"
                out.append({
                    "id": key, "lawId": a["lawId"], "kind": a["kind"], "number": num,
                    "numberLabel": f"({label})", "sourceTitle": a["sourceTitle"], "title": a["title"],
                    "section": a["section"], "text": a["text"], "page": a["page"],
                })
            nl = sum(a["kind"] == "law" for a in mine)
            print(f"{s['id']:28} law {nl:4}  reg {len(mine) - nl:4}  {s['title']}")
    Path(out_path).write_text(json.dumps({"source": "qadha", "laws": laws, "articles": out}, ensure_ascii=False))
    print(f"{len(laws)} laws, {len(out)} articles -> {out_path}")


if __name__ == "__main__":
    main(*sys.argv[1:5])
