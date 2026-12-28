import type { Calculation } from "./calculate";
import { combustionReview, LAUNCH_SOURCE_CANDIDATES } from "./eligibility";
import { reportText } from "./declaration-report-v2-copy";

// Approved FR v2 visual reference: 6b43c807c5c8abeb1c3629bc1d86bb3ba17170c2319d78a7ba1d0a78abcabe.
// Geometry transcribed from the owner-approved 4-page A4 PDF (39pt margins).
// Review only: no commercial issuance, signing, persistence or network calls.
export const REPORT_TEMPLATE_V2 = "CS-B3-REPORT-FR-2";
import { b3Comparison, validatePrior, type Prior, type Metric } from "./prior";
export type ReportV2Context = {kind:"specimen"|"review"|"test"; reference:string; issuedDate:string; qrDataUrl?:string; previous?:Prior};
const E=(v:unknown)=>String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]!));
const W=595.28,M=39,CW=W-2*M;
const slot=(x:number,y:number,w:number,h:number,body:string,cls="")=>'<div class="slot '+cls+'" data-region style="left:'+x+'pt;top:'+y+'pt;width:'+w+'pt;height:'+h+'pt">'+body+'</div>';
const text=(s:unknown,cls="")=>'<div class="'+cls+'">'+E(s)+'</div>';
const box=(x:number,y:number,w:number,h:number,b:string,cls="")=>slot(x,y,w,h,b,"box "+cls);
const heading=(y:number,n:number,s:string)=>slot(M,y,CW,21,'<span class="number">'+String(n).padStart(2,"0")+'</span><span class="heading">'+E(s)+'</span>');
const paragraph=(y:number,h:number,s:string,cls="")=>slot(M,y,CW,h,text(s,cls));
const label=(s:string)=>text(s,"label");
const table=(y:number,heads:string[],rows:string[][],widths:number[],rh:number,highlight=false)=>slot(M,y,CW,29+rh*rows.length,'<table><colgroup>'+widths.map(w=>'<col style="width:'+w+'pt">').join("")+'</colgroup><thead><tr>'+heads.map(h=>'<th>'+E(h)+'</th>').join("")+'</tr></thead><tbody>'+rows.map((r,i)=>'<tr style="height:'+rh+'pt"'+(highlight&&i===rows.length-1?' class="total"':'')+'>'+r.map(v=>'<td>'+E(v)+'</td>').join("")+'</tr>').join("")+'</tbody></table>','table-slot'+(rh<25?' dense-table':''));
const title=(t:string,sub:string)=>slot(M,151,CW,60,text(t,"title")+text(sub,"subtitle"));
const note=(y:number,h:number,t:string,s:string)=>box(M,y,CW,h,text(t,"note-title")+text(s,"small"),"tint note");
export function renderDeclarationV2(c:Calculation,logo:string,doc:ReportV2Context):string {
 const a=c.assessment,r=c.report,demo=doc?.kind!=="review";
 const t=(value:string)=>reportText(a.locale,value);
 const N=(v:number|null|undefined,d=3)=>v==null?t("Non disponible"):new Intl.NumberFormat(a.locale==="fr"?"fr-FR":a.locale==="en"?"en-GB":"de-DE",{minimumFractionDigits:d,maximumFractionDigits:d}).format(v);
 const D=(s:string)=>s.split("-").reverse().join(a.locale==="de"?".":"/");
 const names:Record<string,string>={electricity:t("Électricité"),gas_pcs:t("Gaz naturel PCS"),gas_pci:t("Gaz naturel PCI"),diesel_b7:t("Diesel B7"),petrol_e10:t("Essence E10"),fuel_oil_pci:t("Fioul PCI"),gas:t("Gaz naturel"),refrigerants:t("Fluides frigorigènes"),other_fuels:t("Autres combustibles"),purchased_heat:t("Chaleur / froid achetés"),processes:t("Procédés"),self_generation:t("Autoproduction")};
 const name=(v:string)=>names[v]??v;
 const bar=(y:number,values:[number,number]|null,labels:[string,string],emptyMessage=t("Répartition non disponible : données incomplètes ou total nul."))=>values&&values[0]+values[1]>0?slot(M,y,CW,43,'<div class="track"><div style="width:'+100*values[0]/(values[0]+values[1])+'%"></div><div style="width:'+100*values[1]/(values[0]+values[1])+'%"></div></div><div class="bar-labels">'+text(labels[0])+text(labels[1])+'</div>'):box(M,y,CW,42,text(emptyMessage,"muted"),"soft");
 const metric=(x:number,l:string,v:number|null,u:string)=>box(x,352,(CW-16)/3,77,label(l)+text(N(v),v===null?"metric-null":"metric-value")+text(u,"muted small"),"soft metric");
 function common(n:number,section:string,logo:string,doc:ReportV2Context){
  const demo=doc.kind!=="review";
  return slot(M,24,163,52,'<div class="logo-crop"><img alt="Certif-Scope" src="data:image/png;base64,'+logo+'"></div>')+
  (n===1?slot(W-M-70,25,70,76,(doc.qrDataUrl?'<img class="qr" src="'+E(doc.qrDataUrl)+'" alt="'+E(t("QR de démonstration"))+'">':'<div class="qr inactive">'+E(t("QR NON ACTIF"))+'</div>')+text(demo?t("QR de démonstration"):t("QR non émis"),"qr-caption")):slot(W-M-230,36,230,41,text(section.toUpperCase(),"right strong")+text(doc.reference,"right small muted")))+
  slot(M,77,CW-86,27,'<div class="issuer-site"><a href="https://www.certif-scope.com">https://www.certif-scope.com</a></div>'+text(t("Attestation indicative standardisée"),"issuer-tagline"))+
  slot(M,105,CW,2,'<div class="rule"></div>')+
  slot(M,113,CW,22,text(demo?t("SPÉCIMEN • DONNÉES FICTIVES • NON VALABLE"):t("PROJET DE REVUE • NON VALABLE"),"status"),"banner")+
  '<footer>'+text(t("certif-scope.com  |  Modèle FR v2  |  ")+(demo?t("Spécimen non valable"):t("Projet non valable")))+text(n+" / 4","strong")+'</footer>';
 }

 if(!doc||!["specimen","review","test"].includes(doc.kind)||!/^[-A-Z0-9]{1,48}$/.test(doc.reference)||!/^\d{4}-\d{2}-\d{2}$/.test(doc.issuedDate))throw Error("INVALID_REVIEW_DOCUMENT");
 if(demo&&(!(doc.kind==="test"?/^CS-TEST-[A-Z0-9-]{1,40}$/.test(doc.reference)&&!!doc.qrDataUrl:doc.reference.startsWith("CS-SPECIMEN-"))||a.identifier!=="TEST-ONLY"))throw Error("INVALID_SPECIMEN_REFERENCE");
 if(!demo&&(!doc.reference.startsWith("REVIEW-")||doc.qrDataUrl))throw Error("ISSUANCE_DISABLED");
 if(!/^[A-Za-z0-9+/=]+$/.test(logo)||doc.qrDataUrl&&!/^data:image\/png;base64,[A-Za-z0-9+/=]+$/.test(doc.qrDataUrl))throw Error("INVALID_IMAGE");
 if(!["fr","en","de"].includes(a.locale)||a.simulationOnly||c.lines.some(l=>!(LAUNCH_SOURCE_CANDIDATES as readonly string[]).includes(l.kind))||a.thermalPurchases.length||a.processEmissions.length)throw Error("V2_REVIEW_OUTSIDE_SCOPE");
 const previous=c.assessment.previous??doc.previous??{state:"unavailable"};
 validatePrior(previous);
 const p1=common(1,t("Synthèse"),logo,doc)+
 slot(M,150,CW,67,text(t("ATTESTATION INDICATIVE D’ÉMISSIONS DE CARBONE"),"hero-title attestation-title")+text(t("Bilan carbone simplifié · énergie et émissions de GES"),"hero-sub")+text(t("Indicateurs B3 • Règlement délégué (UE) 2026/1560, annexe I"),"small muted center"))+
 box(M+40,226,CW-80,113,label(t("ÉMISSIONS BRUTES — SCOPES 1 + 2"))+text(r.total.value===null?t("Non disponible"):N(r.total.value)+" tCO₂e",r.total.value===null?"result missing-result":"result")+text(t("Exercice ")+a.year+t(" • estimation brute • hors scope 3"),"muted small center"),"result-box")+
 metric(M,"SCOPE 1",r.scope1.value,t("tCO₂e · direct"))+metric(M+(CW+8)/3,"SCOPE 2",r.scope2.value,t("tCO₂e · géographique"))+metric(M+2*(CW+8)/3,t("ÉNERGIE"),r.energy.value,t("MWh consommés"))+
 heading(442,1,t("Identification de l’entité"))+
 box(M,465,CW,130,text(a.company,"company")+ '<div class="identity-grid">'+[[t("IDENTIFIANT"),demo?t("000 000 000 (fictif)"):a.identifier],[t("EXERCICE"),D(a.start)+" – "+D(a.end)],[t("PÉRIMÈTRE"),a.boundary],[t("ZONE D’ACTIVITÉ"),t("France continentale")],[t("DÉCLARANT"),a.declarant||t("Non disponible")]].map(([l,v])=>'<div>'+label(l)+text(v,"id-value")+'</div>').join("")+'</div>',"soft identity")+
 heading(600,2,t("Nature du document"))+paragraph(623,40,t("Émissions estimées à partir de consommations déclarées, sur le périmètre indiqué. Données non auditées ; aucune assurance indépendante ni certification officielle."))+
 heading(666,3,t("Usage professionnel"))+paragraph(691,40,t("Indicateurs destinés aux échanges professionnels. Leur adéquation aux exigences du destinataire doit être vérifiée ; ce rapport ne remplace pas un BEGES réglementaire."))+
 box(M,733,CW,45,'<div class="two">'+ '<div>'+label(t("RÉFÉRENCE DOCUMENTAIRE"))+text(doc.reference,"id-value")+'</div><div>'+label(t("DATE • VERSION • STATUT"))+text(D(doc.issuedDate)+t(" · FR v2 · non valable"),"id-value")+'</div></div>',"tint compact");
 const s=c.energyBreakdown;
 const energyRow=(l:string,x:typeof s.total)=>[l,N(x.complete?x.renewableMwh:null),N(x.complete?x.nonRenewableMwh:null),N(x.totalComplete?x.totalMwh:null)];
 const cov=(m:typeof r.total)=>m.value===null?t("Couverture partielle"):t("Sources déclarées couvertes");
 const mix=r.energyMix, validMix=mix&&mix.renewableMwh!==null&&mix.nonRenewableMwh!==null&&mix.renewableMwh+mix.nonRenewableMwh>0;
 const mixVals:[number,number]|null=validMix?[mix!.nonRenewableMwh!,mix!.renewableMwh!]:null;
 const shareVals:[number,number]|null=r.scopeShares?[r.scope1.value!,r.scope2.value!]:null;
 const pct=(n:number,t:number)=>N(100*n/t,1)+" %";
 const p2=common(2,t("Indicateurs B3"),logo,doc)+title(t("Énergie et émissions"),t("Consommations physiques et émissions brutes de l’exercice ")+a.year+".")+
 heading(217,4,t("Périmètre et indicateurs B3"))+paragraph(242,26,t("Consommation totale en MWh et ventilation disponible, selon le § 32. Les zéros correspondent aux sources déclarées absentes."))+
 table(270,[t("Source (MWh)"),t("Renouvelable"),t("Non renouvelable"),t("Total")],[energyRow(t("Électricité"),s.electricity),energyRow(t("Combustibles"),s.fuels),energyRow(t("Autres énergies achetées¹"),s.thermal),r.energy.value===null?[t("Total (MWh)"),t("Non disponible"),t("Non disponible"),t("Non disponible")]:energyRow(t("Total (MWh)"),s.total)],[190,110,135,CW-435],31,true)+
 paragraph(430,18,t("¹ Ligne complémentaire : chaleur, vapeur et froid achetés."),"tiny muted")+
 paragraph(451,20,t("Mix énergétique déclaré"),"subheading")+bar(474,mixVals,mixVals?[t("Non renouvelable : ")+N(mixVals[0],1)+" MWh · "+pct(mixVals[0],mixVals[0]+mixVals[1]),t("Renouvelable : ")+N(mixVals[1],1)+" MWh · "+pct(mixVals[1],mixVals[0]+mixVals[1])]:["",""],r.energy.value===0?t("Aucune consommation déclarée sur le périmètre couvert."):t("Origine de l’énergie non renseignée ou incomplète. Le total consommé reste disponible s’il est connu."))+
 paragraph(522,22,t("Émissions brutes par scope"),"subheading")+
 table(546,[t("Indicateur"),t("Résultat (tCO₂e)"),t("Couverture")],[[t("Scope 1 – émissions directes"),N(r.scope1.value),cov(r.scope1)],[t("Scope 2 – méthode géographique"),N(r.scope2.value),cov(r.scope2)],[t("Total scopes 1 + 2"),N(r.total.value),cov(r.total)]],[215,125,CW-340],29,true)+
 bar(678,shareVals,shareVals?["Scope 1 : "+pct(shareVals[0],shareVals[0]+shareVals[1]),"Scope 2 : "+pct(shareVals[1],shareVals[0]+shareVals[1])]:["",""])+paragraph(735,53,t("§ 33 : émissions absolues brutes. Pourcentages calculés avant arrondi. Ventilation énergétique déclarée ; sans effet sur le calcul du scope 2 géographique. Aucune compensation déduite."),"small muted");
 // Group declared readings with the same physical unit and exact factor.
 // All original lines remain in the calculation; no line is dropped or truncated.
 type Line=Calculation["lines"][number];
 const grouped=new Map<string,Line>();
 for(const l of c.lines){
  const key=JSON.stringify([l.kind,l.unit,l.factor.id,l.factor.year,l.factor.version,l.factor.value,l.factor.boundary]);
  const existing=grouped.get(key);
  grouped.set(key,existing?{...existing,quantity:existing.quantity+l.quantity,kgCO2e:existing.kgCO2e+l.kgCO2e}: {...l});
 }
 const displayed=[...grouped.values()];
 if(displayed.length>6)throw Error("V2_REVIEW_OUTSIDE_SCOPE");
 const count=displayed.length, dense=count>2, rh=dense?17:29;
 const rows=displayed.map(l=>[name(l.kind)+" / "+t(l.unit),(Number.isInteger(l.quantity)?N(l.quantity,0):N(l.quantity,3)),N(l.factor.value,6),N(l.kgCO2e/1000,4)]);
 const totalRow=[t("Total"),"—","—",N(r.total.value,4)];
 const uncertain:Record<string,string>={"43273":"10 %","37132":"5 %","37133":"5 %"};
 const usesRte=displayed.some(l=>l.factor.selection==="annual_rte_candidate");
 const reviews=new Set(displayed.map(l=>combustionReview(l.factor.id,a.end)));
 const limits=[
  reviews.has("GAS_FACTOR_VALIDITY_EXPIRED") && t("Gaz hors validité (28/02/2025)."),
  reviews.has("HISTORICAL_HEATING_OIL_FACTOR") && t("Fioul historique (2017)."),
  reviews.has("ARCHIVED_ROAD_FUEL_FACTOR") && t("Facteur routier archivé."),
 ].filter(Boolean).join(" ");
 // Keep full source IDs legible even with six rows in the fixed A4 grid.
 const boundary=(l:Line)=>l.factor.selection==="annual_rte_candidate"
  ? t("Mix consommé, échanges inclus")
  : l.kind==="fuel_oil_pci" ? t("Combustion fixe") : t(l.factor.boundary);
 const factors=displayed.map(l=>[name(l.kind),l.factor.id+" / "+l.factor.year,boundary(l),uncertain[l.factor.id]??t("Non renseignée")]);
 const energyRule=displayed.some(l=>l.kind==="gas_pcs")
  ?t("Gaz naturel en kWh PCS × 0,9 = kWh PCI. Énergie en MWh = kWh PCI ou électriques ÷ 1 000.")
  :t("Énergie en MWh = quantité en kWh ÷ 1 000");
 const factorHeading=usesRte?t("Registre des facteurs : RTE et sources associées"):t("Registre des facteurs : ADEME Base Carbone");
 const methodReferences=usesRte
  ?t("UE 2026/1560, annexe I, B3 ; GHG Protocol. Électricité 2025 : RTE, Bilan électrique 2025, « Émissions », intensité directe de consommation. Référence annuelle de revue, non comparable par défaut au mix lissé ADEME.")
  :t("UE 2026/1560, annexe I, B3 (§§ 32–33) ; GHG Protocol Corporate Standard (2004) et Scope 2 Guidance ; data.ademe.fr/datasets/base-carboner. Références de méthode, sans revendication de conformité intégrale.");
 const factorY=dense?311+29+rh*(rows.length+1)+56:count===1?485:514;
 const detailsY=factorY+29+rh*factors.length+10;
 const referenceCase=demo&&c.lines.length===2&&c.lines.some(l=>l.factor.id==="43273")&&c.lines.some(l=>l.factor.id==="37132");
 const quality=referenceCase?t("factures simulées pour les deux sources"):c.lines.every(l=>l.quality==="invoice")?t("factures déclarées"):t("factures, estimations ou déclarations selon les sources");
 const versions=[...new Set(c.lines.map(l=>l.factor.version+" / "+l.factor.retrieved))];
 const details=limits ? t("France continentale. Vente exclue.")+" "+limits+" "+versions.join(" · ")
  :referenceCase?t("France continentale. Registre moteur : ADEME-V23.6 (libellé interne) ; archive API du 27/11/2026. Gaz : facteur historique 2022, validité source au 28/02/2025. Électricité : mix moyen 2023. Facteurs candidats, non approuvés pour émission commerciale."):t("France continentale. Versions et dates des facteurs : ")+versions.join(" ; ")+t(". Facteurs candidats, non approuvés pour émission commerciale.");
 const p3=common(3,t("Méthodologie"),logo,doc)+title(t("Calculs et traçabilité"),t("Activités, facteurs, qualité des données et sources méthodologiques."))+
 heading(217,5,t("Principe méthodologique"))+box(M,242,CW,dense?43:51,text(t("Émissions (tCO₂e) = quantité × facteur ÷ 1 000"),"formula")+text(energyRule,"small muted center"),"tint compact")+
 paragraph(dense?289:306,20,t("Données d’activité et calculs"),"subheading")+
 table(dense?311:328,[t("Activité / unité"),t("Quantité"),t("Facteur¹"),"tCO₂e"],[...rows,totalRow],[192,91,100,CW-383],rh,true)+
 paragraph(dense?311+29+rh*(rows.length+1)+5:count===1?422:452,dense?32:35,t("¹ kgCO₂e par unité d’activité. Qualité déclarée : ")+quality+(displayed.length<c.lines.length?t(" ; relevés regroupés par facteur"):"")+t(" ; aucun justificatif contrôlé. PCI : pouvoir calorifique inférieur."),"small muted")+
 paragraph(factorY-23,20,factorHeading,"subheading")+
 table(factorY,[t("Activité"),t("ID / millésime"),t("Frontière"),t("Incertitude²")],factors,usesRte&&dense?[110,165,144,CW-419]:[130,119,166,CW-415],rh)+
 paragraph(detailsY,dense?42:51,details,"small")+
 paragraph(dense?detailsY+42:count===1?detailsY+56:667,dense?26:35,t("² Incertitudes des lignes sources, non une marge d’erreur globale. CO₂ biogénique séparé : ")+N(c.biogenicCO2T)+t(" tCO₂. Méthode ")+c.methodology+".","tiny muted")+
 heading(dense?detailsY+69:count===1?detailsY+100:712,6,t("Références méthodologiques"))+paragraph(dense?detailsY+92:count===1?detailsY+125:737,43,methodReferences,"small");
 const current:Record<Metric,number|null>={
  energy:r.energy.value,scope1:r.scope1.value,scope2:r.scope2.value,
  electricityRenewable:s.electricity.complete?s.electricity.renewableMwh:null,electricityNonRenewable:s.electricity.complete?s.electricity.nonRenewableMwh:null,electricityTotal:s.electricity.totalComplete?s.electricity.totalMwh:null,
  fuelsRenewable:s.fuels.complete?s.fuels.renewableMwh:null,fuelsNonRenewable:s.fuels.complete?s.fuels.nonRenewableMwh:null,fuelsTotal:s.fuels.totalComplete?s.fuels.totalMwh:null,
  thermalRenewable:s.thermal.complete?s.thermal.renewableMwh:null,thermalNonRenewable:s.thermal.complete?s.thermal.nonRenewableMwh:null,thermalTotal:s.thermal.totalComplete?s.thermal.totalMwh:null,
  energyRenewable:r.energy.value!==null&&s.total.complete?s.total.renewableMwh:null,energyNonRenewable:r.energy.value!==null&&s.total.complete?s.total.nonRenewableMwh:null
 };
 const comparisonRows=previous.state==="provided"?([
  [t("Électricité (MWh)"),["electricityRenewable","electricityNonRenewable","electricityTotal"]],
  [t("Combustibles (MWh)"),["fuelsRenewable","fuelsNonRenewable","fuelsTotal"]],
  [t("Autres énergies (MWh)"),["thermalRenewable","thermalNonRenewable","thermalTotal"]],
  [t("Total énergie (MWh)"),["energyRenewable","energyNonRenewable","energy"]],
  [t("Scope 1 (tCO₂e)"),["scope1"]],
  [t("Scope 2 (tCO₂e)"),["scope2"]]
 ] as [string,Metric[]][]).map(([label,keys])=>[label,keys.map(k=>current[k]===null?t("N/D"):N(current[k])).join(" / "),keys.map(k=>{
  const prior=b3Comparison(c,k,current[k],previous);
  if(prior.status==="premiere_publication")return t("1re");
  return prior.value===null?t("N/D"):N(prior.value)+(prior.status==="comparable"?"":"*");
 }).join(" / ")]):[];
 const comp=previous.state==="first"?note(242,70,t("Première publication — année de référence"),t("Indicateurs publiés pour la première fois")+(demo?t(" dans ce scénario"):"")+t(" (§ 14). Aucun N-1 fourni ; aucun taux d’évolution calculé. L’entreprise conserve ses propres résultats.")):previous.state==="unavailable"?note(242,70,t("Historique non fourni"),t("L’antériorité n’est pas établie ou les données précédentes ne sont pas disponibles. Aucun taux d’évolution calculé. L’entreprise conserve ses propres résultats.")):table(242,[t("Indicateur"),t("N"),t("N−1")],comparisonRows,[160,177,CW-337],20)+paragraph(397,25,t("Énergie : renouvelable / non renouvelable / total. N/D : non disponible ; 1re : première publication ; * : comparabilité non établie."),"tiny muted");
 const detailed=previous.state==="provided";
 const limitRows=[[t("Couverture"),referenceCase&&c.missing.length===0?t("Électricité et gaz déclarés ; autres sources directes et énergies achetées déclarées non applicables."):c.missing.length?t("Sources manquantes : ")+c.missing.map(name).join(", "):t("Sources déclarées couvertes selon le périmètre fourni.")],[t("Exclusions"),t("Scope 3 exclu ; émissions brutes, hors compensation. Pas d’inventaire exhaustif.")+(a.exclusions?t(" Exclusions déclarées : ")+a.exclusions:"")],[t("Responsabilité"),t("L’entité renseigne ses données ; Certif-Scope applique la méthode identifiée. Aucun audit des justificatifs.")]];
 const p4=common(4,t("Qualité et vérification"),logo,doc)+title(t("Qualité et vérification"),(previous.state==="first"?t("Première publication des indicateurs de l’entreprise"):t("Comparabilité des indicateurs de l’entreprise"))+t(" • exercice de référence ")+a.year+".")+
 heading(217,7,t("Comparabilité et lecture par un tiers"))+comp+
 heading(detailed?424:327,8,t("Authenticité documentaire"))+
 box(M,detailed?449:352,CW,detailed?69:106,'<div class="two"><div>'+label(t("RÉFÉRENCE / VERSION"))+text(doc.reference+t(" · FR v2"),"id-value")+'</div><div>'+label(t("STATUT DE VÉRIFICATION"))+text(demo?t("QR de démonstration"):t("QR non émis"),"id-value")+'</div></div>'+text(detailed?t("Le QR contrôle le statut documentaire, pas la véracité des données déclarées."):demo?t("Le QR de page 1 mène à une vérification fictive. La comparaison du fichier porte sur le PDF enregistré, jamais sur la véracité des données déclarées."):t("Le QR du futur rapport permettra de consulter son statut. La vérification ne porte pas sur la véracité des données déclarées."),detailed?"tiny":"small proof-note"),"soft")+
 heading(detailed?530:476,9,t("Périmètre et limites"))+
 slot(M,detailed?555:501,CW,129,limitRows.map(([l,v])=>'<div class="limit"><strong>'+E(l)+'</strong><span>'+E(v)+'</span></div>').join(""))+
 heading(detailed?689:636,10,t("Synthèse et confidentialité"))+
 paragraph(detailed?714:661,detailed?34:50,detailed?t("Énergie et scopes 1 et 2 : ni rapport VSME complet, ni BEGES réglementaire. Facteurs et délivrance en validation."):t("Indicateurs énergie et scopes 1 et 2 uniquement : ni rapport VSME complet, ni BEGES réglementaire. Les facteurs et la vérification doivent être validés avant délivrance commerciale."),"small")+
 (detailed?paragraph(752,34,t("Seuls les indicateurs N−1 utiles sont saisis, sans transfert d’ancien PDF. Modalités de conservation à valider."),"tiny muted"):note(714,67,t("Minimisation des données — principe de conception"),t("L’entreprise conserve ses PDF. Pour un renouvellement, seuls les indicateurs N-1 utiles sont saisis, sans transfert d’ancien rapport. Modalités de conservation à valider avant lancement.")));
 return '<!doctype html><html lang="'+a.locale+'"><head><meta charset="utf-8"><style>'+CSS+'</style></head><body>'+[p1,p2,p3,p4].map((p,i)=>'<section class="page page-'+(i+1)+'">'+p+'</section>').join("")+'</body></html>';
}
const CSS=String.raw`@page{size:A4;margin:0}*{box-sizing:border-box}html,body{margin:0;padding:0;background:#fff;color:#223243;font-family:"Noto Sans",Arial,sans-serif;font-size:10pt;line-height:1.35;-webkit-print-color-adjust:exact;print-color-adjust:exact}.page{position:relative;width:210mm;height:297mm;overflow:hidden;page-break-after:always}.page:last-child{page-break-after:auto}.slot{position:absolute;overflow-wrap:anywhere}.box{border:.7pt solid #D6E0E7;border-radius:5pt;padding:9pt 12pt}.soft{background:#F5F8FA}.tint{background:#EDF7F8}.compact{padding:6pt 10pt}.logo-crop{position:relative;overflow:hidden;width:163pt;height:52pt}.logo-crop img{position:absolute;width:187.7pt;height:auto;left:-14.4pt;top:-25pt}.qr{display:block;width:65pt;height:65pt;margin:auto}.inactive{border:.8pt dashed #D6E0E7;font-size:8pt;text-align:center;padding-top:24pt}.qr-caption{text-align:center;font-size:6.9pt;color:#536675}.right{text-align:right}.center{text-align:center}.strong{font-weight:700;color:#0B3A63}.muted{color:#536675}.small{font-size:9pt;line-height:1.42}.tiny{font-size:8pt;line-height:1.36}.rule{height:1.8pt;background:#0B3A63}.banner{border-radius:3pt;background:#FFF4DD;display:flex;align-items:center;justify-content:center}.status{font-size:8.4pt;font-weight:700;color:#835718}.issuer-site{font-size:9.5pt;line-height:1.2;font-weight:700;color:#0B3A63}.issuer-site a{color:inherit;text-decoration:none}.issuer-tagline{font-size:8pt;line-height:1.25;color:#536675;margin-top:3pt}.hero-title{font-size:22pt;font-weight:700;color:#0B3A63;text-align:center;line-height:1.22}.attestation-title{font-size:18pt;line-height:1.2}.hero-sub{text-align:center;font-size:12pt;margin-top:3pt;margin-bottom:3pt}.title{font-size:24pt;font-weight:700;color:#0B3A63;line-height:1.2}.subtitle{font-size:10pt;color:#536675;margin-top:5pt}.label{font-size:8pt;font-weight:700;color:#536675;line-height:1.3}.result-box{border:1pt solid #0B3A63;border-radius:9pt;text-align:center;padding:11pt 12pt}.result{font-size:34pt;font-weight:700;color:#0B3A63;line-height:1.23;margin:6pt 0 4pt}.missing-result{font-size:24pt}.metric{padding:9pt 11pt}.metric-value{font-size:21pt;color:#0B3A63;font-weight:700;line-height:1.2;margin:5pt 0 4pt}.metric-null{font-size:12pt;font-weight:700;color:#0B3A63;line-height:1.2;margin:5pt 0 4pt}.heading{font-size:13pt;font-weight:700;color:#0B3A63}.number{font-size:10pt;font-weight:700;color:#1FB6C1;display:inline-block;width:25pt}.company{font-size:13pt;line-height:1.18;font-weight:700;color:#0B3A63;max-height:30pt;overflow-wrap:anywhere}.identity-grid{display:grid;grid-template-columns:1fr 1fr;gap:4pt 10pt;margin-top:5pt}.identity-grid>div:last-child{grid-column:1 / -1}.id-value{font-size:9.5pt;font-weight:700;line-height:1.2;overflow-wrap:anywhere;margin-top:2pt}.two{display:grid;grid-template-columns:1fr 1fr;gap:10pt}.subheading{font-size:12pt;color:#0B3A63;font-weight:700}table{width:100%;border-collapse:collapse;table-layout:fixed;font-size:9.1pt;line-height:1.18}th{text-align:left;height:29pt;background:#0B3A63;color:white;font-size:8.5pt;font-weight:700;padding:5pt 8pt;vertical-align:middle}td{padding:4pt 8pt;border-bottom:.7pt solid #D6E0E7;vertical-align:middle;overflow-wrap:anywhere}.dense-table td{font-size:8pt;line-height:1.12;padding:1pt 7pt}.dense-table th{font-size:8pt}tbody tr:nth-child(odd){background:#F5F8FA}tbody tr.total{background:#EDF7F8;font-weight:700;color:#0B3A63}.track{height:20pt;display:flex}.track>div:first-child{background:#0B3A63}.track>div:last-child{background:#1FB6C1}.bar-labels{display:flex;justify-content:space-between;font-size:9.2pt;font-weight:700;color:#0B3A63;margin-top:5pt}.formula{font-size:14pt;font-weight:700;text-align:center;color:#0B3A63;margin-bottom:3pt}.note{border-left:3pt solid #1FB6C1}.note-title{font-size:10pt;font-weight:700;color:#0B3A63;margin-bottom:4pt}.proof-note{margin-top:11pt}.limit{display:grid;grid-template-columns:133pt 1fr;gap:0;min-height:43pt;padding-bottom:5pt;border-bottom:.7pt solid #D6E0E7;font-size:9.4pt;line-height:1.28}.limit strong{color:#0B3A63}footer{position:absolute;left:39pt;right:39pt;top:797pt;border-top:.7pt solid #D6E0E7;padding-top:7pt;font-size:7.4pt;color:#536675;display:flex;justify-content:space-between}`;
