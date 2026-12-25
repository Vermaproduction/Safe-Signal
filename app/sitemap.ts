import type {MetadataRoute} from "next";
export default function sitemap():MetadataRoute.Sitemap {
 const base="https://safe-signal-verma-production.vercel.app";
 const paths=["","/tools/url-checker","/tools/message-checker","/tools/image-checker","/tools/video-authenticity","/tools/upi-screenshot-checker","/tools/apk-safety","/tools/investigation-center","/learn/scam-awareness","/methodology","/privacy","/about"];
 return paths.map(path=>({url:base+path,lastModified:new Date(),changeFrequency:path===""?"weekly":"monthly",priority:path===""?1:path==="/tools/url-checker"||path==="/tools/message-checker"||path==="/methodology"?.9:.7}));
}