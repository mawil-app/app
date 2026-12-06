/** تطبيع النص العربي للبحث: إزالة التشكيل وتوحيد الحروف */
export function normalizeArabic(input: string): string {
  return input
    .replace(/[ً-ٰٟۖ-ۭ]/g, "") // التشكيل
    .replace(/ـ/g, "") // التطويل
    .replace(/[إأآٱ]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/ؤ/g, "و")
    .replace(/ئ/g, "ي")
    .replace(/ة/g, "ه")
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .toLowerCase();
}

const PREFIXES = ["وبال", "وال", "بال", "كال", "فال", "لل", "ال", "و", "ب", "ل", "ف", "ك"];
const SUFFIXES = ["هما", "ها", "هم", "ات", "ون", "ين", "ان", "يه", "ه", "ي"];

const STOP = new Set(
  [
    "في", "من", "علي", "الي", "عن", "ان", "او", "ما", "لا", "هل", "هذا", "هذه", "ذلك", "التي", "الذي",
    "كان", "مع", "كل", "اي", "قد", "لم", "لن", "عند", "بعد", "قبل", "بين", "حتي", "اذا", "ثم", "وش",
    "كيف", "متي", "ابي", "ابغي", "ايش", "يعني", "انا", "هو", "هي", "يجوز", "المملكه",
  ].map(normalizeArabic),
);

/** جذع خفيف: يحذف السوابق واللواحق الشائعة دون إفراط */
function stem(word: string): string {
  let w = word;
  for (const p of PREFIXES) {
    if (w.startsWith(p) && w.length - p.length >= 3) {
      w = w.slice(p.length);
      break;
    }
  }
  for (const s of SUFFIXES) {
    if (w.endsWith(s) && w.length - s.length >= 3) {
      w = w.slice(0, -s.length);
      break;
    }
  }
  return w;
}

export function tokenize(input: string): string[] {
  return normalizeArabic(input)
    .split(/[^\p{L}\p{N}]+/u)
    .filter((t) => t.length > 1 && !STOP.has(t))
    .map(stem);
}
