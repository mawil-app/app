import Svg, { Circle, Path } from "react-native-svg";

export type IconName = "home" | "library" | "services" | "about" | "search" | "send" | "back" | "close" | "chevron" | "spark" | "external" | "mail" | "check" | "user";

/** أيقونات خطية بسيطة مستوحاة من أقواس الهوية */
export default function Icon({ name, size = 24, color = "#141a38", stroke = 1.8 }: { name: IconName; size?: number; color?: string; stroke?: number }) {
  const p = { stroke: color, strokeWidth: stroke, fill: "none", strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      {name === "home" && <Path {...p} d="M5 20V11a7 7 0 0 1 14 0v9M9.5 20v-5a2.5 2.5 0 0 1 5 0v5M3.5 20h17" />}
      {name === "library" && <Path {...p} d="M4 19V8a3 3 0 0 1 6 0v11M14 19V8a3 3 0 0 1 6 0v11M3 19.5h18M7 11v4M17 11v4" />}
      {name === "services" && (
        <>
          <Path {...p} d="M3.5 19v-5a4.5 4.5 0 0 1 9 0v5" />
          <Path {...p} d="M11.5 19v-8a4.5 4.5 0 0 1 9 0v8M2.5 19.5h19" />
        </>
      )}
      {name === "about" && (
        <>
          <Circle {...p} cx="12" cy="12" r="8.5" />
          <Path {...p} d="M12 11v5.5M12 7.6v.01" />
        </>
      )}
      {name === "search" && (
        <>
          <Circle {...p} cx="11" cy="11" r="6.5" />
          <Path {...p} d="M16 16l4 4" />
        </>
      )}
      {name === "send" && <Path {...p} d="M12 19V5M6 11l6-6 6 6" />}
      {name === "back" && <Path {...p} d="M9 6l6 6-6 6" />}
      {name === "chevron" && <Path {...p} d="M15 6l-6 6 6 6" />}
      {name === "close" && <Path {...p} d="M6 6l12 12M18 6L6 18" />}
      {name === "spark" && <Path {...p} d="M12 3.5l1.9 5.6 5.6 1.9-5.6 1.9L12 18.5l-1.9-5.6L4.5 11l5.6-1.9z" />}
      {name === "external" && <Path {...p} d="M14 5h5v5M19 5l-8 8M17 14v4a1.5 1.5 0 0 1-1.5 1.5h-9A1.5 1.5 0 0 1 5 18V8.5A1.5 1.5 0 0 1 6.5 7H10" />}
      {name === "check" && <Path {...p} d="M5 12.5l4.5 4.5L19 7.5" />}
      {name === "user" && (
        <>
          <Circle {...p} cx="12" cy="8.5" r="3.8" />
          <Path {...p} d="M4.5 20a7.5 7.5 0 0 1 15 0" />
        </>
      )}
      {name === "mail" && <Path {...p} d="M4 6.5h16v11H4zM4.5 7l7.5 6 7.5-6" />}
    </Svg>
  );
}
