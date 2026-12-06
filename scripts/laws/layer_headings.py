"""
يستخرج عناوين المواد من طبقة النص في ملف PDF (نسخة «قضاء»):
عناوين مواد النظام بخط أحمر عريض (حجم 20)، وعناوين مواد اللائحة بخط أسود عريض.
النص في هذه الطبقة مشوّه في بعض الحروف المركبة، فنصلح الأنماط المعروفة قبل قراءة الرقم.
يُشغَّل بـ Python فيه pymupdf.
"""
import json
import re
import sys

import pymupdf

FIXES = [
    ("الأوىل", "الأولى"), ("األوىل", "الأولى"), ("العرشون", "العشرون"), ("العرشين", "العشرين"),
    ("الثالثون", "الثلاثون"), ("الثالثين", "الثلاثين"), ("الثانون", "الثمانون"), ("الثامنون", "الثمانون"), ("الثانين", "الثمانين"),
    ("عرشة", "عشرة"), ("العارشة", "العاشرة"), ("احل", "الح"), ("اخل", "الخ"), ("اجل", "الج"),
    ("امل", "الم"), ("األ", "الأ"), ("اإل", "الإ"), ("املائتني", "المائتين"), ("املائة", "المائة"),
]


def fix(t: str) -> str:
    t = re.sub(r"[‪-‮‎‏]", "", t)
    for a, b in FIXES:
        t = t.replace(a, b)
    t = re.sub(r"(\S+)ني\b", lambda m: m.group(1) + "ين" if m.group(1).endswith(("ع", "ث", "ت", "س", "م", "ب")) else m.group(0), t)
    return t


def main(pdf_path, out_path):
    doc = pymupdf.open(pdf_path)
    pages = []
    for pg in doc:
        heads = []
        for b in pg.get_text("dict")["blocks"]:
            for l in b.get("lines", []):
                if not l["spans"]:
                    continue
                s = l["spans"][0]
                t = "".join(x["text"] for x in l["spans"]).strip()
                if "Bold" not in s["font"] or len(t) > 140:
                    continue
                # عنوان مادة: «املادة ...» في أوله، أو «):3( املادة» (لائحة، بترتيب معكوس)
                if "املادة" not in t[:9] and not re.fullmatch(r"[\s():\d]*املادة[\s():\dمكرر]*", t):
                    continue
                kind = "law" if s["color"] == 0xB11116 or s["size"] >= 19 else "regulation"
                ft = fix(t).lstrip(":").strip()
                digits = re.search(r"\(\s*:?\)?\s*(\d+)|\(\s*(\d+)\s*\)", ft) if "(" in ft[:25] or ")" in ft[:25] else None
                if digits is None and re.fullmatch(r"[\s():\dمكرر]*المادة[\s():\dمكرر]*", ft):
                    digits = re.search(r"(\d+)", ft)
                heads.append({
                    "kind": kind,
                    "y": round(l["bbox"][1]),
                    "text": ft,
                    "digit": int(next(g for g in digits.groups() if g)) if digits else None,
                    "bis": "مكرر" in ft,
                })
        heads.sort(key=lambda h: h["y"])
        pages.append(heads)
    json.dump(pages, open(out_path, "w"), ensure_ascii=False)


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
