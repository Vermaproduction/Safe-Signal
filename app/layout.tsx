import type { Metadata, Viewport } from "next";
import "./globals.css";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { PwaRegister } from "./pwa-register";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://digitalkavach.vercel.app";

export const viewport: Viewport = { themeColor: "#071827" };

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: "Digital Kavach | Free Scam Checker & Digital Safety Tools", template: "%s | Digital Kavach" },
  description: "Review suspicious links and scam messages, inspect image and video provenance, organise digital evidence and learn practical online safety. Clear checks with honest limitations.",
  applicationName: "Digital Kavach",
  manifest: "/manifest.webmanifest",
  appleWebApp: { capable: true, statusBarStyle: "black-translucent", title: "Digital Kavach" },
  icons: { icon: "/digital-kavach-icon.svg", apple: "/digital-kavach-icon.svg" },
  verification: {
    google: "UV69geM_ZCw0DVA7zSJ_SdHNU-EIZdTtMQ0jfEDY6Uc",
  },
  keywords: [
    "scam checker",
    "suspicious link checker",
    "phishing URL checker",
    "scam message checker",
    "online fraud awareness",
    "UPI scam awareness",
    "image provenance checker",
    "video authenticity",
    "digital evidence organiser",
    "cyber safety tools",
    "APK safety guide",
  ],
  openGraph: {
    type: "website",
    siteName: "Digital Kavach",
    title: "Digital Kavach | Think Before You Trust",
    description: "Privacy-minded tools to review suspicious links and messages, inspect media provenance and organise digital evidence.",
    url: "/",
    images: [{ url: "/opengraph-image" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Digital Kavach | Think Before You Trust",
    description: "Practical digital safety checks, evidence organisation and scam awareness with transparent limitations.",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 },
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body><PwaRegister /><SiteHeader /><main>{children}</main><SiteFooter /></body></html>;
}
