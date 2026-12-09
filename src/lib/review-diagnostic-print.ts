import type { Calculation } from "./carbon/calculate";
import { LAUNCH_SOURCE_CANDIDATES } from "./carbon/eligibility";
import { renderDeclarationV2 } from "./carbon/declaration-report-v2";
import { reportText } from "./carbon/declaration-report-v2-copy";
import { reportingToday } from "./carbon/period";
import { REVIEW_LOGO_BASE64 } from "./review-diagnostic-logo";

// Use the original four-page V2 renderer, not a second document template.
// The local demonstration QR carries no report reference or customer data.
export const LOCAL_PREVIEW_QR_ID="REVIEW-LOCAL";
type Identity={company:string;identifier:string;declarant:string};
const esc=(v:string)=>v.replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]!));
function replaceExact(html:string,from:string,to:string):string{
 if(html.split(from).length!==2)throw Error("ORIGINAL_LAYOUT_CHANGED");
 return html.replace(from,()=>to);
}
export function canPreviewDiagnosticDraft(c:Calculation):boolean{
 return c.lines.length>0&&c.report.total.value!==null&&c.report.energy.value!==null&&
  c.assessment.thermalPurchases.length===0&&c.assessment.processEmissions.length===0&&
  c.lines.every(l=>(LAUNCH_SOURCE_CANDIDATES as readonly string[]).includes(l.kind));
}
function demoQr(origin:string):{target:string;image:string}{
 const url=new URL(origin);
 if(url.origin!==origin||!(url.protocol==="https:"&&/^certif-scope-revue-2026-[a-z0-9-]+-jeason1\.vercel\.app$/.test(url.hostname)||url.protocol==="http:"&&url.hostname==="127.0.0.1"))throw Error("INVALID_PREVIEW_ORIGIN");
 const target=origin+"/fr/verify/bilan/?id="+LOCAL_PREVIEW_QR_ID;
 // qrcode's browser build supplies a synchronous, standards-compliant matrix.
 const matrix=require("qrcode").create(target,{errorCorrectionLevel:"M"}).modules as {size:number;get:(row:number,col:number)=>number};
 const size=matrix.size+8;
 let path="";
 for(let y=0;y<matrix.size;y++)for(let x=0;x<matrix.size;x++)if(matrix.get(y,x))path+="M"+(x+4)+" "+(y+4)+"h1v1h-1z";
 const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+size+' '+size+'" shape-rendering="crispEdges"><rect width="'+size+'" height="'+size+'" fill="white"/><path d="'+path+'" fill="black"/></svg>';
 return {target,image:"data:image/svg+xml,"+encodeURIComponent(svg)};
}
export function renderDiagnosticDraft(c:Calculation,identity:Identity,origin:string):string{
 if(!canPreviewDiagnosticDraft(c))throw Error("DIAGNOSTIC_DRAFT_UNSUPPORTED");
 const t=(s:string)=>reportText(c.assessment.locale,s);
 const {simulationOnly:_simulationOnly,...assessment}=c.assessment;
 const display={...c,assessment:{...assessment,
  company:identity.company.trim().slice(0,180)||assessment.company,
  identifier:/^\d{9}$/.test(identity.identifier.trim())?identity.identifier.trim():t("Non disponible"),
  declarant:identity.declarant.trim().slice(0,180)||assessment.declarant,
 }};
 const qr=demoQr(origin);
 let html=renderDeclarationV2(display,REVIEW_LOGO_BASE64,{kind:"review",reference:"REVIEW-"+assessment.year+"-LOCAL",issuedDate:reportingToday()});
 // Keep all original page regions, typography, logo, headings, footer and tables.
 // Only replace the inactive QR slot in a local, explicitly non-issued document.
 html=replaceExact(html,'<div class="qr inactive">'+esc(t("QR NON ACTIF"))+'</div><div class="qr-caption">'+esc(t("QR non émis"))+'</div>',
  '<img class="qr" src="'+esc(qr.image)+'" alt="'+esc(t("QR de démonstration"))+'" data-preview-qr-target="'+esc(qr.target)+'"><div class="qr-caption">'+esc(t("QR de démonstration"))+'</div>');
 const notice={
  fr:"QR de démonstration uniquement. Cet aperçu n’est pas enregistré ; aucun document n’est authentifié.",
  en:"Demonstration QR only. This preview is not registered; no document is authenticated.",
  de:"Nur Demo-QR-Code. Diese Vorschau ist nicht registriert; kein Dokument wird authentifiziert.",
 }[assessment.locale];
 const original=assessment.previous?.state==="provided"?"Le QR contrôle le statut documentaire, pas la véracité des données déclarées.":"Le QR du futur rapport permettra de consulter son statut. La vérification ne porte pas sur la véracité des données déclarées.";
 html=replaceExact(html,esc(t(original)),esc(notice));
 // Original A4 print CSS is untouched. Fit the A4 page on narrow mobile screens.
 html=replaceExact(html,'<meta charset="utf-8">','<meta charset="utf-8"><meta name="viewport" content="width=794">');
 return html;
}
