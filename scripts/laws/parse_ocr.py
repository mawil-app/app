"""
يحوّل نصوص OCR لصفحات نظام (نسخة «قضاء» الممزوجة باللوائح) إلى مواد JSON.

الاستخدام:
  python3 parse_ocr.py <law_id> <ocr_dir> <pdftotext_layout.txt> <out.json>

- ocr_dir: ملفات page-NNN.txt (ناتج tesseract لكل صفحة)
- pdftotext_layout.txt: طبقة النص في الـ PDF (الأرقام فيها أدق من OCR)
"""
import json
import re
import sys
from pathlib import Path

DIACRITICS = re.compile(r"[ً-ٰٟ‎‏‪-‮]")


def norm(s: str) -> str:
    s = DIACRITICS.sub("", s).replace("ـ", "")
    s = re.sub("[إأآٱ]", "ا", s)
    return s.replace("ى", "ي").replace("ة", "ه").replace("ؤ", "و").replace("ئ", "ي")


UNITS = {
    "الاولي": 1, "الحاديه": 1, "الثانيه": 2, "الثالثه": 3, "الرابعه": 4, "الخامسه": 5,
    "السادسه": 6, "السابعه": 7, "الثامنه": 8, "التاسعه": 9, "العاشره": 10,
}
TENS = {
    "العشرون": 20, "العشرين": 20, "الثلاثون": 30, "الثلاثين": 30, "الاربعون": 40, "الاربعين": 40,
    "الخمسون": 50, "الخمسين": 50, "الستون": 60, "الستين": 60, "السبعون": 70, "السبعين": 70,
    "الثمانون": 80, "الثمانين": 80, "التسعون": 90, "التسعين": 90,
}
HUNDREDS = {"المايتن": 200, "الميتان": 200, "الميتين": 200, "المايه": 100, "المايتين": 200, "المايتان": 200, "الماثتين": 200, "الماثه": 100}


def parse_ordinal(words: str):
    """«الثالثة والأربعون بعد المائة» ← 143. يعيد (الرقم، عدد الكلمات المستهلكة) أو None"""
    w = norm(words).replace("الار بعون", "الاربعون")
    w = re.sub(r"\bوا\s+(\S+)", lambda m: "وال" + m.group(1) if "ال" + m.group(1).strip(":") in TENS else m.group(0), w)
    toks = w.split()
    total, used, i = 0, 0, 0
    got = False
    while i < len(toks):
        t = toks[i].strip(":،,.()")
        bare = t[1:] if t.startswith("و") and t[1:] in {**TENS, **UNITS} else t
        if bare in UNITS:
            total += UNITS[bare]
            got = True
            if i + 1 < len(toks) and toks[i + 1].strip(":،,.()") == "عشره":
                total += 10
                i += 1
        elif bare in TENS:
            total += TENS[bare]
            got = True
        elif t == "بعد" and i + 1 < len(toks) and toks[i + 1].strip(":،,.()") in HUNDREDS:
            total += HUNDREDS[toks[i + 1].strip(":،,.()")]
            i += 1
        elif t in HUNDREDS and not got:
            total += HUNDREDS[t]
            got = True
        else:
            break
        i += 1
        used = i
    return (total, used) if got else None


ARABIC_DIGITS = str.maketrans("٠١٢٣٤٥٦٧٨٩", "0123456789")

FOOTNOTE_START = re.compile(
    r"^(?:[\s()\d٠-٩؟*\"“|]{1,7}|هم\s)\s*(هذا نص|هذه الماده|هذا الماده|هذه الفقره|هذا البند|هذه الفقرات|اضيفت|الغيت|عدلت|وردت|"
    r"هذا الباب|هذا الفصل|هذه الماده مضافه|فيما يتعلق|ويمكن الاطلاع)"
)
# في نظام العمل: مواد النظام بالأرقام الترتيبية ومواد اللائحة بين قوسين
ORDINAL_IS_LAW = {"labor": True, "companies": False}
SECTION = re.compile(r"^\s*(الباب|الفصل)\s+\S+")


