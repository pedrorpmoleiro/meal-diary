import type { MetadataRoute } from "next";

/**
 * Ceia is used standing in a kitchen, on a phone, so "Add to Home Screen"
 * matters more than it would for a desktop app.
 */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Ceia — a diary for the six-meal day",
    short_name: "Ceia",
    description:
      "Log breakfast, mid-morning, lunch, afternoon snack, dinner and supper. What you ate, when, and whether you were home or out.",
    start_url: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#f6f2ea",
    theme_color: "#211e43",
    icons: [
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml" },
      { src: "/apple-icon", sizes: "180x180", type: "image/png" },
    ],
  };
}
