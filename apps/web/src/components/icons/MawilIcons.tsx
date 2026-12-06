/**
 * أيقونات موئل: رسم هندسي بلونين (لافندر مطفي + أزرق نيلي) مستوحى من قوس الشعار.
 * اللون الأساسي من currentColor، والتعبئة من --lav.
 */
import type { SVGProps } from "react";

type P = SVGProps<SVGSVGElement>;
const F = "var(--lav)";

function Base({ children, ...p }: P & { children: React.ReactNode }) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.7}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...p}
    >
      {children}
    </svg>
  );
}

export const IconSearch = (p: P) => (
  <Base {...p}>
    <circle cx="14" cy="14" r="8.5" fill={F} fillOpacity=".55" />
    <path d="M10.5 14a3.5 3.5 0 0 1 3.5-3.5" />
    <path d="M20.5 20.5 27 27" strokeWidth={2.2} />
  </Base>
);

export const IconAnalyze = (p: P) => (
  <Base {...p}>
    <path d="M7 7a3 3 0 0 1 3-3h8l5 5v6" fill={F} fillOpacity=".55" />
    <path d="M7 7v18a3 3 0 0 0 3 3h6" />
    <path d="M11 11h6M11 15h4" />
    <circle cx="22.5" cy="21.5" r="4.5" fill="var(--bg-2)" />
    <path d="m26 25 2.5 2.5" strokeWidth={2.2} />
  </Base>
);

export const IconCompare = (p: P) => (
  <Base {...p}>
    <rect x="4" y="6" width="9" height="20" rx="2.5" fill={F} fillOpacity=".55" />
    <rect x="19" y="6" width="9" height="20" rx="2.5" />
    <path d="M14.5 12.5h3m-1-1.5 1.5 1.5-1.5 1.5M17.5 19.5h-3m1 1.5-1.5-1.5 1.5-1.5" strokeWidth={1.5} />
  </Base>
);

export const IconLaws = (p: P) => (
  <Base {...p}>
    <path d="M11 26V15.5a5 5 0 0 1 10 0V26" fill={F} fillOpacity=".55" stroke="none" />
    <path d="M7 26V14a9 9 0 0 1 18 0v12" />
    <path d="M4 26.5h24" strokeWidth={2} />
  </Base>
);

export const IconCirculars = (p: P) => (
  <Base {...p}>
    <rect x="11" y="4" width="15" height="19" rx="2.5" fill={F} fillOpacity=".55" />
    <rect x="6" y="9" width="15" height="19" rx="2.5" fill="var(--bg-2)" />
    <path d="M10 15h7M10 19h7M10 23h4" />
  </Base>
);

export const IconRulings = (p: P) => (
  <Base {...p}>
    <path d="M16 7v19M8 10.5h16M11 26.5h10" />
    <path d="M8 10.5 4.5 18a3.5 3.5 0 0 0 7 0Z" fill={F} fillOpacity=".55" />
    <path d="M24 10.5 20.5 18a3.5 3.5 0 0 0 7 0Z" fill={F} fillOpacity=".55" />
    <circle cx="16" cy="6" r="1.6" fill="currentColor" stroke="none" />
  </Base>
);

export const IconResearch = (p: P) => (
  <Base {...p}>
    <path d="M16 10c-3-2.2-7-2.4-11-1.3v16c4-1.1 8-.9 11 1.3" fill={F} fillOpacity=".55" />
    <path d="M16 10c3-2.2 7-2.4 11-1.3v16c-4-1.1-8-.9-11 1.3V10Z" />
    <path d="M23 3.5v4M21 5.5h4" strokeWidth={1.5} />
  </Base>
);

export const IconTranslation = (p: P) => (
  <Base {...p}>
    <path d="M4 8a3 3 0 0 1 3-3h9a3 3 0 0 1 3 3v6a3 3 0 0 1-3 3h-5l-4 3v-3a3 3 0 0 1-3-3Z" fill={F} fillOpacity=".55" />
    <path d="M14 18a3 3 0 0 1 3-3h8a3 3 0 0 1 3 3v5a3 3 0 0 1-3 3v3l-4-3h-4a3 3 0 0 1-3-3Z" fill="var(--bg-2)" />
    <path d="M8.5 11h6M18 20.5h7" />
  </Base>
);

