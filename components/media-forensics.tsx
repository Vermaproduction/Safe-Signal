"use client";

import { useMemo, useState } from "react";

type Mode = "image" | "video";
type Scan = { name:string; type:string; size:string; hash:string; modified:string; width?:number; height?:number; duration?:number; exif:boolean; note:string };

function formatBytes(bytes:number){if(bytes<1024)return bytes+" B";if(bytes<1024*1024)return (bytes/1024).toFixed(1)+" KB";return (bytes/1024/1024).toFixed(2)+" MB";}
async function sha256(file:File){const digest=await crypto.subtle.digest("SHA-256",await file.arrayBuffer());return Array.from(new Uint8Array(digest)).map(v=>v.toString(16).padStart(2,"0")).join("");}

export function MediaForensics({mode}:{mode:Mode}){
 const [file,setFile]=useState<File|null>(null);const [scan,setScan]=useState<Scan|null>(null);const [busy,setBusy]=useState(false);const [error,setError]=useState("");const [preview,setPreview]=useState("");
 const isVideo=mode==="video";
 const accept=isVideo?"video/mp4,video/webm,video/quicktime,video/x-matroska":"image/jpeg,image/png,image/webp,image/heic,image/heif";
 const title=isVideo?"Video file inspection":"Image file inspection";
 const reportDate=useMemo(()=>scan?new Date(scan.modified).toLocaleString():"", [scan]);
 async function inspect(selected:File){
  setFile(selected);setScan(null);setError("");setPreview("");setBusy(true);
  const url=URL.createObjectURL(selected);setPreview(url);
  try{
   const hash=await sha256(selected);let width:number|undefined,height:number|undefined,duration:number|undefined;
   if(isVideo){const meta=await new Promise<{width:number;height:number;duration:number}>((resolve,reject)=>{const v=document.createElement("video");v.preload="metadata";v.onloadedmetadata=()=>resolve({width:v.videoWidth,height:v.videoHeight,duration:v.duration});v.onerror=()=>reject(new Error("This browser could not read the video's basic metadata."));v.src=url;});width=meta.width;height=meta.height;duration=meta.duration;}
   else{const bitmap=await createImageBitmap(selected);width=bitmap.width;height=bitmap.height;bitmap.close();}
   const head=new Uint8Array(await selected.slice(0,Math.min(selected.size,256*1024)).arrayBuffer());
   const ascii=Array.from(head).map(v=>String.fromCharCode(v)).join("");
   const exif=ascii.includes("Exif")||ascii.includes("http://ns.adobe.com/xap/1.0/");
   setScan({name:selected.name,type:selected.type||"Unknown / not declared",size:formatBytes(selected.size),hash,modified:new Date(selected.lastModified).toISOString(),width,height,duration,exif,note:isVideo?"Browser-readable container metadata only. No frames, audio, speech or lip-sync have been model-analysed.":"Browser-readable image dimensions and a limited metadata-marker check only. No AI classifier or pixel-forensic model has run."});
  }catch(e){setError(e instanceof Error?e.message:"Could not inspect this file.");}
  finally{setBusy(false);}
 }
 return <section className="forensic-shell">
  <div className="forensic-head"><div><span className="tool-tag">PRIVATE LOCAL FILE CHECK</span><h2>{title}</h2><p>Select a file to inspect basic file properties in this browser. The file is not uploaded to SafeSignal.</p></div><span className="local-pill">● ON THIS DEVICE</span></div>
  <label className="upload-zone"><input type="file" accept={accept} onChange={e=>{const f=e.target.files?.[0];if(f)void inspect(f);}}/><span className="upload-symbol">{isVideo?"▷":"◈"}</span><strong>Choose {isVideo?"a video":"an image"} file</strong><span>or tap here to browse your device</span><small>{isVideo?"MP4, WebM, MOV and browser-supported video":"JPG, PNG, WebP and browser-supported image"} · Maximum 100 MB</small></label>
  {busy&&<p className="scan-progress">Inspecting file locally and calculating SHA-256…</p>}
  {error&&<p className="form-error" role="alert">{error}</p>}
  {scan&&<div className="forensic-results" id="forensic-report">
   <div className="report-top"><div><span className="tool-tag">PRELIMINARY FILE REPORT</span><h3>{scan.name}</h3><p>Generated {new Date().toLocaleString()}</p></div><button className="button button-primary no-print" onClick={()=>window.print()}>Print / Save PDF ↗</button></div>
   <div className="assessment-banner"><strong>AI-vs-real verdict: Not determined</strong><p>This report contains file-level observations only. It does not prove that the media is real, AI-generated or manipulated.</p></div>
   {preview&&<div className="media-preview">{isVideo?<video src={preview} controls preload="metadata"/>:<img src={preview} alt="Selected image preview"/>}</div>}
   <h4>File properties</h4><div className="forensic-grid">
    <div><small>File type</small><b>{scan.type}</b></div><div><small>File size</small><b>{scan.size}</b></div><div><small>Resolution</small><b>{scan.width} × {scan.height}</b></div>
    {isVideo&&<div><small>Duration</small><b>{scan.duration?.toFixed(2)} seconds</b></div>}
    <div><small>Metadata marker</small><b>{scan.exif?"Found in inspected header":"Not found in inspected header"}</b></div><div><small>Last modified on device</small><b>{reportDate}</b></div>
   </div>
   <h4>SHA-256 file fingerprint</h4><code className="hash-value">{scan.hash}</code>
   <h4>What this check did not inspect</h4><p className="report-note">{scan.note}</p>
   <div className="report-disclaimer"><b>Important:</b> Metadata can be removed or altered. A missing metadata marker is not evidence of AI generation. A hash identifies this exact file; it does not establish who created it or whether it is authentic.</div>
   <div className="report-brand">SafeSignal <span>•</span> A product by Verma Production</div>
  </div>}
  <p className="privacy-hint"><span>◆</span> Local processing: file bytes are read by your browser for this check and are not sent to our server. Avoid selecting sensitive media on a shared device.</p>
 </section>
}