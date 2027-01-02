import { ImageResponse } from "next/og";

export const dynamic = "force-static";

export function GET() {
  const pill = {
    display: "flex",
    border: "2px solid #2e4960",
    background: "#122033",
    borderRadius: 28,
    padding: "12px 22px",
    fontSize: 23,
    color: "#e8eef7",
  };
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: "64px 72px", background: "#08111c", color: "#e8eef7" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 22 }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", width: 72, height: 72, borderRadius: 16, background: "#3ee0b0", color: "#062016", fontSize: 48, fontWeight: 700 }}>M</div>
          <div style={{ display: "flex", fontSize: 44, fontWeight: 700 }}>MailDNSCheck</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <div style={{ display: "flex", fontSize: 76, fontWeight: 700 }}>SPF, DKIM & DMARC</div>
          <div style={{ display: "flex", fontSize: 76, fontWeight: 700, color: "#3ee0b0" }}>checker and monitor</div>
          <div style={{ display: "flex", fontSize: 31, color: "#c0cedd", marginTop: 22 }}>Check email authentication before your messages bounce.</div>
        </div>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", gap: 16 }}>
            <div style={pill}>Free domain check</div>
            <div style={pill}>Blacklist & SSL monitoring</div>
            <div style={pill}>24/7 DNS alerts</div>
          </div>
          <div style={{ display: "flex", fontSize: 22, color: "#93a4bb" }}>maildnscheck.com</div>
        </div>
      </div>
    ),
    { width: 1200, height: 630 },
  );
}
