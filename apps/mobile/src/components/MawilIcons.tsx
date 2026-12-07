/**
 * أيقونات موئل للتطبيق (منقولة من الموقع: apps/web/src/components/icons/MawilIcons.tsx).
 * رسم هندسي بلونين: الخط من color، والتعبئة لافندر.
 */
import type { ReactNode } from "react";
import Svg, { Circle, Path, Rect } from "react-native-svg";

const F = "#b7add0";
const BG = "#ffffff";

export interface IconProps {
  size?: number;
  color?: string;
}

function Base({ children, size = 28, color = "#34477f" }: IconProps & { children: ReactNode }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 32 32" fill="none" stroke={color} strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round">
      {children}
    </Svg>
  );
}

export const IconLaws = (p: IconProps) => (
  <Base {...p}>
    <Path d="M11 26V15.5a5 5 0 0 1 10 0V26" fill={F} fillOpacity=".55" stroke="none" />
    <Path d="M7 26V14a9 9 0 0 1 18 0v12" />
    <Path d="M4 26.5h24" strokeWidth={2} />
  </Base>
);

export const IconCirculars = (p: IconProps) => (
  <Base {...p}>
    <Rect x="11" y="4" width="15" height="19" rx="2.5" fill={F} fillOpacity=".55" />
    <Rect x="6" y="9" width="15" height="19" rx="2.5" fill={BG} />
    <Path d="M10 15h7M10 19h7M10 23h4" />
  </Base>
);

export const IconRulings = (p: IconProps) => (
  <Base {...p}>
    <Path d="M16 7v19M8 10.5h16M11 26.5h10" />
    <Path d="M8 10.5 4.5 18a3.5 3.5 0 0 0 7 0Z" fill={F} fillOpacity=".55" />
    <Path d="M24 10.5 20.5 18a3.5 3.5 0 0 0 7 0Z" fill={F} fillOpacity=".55" />
    <Circle cx="16" cy="6" r="1.6" fill={p.color ?? "#34477f"} stroke="none" />
  </Base>
);

export const IconResearch = (p: IconProps) => (
  <Base {...p}>
    <Path d="M16 10c-3-2.2-7-2.4-11-1.3v16c4-1.1 8-.9 11 1.3" fill={F} fillOpacity=".55" />
    <Path d="M16 10c3-2.2 7-2.4 11-1.3v16c-4-1.1-8-.9-11 1.3V10Z" />
    <Path d="M23 3.5v4M21 5.5h4" strokeWidth={1.5} />
  </Base>
);

export const IconTranslation = (p: IconProps) => (
  <Base {...p}>
    <Path d="M4 8a3 3 0 0 1 3-3h9a3 3 0 0 1 3 3v6a3 3 0 0 1-3 3h-5l-4 3v-3a3 3 0 0 1-3-3Z" fill={F} fillOpacity=".55" />
    <Path d="M14 18a3 3 0 0 1 3-3h8a3 3 0 0 1 3 3v5a3 3 0 0 1-3 3v3l-4-3h-4a3 3 0 0 1-3-3Z" fill={BG} />
    <Path d="M8.5 11h6M18 20.5h7" />
  </Base>
);

export const IconArbitration = (p: IconProps) => (
  <Base {...p}>
    <Path d="M6 27V14a10 10 0 0 1 20 0v13" />
    <Path d="M12 16.5 10 21h4Zm8 0L18 21h4Z" fill={F} fillOpacity=".7" />
    <Path d="M10.5 15.5h11M16 11.5v11.5M13 27h6" />
  </Base>
);

export const IconFormation = (p: IconProps) => (
  <Base {...p}>
    <Rect x="4.5" y="14" width="10" height="13" rx="2" fill={F} fillOpacity=".55" />
    <Rect x="15" y="5" width="12.5" height="22" rx="2" />
    <Path d="M19 10h4.5M19 14h4.5M19 18h4.5M8 19h3M8 23h3M3 27.5h26" />
  </Base>
);

export const IconLawyer = (p: IconProps) => (
  <Base {...p}>
    <Circle cx="16" cy="10" r="5" fill={F} fillOpacity=".55" />
    <Path d="M6.5 27.5c0-5.5 4.3-9 9.5-9s9.5 3.5 9.5 9" />
    <Path d="m13.5 19 2.5 4 2.5-4" />
  </Base>
);

export const IconSearch = (p: IconProps) => (
  <Base {...p}>
    <Circle cx="14" cy="14" r="8.5" fill={F} fillOpacity=".55" />
    <Path d="M10.5 14a3.5 3.5 0 0 1 3.5-3.5" />
    <Path d="M20.5 20.5 27 27" strokeWidth={2.2} />
  </Base>
);
