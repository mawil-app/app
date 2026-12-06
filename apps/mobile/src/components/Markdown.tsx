import { Fragment, type ReactNode } from "react";
import { StyleSheet, Text, View } from "react-native";
import { colors, fonts } from "../lib/theme";

/**
 * عارض Markdown مبسّط لأجوبة موئل: عناوين، نقاط، قوائم مرقمة، اقتباس، **غامق**،
 * وأرقام الاستشهاد [n](#cite-id) التي تفتح نص المادة.
 */
export default function Markdown({ text, onCite }: { text: string; onCite: (id: string) => void }) {
  const blocks = parseBlocks(text);
  return (
    <View style={{ gap: 10 }}>
      {blocks.map((b, i) => {
        const inline = renderInline(b.text, onCite);
        switch (b.type) {
          case "h":
            return (
              <Text key={i} style={[styles.base, b.level <= 2 ? styles.h2 : styles.h3]}>
                {inline}
              </Text>
            );
          case "quote":
            return (
              <View key={i} style={styles.quote}>
                <Text style={[styles.base, { color: colors.inkSoft }]}>{inline}</Text>
              </View>
            );
          case "li":
            return (
              <View key={i} style={[styles.li, { paddingStart: b.indent * 16 }]}>
                <Text style={[styles.base, styles.marker]}>{b.marker}</Text>
                <Text style={[styles.base, { flex: 1 }]}>{inline}</Text>
              </View>
            );
          case "hr":
            return <View key={i} style={styles.hr} />;
          default:
            return (
              <Text key={i} style={styles.base}>
                {inline}
              </Text>
            );
        }
      })}
    </View>
  );
}

type Block =
  | { type: "p"; text: string }
  | { type: "h"; level: number; text: string }
  | { type: "quote"; text: string }
  | { type: "li"; marker: string; indent: number; text: string }
  | { type: "hr"; text: "" };

function parseBlocks(src: string): Block[] {
  const out: Block[] = [];
  let para: string[] = [];
  const flush = () => {
    if (para.length) out.push({ type: "p", text: para.join(" ") });
    para = [];
  };
  for (const raw of src.replace(/\r/g, "").split("\n")) {
    const line = raw.replace(/\s+$/, "");
    if (!line.trim()) {
      flush();
      continue;
    }
    let m: RegExpMatchArray | null;
    if ((m = line.match(/^\s*(#{1,6})\s+(.*)$/))) {
      flush();
      out.push({ type: "h", level: m[1].length, text: m[2] });
    } else if (/^\s*([-*_])\s*\1\s*\1[\s\-*_]*$/.test(line)) {
      flush();
      out.push({ type: "hr", text: "" });
    } else if ((m = line.match(/^\s*>\s?(.*)$/))) {
      flush();
      const last = out[out.length - 1];
      if (last?.type === "quote") last.text += `\n${m[1]}`;
      else out.push({ type: "quote", text: m[1] });
    } else if ((m = line.match(/^(\s*)[-*•]\s+(.*)$/))) {
      flush();
      out.push({ type: "li", marker: "•", indent: Math.floor(m[1].length / 2), text: m[2] });
    } else if ((m = line.match(/^(\s*)(\d+)[.)]\s+(.*)$/))) {
      flush();
      out.push({ type: "li", marker: `${m[2]}.`, indent: Math.floor(m[1].length / 2), text: m[3] });
    } else {
      para.push(line.trim());
    }
  }
  flush();
  return out;
}

function renderInline(text: string, onCite: (id: string) => void): ReactNode[] {
  // **غامق** و [n](#cite-id) و `كود`
  const parts: ReactNode[] = [];
  const re = /\*\*(.+?)\*\*|\[(\d+)\]\(#cite-([a-z0-9-]+)\)|`([^`]+)`/g;
  let last = 0;
  let m: RegExpExecArray | null;
  let k = 0;
  while ((m = re.exec(text))) {
    if (m.index > last) parts.push(<Fragment key={k++}>{text.slice(last, m.index)}</Fragment>);
    if (m[1] !== undefined) {
      parts.push(
        <Text key={k++} style={{ fontFamily: fonts.bold, color: colors.ink }}>
          {renderInline(m[1], onCite)}
        </Text>,
      );
    } else if (m[2] !== undefined) {
      const id = m[3];
      parts.push(
        <Text key={k++} onPress={() => onCite(id)} style={styles.cite} suppressHighlighting>
          {` ${m[2]} `}
        </Text>,
      );
    } else if (m[4] !== undefined) {
      parts.push(
        <Text key={k++} style={{ color: colors.goldHi }}>
          {m[4]}
        </Text>,
      );
    }
    last = re.lastIndex;
  }
  if (last < text.length) parts.push(<Fragment key={k++}>{text.slice(last)}</Fragment>);
  return parts;
}

const styles = StyleSheet.create({
  base: { fontFamily: fonts.regular, fontSize: 16, lineHeight: 29, color: colors.ink, textAlign: "left", writingDirection: "rtl" },
  h2: { fontFamily: fonts.display, fontSize: 19, lineHeight: 30, color: colors.goldHi, marginTop: 6 },
  h3: { fontFamily: fonts.bold, fontSize: 17, lineHeight: 28, color: colors.goldHi, marginTop: 4 },
  quote: { borderStartWidth: 2, borderStartColor: colors.gold, paddingStart: 12, paddingVertical: 2 },
  li: { flexDirection: "row", gap: 8 },
  marker: { color: colors.gold, fontFamily: fonts.bold, minWidth: 14 },
  hr: { height: 1, backgroundColor: colors.line, marginVertical: 4 },
  cite: {
    fontFamily: fonts.bold,
    fontSize: 12,
    color: colors.goldHi,
    backgroundColor: "rgba(217,178,106,0.18)",
  },
});
