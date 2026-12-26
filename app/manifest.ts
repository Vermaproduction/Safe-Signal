import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "Digital Kavach – Digital Safety",
    short_name: "Digital Kavach",
    description: "Privacy-minded digital safety tools and scam awareness guides.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#071827",
    theme_color: "#071827",
    categories: ["security", "utilities", "education"],
    icons: [
      { src: "/digital-kavach-icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" },
      { src: "/digital-kavach-icon.svg", sizes: "any", type: "image/svg+xml", purpose: "maskable" }
    ]
  };
}