def canonical_reg(law_id, n):
    if law_id == "companies" and "المدرج" in n.replace(" ", ""):
        return "اللائحة التنفيذية لنظام الشركات الخاصة بشركات المساهمة المدرجة"
    return {"companies": "اللائحة التنفيذية لنظام الشركات", "labor": "اللائحة التنفيذية لنظام العمل"}[law_id]


def text_layer_numbers(pdftext: str):
    """أرقام مواد اللائحة «املادة (N)» من طبقة النص، لكل صفحة بالترتيب"""
    pages = pdftext.split("\f")
    out = []
    for p in pages:
        nums = []
        for line in p.splitlines():
            line = DIACRITICS.sub("", line)
            if "ادة" not in line or len(line.strip()) > 90:
                continue
            m = re.search(r"ادة\s*\(\s*:?\)?\s*(\d+)", line) or re.search(r"ادة\s*\(\s*(\d+)\s*\)", line)
            if m:
                nums.append(int(m.group(1)))
        out.append(nums)
    return out


def clean_lines(raw: str):
    lines = raw.splitlines()
    # ترويسة الصفحة: سطور قصيرة مشوشة قبل أول سطر فارغ
    if "" in [l.strip() for l in lines[:8]]:
        first_blank = [l.strip() for l in lines].index("")
        head = lines[:first_blank]
        if len(head) <= 6 and not any("الماده" in norm(l) for l in head):
            lines = lines[first_blank + 1 :]
    out = []
    for l in lines:
        s = l.replace("‎", "").replace("‏", "").strip()
        n = norm(s)
        if FOOTNOTE_START.match(n) and out:
            break  # الحواشي في آخر الصفحة
        if "الفهرس" in s and len(s) < 20:
            continue
        if re.fullmatch(r"[\d\s.,؟?:\-‎‏٠-٩]*", s):
            out.append("") if s == "" else None
            continue
        out.append(s)
    return out


def layer_number(h):
    if h["digit"] is not None:
        return h["digit"]
    r = parse_ordinal(re.sub(r"^\S*?المادة\s*", "", h["text"]))
    return r[0] if r else None


