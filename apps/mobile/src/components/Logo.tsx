import Svg, { Circle, Defs, G, LinearGradient, Rect, Stop } from "react-native-svg";

/** شعار موئل: نجمة ثمانية بخط ذهبي */
export default function Logo({ size = 36 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 48 48">
      <Defs>
        <LinearGradient id="g" x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor="#f6e0aa" />
          <Stop offset="0.5" stopColor="#d4a556" />
          <Stop offset="1" stopColor="#9c7230" />
        </LinearGradient>
      </Defs>
      <G fill="none" stroke="url(#g)" strokeWidth={2.2} strokeLinejoin="round">
        <Rect x="11" y="11" width="26" height="26" rx="2" />
        <Rect x="11" y="11" width="26" height="26" rx="2" transform="rotate(45 24 24)" />
        <Circle cx="24" cy="24" r="6" />
      </G>
    </Svg>
  );
}
