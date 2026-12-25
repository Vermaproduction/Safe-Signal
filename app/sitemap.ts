import type { MetadataRoute } from "next";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://safe-signal-verma-production.vercel.app";

const routes = [
  { path: "", priority: 1, changeFrequency: "weekly" as const },
  { path: "/tools/url-checker", priority: 0.9, changeFrequency: "monthly" as const },
  { path: "/tools/message-checker", priority: 0.9, changeFrequency: "monthly" as const },
  { path: "/tools/image-checker", priority: 0.85, changeFrequency: "monthly" as const },
  { path: "/tools/video-authenticity", priority: 0.85, changeFrequency: "monthly" as const },
  { path: "/tools/upi-screenshot-checker", priority: 0.85, changeFrequency: "monthly" as const },
  { path: "/tools/apk-safety", priority: 0.8, changeFrequency: "monthly" as const },
  { path: "/tools/investigation-center", priority: 0.85, changeFrequency: "monthly" as const },
  { path: "/learn/scam-awareness", priority: 0.85, changeFrequency: "monthly" as const },
  { path: "/methodology", priority: 0.8, changeFrequency: "monthly" as const },
  { path: "/privacy", priority: 0.6, changeFrequency: "yearly" as const },
  { path: "/about", priority: 0.5, changeFrequency: "yearly" as const },
];

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();
  return routes.map(({ path, priority, changeFrequency }) => ({
    url: `${siteUrl}${path}`,
    lastModified,
    changeFrequency,
    priority,
  }));
}
