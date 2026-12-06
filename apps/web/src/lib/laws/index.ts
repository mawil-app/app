import "server-only";
import labor from "../../../data/laws/labor.json";
import companies from "../../../data/laws/companies.json";
import { LawIndex } from "./search";
import type { LawArticle } from "./types";

export * from "./types";

let index: LawIndex | null = null;

/** فهرس الأنظمة (يُبنى مرة واحدة لكل عملية خادم) */
export function getLawIndex(): LawIndex {
  if (!index) {
    index = new LawIndex([...(labor as LawArticle[]), ...(companies as LawArticle[])]);
  }
  return index;
}