def main(law_id, ocr_dir, heads_path, out_path):
    pages = sorted(Path(ocr_dir).glob("page-*.txt"))
    layer = json.loads(Path(heads_path).read_text())
    articles = []
    cur = None
    section = ""
    pending_section = None
    reg_title = canonical_reg(law_id, "")
    reg_titles = [reg_title]
    unmatched = 0

    def close():
        nonlocal cur
        if cur:
            text = "\n".join(cur["lines"]).strip()
            text = re.sub(r"\n{3,}", "\n\n", text)
            # ما تسرّب من الحواشي (النص السابق للمادة قبل تعديلها)
            cut = re.search(r"\n[^\n]{0,12}(هذا نص الماده|هذا نص المادة)[^\n]*ونصها السابق", text)
            if cut:
                text = text[: cut.start()].strip()
            if len(text) > 15:
                cur["text"] = text
                del cur["lines"]
                articles.append(cur)
        cur = None

    for page_path in pages:
        page_no = int(page_path.stem.split("-")[1])
        raw = page_path.read_text()
        heads = sum(1 for l in raw.splitlines() if norm(l).lstrip(" ‎‏").startswith("الماده"))
        if heads > 9 or "سجل اصدار" in norm(raw) or "النوع وثيقه الاصدار" in norm(raw):
            continue  # فهرس أو سجل تعديلات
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
                    section = pending_section  # الفصل بلا عنوان، والسطر التالي عنوان مادة
                    pending_section = None
                else:
                    section = f"{pending_section} — {line}" if len(line) < 70 else pending_section
                    pending_section = None
                    continue
            if SECTION.match(n) and len(n) < 40:
                close()
                pending_section = line.strip(" :")
                continue
            if re.match(r"^(اللاييحه|اللايحه|الللايحه)", n) and len(n) < 70 and not re.search(r"[:.]\s*\S", n):
                close()
                reg_title = canonical_reg(law_id, n)
                if reg_title not in reg_titles:
                    reg_titles.append(reg_title)
                continue
            m = re.match(r"^\S{0,2}\s*الماده\s*(.*)$", n)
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
                # عنوان لائحة غير موجود في طبقة النص: نفتح مادة لائحة دون رقم ولا نحرّك المؤشر
                if not match and is_paren and ":" in n[:30]:
                    close()
                    cur = {"kind": "regulation", "number": None, "bis": "مكرر" in rest[:20],
                           "regIndex": reg_titles.index(reg_title), "sourceTitle": reg_title,
                           "title": "", "section": section, "page": page_no, "lines": []}
                    continue
                # رقم مشوّه في OCR لكن السطر عنوان واضح: نطابقه مع العنوان التالي في طبقة النص
                if not match and ":" in n[:60] and len(n) < 90 and not re.search(r"(من|في) (النظام|اللايحه|هذا)", n[:40]):
                    match = (j, L[j], len(ordv and rest.split()[: ordv[1]] or []))
            if not match:
                if cur:
                    cur["lines"].append(line)
                continue
            k, h, used = match
            unmatched += k - j
            j = k + 1
            close()
            orig_rest = re.sub(r"^\S{0,2}\s*المادة\s*", "", line.replace("\u200e", "").replace("\u200f", ""))
            if ":" in orig_rest[:40]:
                after = orig_rest.split(":", 1)[1]
            else:
                after = " ".join(orig_rest.split()[used:])
            title = re.sub(r"^[\s:()مكرر]*", "", after).strip(" :")
            if len(title) < 4 or not re.search(r"[\u0621-\u064A]{3}", title):
                title = ""
            is_law = h["kind"] == "law"
            cur = {
                "kind": h["kind"],
                "number": h["num"],
                "bis": h["bis"],
                "regIndex": 0 if is_law else reg_titles.index(reg_title),
                "sourceTitle": None if is_law else reg_title,
                "title": title,
                "section": section,
                "page": page_no,
                "lines": [],
            }
        unmatched += len(L) - j
    close()
    print("layer headings not found in OCR:", unmatched)

    # المعرّفات والتسميات
    ids = {}
    out = []
    for a in articles:
        base = f"{law_id}-{'law' if a['kind'] == 'law' else 'reg' + (str(a['regIndex'] + 1) if a['regIndex'] else '')}"
        num = a["number"]
        key = f"{base}-{num if num is not None else 'x'}{'-bis' if a['bis'] else ''}"
        if key in ids:
            ids[key] += 1
            key = f"{key}-{ids[key]}"
        else:
            ids[key] = 1
        label = str(num) if num is not None else "(غير مقروء)"
        if a["bis"]:
            label += " مكرر"
        out.append(
            {
                "id": key,
                "lawId": law_id,
                "kind": a["kind"],
                "number": num,
                "numberLabel": f"({label})",
                "sourceTitle": a["sourceTitle"],
                "title": a["title"],
                "section": a["section"] if a["kind"] == "law" else "",
                "text": a["text"],
                "page": a["page"],
            }
        )
    Path(out_path).write_text(json.dumps(out, ensure_ascii=False, indent=1))
    laws = [a for a in out if a["kind"] == "law"]
    regs = [a for a in out if a["kind"] == "regulation"]
    print(f"{law_id}: {len(laws)} law articles, {len(regs)} regulation articles; regs: {reg_titles}")
    nums = sorted({a["number"] for a in laws if a["number"]})
    missing = [i for i in range(1, (max(nums) if nums else 0) + 1) if i not in nums]
    print("missing law numbers:", missing[:60], "count", len(missing))


if __name__ == "__main__":
    main(*sys.argv[1:5])
