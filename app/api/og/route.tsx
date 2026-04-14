import { ImageResponse } from "@vercel/og";

export const runtime = "edge";

export const revalidate = 3600;

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const title = searchParams.get("title")?.slice(0, 120) ?? "Portfolio";
  const subtitle = searchParams.get("subtitle")?.slice(0, 160) ?? "";
  const type = searchParams.get("type") ?? "page";

  const accent =
    type === "blog" ? "#6366f1" : type === "case" ? "#0ea5e9" : "#7c3aed";

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: 64,
          background: `linear-gradient(135deg, #0f172a 0%, ${accent}55 45%, #020617 100%)`,
          color: "white",
          fontFamily: "system-ui, sans-serif",
        }}
      >
        <div style={{ fontSize: 18, opacity: 0.85, marginBottom: 16 }}>{type}</div>
        <div style={{ fontSize: 56, fontWeight: 700, lineHeight: 1.1 }}>{title}</div>
        {subtitle ? (
          <div style={{ fontSize: 28, marginTop: 20, opacity: 0.9, maxWidth: 900 }}>{subtitle}</div>
        ) : null}
      </div>
    ),
    { width: 1200, height: 630 },
  );
}
