"use client";
import { AddToInvestigationButton } from "@/components/add-to-investigation";

import { useEffect, useMemo, useState } from "react";
import { ForensicReportActions } from "@/components/forensic-report-actions";

type Mode = "image" | "video";
type Scan = { name:string; type:string; size:string; hash:string; modified:string; width?:number; height?:number; duration?:number; metadataMarker:boolean; note:string };
type Provenance = { status:"checking"|"found"|"unavailable"; summary:string; details?:string };
function formatBytes(bytes:number){if(bytes<1024)return bytes+" B";if(bytes<1024*1024)return(bytes/1024).toFixed(1)+" KB";return(bytes/1024/1024).toFixed(2)+" MB";}
async function sha256(file:File){const digest=await crypto.subtle.digest("SHA-256",await file.arrayBuffer());return Array.from(new Uint8Array(digest)).map(v=>v.toString(16).padStart(2,"0")).join("");}
async function inspectC2pa(file:File):Promise<Provenance>{
 let runtime:Awaited<ReturnType<typeof import("@contentauth/c2pa-web/inline").createC2pa>>|undefined;
 let reader:Awaited<ReturnType<typeof import("@contentauth/c2pa-web/inline").Reader.fromBlob>>|undefined;
 try{
  const sdk=await import("@contentauth/c2pa-web/inline");runtime=await sdk.createC2pa();
  reader=await sdk.Reader.fromBlob(runtime,file.type,file,new sdk.Context({verify:{verifyTrust:true}}));
  if(!reader)return{status:"unavailable",summary:"The SDK did not return a readable C2PA reader. No authenticity conclusion can be drawn."};
  const store=await reader.manifestStore();const data=store as unknown as {validation_state?:string|null;manifests?:Record<string,unknown>};
  const state=data.validation_state??"Not reported";const count=data.manifests?Object.keys(data.manifests).length:0;
  const meaning=state==="Trusted"?"The manifest passed validation and its active signature is trusted by the SDK trust configuration.":state==="Valid"?"No validation errors were found, but the active signature is not trusted.":state==="Invalid"?"Validation errors were found. Do not rely on its provenance claims.":"The SDK did not report a recognized validation state; inspect detailed results.";
  const safe=JSON.stringify(store,(_key,value)=>typeof value==="bigint"?value.toString():value,2);
  return{status:"found",summary:`C2PA validation state: ${state}. ${meaning} ${count} manifest(s) reported. This does not prove the scene or event shown is true.`,details:safe.slice(0,14000)};
 }catch{return{status:"unavailable",summary:"No readable C2PA result was obtained. It may be absent, unsupported, stripped, malformed or unable to validate. This is not evidence that the file is AI-generated."};}
 finally{if(reader)await reader.free().catch(()=>undefined);if(runtime)runtime.dispose();}
}
export function MediaForensics({mode}:{mode:Mode}){
 const[file,setFile]=useState<File|null>(null),[scan,setScan]=useState<Scan|null>(null),[busy,setBusy]=useState(false),[error,setError]=useState(""),[preview,setPreview]=useState(""),[provenance,setProvenance]=useState<Provenance|null>(null);
 const isVideo=mode==="video";const accept=isVideo?"video/mp4,video/webm,video/quicktime,video/x-matroska":"image/jpeg,image/png,image/webp,image/heic,image/heif";const title=isVideo?"Video file inspection":"Image file inspection";
 const reportDate=useMemo(()=>scan?new Date(scan.modified).toLocaleString():"",[scan]);
 useEffect(()=>()=>{if(preview)URL.revokeObjectURL(preview);},[preview]);
 async function inspect(selected:File){
  setFile(selected);setScan(null);setProvenance({status:"checking",summary:"Checking for C2PA Content Credentials locally…"});setError("");setPreview("");
  if(selected.size>100*1024*1024){setError("This file is larger than the 100 MB limit. Choose a smaller original file.");setProvenance(null);return;}
  setBusy(true);const url=URL.createObjectURL(selected);setPreview(url);
  try{
   const hash=await sha256(selected);let width:number|undefined,height:number|undefined,duration:number|undefined;
   if(isVideo){const meta=await new Promise<{width:number;height:number;duration:number}>((resolve,reject)=>{const video=document.createElement("video");video.preload="metadata";video.onloadedmetadata=()=>resolve({width:video.videoWidth,height:video.videoHeight,duration:video.duration});video.onerror=()=>reject(new Error("This browser could not read the video's basic metadata."));video.src=url;});width=meta.width;height=meta.height;duration=meta.duration;}
   else{const bitmap=await createImageBitmap(selected);width=bitmap.width;height=bitmap.height;bitmap.close();}
   const head=new Uint8Array(await selected.slice(0,Math.min(selected.size,256*1024)).arrayBuffer());const ascii=Array.from(head).map(v=>String.fromCharCode(v)).join("");const metadataMarker=ascii.includes("Exif")||ascii.includes("http://ns.adobe.com/xap/1.0/");
   setScan({name:selected.name,type:selected.type||"Unknown / not declared",size:formatBytes(selected.size),hash,modified:new Date(selected.lastModified).toISOString(),width,height,duration,metadataMarker,note:isVideo?"Browser-readable container metadata only. No frame, face, audio, speech or lip-sync analysis.":"Browser-readable dimensions and a limited header-marker check only. No pixel-forensic model or AI-image classifier."});
   setProvenance(await inspectC2pa(selected));
  }catch(e){setError(e instanceof Error?e.message:"Could not inspect this file.");setProvenance({status:"unavailable",summary:"The provenance check could not complete. No authenticity conclusion can be drawn."});}
  finally{setBusy(false);}
 }
 const findings=scan?[{title:"File properties inspected",detail:`${scan.type}; ${scan.size}; ${scan.width} × ${scan.height}${isVideo?`; ${scan.duration?.toFixed(2)} seconds`:""}.`},{title:"SHA-256 fingerprint calculated",detail:scan.hash},{title:"C2PA provenance result",detail:provenance?.summary??"Not available"}]:[];
 const reportProps=scan?{tool:isVideo?"Video file and provenance inspection":"Image file and provenance inspection",title:"Media file review",verdict:"Authenticity not determined",summary:"The file's basic properties, SHA-256 fingerprint and available C2PA provenance information were inspected locally. These checks do not determine whether depicted content is true or AI-generated.",findings, evidence:[{label:"File name",value:scan.name},{label:"MIME type",value:scan.type},{label:"File size",value:scan.size},{label:"Resolution",value:String(scan.width)+" × "+String(scan.height)},{label:"Duration",value:isVideo?String(scan.duration??"Not read"):"Not applicable"},{label:"SHA-256",value:scan.hash},{label:"Last modified timestamp (device metadata)",value:reportDate},{label:"C2PA result",value:provenance?.summary??"Unavailable"}],method:"The file was read locally in the browser. Digital Kavach calculated SHA-256, read browser-supported dimensions and (for video) duration, checked a limited file-header region for common metadata markers, and attempted C2PA Content Credentials validation using the bundled C2PA web SDK.",limitations:[scan.note,"A metadata marker is not proof that metadata is complete, original or trustworthy.","C2PA validation supports provenance claims only; it does not establish that depicted events are true.","Missing C2PA credentials do not mean a file is fake or AI-generated.","No trained AI image classifier, frame-by-frame video detector, audio analysis or lip-sync model is connected."],actions:["Preserve the original file and avoid editing or re-saving it if it may be evidence.","Keep the SHA-256 fingerprint with the exact original file; any byte change produces a different hash.","Verify the source and context independently before making claims about authenticity.","For a formal investigation, provide the original file and this preliminary report to a qualified examiner."]}:null;
 return <section className="forensic-shell">
  <div className="forensic-head"><div><span className="tool-tag">PRIVATE LOCAL FILE CHECK</span><h2>{title}</h2><p>Select an original file to inspect basic properties and embedded provenance in this browser. The media file is not uploaded to Digital Kavach.</p></div><span className="local-pill">● ON THIS DEVICE</span></div>
  <label className="upload-zone"><input type="file" accept={accept} onChange={e=>{const selected=e.target.files?.[0];if(selected)void inspect(selected);}}/><span className="upload-symbol">{isVideo?"▷":"◈"}</span><strong>Choose {isVideo?"a video":"an image"} file</strong><span>or tap here to browse your device</span><small>{isVideo?"MP4, WebM, MOV and browser-supported video":"JPG, PNG, WebP and browser-supported image"} · Maximum 100 MB</small></label>
  {busy&&<p className="scan-progress">Inspecting locally, calculating SHA-256 and checking provenance…</p>}{error&&<p className="form-error" role="alert">{error}</p>}
  {scan&&<div className="forensic-results" id="forensic-report">
   <div className="report-top"><div><span className="tool-tag">PRELIMINARY FILE REPORT</span><h3>{scan.name}</h3><p>Generated {new Date().toLocaleString()}</p></div><button className="button button-ghost no-print" onClick={()=>window.print()}>Print page</button></div>
   <div className="assessment-banner"><strong>AI-vs-real verdict: Not determined</strong><p>File properties and provenance are separate evidence types. Neither alone proves that the media is genuine, AI-generated or manipulated.</p></div>
   {preview&&<div className="media-preview">{isVideo?<video src={preview} controls preload="metadata"/>:<img src={preview} alt="Selected image preview"/>}</div>}
   <h4>File properties</h4><div className="forensic-grid"><div><small>File type</small><b>{scan.type}</b></div><div><small>File size</small><b>{scan.size}</b></div><div><small>Resolution</small><b>{scan.width} × {scan.height}</b></div>{isVideo&&<div><small>Duration</small><b>{scan.duration?.toFixed(2)} seconds</b></div>}<div><small>Metadata marker</small><b>{scan.metadataMarker?"Found in inspected header":"Not found in inspected header"}</b></div><div><small>Last modified on device</small><b>{reportDate}</b></div></div>
   <h4>SHA-256 file fingerprint</h4><code className="hash-value">{scan.hash}</code><h4>C2PA Content Credentials / provenance</h4><div className="report-note"><b>{provenance?.status==="found"?"Manifest data found":provenance?.status==="checking"?"Checking…":"No readable manifest result"}</b><p>{provenance?.summary??"Not checked."}</p></div>
   {provenance?.details&&<details className="c2pa-details"><summary>View C2PA validation data</summary><pre>{provenance.details}</pre></details>}
   <h4>Scope and limitations</h4><p className="report-note">{scan.note}</p><div className="report-disclaimer"><b>Important:</b> A valid C2PA signature can support claims about provenance and editing history, not prove the truth of a scene. Missing credentials are inconclusive. No trained AI image classifier, video deepfake detector, audio authenticity model or lip-sync analysis is connected.</div>
   {reportProps ? <ForensicReportActions {...reportProps} /> : null}
   {scan ? <AddToInvestigationButton label={(isVideo ? "Video" : "Image") + " review: " + scan.name} kind={isVideo ? "Video file" : "Image file"} source="Digital Kavach Media Forensics" fileName={scan.name} mimeType={scan.type} size={file?.size} sha256={scan.hash} notes={["Authenticity verdict: Not determined.", scan.note, "C2PA: " + (provenance?.summary || "No readable result."), "Resolution: " + scan.width + " × " + scan.height, isVideo ? "Duration: " + scan.duration + " seconds" : ""].filter(Boolean).join("\n")} /> : null}
   <div className="report-brand">Digital Kavach <span>•</span> A product by Verma Production</div>
  </div>}
  <p className="privacy-hint"><span>◆</span> The selected media stays in browser memory and is not sent to our server. Avoid using sensitive files on shared devices.</p>
 </section>;
}