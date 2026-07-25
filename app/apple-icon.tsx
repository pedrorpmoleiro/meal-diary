import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

/**
 * iOS home-screen icon. `apple-icon` cannot be an SVG, so the crescent is
 * generated: a cream disc with an offset ink disc bitten out of it.
 */
export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#211e43",
          position: "relative",
        }}
      >
        <div
          style={{
            position: "absolute",
            top: 40,
            left: 35,
            width: 110,
            height: 110,
            borderRadius: 55,
            backgroundColor: "#f6f2ea",
          }}
        />
        <div
          style={{
            position: "absolute",
            top: 12,
            left: 66,
            width: 118,
            height: 118,
            borderRadius: 59,
            backgroundColor: "#211e43",
          }}
        />
      </div>
    ),
    { ...size },
  );
}
