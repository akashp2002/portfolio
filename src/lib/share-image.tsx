import { ImageResponse } from "next/og";

// The preview cards shown when a link to the site is shared, for example on LinkedIn.
export const shareSize = { width: 1200, height: 630 };
const colors = { coral: "#ff7d52", jade: "#5fd0b8", gold: "#f2bf4a" };
const tints = { coral: "#2b1d1a", jade: "#1a2524", gold: "#2a241a" };

type Card = { title: string; line: string; foot: string; figure?: { value: string; label: string }; color?: keyof typeof colors };

export function shareImage({ title, line, foot, figure, color = "coral" }: Card) {
  return new ImageResponse(
    <div
      style={{
        width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between",
        padding: "64px 72px", background: figure ? tints[color] : "#111113", color: "#f3f1ec",
      }}
    >
      <div style={{ display: "flex", flexDirection: "column" }}>
        <div style={{ fontSize: title.length > 40 ? 80 : 92, lineHeight: 1.02, letterSpacing: -4, maxWidth: 1000 }}>{title}</div>
        <div style={{ fontSize: 34, lineHeight: 1.4, marginTop: 26, maxWidth: 940, color: "#c9c5be" }}>{line}</div>
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
        <div style={{ display: "flex", fontSize: 32, color: figure ? "#f3f1ec" : colors[color] }}>{foot}</div>
        {figure && (
          <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end" }}>
            <div style={{ fontSize: 64, letterSpacing: -2, color: colors[color] }}>{figure.value}</div>
            <div style={{ fontSize: 24, color: "#c9c5be" }}>{figure.label}</div>
          </div>
        )}
      </div>
    </div>,
    shareSize,
  );
}
