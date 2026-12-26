"use client";
import { AddToInvestigationButton } from "@/components/add-to-investigation";
import { useMemo, useState } from "react";
import { ForensicReportActions } from "@/components/forensic-report-actions";

type Flag={label:string;detail:string;level:"high"|"medium"|"low"};
const rules:Array<{label:string;detail:string;level:Flag["level"];pattern:RegExp}>= [
 {label:"Urgent pressure or threat",detail:"Scammers often create panic with account-blocking, legal-action or immediate-deadline claims.",level:"high",pattern:/\b(urgent|immediately|within\s*\d+\s*(minute|hour)|account\s*(will be )?(blocked|suspended)|last warning|legal action|police case|arrest)\b/i},
 {label:"OTP, PIN or password request",detail:"Never share an OTP, UPI PIN, card PIN, CVV or password with another person.",level:"high",pattern:/\b(otp|one.?time password|upi pin|atm pin|card pin|cvv|password)\b/i},
 {label:"Payment or advance-fee demand",detail:"Unexpected fees, deposits, refundable charges or payments to release a prize/job/parcel are common scam patterns.",level:"high",pattern:/\b(pay (now|first|in advance)|processing fee|refundable fee|security deposit|release (your )?(parcel|prize|payment)|customs fee|verification fee)\b/i},
 {label:"Prize, lottery or guaranteed reward",detail:"Unexpected winnings or rewards that require a fee or sensitive details deserve strong skepticism.",level:"high",pattern:/\b(you (have )?won|lottery|prize money|lucky winner|guaranteed (profit|return|income)|claim reward)\b/i},
 {label:"Suspicious link present",detail:"Do not open unexpected links. Visit the organisation using its official app or a known address.",level:"medium",pattern:/https?:\/\/|www\.|\b(bit\.ly|tinyurl|t\.co|cutt\.ly)\b/i},
 {label:"Remote access or screen-sharing request",detail:"A stranger asking you to install remote-access software or share your screen can take control of your device or accounts.",level:"high",pattern:/\b(anydesk|teamviewer|quick.?support|remote access|screen share|share your screen)\b/i},
 {label:"Impersonation or authority claim",detail:"A message claiming to be police, a bank, government support or a company may be impersonation. Verify through official contact details.",level:"medium",pattern:/\b(bank officer|rbi officer|cyber cell|police officer|customs officer|customer care|support team|government official)\b/i},
 {label:"Move conversation off-platform",detail:"Requests to continue on an unfamiliar number or private channel can reduce platform protections.",level:"low",pattern:/\b(whatsapp me|message me on whatsapp|telegram me|contact this number|call this number)\b/i}
];
export function MessageChecker(){
 const [message,setMessage]=useState(""); const [checked,setChecked]=useState(false);
 const flags=useMemo(()=>rules.filter(r=>r.pattern.test(message)).map(({label,detail,level})=>({label,detail,level})),[message]);
 const high=flags.filter(f=>f.level==="high").length;
 const verdict=high>=1?"High-risk warning signs found":flags.length>=2?"Several warning signs found":flags.length===1?"A warning sign needs review":"No listed pattern detected";
 const reportProps={tool:"Scam message pattern triage",title:"Message review",verdict,summary:"A local rule-based review of supplied message text. It indicates patterns only and does not authenticate the sender or prove fraud.",findings:flags.map(f=>({title:f.label,detail:f.detail,severity:f.level.toUpperCase()})),evidence:[{label:"Analysis method",value:"Local text-pattern rules; no message uploaded"},{label:"Characters reviewed",value:String(message.length)},{label:"Sensitive content",value:"Redact personal details before sharing"}],method:"The supplied text was compared locally against fixed patterns for urgency, credential requests, advance fees, prize claims, links, remote access, impersonation and off-platform contact.",limitations:["No sender identity, phone number, email header or domain reputation lookup is performed.","No live threat-intelligence feed or AI classifier is connected.","Scammers may use wording that is not covered; legitimate messages may trigger a warning.","A result with no matches does not establish that a message is genuine or safe."],actions:["Do not click unexpected links or share OTPs, PINs, passwords or CVV.","Verify the organisation using its official app or independently sourced contact details.","If money has been lost in India, contact the bank/payment provider and call 1930 promptly.","Preserve the original message and transaction evidence for an official report."]};
 function printReport(){window.print();}
 return <section className="checker-box">
  <label htmlFor="message-check-input">Paste the suspicious SMS, WhatsApp message, email text or DM</label>
  <textarea id="message-check-input" value={message} onChange={e=>{setMessage(e.target.value);setChecked(false);}} rows={7} maxLength={12000} placeholder="Paste message text here. Remove personal details, phone numbers, OTPs and account numbers first." style={{width:"100%",padding:14,border:"1px solid #d9e3e6",borderRadius:8,resize:"vertical"}}/>
  <p className="privacy-hint">Processed locally in this browser. Do not paste passwords, OTPs, full card details or private identity numbers.</p>
  <button className="button button-primary" onClick={()=>setChecked(true)} disabled={!message.trim()}>Check message patterns ↗</button>
  {checked ? (<div className="results" aria-live="polite"><div className="result-heading"><span className="eyebrow">LOCAL MESSAGE TRIAGE</span><span className="result-status">CHECK COMPLETE</span></div><h3>{verdict}</h3><p className="result-disclaimer">This is a rule-based warning, not proof of fraud or sender identity. Scammers can avoid these words; legitimate messages can contain them.</p>
   {flags.length?flags.map((f,i)=><div className="finding" key={i}><span className={f.level==="high"?"finding-icon warning":"finding-icon"}>{f.level==="high"?"!":"i"}</span><div><strong>{f.label} · {f.level.toUpperCase()}</strong><p>{f.detail}</p></div></div>):<div className="report-note"><b>No listed pattern detected</b><p>This does not mean the message is genuine or safe. Verify the sender independently.</p></div>}
   <div className="article-block"><h2>What to do now</h2><ul><li>Do not click links, call numbers or install apps from the message.</li><li>Never share OTP, UPI PIN, password, CVV or screen access.</li><li>Contact the organisation using its official app or a number from its official website/card.</li><li>If money has been lost in India, contact your bank immediately and report cyber financial fraud through 1930 or cybercrime.gov.in.</li></ul></div>
   <ForensicReportActions {...reportProps} />
   <AddToInvestigationButton label={"Message review: " + verdict} kind="Message / email" source="Digital Kavach Message Checker" notes={flags.length ? flags.map(f => f.label + " (" + f.level.toUpperCase() + "): " + f.detail).join("\n") : "No listed text-pattern warning detected. This does not establish that the message is genuine or safe."} />
   <button className="button button-ghost no-print" onClick={printReport}>Print page</button>
  </div>) : null}
 </section>;
}