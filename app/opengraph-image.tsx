import { ImageResponse } from "next/og";

export const alt = "Weebo · Put your taste on the line";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: 80,
          background: "linear-gradient(160deg,#14103D,#2B2170 60%,#3b2a7a)",
          color: "#fff",
        }}
      >
        <div style={{ display: "flex", fontSize: 44, fontWeight: 800, letterSpacing: 6, color: "#C6FF3D" }}>WEEBO</div>
        <div style={{ display: "flex", fontSize: 120, fontWeight: 800, lineHeight: 1, marginTop: 24, textShadow: "-5px -5px 0 #38C6FF, 5px 5px 0 #FF4F9A" }}>
          Which side are you on?
        </div>
        <div style={{ display: "flex", fontSize: 38, marginTop: 40, opacity: 0.85 }}>Vote on anime and manga matchups. Win XP. Find fans who think like you.</div>
      </div>
    ),
    size,
  );
}
