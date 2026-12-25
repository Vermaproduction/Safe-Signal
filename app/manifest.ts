import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "SafeSignal – Digital Safety",
    short_name: "SafeSignal",
    description: "Privacy-minded digital safety tools and scam awareness guides.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#071827",
    theme_color: "#071827",
    categories: ["security", "utilities", "education"],
    icons: [
      { src: "/safesignal-icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" },
      { src: "/safesignal-icon.svg", sizes: "any", type: "image/svg+xml", purpose: "maskable" }
    ]
  };
}
