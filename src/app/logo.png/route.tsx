import { ImageResponse } from "next/og";

export const dynamic = "force-static";

export function GET() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "#3ee0b0", color: "#062016", fontSize: 320, fontWeight: 700 }}>M</div>
    ),
    { width: 512, height: 512 },
  );
}
