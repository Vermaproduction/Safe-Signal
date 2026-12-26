import type {Metadata} from "next";
import {UpiEvidenceCheck} from "@/components/upi-evidence-check";
export const metadata: Metadata = {
  title: "UPI Screenshot Evidence Review – Verify Payment Safely",
  description: "Record visible UPI screenshot details and create a local evidence note. Learn why a screenshot cannot confirm payment and how to check your bank app.",
  keywords: ["UPI screenshot check", "fake payment screenshot awareness", "UPI payment verification", "payment fraud prevention", "UPI scam safety", "transaction evidence"],
  alternates: { canonical: "/tools/upi-screenshot-checker" },
  openGraph: { title: "UPI Screenshot Evidence Review | Digital Kavach", description: "Record screenshot details while learning how to independently confirm a UPI credit." },
};
export default function Page(){return <div className="container page-wrap"><div className="eyebrow">TOOL 04 / PAYMENT SAFETY</div><h1 className="page-title">UPI payment <span>evidence review.</span></h1><p className="page-lede">Review a screenshot, record visible transaction details and create a printable evidence note—without treating an image as proof of payment.</p><UpiEvidenceCheck/><div className="content-narrow article-block"><h2>How to confirm payment</h2><ol><li>Open your own official bank or UPI app.</li><li>Check transaction history and confirm the credit, amount and status.</li><li>For a pending or disputed payment, contact your bank/payment provider through official support.</li><li>Never share UPI PIN or OTP. You do not need a PIN to receive money.</li></ol></div></div>}