import { ImageResponse } from "next/og";
import { profile } from "@/data/profile";

export const alt = `${profile.name}: ${profile.role}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// The link preview on LinkedIn, Slack and email: same dark monochrome look as the site.
export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 72,
          background: "#0b0b0b",
          color: "#f2f2f0",
          backgroundImage:
            "linear-gradient(rgba(255,255,255,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.06) 1px, transparent 1px)",
          backgroundSize: "64px 64px",
        }}
      >
        <div style={{ display: "flex", fontSize: 24, letterSpacing: 4, textTransform: "uppercase", color: "#8f8f8b" }}>
          {profile.role}
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 120, fontWeight: 900, letterSpacing: -6, lineHeight: 0.9, textTransform: "uppercase" }}>
            {profile.shortName}
          </div>
          <div style={{ marginTop: 32, fontSize: 32, color: "#b4b4b0", maxWidth: 900, lineHeight: 1.35 }}>
            {profile.intro}
          </div>
        </div>
        <div style={{ display: "flex", fontSize: 24, letterSpacing: 4, textTransform: "uppercase", color: "#8f8f8b" }}>
          {profile.location}
        </div>
      </div>
    ),
    size,
  );
}
