import type { Metadata } from "next";
import "./globals.css";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://safe-signal-verma-production.vercel.app";
export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: "SafeSignal | Scam Checker & Digital Safety Tools", template: "%s | SafeSignal" },
  description: "Check suspicious links, learn to spot online scams and explore practical digital safety tools. Privacy-minded guidance that helps you pause before you trust.",
  applicationName: "SafeSignal",
  keywords: ["scam checker", "suspicious link checker", "phishing awareness", "online safety", "cyber safety tools", "APK safety", "UPI scam awareness", "image authenticity"],
  openGraph: { type: "website", siteName: "SafeSignal", title: "SafeSignal | Think Before You Trust", description: "Practical tools and clear guidance for safer digital decisions.", url: "/", images: [{url:"/opengraph-image"}] },
  twitter: { card: "summary_large_image", title: "SafeSignal | Think Before You Trust", description: "Practical tools and clear guidance for safer digital decisions." },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 } }
};
export default function RootLayout({children}:{children:React.ReactNode}) { return <html lang="en"><body><SiteHeader/><main>{children}</main><SiteFooter/></body></html> }