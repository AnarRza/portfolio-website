import { ImageResponse } from "next/og";

export const runtime = "edge";
export const size = { width: 32, height: 32 };
export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          borderRadius: "50%",
          background: "linear-gradient(135deg, #7c3aed 0%, #2563eb 100%)",
          color: "white",
          fontSize: 20,
          fontWeight: 800,
          fontFamily: "sans-serif",
          boxShadow: "0 0 10px rgba(0,0,0,0.5)",
        }}
      >
        T
      </div>
    ),
    { ...size }
  );
}
