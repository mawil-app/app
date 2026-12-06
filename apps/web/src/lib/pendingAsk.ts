import { DOCX, type AskAttachment, type AskOptions } from "@mawil/shared";

/** طلب بحث ينتقل من الرئيسية إلى مساحة النتائج (يبقى في الذاكرة أثناء التنقل داخل الموقع) */
export interface PendingAsk {
  q: string;
  options: AskOptions;
  attachment?: AskAttachment;
}

let pending: PendingAsk | null = null;

export function setPendingAsk(p: PendingAsk) {
  pending = p;
}

export function takePendingAsk(): PendingAsk | null {
  const p = pending;
  pending = null;
  return p;
}

export async function readAttachment(file: File): Promise<AskAttachment> {
  const isPdf = file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf");
  if (isPdf) {
    const data = await new Promise<string>((resolve, reject) => {
      const r = new FileReader();
      r.onload = () => resolve(String(r.result).split(",")[1] ?? "");
      r.onerror = () => reject(r.error);
      r.readAsDataURL(file);
    });
    return { name: file.name, mediaType: "application/pdf", data };
  }
  if (file.name.toLowerCase().endsWith(".docx")) {
    const data = await new Promise<string>((resolve, reject) => {
      const r = new FileReader();
      r.onload = () => resolve(String(r.result).split(",")[1] ?? "");
      r.onerror = () => reject(r.error);
      r.readAsDataURL(file);
    });
    return { name: file.name, mediaType: DOCX, data };
  }
  const image = file.type.match(/^image\/(jpeg|png|webp)$/);
  if (image) {
    const data = await new Promise<string>((resolve, reject) => {
      const r = new FileReader();
      r.onload = () => resolve(String(r.result).split(",")[1] ?? "");
      r.onerror = () => reject(r.error);
      r.readAsDataURL(file);
    });
    return { name: file.name, mediaType: file.type as AskAttachment["mediaType"], data };
  }
  return { name: file.name, mediaType: "text/plain", data: await file.text() };
}
