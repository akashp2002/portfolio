import { ImageResponse } from "next/og";
import { improvements, profile } from "@/content/profile";

// The preview card shown when the site's link is shared, for example on LinkedIn.
export const alt = `${profile.name}, ${profile.role}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: "72px 80px",
        background: "#fafcfb",
        color: "#15211d",
      }}
    >
      <div style={{ display: "flex", flexDirection: "column" }}>
        <div style={{ display: "flex", fontSize: 92, letterSpacing: -3 }}>
          {`${profile.name},`}
          <span style={{ color: "#0b6650", marginLeft: 22 }}>{profile.role}</span>
        </div>
        <div style={{ fontSize: 38, marginTop: 24, lineHeight: 1.35 }}>{profile.pitch}</div>
      </div>
      <div style={{ display: "flex", gap: 56, borderTop: "2px solid #d5dfda", paddingTop: 36 }}>
        {improvements.map((item) => (
          <div key={item.what} style={{ display: "flex", flexDirection: "column", width: 310 }}>
            <div style={{ fontSize: 40 }}>{`${item.before} to ${item.after}`}</div>
            <div style={{ fontSize: 25, color: "#53635c", marginTop: 8, lineHeight: 1.3 }}>
              {item.what}
            </div>
          </div>
        ))}
      </div>
    </div>,
    size,
  );
}
