import { ImageResponse } from "next/og";

import { MEAL_SLOTS } from "@/lib/slots";

export const alt = "Ceia — a diary for the six-meal day";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/**
 * Satori (behind ImageResponse) supports only flexbox and a subset of CSS, so
 * the meridian is built from plain divs rather than the SVG used in the app.
 */
export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: "#211e43",
          padding: "72px 80px",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div
            style={{
              display: "flex",
              fontSize: 34,
              color: "#f6f2ea",
              letterSpacing: "0.24em",
              textTransform: "uppercase",
            }}
          >
            ceia
          </div>
          <div
            style={{
              display: "flex",
              marginTop: 40,
              fontSize: 86,
              lineHeight: 1.05,
              color: "#f6f2ea",
              maxWidth: 820,
            }}
          >
            A diary for the six-meal day.
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
          {/* The meridian, morning gold through to night indigo. */}
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            {MEAL_SLOTS.map((slot, index) => (
              <div key={slot.id} style={{ display: "flex", alignItems: "center", gap: 16 }}>
                <div
                  style={{
                    width: 22,
                    height: 22,
                    borderRadius: 11,
                    backgroundColor: slot.toneOnDark,
                  }}
                />
                {index < MEAL_SLOTS.length - 1 && (
                  <div style={{ width: 64, height: 2, backgroundColor: "#3a3663" }} />
                )}
              </div>
            ))}
          </div>

          <div style={{ display: "flex", fontSize: 26, color: "#a5a1b8" }}>
            Breakfast · Mid-morning · Lunch · Afternoon snack · Dinner · Supper
          </div>
        </div>
      </div>
    ),
    { ...size },
  );
}