export const IconArbitration = (p: P) => (
  <Base {...p}>
    <path d="M6 27V14a10 10 0 0 1 20 0v13" />
    <path d="M12 16.5 10 21h4Zm8 0L18 21h4Z" fill={F} fillOpacity=".7" />
    <path d="M10.5 15.5h11M16 11.5v11.5M13 27h6" />
  </Base>
);

export const IconFormation = (p: P) => (
  <Base {...p}>
    <rect x="4.5" y="14" width="10" height="13" rx="2" fill={F} fillOpacity=".55" />
    <rect x="15" y="5" width="12.5" height="22" rx="2" />
    <path d="M19 10h4.5M19 14h4.5M19 18h4.5M8 19h3M8 23h3M3 27.5h26" />
  </Base>
);

export const IconLawyer = (p: P) => (
  <Base {...p}>
    <circle cx="16" cy="10" r="5" fill={F} fillOpacity=".55" />
    <path d="M6.5 27.5c0-5.5 4.3-9 9.5-9s9.5 3.5 9.5 9" />
    <path d="m13.5 19 2.5 4 2.5-4" />
  </Base>
);

export const IconFind = (p: P) => (
  <Base {...p}>
    <circle cx="12" cy="10" r="4.5" fill={F} fillOpacity=".55" />
    <path d="M4 26c0-4.8 3.6-8 8-8 1.6 0 3 .4 4.2 1.1" />
    <circle cx="22" cy="21" r="4.5" />
    <path d="m25.3 24.3 3 3" strokeWidth={2.2} />
  </Base>
);

export const IconRequest = (p: P) => (
  <Base {...p}>
    <path d="M4.5 15 27.5 5 21 27.5l-5.2-9.3Z" fill={F} fillOpacity=".55" />
    <path d="M15.8 18.2 27.5 5" />
  </Base>
);

export const IconClause = (p: P) => (
  <Base {...p}>
    <path d="M6 7a3 3 0 0 1 3-3h10l5 5v8" fill={F} fillOpacity=".55" />
    <path d="M6 7v18a3 3 0 0 0 3 3h6M10 11h8M10 15h5" />
    <path d="m19 27 1-4 7.3-7.3a2 2 0 0 1 2.8 2.8L22.8 26Z" fill="var(--bg-2)" />
  </Base>
);

export const IconTribunal = (p: P) => (
  <Base {...p}>
    <circle cx="16" cy="9" r="3.8" fill={F} fillOpacity=".55" />
    <circle cx="7.5" cy="13" r="3" />
    <circle cx="24.5" cy="13" r="3" />
    <path d="M9 26c0-4 3-7 7-7s7 3 7 7M2.5 24c0-2.8 2-4.8 5-4.8M29.5 24c0-2.8-2-4.8-5-4.8" />
  </Base>
);

export const IconAttach = (p: P) => (
  <Base {...p}>
    <path d="m26 15.5-9.4 9.4a6 6 0 0 1-8.5-8.5l9.9-9.9a4 4 0 0 1 5.7 5.7l-9.9 9.9a2 2 0 0 1-2.8-2.8l8.5-8.5" />
  </Base>
);

/**
 * إطار الأيقونة بشكل قوس الشعار (أعلى مقوّس وقاعدة مستقيمة): علامة هوية موحّدة.
 * tone: soft للحالة العادية، solid عند التحديد، muted لما لم يُطلق بعد.
 */
export function IconTile({
  icon: Icon,
  size = "md",
  tone = "soft",
  className = "",
}: {
  icon: (p: P) => React.ReactNode;
  size?: "sm" | "md" | "lg";
  tone?: "soft" | "solid" | "muted";
  className?: string;
}) {
  const box = { sm: "h-11 w-10", md: "h-14 w-12", lg: "h-16 w-14" }[size];
  const glyph = { sm: "size-6", md: "size-8", lg: "size-9" }[size];
  const color = {
    soft: "bg-lav/20 text-brand ring-1 ring-brand/10 group-hover:bg-lav/35",
    solid: "bg-ivory/15 text-ivory ring-1 ring-ivory/25 [--lav:#5a6ea8]",
    muted: "bg-ink/[0.04] text-mauve ring-1 ring-ink/5",
  }[tone];
  return (
    <span
      className={`relative flex shrink-0 items-end justify-center rounded-t-full rounded-b-lg pb-2 transition-colors duration-300 ${box} ${color} ${className}`}
    >
      <Icon className={`${glyph} transition-transform duration-300 group-hover:-translate-y-0.5`} />
    </span>
  );
}
