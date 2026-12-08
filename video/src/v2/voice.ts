/* التعليق الصوتي: جمل كل مشهد بالترتيب (نفس نصوص الشاشة) */
import type { Line } from "./Kit";
import { QUESTIONS } from "./Opening";
import { PATHS_LINES } from "./Paths";
import { SEARCH_LINES, CIRC_LINES } from "./Circulars";
import { ASK_LINES } from "./AskScene";
import { EXPLORE_LINES } from "./Explore";
import { TOOLS_LINES } from "./Tools";
import { ASSIST_LINES } from "./Assist";
import { PRO_LINES } from "./Pro";
import { FORK_LINES } from "./Fork";
import { SPACE_INTRO_LINES, SPACE_LINES } from "./Space";

export const TAGLINE: Line[] = [{ from: 140, to: 196, text: "لِمَا يُسْتَدَلُّ به، ولِمَن يُسْتَعَانُ به." }];

/** offset: يُطرح من from لتحويله إلى زمن المشهد (حساب الدخول يبدأ من إطار 60 في Fork) */
export const VOICE: Record<string, { lines: Line[]; offset: number }> = {
  open: { lines: QUESTIONS as unknown as Line[], offset: 0 },
  paths: { lines: PATHS_LINES, offset: 0 },
  search: { lines: SEARCH_LINES, offset: 0 },
  ask: { lines: ASK_LINES, offset: 0 },
  explore: { lines: EXPLORE_LINES, offset: 0 },
  circ: { lines: CIRC_LINES, offset: 0 },
  tools: { lines: TOOLS_LINES, offset: 0 },
  assist: { lines: ASSIST_LINES, offset: 0 },
  pro: { lines: PRO_LINES, offset: 0 },
  account: { lines: FORK_LINES.slice(1), offset: 60 },
  spaceIntro: { lines: SPACE_INTRO_LINES, offset: 0 },
  space: { lines: SPACE_LINES, offset: 0 },
  end: { lines: TAGLINE, offset: 0 },
};
