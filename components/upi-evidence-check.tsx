"use client";
import {useState} from "react";
async function digest(file:File){const data=await crypto.subtle.digest("SHA-256",await file.arrayBuffer());return Array.from(new Uint8Array(data)).map(v=>v.toString(16).padStart(2,"0")).join("");}
export function UpiEvidenceCheck(){
 const [file,setFile]=useState<File|null>(null),[hash,setHash]=useState(""),[preview,setPreview]=useState(""),[busy,setBusy]=useState(false);
 const [amount,setAmount]=useState(""),[ref,setRef]=useState(""),[sender,setSender]=useState(""),[status,setStatus]=useState(""),[notes,setNotes]=useState("");
 async function choose(f?:File){if(!f)return;if(!f.type.startsWith("image/")){setNotes("Choose an image file.");return;}if(f.size>15*1024*1024){setNotes("Image is larger than 15 MB.");return;}setFile(f);setNotes("");setHash("");setBusy(true);const u=URL.createObjectURL(f);setPreview(u);try{setHash(await digest(f));}catch{setNotes("Could not calculate file fingerprint in this browser.");}finally{setBusy(false);}}
 return <section className="checker-box">
  <div className="eyebrow">LOCAL SCREENSHOT EVIDENCE REVIEW</div>
  <h2>Review a UPI payment screenshot</h2>
  <p className="page-lede" style={{fontSize:14}}>Add a screenshot to create a local evidence record and review its visible details. This version does not yet run OCR, detect image edits or connect to bank/UPI systems.</p>
  <label className="upload-zone"><input type="file" accept="image/*" onChange={e=>void choose(e.target.files?.[0])}/><span className="upload-symbol">₹</span><strong>Choose payment screenshot</strong><span>Image remains in this browser · maximum 15 MB</span></label>
  {notes&&<p className="form-error">{notes}</p>}
  {preview&&<div className="media-preview"><img src={preview} alt="Selected payment screenshot preview"/></div>}
  {busy&&<p>Calculating local file fingerprint…</p>}
  {file&&<div className="report-note"><b>Evidence file selected</b><p>{file.name} · {(file.size/1024).toFixed(1)} KB · {file.type||"unknown type"}</p><p>SHA-256: <code className="hash-value">{hash||"Calculating…"}</code></p></div>}
  <div className="article-block">
   <h2>Record visible details (optional)</h2>
   <label>Amount shown <input value={amount} onChange={e=>setAmount(e.target.value)} placeholder="e.g. 500.00" /></label>
   <label>UPI reference / UTR (mask private digits if sharing) <input value={ref} onChange={e=>setRef(e.target.value)} placeholder="Reference shown on screenshot"/></label>
   <label>Sender / payer name shown <input value={sender} onChange={e=>setSender(e.target.value)} placeholder="Name as displayed"/></label>
   <label>Visible status <select value={status} onChange={e=>setStatus(e.target.value)}><option value="">Select if visible</option><option>Success</option><option>Pending</option><option>Failed</option><option>Not clear</option></select></label>
  </div>
  <div className="assessment-banner"><strong>Payment verdict: Not verified</strong><p>A screenshot—even one that looks genuine—cannot prove money reached your account. Check the credit inside your own bank or UPI app before releasing goods or services.</p></div>
  <div className="no-print" style={{display:"flex",gap:10,flexWrap:"wrap",marginTop:18}}><button className="button button-primary" onClick={()=>window.print()} disabled={!file}>Print / Save evidence record</button><button className="button button-ghost" onClick={()=>{setFile(null);setHash("");setPreview("");setAmount("");setRef("");setSender("");setStatus("");setNotes("");}}>Clear this review</button></div>
  <p className="privacy-hint">Do not enter UPI PIN, OTP, bank password or full account/card details. No payment confirmation is performed here.</p>
 </section>;
}
