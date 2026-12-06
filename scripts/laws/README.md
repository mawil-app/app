# تجهيز نصوص الأنظمة

المصدر الحالي: ملفات PDF من الجمعية العلمية القضائية السعودية (قضاء)، وهي نسخ ممزوجة باللوائح التنفيذية.
طبقة النص في هذه الملفات مشوّهة في الحروف المركبة، لذلك:

1. نحوّل كل صفحة لصورة وننسخها بـ OCR (tesseract، العربية):
   `pdftoppm -r 300 -f N -l N -png -singlefile law.pdf page && tesseract page.png out -l ara --psm 4`
2. نستخرج عناوين المواد من طبقة النص (`layer_headings.py`، يحتاج pymupdf). اللون والحجم يميّزان مادة النظام من مادة اللائحة، والأرقام فيها أدق من OCR.
3. نطابق العناوين مع نص OCR ونقسّمه مواد (`parse_ocr.py`)، والناتج في `apps/web/data/laws/<law>.json`.

```bash
python3 layer_headings.py labor.pdf labor.heads.json
python3 parse_ocr.py labor ocr/labor labor.heads.json ../../apps/web/data/laws/labor.json
```

⚠️ النص آلي وفيه أخطاء OCR يسيرة (خاصة الأرقام الهندية داخل الفقرات). قبل الإطلاق: نعتمد النص الرسمي من هيئة الخبراء، أو نراجع النص.

## البوابة القانونية لوزارة العدل

```bash
python3 scripts/laws/import_moj.py fetch /tmp/moj
python3 scripts/laws/import_moj.py build /tmp/moj apps/web/data/laws/moj.json
```
