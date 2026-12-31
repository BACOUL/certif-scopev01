"use client";

import ReviewTrialForm from "./ReviewTrialForm";
import { useEffect, useRef, useState } from "react";
import { diagnosticText, type DiagnosticLocale } from "@/lib/v2-international-form";
import { canPreviewDiagnosticDraft, renderDiagnosticDraft } from "@/lib/review-diagnostic-print";
import { LOCAL_REVIEW_IDENTITY, localReviewCheckoutEnabled } from "@/lib/local-review-checkout";
import { calculate, type Calculation } from "@/lib/carbon/calculate";
import { simulationCsv, currentB3Metrics } from "@/lib/b3-preview-reporting";
import { assessmentSchema } from "@/lib/carbon/schema";
import { b3Comparison, comparisonLimit, priorMetrics, isPrior, type Metric, type Prior } from "@/lib/carbon/prior";
import { assessOrderScope } from "@/lib/b3-order-scope";
import { evaluateLaunch } from "@/lib/carbon/eligibility";
import { reportingYears, reportingToday, reportingPeriod, REVIEW_GEOGRAPHY } from "@/lib/carbon/period";
import {
  CATEGORIES,
  FACTORS,
  category,
  firstSupportedKind,
  type Category,
  type SourceKind,
} from "@/lib/carbon/factors";
const PRIOR_LABELS:Record<Metric,string>={"energy":"Énergie totale (MWh)","scope1":"Scope 1 (tCO₂e)","scope2":"Scope 2 (tCO₂e)","electricityRenewable":"Électricité renouvelable (MWh)","electricityNonRenewable":"Électricité non renouvelable (MWh)","electricityTotal":"Électricité totale (MWh)","fuelsRenewable":"Combustibles renouvelables (MWh)","fuelsNonRenewable":"Combustibles non renouvelables (MWh)","fuelsTotal":"Combustibles totaux (MWh)","thermalRenewable":"Autres énergies renouvelables (MWh)","thermalNonRenewable":"Autres énergies non renouvelables (MWh)","thermalTotal":"Autres énergies totales (MWh)","energyRenewable":"Énergie renouvelable totale (MWh)","energyNonRenewable":"Énergie non renouvelable totale (MWh)"};

type SourceStatus = "known" | "not_applicable" | "unknown";
type DraftSourceStatus = SourceStatus | "unreviewed";
type SourceMap = Record<Category, DraftSourceStatus>;
const COMMON_SOURCES: readonly Category[] = ["electricity","gas","diesel_b7","petrol_e10","other_fuels"];
type Quality = "invoice" | "estimate" | "declaration";
type InputLine = {
  id: string;
  kind: SourceKind;
  quantity: string;
  fuelOilUnit: "L"|"kWh PCI";
  energyKwh: string;
  renewablePercent: string;
  generatedKwh: string;
  exportedKwh: string;
  quality: Quality;
  evidence: string;
};

const SOURCE_LABELS: Record<Category, string> = {
  electricity: "Électricité achetée",
  gas: "Gaz de ville (gaz naturel)",
  diesel_b7: "Diesel (gazole B7)",
  petrol_e10: "Essence SP95-E10",
  other_fuels: "Fioul, bois, propane ou butane",
  refrigerants: "Fuites de gaz de climatisation / réfrigération",
  purchased_heat: "Chaleur, vapeur ou froid achetés",
  processes: "Procédés industriels ou agricoles",
  self_generation: "Autoproduction ou revente d’énergie",
};
const newLine = (kind: SourceKind): InputLine => ({
  id: crypto.randomUUID(),
  kind,
  quantity: "",
  fuelOilUnit: "L",
  energyKwh: "",
  renewablePercent: "",
  generatedKwh: "",
  exportedKwh: "",
  quality: "declaration",
  evidence: "",
});
// Generic fuel energy estimates for the free simulation ONLY: ADEME PCI and density.
const FUEL_ESTIMATE:Partial<Record<SourceKind,number>>={diesel_b7:42.6*0.832/3.6,petrol_e10:44*0.747/3.6};
const oilLitres=(line:InputLine)=>line.kind==="fuel_oil_pci"&&line.fuelOilUnit==="L";
const quantityForLine=(line:InputLine)=>Number(line.quantity)*(oilLitres(line)?42*0.845/3.6:1);
const energyForLine=(line:InputLine)=>FACTORS[line.kind].energy===null
 ? line.energyKwh.trim()===""?Number(line.quantity)*(FUEL_ESTIMATE[line.kind]??NaN):Number(line.energyKwh)
 : quantityForLine(line)*FACTORS[line.kind].energy!;
const usesEstimatedEnergy=(line:InputLine)=>oilLitres(line)||(FACTORS[line.kind].energy===null&&line.energyKwh.trim()==="");
const effectiveQuality=(line:InputLine)=>usesEstimatedEnergy(line)?"estimate":line.quality;
const percentInvalid=(line:InputLine)=>line.renewablePercent!==""&&(!Number.isFinite(Number(line.renewablePercent))||Number(line.renewablePercent)<0||Number(line.renewablePercent)>100);
const fieldHelp:Record<Category,string>={
 electricity:"Sur votre facture, cherchez « consommation » en kWh. Deux factures de 6 000 kWh ? Saisissez 12 000. Ne prenez ni le montant en €, ni la puissance en kVA.",
 gas:"Sur votre facture, cherchez « consommation facturée » en kWh. Par exemple, pour 8 500 kWh, saisissez 8 500. Choisissez l’unité de la facture ; le plus souvent, c’est kWh PCS.",
 diesel_b7:"Relevez les litres sur les tickets ou le relevé annuel de la carte carburant. Exemple : 500 L de gazole B7, saisissez 500, pas le montant en €.",
 petrol_e10:"Relevez les litres de SP95-E10 sur les tickets ou le relevé de carte. Exemple : 350 L, saisissez 350. Si le carburant ne correspond pas, ne le remplacez pas par du SP95-E10.",
 other_fuels:"Pour le fioul, additionnez les litres réellement consommés (tenez compte du stock si nécessaire). Pour les autres combustibles, relevez les kWh PCI documentés.",
 refrigerants:"Demandez au technicien la masse de gaz perdue correspondant aux fuites réelles.",
 purchased_heat:"Regardez les kWh de chaleur, vapeur ou froid achetés sur votre facture de réseau.",
 processes:"Uniquement si votre activité émet des gaz à effet de serre hors consommation de combustibles.",
 self_generation:"Utilisez vos relevés de production et d’injection, pas les factures d’achat d’électricité."
};
const errorsFR:Record<string,string>={
 RENEWABLE_EXCEEDS_TOTAL_ENERGY:"La quantité d’énergie renouvelable ne peut pas dépasser la consommation totale.",
 RENEWABLE_SHARE_NEEDS_DOCUMENTED_RECORD:"Indiquez une part renouvelable uniquement si vous avez une facture ou un relevé qui la justifie.",
 PURE_WOOD_RENEWABLE_MISMATCH:"Pour le bois pur, la part renouvelable doit correspondre à la consommation totale.",
 PV_METERED_BALANCE_REQUIRED:"Pour vos panneaux solaires, utilisez un relevé et indiquez la production ainsi que l’énergie injectée.",
 PV_BALANCE_MISMATCH:"Vérifiez les relevés solaires : production = énergie autoconsommée + énergie injectée.",
 PV_RENEWABLE_MISMATCH:"La production photovoltaïque autoconsommée est renouvelable.",
 FUEL_ENERGY_REQUIRED:"Indiquez l’énergie correspondant au carburant, ou utilisez l’estimation proposée.",
 INCONSISTENT_FUEL_ENERGY:"Si vous n’avez consommé aucun litre, l’énergie doit également être nulle.",
 IMPLAUSIBLE_FUEL_ENERGY:"Les kWh saisis ne correspondent pas aux litres de carburant. Vérifiez l’unité ou laissez l’estimation automatique.",
 DUPLICATE_EVIDENCE:"Deux lignes utilisent la même référence. Regroupez les consommations ou renseignez des justificatifs distincts.",
 DUPLICATE_THERMAL_EVIDENCE:"Deux lignes de chaleur utilisent le même justificatif.",
 DUPLICATE_PROCESS_EVIDENCE:"Deux lignes de procédé utilisent le même justificatif.",
 SOURCE_CONFLICT:"Une consommation est renseignée pour une source déclarée absente. Vérifiez vos choix.",
 INVALID_PERIOD:"Vérifiez les dates de l’exercice.",
 FUTURE_PERIOD_NOT_ALLOWED:"La période ne peut pas se terminer dans le futur."
};
function friendlyError(reason:unknown){
 const code=reason instanceof Error?reason.message:"";
 return errorsFR[code]??"Certaines informations sont manquantes ou incohérentes. Vérifiez les champs signalés et les unités.";
}

const fieldClass = "mt-1 block w-full min-h-11 rounded-xl border border-[#0B3A63]/20 bg-white px-3 py-2 text-[#1f2937] outline-none focus:border-[#0B3A63] focus:ring-2 focus:ring-[#0B3A63]/20";
const labelClass = "block text-sm font-semibold text-[#0B3A63]";
const DEFAULT_BOUNDARY = "Toute l’entreprise (sites et véhicules concernés)";
const panelClass = "min-w-0 rounded-[26px] border border-[#0B3A63]/10 bg-white p-5 shadow-sm md:p-7";

function downloadSimulationCsv(result: Calculation) {
  const blob = new Blob([simulationCsv(result)], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `certif-scope-simulation-${result.assessment.year}.csv`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export default function SupplierPreviewForm({hostedTrial=false,locale="fr"}:{hostedTrial?:boolean;locale?:DiagnosticLocale}) {
  const t=(value:string)=>diagnosticText(locale,value);
  const fmt=(value:number)=>new Intl.NumberFormat(locale==="fr"?"fr-FR":locale==="en"?"en-GB":"de-DE",{maximumFractionDigits:5}).format(value);
  const defaultBoundary=t(DEFAULT_BOUNDARY);
  const [step,setStep]=useState<1|2|3>(1);
  const firstRender=useRef(true);
  const sourceToReview=useRef<Category|null>(null);
  useEffect(()=>{
    if(firstRender.current){firstRender.current=false;return;}
    const key=sourceToReview.current;
    sourceToReview.current=null;
    if(step===2&&key){
      const field=document.querySelector<HTMLSelectElement>(`#simulation-fournisseur select[data-source="${key}"]`);
      if(field){
        const section=field.closest("details");
        if(section)section.open=true;
        field.focus({preventScroll:true});
        field.scrollIntoView({block:"center"});
        return;
      }
    }
    document.getElementById("carbon-step-heading")?.focus({preventScroll:true});
    document.getElementById("simulation-fournisseur")?.scrollIntoView({block:"start"});
  },[step]);
  const [profile, setProfile] = useState({
    company: "",
    identifier: "",
    year: Math.max(2023,Number(reportingToday().slice(0,4))-1),
    ...reportingPeriod(Math.max(2023,Number(reportingToday().slice(0,4))-1)),
    boundary: defaultBoundary,
    declarant: "",
    exclusions: "",
  });
  const [sources, setSources] = useState<SourceMap>(
    () => Object.fromEntries(CATEGORIES.map((key) => [key, "unreviewed"])) as SourceMap,
  );
  const [lines, setLines] = useState<InputLine[]>([]);
  const [geographyConfirmed,setGeographyConfirmed]=useState(false);
  const [processes, setProcesses] = useState<Array<{id:string;process:string;grossTCO2e:string;method:string;gwpBasis:string;evidence:string;confirmedBoundary:boolean}>>([]);
  const addProcess=()=>{setProcesses(old=>[...old,{id:crypto.randomUUID(),process:"",grossTCO2e:"",method:"",gwpBasis:"",evidence:"",confirmedBoundary:false}]);setConfirmed(false);setResult(null);};
  function editProcess(id:string,patch:Partial<(typeof processes)[number]>){setProcesses(old=>old.map(a=>a.id===id?{...a,...patch}:a));setConfirmed(false);setResult(null);setError("");}
  const [thermal, setThermal] = useState<Array<{id:string;kind:"heat"|"steam"|"cooling";network:string;quantityKwh:string;renewableEnergyKwh:string;evidence:string}>>([]);
  const addThermal = () => {setThermal(old=>[...old,{id:crypto.randomUUID(),kind:"heat",network:"",quantityKwh:"",renewableEnergyKwh:"",evidence:""}]);setConfirmed(false);setResult(null);};
  function editThermal(id:string,patch:Partial<(typeof thermal)[number]>){setThermal(old=>old.map(a=>a.id===id?{...a,...patch}:a));setConfirmed(false);setResult(null);setError("");}

  const [priorState,setPriorState]=useState<Prior["state"]>("unavailable");
  const [priorValues,setPriorValues]=useState<Partial<Record<Metric,string>>>({});
  const [priorComparable,setPriorComparable]=useState(false);
  const [priorFirst,setPriorFirst]=useState<Metric[]>([]);
  function priorPayload():Prior {
    if(priorState!=="provided")return {state:priorState};
    const values:Partial<Record<Metric,number>>={},comparable:Partial<Record<Metric,boolean>>={};
    for(const k of priorMetrics){const v=priorValues[k];if(v!==undefined&&v.trim()!==""&&!priorFirst.includes(k)){values[k]=Number(v);comparable[k]=priorComparable;}}
    return {state:"provided",values,comparable,firstMetrics:priorFirst};
  }
  const [confirmed, setConfirmed] = useState(false);
  const [result, setResult] = useState<Calculation | null>(null);
  const [error, setError] = useState("");
  const [checkoutChecking, setCheckoutChecking] = useState(false);
  // A correction invalidates the previous calculation, even if its JSON
  // has already arrived and the response handler is still pending.
  const checkoutRequest = useRef<AbortController | null>(null);
  useEffect(() => () => {
    checkoutRequest.current?.abort();
    checkoutRequest.current = null;
  }, [result]);
  const [draftError,setDraftError]=useState(false);
  async function openDraft(result:Calculation){
    setDraftError(false);
    try{
      const html=await renderDiagnosticDraft(result,profile,window.location.origin);
      const url=URL.createObjectURL(new Blob([html],{type:"text/html;charset=utf-8"}));
      const link=document.createElement("a");
      link.href=url;link.target="_blank";link.rel="noopener noreferrer";
      document.body.appendChild(link);link.click();link.remove();
      window.setTimeout(()=>URL.revokeObjectURL(url),120000);
    }catch{setDraftError(true);}
  }
  const [checkoutNote, setCheckoutNote] = useState("");
  const localCheckout = locale==="fr" && localReviewCheckoutEnabled();

  const multipleReadings=(line:InputLine)=>lines.filter(other=>category(other.kind)===category(line.kind)).length>1;
  const duplicateEvidence=(line:InputLine)=>line.evidence.trim()!==""&&lines.some(other=>other.id!==line.id&&category(other.kind)===category(line.kind)&&other.evidence.trim().toLowerCase()===line.evidence.trim().toLowerCase());
  const focusProblem=()=>requestAnimationFrame(()=>{const field=document.querySelector<HTMLElement>("#simulation-fournisseur [aria-invalid=true], #simulation-fournisseur [data-problem=true]");if(field){const details=field.closest("details");if(details)details.open=true;field.focus();field.scrollIntoView({block:"center"});}});

  function editProfile(key: keyof typeof profile, value: string | number) {
    setProfile((old) => ({ ...old, [key]: value }));
    setConfirmed(false);
    if(key==="year"){setPriorState("unavailable");setPriorValues({});setPriorComparable(false);setPriorFirst([]);}
    setResult(null);
    setError("");
  }

  function editSource(key: Category, status: DraftSourceStatus) {
    setSources((old) => ({ ...old, [key]: status }));
    setConfirmed(false);
    if(key==="processes"){if(status!=="known")setProcesses([]);else if(!processes.length)addProcess();}
    if(key==="purchased_heat"){if(status!=="known")setThermal([]);else if(!thermal.length)addThermal();}
    if (status !== "known") {
      setLines((old) => old.filter((line) => category(line.kind) !== key));
    } else {
      const kind = firstSupportedKind(key);
      if (kind) {
        setLines((old) => old.some((line) => category(line.kind) === key)
          ? old : [...old, newLine(kind)]);
      }
    }
    setResult(null);
    setError("");
  }

  function editLine(id: string, patch: Partial<InputLine>) {
    setLines((old) => old.map((line) => line.id === id ? { ...line, ...patch } : line));
    setConfirmed(false);
    setResult(null);
    setError("");
  }

  function calculatePreview(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if(step===1){
      const check=assessmentSchema.safeParse({...profile,company:profile.company.trim()||t("Entreprise non renseignée"),simulationOnly:true,locale,country:"FR",geography:geographyConfirmed?REVIEW_GEOGRAPHY:undefined,sources:Object.fromEntries(CATEGORIES.map(k=>[k,"unknown"])),activities:[],confirmed:true});
      if(!geographyConfirmed || !check.success){setError(t("Vérifiez les informations de l’entreprise, le périmètre et les dates de l’exercice."));return;}
      setError("");setStep(2);return;
    }
    if(!geographyConfirmed){setError(t("Périmètre géographique non couvert ou non confirmé."));setResult(null);return;}
    setError("");
    setResult(null);
    if(CATEGORIES.some(k=>sources[k]==="unreviewed")){
      setError(t("Indiquez si les autres sources vous concernent avant de calculer."));
      requestAnimationFrame(()=>{const el=document.getElementById("carbon-remaining-sources");el?.focus();el?.scrollIntoView({block:"center"});});
      return;
    }
    try {
      if (lines.some((line) => line.quantity.trim() === "" ||
        (FACTORS[line.kind].energy === null && !Number.isFinite(energyForLine(line))) ||
        (line.kind === "solar_pv_owned" && (line.generatedKwh.trim() === "" || line.exportedKwh.trim() === "")))) {
        setError(t("Renseignez les consommations nécessaires pour chaque énergie, ou choisissez « Quantité inconnue »."));return;
      }
      if(lines.some(percentInvalid)){setError(t("La part renouvelable doit être comprise entre 0 et 100 %. Corrigez le champ signalé."));focusProblem();return;}
      if(lines.some(duplicateEvidence)){setError(t("Une même référence a été saisie plusieurs fois. Regroupez les quantités ou indiquez des relevés distincts."));focusProblem();return;}
      const previous=priorPayload();
      if(!isPrior(previous)){setError(t("Vérifiez les données de l’année précédente : valeurs positives ou nulles, totaux cohérents avec les ventilations."));return;}
      const payload = {
        previous,
        ...profile,
        company:profile.company.trim()||t("Entreprise non renseignée"),
        simulationOnly:true,
        locale,
        country: "FR",
        sources: Object.fromEntries(CATEGORIES.map(k=>[k,sources[k]==="unreviewed"?"unknown":sources[k]])),
        confirmed,
        geography: geographyConfirmed?REVIEW_GEOGRAPHY:undefined,
        processEmissions: processes.map(a=>({...a,grossTCO2e:a.grossTCO2e.trim()===""?NaN:Number(a.grossTCO2e)})),
        thermalPurchases: thermal.map(a=>({id:a.id,kind:a.kind,network:a.network,quantityKwh:a.quantityKwh.trim()===""?NaN:Number(a.quantityKwh),evidence:a.evidence,...(a.renewableEnergyKwh.trim()===""?{}:{renewableEnergyKwh:Number(a.renewableEnergyKwh)})})),
        activities: lines.map((line) => ({
          id: line.id,
          kind: line.kind,
          quantity: quantityForLine(line),
          unit: FACTORS[line.kind].unit,
          quality: effectiveQuality(line),
          evidence: line.evidence.trim() || ((effectiveQuality(line)==="invoice"?t("Factures ou relevés déclarés, référence non fournie"):usesEstimatedEnergy(line)?t("Estimation énergétique générique ADEME, quantité déclarée"):t("Quantité déclarée, justificatif non fourni"))+" — ligne "+line.id),
          ...(FACTORS[line.kind].energy === null
            ? { energyKwh: energyForLine(line) } : {}),
          ...(line.kind === "solar_pv_owned" ? { generatedKwh: Number(line.generatedKwh), exportedKwh: Number(line.exportedKwh) } : {}),
          ...(line.renewablePercent.trim() === "" || effectiveQuality(line)!=="invoice"
            ? {} : { renewableEnergyKwh: energyForLine(line)*(Number(line.renewablePercent)/100) }),
        })),
      };
      const validation = assessmentSchema.safeParse(payload);
      if (!validation.success) {
        const issue = validation.error.issues[0];
        throw new Error(issue.message);
      }
      setCheckoutChecking(false);
      setCheckoutNote("");
      setResult(calculate(validation.data));
      setStep(3);
    } catch (reason) {
      setError(t(friendlyError(reason)));
      focusProblem();
      requestAnimationFrame(()=>document.getElementById("carbon-calculation-error")?.focus());
    }
  }

  const eligibility = result ? evaluateLaunch(result) : null;
  const orderScope = result ? assessOrderScope(result) : null;
  const b3 = result ? currentB3Metrics(result) : null;
  // Reuse the diagnosis assessment, not a second consumption questionnaire.
  // Local review only: no endpoint, payment, storage or credit is invoked.
  const orderIdentityValid = (() => {
    if (!result || eligibility?.dataStatus !== "launch_candidate") return false;
    const { simulationOnly: _simulationOnly, ...assessment } = result.assessment;
    return /^\d{9}$/.test(profile.identifier.trim()) &&
      assessmentSchema.safeParse({
        ...assessment,
        company: profile.company.trim(),
        identifier: profile.identifier.trim(),
        declarant: profile.declarant.trim(),
      }).success;
  })();
  async function checkLocalCheckout() {
    if (!localCheckout || !result || eligibility?.dataStatus !== "launch_candidate" || checkoutChecking) return;
    if (checkoutRequest.current) return;
    const controller = new AbortController();
    checkoutRequest.current = controller;
    setCheckoutChecking(true);
    setCheckoutNote("");
    try {
      const {simulationOnly: _simulationOnly, ...computed} = result.assessment;
      const assessment = {
        ...computed,
        ...LOCAL_REVIEW_IDENTITY,
        boundary: "Périmètre fictif de recette",
        activities: computed.activities.map((line, i) => ({...line, id: "fixture-" + i, evidence: "Justificatif fictif " + i})),
      };
      const response = await fetch("/api/checkout/", {
        method: "POST",
        signal: controller.signal,
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({productVersion: "b3-v2", assessment}),
      });
      const test = await response.json();
      if (controller.signal.aborted) return;
      if (!response.ok || test.mode !== "local_review" || test.amountCents !== 8900 || test.year !== computed.year
        || test.orderScope !== orderScope || test.canPurchase !== false
        || test.scope1T !== result.report.scope1.value || test.scope2T !== result.report.scope2.value
        || test.totalT !== result.report.total.value || test.energyMwh !== result.report.energy.value
        || test.simulationCsv !== simulationCsv(result)) throw Error("LOCAL_CHECKOUT_REJECTED");
      setCheckoutNote(t("Commande fictive vérifiée : 89 € (aucun débit). Le serveur a retrouvé les valeurs du diagnostic."));
    } catch {
      if (controller.signal.aborted) return;
      setCheckoutNote(t("La commande fictive n’a pas pu être vérifiée. Aucun paiement lancé."));
    } finally {
      if (checkoutRequest.current === controller) {
        checkoutRequest.current = null;
        setCheckoutChecking(false);
      }
    }
  }

  function reviewSource(key:Category){
    sourceToReview.current=key;
    setConfirmed(false);
    setResult(null);
    setStep(2);
  }

  const unreviewed=CATEGORIES.filter(key=>sources[key]==="unreviewed");
  const priorData = result?.assessment.previous;
  const limit = result && priorData?.state === "provided" ? comparisonLimit(result, "scope2") : null;
  let comparisonNote;
  if (limit === "partial_period") {
    comparisonNote = t("Cet exercice est incomplet. Pour comparer deux années, utilisez deux exercices complets couvrant le même périmètre.");
  } else if (priorData?.state === "provided" && priorData.values.scope2 !== undefined) {
    if (limit === "proxy") comparisonNote = t("Le facteur électrique correspond à une autre année. Vérifiez le facteur de chaque exercice avant de comparer le scope 2.");
    if (limit === "method_change") comparisonNote = t("La méthode de calcul de l’électricité a changé. Avant de comparer le scope 2, recalculez les deux exercices avec une méthode commune. Pour suivre votre consommation, comparez les kWh à périmètre constant.");
  }
  const rteElectricity=result?.lines.filter(line=>line.kind==="electricity"&&line.factor.selection==="annual_rte_candidate")??[];
  const rteKwh=rteElectricity.reduce((sum,line)=>sum+line.quantity,0);
  const rteKg=rteElectricity.reduce((sum,line)=>sum+line.kgCO2e,0);
  const sourceControl=(key:Category)=>(
    <label key={key} className={labelClass+" grid items-center gap-2 sm:grid-cols-[1fr_1fr]"}>
      <span>{t(SOURCE_LABELS[key])}</span>
      <select data-source={key} value={sources[key]} className={fieldClass+" !mt-0"}
        onChange={event=>editSource(key,event.target.value as DraftSourceStatus)}>
        <option value="unreviewed">{t("À préciser")}</option>
        <option value="known">{t("Je saisis la quantité")}</option>
        <option value="not_applicable">{t("Ce poste ne me concerne pas")}</option>
        <option value="unknown">{t("Quantité inconnue")}</option>
      </select>
    </label>
  );

  const renderLine=(line:InputLine)=>{
              const factor = FACTORS[line.kind];
              const group = category(line.kind);
              return (
                <div key={line.id} className="rounded-2xl border border-[#0B3A63]/15 bg-[#F8FAFC] p-4 md:p-5">
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-bold text-[#0B3A63]">{t("Quantité sur l’exercice")}{lines.filter(row=>category(row.kind)===group).length>1?t(" · relevé ")+(lines.filter(row=>category(row.kind)===group).findIndex(row=>row.id===line.id)+1):""}</h3>
                    <button type="button" className="rounded-lg border border-[#0B3A63]/25 bg-white px-3 py-2 text-sm font-semibold text-[#0B3A63]"
                      onClick={() => { if(lines.filter(row=>category(row.kind)===group).length===1)editSource(group,"unknown");else setLines((old)=>old.filter(row=>row.id!==line.id));setConfirmed(false);setResult(null); }}>
                      {t("Retirer ce relevé")}
                    </button>
                  </div>
                  {group === "refrigerants" && (
                    <p className="mb-4 text-sm font-semibold text-amber-800">
                      {t("Uniquement gaz fluorés PURS figurant dans la liste. La quantité correspond à la masse réellement émise, jamais à la charge totale de l’équipement. Les mélanges et gaz non listés ne sont pas couverts.")}
                    </p>
                  )}
                  <div className="grid gap-4 md:grid-cols-2">
                    {group === "gas" && (
                      <label className={labelClass}>{t("Unité indiquée sur votre facture")}
                        <select className={fieldClass} value={line.kind}
                          onChange={(event) => editLine(line.id, { kind: event.target.value as SourceKind, quantity:"",energyKwh:"",renewablePercent:"",evidence:"" })}>
                          <option value="gas_pcs">{t("kWh PCS (facture de gaz habituelle)")}</option>
                          <option value="gas_pci">{t("kWh PCI (seulement si indiqué)")}</option>
                        </select>
                      </label>
                    )}
                    {group === "other_fuels" && (
                      <label className={labelClass}>{t("Combustible (simulation historique)")}
                        <select className={fieldClass} value={line.kind}
                          onChange={(event) => editLine(line.id, { kind: event.target.value as SourceKind, quantity: "", energyKwh: "", renewablePercent: "", evidence: "" })}>
                          <option value="fuel_oil_pci">{t("Fioul domestique")}</option>
                          <option value="butane_pci">{t("Butane — kWh PCI")}</option>
                          <option value="propane_pci">{t("Propane — kWh PCI")}</option>
                          <option value="wood_commercial_pci">{t("Bois pur (bûches, granulés, plaquettes) — commerce / tertiaire")}</option>
                          <option value="wood_industrial_pci">{t("Bois pur (bûches, granulés, plaquettes) — industrie / construction")}</option>
                        </select>
                        <span className="mt-1 block text-xs font-normal text-amber-800">
                          {t("Pour le fioul, choisissez litres ou kWh PCI. Les autres combustibles demandent une énergie PCI documentée. Facteurs historiques non approuvés pour la vente. Si votre combustible n’est pas dans la liste, choisissez « Quantité inconnue » pour cette source ; ne pas le remplacer par un combustible de cette liste. Pour le bois, ces estimations GIEC concernent seulement le bois pur non traité et la combustion fixe du secteur indiqué. Les mélanges et autres usages restent exclus.")}
                        </span>
                      </label>
                    )}
                    {group === "refrigerants" && (
                      <label className={labelClass}>{t("Gaz fluoré pur")}
                        <select className={fieldClass} value={line.kind}
                          onChange={(event) => editLine(line.id, { kind: event.target.value as SourceKind })}>
                          {(Object.keys(FACTORS) as SourceKind[]).filter((kind) => category(kind) === "refrigerants")
                            .map((kind) => <option key={kind} value={kind}>{FACTORS[kind].id}</option>)}
                        </select>
                      </label>
                    )}
                    {line.kind==="fuel_oil_pci" && <label className={labelClass}>{t("Unité de votre relevé de fioul")}<select className={fieldClass} value={line.fuelOilUnit} onChange={event=>editLine(line.id,{fuelOilUnit:event.target.value as InputLine["fuelOilUnit"],quantity:"",renewablePercent:""})}><option value="L">{t("Litres (L)")}</option><option value="kWh PCI">{t("kWh PCI")}</option></select></label>}
                    <label className={labelClass}>
                      {group === "refrigerants" ? t("Masse réellement émise") : line.kind === "solar_pv_owned" ? t("Électricité photovoltaïque autoconsommée") : t("Quantité consommée")} ({oilLitres(line)?t("litres"):t(factor.unit)})
                      <input required type="number" min="0" max="1000000000" step="any" inputMode="decimal" data-quantity placeholder={group==="electricity"?t("Ex. 12000"):group==="gas"?t("Ex. 8500"):group==="diesel_b7"||group==="petrol_e10"||oilLitres(line)?t("Ex. 500"):t("Ex. 1000")} className={fieldClass}
                        value={line.quantity} onChange={(event) => editLine(line.id, { quantity: event.target.value })} />
                      <span className="mt-1 block text-xs font-normal text-[#475569]">{t(fieldHelp[group])}</span>
                    </label>
                    {line.kind === "solar_pv_owned" && (
                      <>
                        <label className={labelClass}>{t("Production photovoltaïque totale (kWh)")}
                          <input required type="number" min="0" max="1000000000" step="any" className={fieldClass}
                            value={line.generatedKwh} onChange={(event) => editLine(line.id, { generatedKwh: event.target.value })} />
                        </label>
                        <label className={labelClass}>{t("Électricité injectée / vendue (kWh)")}
                          <input required type="number" min="0" max="1000000000" step="any" className={fieldClass}
                            value={line.exportedKwh} onChange={(event) => editLine(line.id, { exportedKwh: event.target.value })} />
                        </label>
                        <p className="text-sm text-amber-800 md:col-span-2">
                          {t("Cas couvert uniquement : panneaux exploités par l’entreprise, relevés concordants, sans stockage ni allocation complexe. Production = autoconsommation + injection. Pour l’électricité achetée, saisir le prélèvement brut du réseau, jamais la consommation totale du bâtiment ni un solde net des injections. Toute autre autoproduction doit être signalée dans les exclusions.")}
                        </p>
                      </>
                    )}
                    {oilLitres(line)&&line.quantity!==""&&<p className="text-sm text-[#475569] md:col-span-2">{t("Énergie estimée :")+" "}{fmt(energyForLine(line))}{" "+t("kWh PCI, d’après la conversion générique ADEME.")}</p>}
                    {factor.energy === null && (
                      <div className="md:col-span-2 text-sm text-[#475569]">
                        {usesEstimatedEnergy(line) && line.quantity!=="" && <p>{t("Énergie estimée :")+" "}{fmt(energyForLine(line))}{" "+t("kWh PCI (conversion générique ADEME, non spécifique au mélange de carburant).")}</p>}
                        <details className="mt-2" onInvalid={event=>{event.currentTarget.open=true;}}><summary className="cursor-pointer font-semibold text-[#0B3A63]">{t("Je connais les kWh PCI exacts (facultatif)")}</summary>
                          <label className={labelClass+" mt-2"}>{t("Énergie en kWh PCI")}
                            <input type="number" min="0" max="1000000000" step="any" className={fieldClass}
                              value={line.energyKwh} onChange={(event) => editLine(line.id, { energyKwh: event.target.value,renewablePercent:"" })} />
                          </label>
                        </details>
                      </div>
                    )}
                    <details data-reading-options className="md:col-span-2" onInvalid={event=>{event.currentTarget.open=true;}}>
                      <summary className="cursor-pointer text-sm font-semibold text-[#0B3A63]">{t("Détails du relevé : origine du chiffre et part renouvelable (facultatif)")}</summary>
                      <div className="mt-3 grid gap-4 md:grid-cols-2">
                        <label className={labelClass}>{t("D’où vient votre chiffre ?")}
                          <select data-quality className={fieldClass} value={line.quality}
                            onChange={(event) => editLine(line.id, { quality: event.target.value as Quality, renewablePercent:"" })}>
                            <option value="declaration">{t("Je connais le chiffre, sans justificatif")}</option>
                            <option value="invoice">{t("D’après mes factures ou relevés")}</option>
                            <option value="estimate">{t("C’est une estimation")}</option>
                          </select>
                        </label>
                        {group !== "refrigerants" && group !== "self_generation" && !line.kind.startsWith("wood_") && effectiveQuality(line)==="invoice" && (
                          <label className={labelClass}>{t("Part d’énergie renouvelable (facultatif, en %)")}
                            <input type="number" min="0" max="100" step="any" inputMode="decimal" placeholder={t("Ex. 30")} className={fieldClass}
                              data-renewable-percent aria-invalid={percentInvalid(line)} value={line.renewablePercent}
                              onChange={(event) => editLine(line.id, { renewablePercent: event.target.value })} />
                            <span className="mt-1 block text-xs font-normal text-[#475569]">{t("Indiquez le pourcentage inscrit sur la facture ou le contrat. Exemple : 30 pour 30 %. Sinon, laissez vide.")}</span>
                            {percentInvalid(line) && <span role="alert" className="mt-1 block text-sm text-red-800">{t("Saisissez un pourcentage entre 0 et 100.")}</span>}
                          </label>
                        )}
                      </div>
                    </details>
                    <details className="md:col-span-2" open={duplicateEvidence(line)?true:undefined}><summary className="cursor-pointer text-sm font-semibold text-[#0B3A63]">{t("Ajouter une référence de facture (facultatif)")}</summary>
                      <label className={labelClass+" mt-2"}>{t("Référence du justificatif")}
                        <input aria-invalid={duplicateEvidence(line)} maxLength={180} placeholder={t("Ex. site A — relevé annuel")} className={fieldClass} value={line.evidence}
                          onChange={(event) => editLine(line.id, { evidence: event.target.value })} />
                        {duplicateEvidence(line)&&<span role="alert" className="mt-1 block text-sm text-red-800">{t("Ce relevé est déjà utilisé. Regroupez les quantités ou indiquez une référence différente.")}</span>}
                        {multipleReadings(line)&&<span className="mt-1 block text-xs font-normal text-[#475569]">{t("Un seul total annuel suffit. Plusieurs lignes servent uniquement à des relevés distincts.")}</span>}
                      </label>
                    </details>
                  </div>
                  <button type="button" disabled={lines.length >= 40}
                    onClick={() => { setLines((old) => [...old, newLine(line.kind)]); setConfirmed(false); setResult(null); }}
                    className="mt-4 rounded-xl border border-[#0B3A63] bg-white px-4 py-2 text-sm font-semibold text-[#0B3A63] disabled:opacity-40">
                    {t("Ajouter un autre site ou relevé (facultatif)")}
                  </button>
                  {multipleReadings(line)&&<p className="mt-2 text-xs text-[#475569]">{t("Ne comptez pas deux fois la même facture. Vous pouvez aussi additionner tous vos relevés sur une seule ligne.")}</p>}
                </div>
              );

  };
  const sourceCard=(key:Category)=><div key={key} data-source-card={key} className={"rounded-xl border border-[#0B3A63]/15 "+(sources[key]==="known"?"p-4":"px-3 py-2")}>
    {sourceControl(key)}
    {sources[key]==="known" && <div className="mt-4 space-y-3">{lines.filter(line=>category(line.kind)===key).map(renderLine)}
      {key==="purchased_heat"&&<p className="text-sm text-[#475569]">{t("Renseignez le réseau de chaleur dans la rubrique ci-dessous.")}</p>}
      {key==="processes"&&<p className="text-sm text-[#475569]">{t("Renseignez vos émissions documentées dans la rubrique ci-dessous.")}</p>}
    </div>}
  </div>;
  return (
    <div id="simulation-fournisseur" lang={locale} className="scroll-mt-28">
      <div className="mb-7 rounded-[26px] border border-[#0B3A63]/15 bg-[#F8FAFC] p-5 md:p-7">
        <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#0B3A63]">{t("Simulation gratuite · aucune commande")}</p>
        <h2 className="mt-2 text-2xl font-extrabold text-[#0B3A63] md:text-3xl">
          {t("Calculer gratuitement mon bilan carbone")}
        </h2>
        <p className="mt-3 leading-relaxed text-[#475569]">
          {t("Prenez vos factures ou relevés de l’année choisie. Vous saisissez des kWh ou des litres, pas des montants en euros. Un seul total annuel par énergie suffit. Aucun document à envoyer, aucun compte ni paiement.")}
        </p>
        <p className="mt-3 text-sm font-medium text-[#0B3A63]">
          {t("Résultat de démonstration : facteurs en validation, aucun justificatif commercial délivré.")}
        </p>
      </div>

      <ol aria-label={t("Progression de la simulation")} className="mb-6 grid grid-cols-3 gap-2 text-sm">
        {[t("Entreprise"),t("Énergie"),t("Résultats")].map((label,i)=><li key={label} aria-current={step===i+1?"step":undefined} className={"rounded-xl border p-3 text-center "+(step===i+1?"border-[#0B3A63] bg-[#0B3A63] font-semibold text-white":"border-[#0B3A63]/15 text-[#475569]")}>{i+1}. {label}</li>)}
      </ol>
      <h2 id="carbon-step-heading" tabIndex={-1} className="mb-4 text-xl font-bold text-[#0B3A63]">{step===1?t("Votre entreprise et son exercice"):step===2?t("Vos consommations et sources d’émissions"):t("Votre résultat gratuit")}</h2>
      {step!==3 && <form onSubmit={calculatePreview} className="space-y-7">
        {step===1 && <><fieldset className={panelClass}>
          <legend className="px-2 text-xl font-extrabold text-[#0B3A63]">{t("Votre entreprise")}</legend>
          <div className="grid gap-5 md:grid-cols-2">
            <label className={labelClass}>{t("Entreprise (facultatif)")}
              <input placeholder={t("Ex. Dupont Services")} maxLength={180} className={fieldClass} value={profile.company}
                onChange={(event) => editProfile("company", event.target.value)} />
            </label>
            <label className={labelClass}>{t("Année du bilan")}
              <select className={fieldClass} value={profile.year}
                onChange={(event) => {
                  const year = Number(event.target.value);
                  setProfile((old) => ({ ...old, year, ...reportingPeriod(year) }));
                  setPriorState("unavailable");setPriorValues({});setPriorComparable(false);setPriorFirst([]);
                  setResult(null);
                }}>
                {reportingYears().map((year) => <option key={year} value={year}>{year}</option>)}
              </select>
            </label>
          </div>
          <p className="mt-3 text-sm text-[#475569]">{t("Le nom de l’entreprise et le SIREN seront nécessaires uniquement pour commander le PDF. Vous pouvez simuler sans vous identifier.")}</p>
          <details className="mt-4" onInvalid={event=>{event.currentTarget.open=true;}}><summary className="cursor-pointer text-sm font-semibold text-[#0B3A63]">{t("Modifier les dates de l’exercice (si nécessaire)")}</summary><div className="mt-3 grid gap-5 md:grid-cols-2">
            <label className={labelClass}>{t("Début de la période")}
              <input required type="date" min={profile.year+"-01-01"} max={reportingPeriod(profile.year).end} className={fieldClass} value={profile.start}
                onChange={(event) => editProfile("start", event.target.value)} />
            </label>
            <label className={labelClass}>{t("Fin de la période")}
              <input required type="date" min={profile.start} max={reportingPeriod(profile.year).end} className={fieldClass} value={profile.end}
                onChange={(event) => editProfile("end", event.target.value)} />
            </label>
          </div></details>
          <label className="mt-4 flex items-start gap-2 text-sm"><input required type="checkbox" aria-describedby="carbon-site-help" checked={geographyConfirmed} onChange={e=>{setGeographyConfirmed(e.target.checked);setResult(null);}}/>{t("Les sites que je déclare sont en France continentale (hors Corse et outre-mer).")}</label>
          <p id="carbon-site-help" className="mt-2 text-sm text-[#475569]">{t("Pour un dossier mixte, isolez les sites de France continentale et précisez le périmètre ci-dessous. Si les consommations sont indissociables, demandez des relevés par site avant de continuer.")}</p>
          <fieldset className="mt-5 min-w-0 space-y-3">
            <legend className={labelClass}>{t("Quel périmètre souhaitez-vous couvrir ?")}</legend>
            <label className="flex items-start gap-3 rounded-xl border border-[#0B3A63]/15 p-3 text-sm">
              <input type="radio" name="carbon-boundary" data-boundary-all className="mt-1 shrink-0" checked={profile.boundary===defaultBoundary} onChange={()=>editProfile("boundary",defaultBoundary)}/>
              <span><strong>{t("Toute mon entreprise")}</strong><span className="mt-1 block text-[#475569]">{t("Tous les sites, activités et véhicules concernés.")}</span></span>
            </label>
            <label className="flex items-start gap-3 rounded-xl border border-[#0B3A63]/15 p-3 text-sm">
              <input type="radio" name="carbon-boundary" data-boundary-custom className="mt-1 shrink-0" checked={profile.boundary!==defaultBoundary} onChange={()=>editProfile("boundary","")}/>
              <span><strong>{t("Un site ou une partie de mon entreprise")}</strong><span className="mt-1 block text-[#475569]">{t("Par exemple : un établissement ou une agence.")}</span></span>
            </label>
            {profile.boundary!==defaultBoundary&&<label className={labelClass}>{t("Précisez le périmètre")}
              <textarea data-boundary-description required rows={2} maxLength={180} className={fieldClass} value={profile.boundary} onChange={event=>editProfile("boundary",event.target.value)}/>
            </label>}
          </fieldset>
        </fieldset>
        {error && <p role="alert" className="rounded-xl bg-red-50 p-4 text-sm text-red-800">{error}</p>}
        <button type="submit" className="min-h-12 rounded-xl bg-[#0B3A63] px-7 py-3 font-semibold text-white">{t("Continuer vers mes consommations")}</button>
        </>}
        {step===2 && <>
        <fieldset className={panelClass}>
          <legend className="px-2 text-xl font-extrabold text-[#0B3A63]">{t("Sources d’énergie et d’émissions")}</legend>
          <p className="mb-4 text-sm leading-relaxed text-[#475569]" data-form-help>{t("Commencez par l’électricité, puis ajoutez seulement les énergies que vous utilisez. Si vous utilisez une énergie mais n’avez pas le chiffre, choisissez « Quantité inconnue ». Le résultat sera partiel, pas zéro.")}</p>
          <details className="mb-4 rounded-xl bg-[#F8FAFC] p-3 text-sm text-[#475569]">
            <summary className="cursor-pointer font-semibold text-[#0B3A63]">{t("Que compte ce diagnostic, et que laisse-t-il de côté ?")}</summary>
            <p className="mt-2">{t("On compte notamment les combustibles de vos locaux, les carburants des véhicules de l’entreprise et l’énergie achetée (scopes 1 et 2). Les achats de biens et services ou les livraisons faites par un transporteur externe relèvent en général du scope 3 : ils ne sont pas inclus.")}</p>
          </details>
          <div className="grid gap-2">{COMMON_SOURCES.map(sourceCard)}</div>
          <details className="mt-4 rounded-xl border border-[#0B3A63]/15 p-4" onInvalid={event=>{event.currentTarget.open=true;}}>
            <summary className="cursor-pointer font-semibold text-[#0B3A63]">{t("Autres situations (si concerné)")}</summary><p className="mt-2 text-sm text-[#475569]">{t("Fuites de climatisation, chaleur achetée, panneaux solaires ou émissions industrielles. Ouvrez uniquement si votre entreprise est concernée.")}</p>
            <div className="mt-4 grid gap-2">{CATEGORIES.filter(k=>!COMMON_SOURCES.includes(k)).map(sourceCard)}</div>
          </details>
          {unreviewed.length>0 && <div id="carbon-remaining-sources" tabIndex={-1} className="mt-4 rounded-xl border-2 border-[#0B3A63]/30 bg-[#F8FAFC] p-4 text-sm">
            <h3 className="font-bold text-[#0B3A63]">{t("Avez-vous d’autres sources d’énergie ou d’émissions ?")}</h3>
            <details className="my-2">
              <summary className="cursor-pointer font-semibold">{t("Sources non renseignées (")}{unreviewed.length})</summary>
              <p className="mt-1">{unreviewed.map(k=>t(SOURCE_LABELS[k])).join(", ")}.</p>
            </details>
            <p className="mb-3">{t("Si vous avez renseigné toutes vos sources, confirmez-le ici. Sinon, vous pouvez obtenir une estimation partielle.")}</p>
            <div className="grid gap-2">
              <button type="button" onClick={()=>{setSources(old=>Object.fromEntries(CATEGORIES.map(k=>[k,old[k]==="unreviewed"?"not_applicable":old[k]])) as SourceMap);setConfirmed(false);setResult(null);setError("");}} className="min-h-12 rounded-xl bg-[#0B3A63] px-4 py-3 font-semibold text-white">{t("Les autres sources ne concernent pas mon entreprise")}</button>
              <button type="button" onClick={()=>{setSources(old=>Object.fromEntries(CATEGORIES.map(k=>[k,old[k]==="unreviewed"?"unknown":old[k]])) as SourceMap);setConfirmed(false);setResult(null);setError("");}} className="min-h-12 rounded-xl border border-[#0B3A63] px-4 py-3 font-semibold text-[#0B3A63]">{t("Je ne sais pas — obtenir une estimation partielle")}</button>
            </div>
            {error===t("Indiquez si les autres sources vous concernent avant de calculer.")&&<p role="alert" className="mt-3 font-semibold text-red-800">{error}</p>}
          </div>}
          <details className="mt-4"><summary className="cursor-pointer font-semibold text-[#0B3A63]">{t("Une activité ou une énergie non prise en compte ?")}</summary><label className={labelClass + " mt-3"}>{t("Précisez ce qui manque (facultatif)")}
            <textarea maxLength={600} rows={2} className={fieldClass}
              value={profile.exclusions}
              onChange={(event) => editProfile("exclusions", event.target.value)} />
          </label>
          </details>
        </fieldset>

        {sources.purchased_heat==="known" && (
          <fieldset className={panelClass}>
            <legend className="px-2 text-xl font-extrabold text-[#0B3A63]">{t("Chaleur, vapeur et froid achetés")}</legend>
            <p className="mb-4 text-sm text-amber-800">{t("Saisissez les consommations livrées et documentées. Le facteur d’émission du réseau reste à qualifier : le scope 2 et le total des émissions seront indisponibles, jamais supposés nuls. Ne pas saisir la chaleur produite sur place ni le taux combiné renouvelable et récupération.")}</p>
            {thermal.map(a=><div key={a.id} className="mb-4 grid gap-4 rounded-xl border p-4 md:grid-cols-2">
              <label className={labelClass}>{t("Énergie achetée")}
                <select className={fieldClass} value={a.kind} onChange={e=>editThermal(a.id,{kind:e.target.value as typeof a.kind})}>
                  <option value="heat">{t("Chaleur")}</option><option value="steam">{t("Vapeur")}</option><option value="cooling">{t("Froid")}</option>
                </select>
              </label>
              <label className={labelClass}>{t("Réseau ou fournisseur")}<input required maxLength={180} className={fieldClass} value={a.network} onChange={e=>editThermal(a.id,{network:e.target.value})}/></label>
              <label className={labelClass}>{t("Énergie livrée (kWh)")}<input required type="number" min="0" max="1000000000" step="any" className={fieldClass} value={a.quantityKwh} onChange={e=>editThermal(a.id,{quantityKwh:e.target.value})}/></label>
              <label className={labelClass}>{t("Énergie renouvelable documentée (kWh, facultatif)")}<input type="number" min="0" max={a.quantityKwh===""?1000000000:Number(a.quantityKwh)} step="any" className={fieldClass} value={a.renewableEnergyKwh} onChange={e=>editThermal(a.id,{renewableEnergyKwh:e.target.value})}/><span className="block text-xs font-normal text-[#475569]">{t("Laissez vide si inconnue. Elle ne peut pas dépasser les kWh livrés.")}</span>{a.renewableEnergyKwh!==""&&a.quantityKwh!==""&&Number(a.renewableEnergyKwh)>Number(a.quantityKwh)&&<span role="alert" className="block text-red-800">{t("La part renouvelable dépasse la consommation totale de chaleur.")}</span>}</label>
              <label className={labelClass}>{t("Référence du relevé ou de la facture")}<input required maxLength={180} className={fieldClass} value={a.evidence} onChange={e=>editThermal(a.id,{evidence:e.target.value})}/></label>
              <button type="button" className="text-sm font-semibold text-[#0B3A63]" onClick={()=>{if(thermal.length===1)editSource("purchased_heat","unknown");else setThermal(old=>old.filter(x=>x.id!==a.id));setConfirmed(false);setResult(null);setError("");}}>{t("Supprimer")}</button>
            </div>)}
            <button type="button" disabled={thermal.length>=40} onClick={addThermal} className="rounded-xl border border-[#0B3A63] px-4 py-2 text-sm font-semibold text-[#0B3A63]">{t("Ajouter une énergie thermique achetée")}</button>
          </fieldset>
        )}
        {sources.processes==="known" && (
          <fieldset className={panelClass}>
            <legend className="px-2 text-xl font-extrabold text-[#0B3A63]">{t("Émissions des procédés")}</legend>
            <p className="mb-4 text-sm text-amber-800">{t("Réservé aux entreprises disposant d’un calcul documenté des émissions directes de leurs procédés, hors combustion, fuites et CO₂ biogénique. Saisir des émissions brutes, sans compensation ni émissions évitées. Sans chiffre justifié, le Scope 1 restera incomplet.")}</p>
            {processes.map(a=><div key={a.id} className="mb-4 grid gap-4 rounded-xl border p-4 md:grid-cols-2">
              <label className={labelClass}>{t("Procédé concerné")}<input required maxLength={180} className={fieldClass} value={a.process} onChange={e=>editProcess(a.id,{process:e.target.value})}/></label>
              <label className={labelClass}>{t("Émissions brutes directes (tCO₂e)")}<input required type="number" min="0" max="1000000000" step="any" className={fieldClass} value={a.grossTCO2e} onChange={e=>editProcess(a.id,{grossTCO2e:e.target.value})}/></label>
              <label className={labelClass}>{t("Méthode de calcul ou mesure")}<input required maxLength={180} className={fieldClass} value={a.method} onChange={e=>editProcess(a.id,{method:e.target.value})}/></label>
              <label className={labelClass}>{t("Référence des PRG utilisés")}<input required maxLength={180} className={fieldClass} value={a.gwpBasis} onChange={e=>editProcess(a.id,{gwpBasis:e.target.value})}/></label>
              <label className={labelClass}>{t("Référence du document source")}<input required maxLength={180} className={fieldClass} value={a.evidence} onChange={e=>editProcess(a.id,{evidence:e.target.value})}/></label>
              <label className="flex items-start gap-2 text-sm"><input required type="checkbox" checked={a.confirmedBoundary} onChange={e=>editProcess(a.id,{confirmedBoundary:e.target.checked})}/>{t("Je confirme le même exercice et périmètre, sans double comptage avec les autres postes, sans CO₂ biogénique ni compensation.")}</label>
              <button type="button" className="text-sm font-semibold text-[#0B3A63]" onClick={()=>{if(processes.length===1)editSource("processes","unknown");else setProcesses(old=>old.filter(x=>x.id!==a.id));setConfirmed(false);setResult(null);setError("");}}>{t("Supprimer")}</button>
            </div>)}
            <button type="button" disabled={processes.length>=40} onClick={addProcess} className="rounded-xl border border-[#0B3A63] px-4 py-2 text-sm font-semibold text-[#0B3A63]">{t("Ajouter un procédé documenté")}</button>
          </fieldset>
        )}
        <fieldset className={panelClass}>
          <legend className="font-bold text-[#0B3A63]">{t("Résultats de l’année précédente")}</legend>
          <label className={labelClass}>{t("Avez-vous déjà publié ces indicateurs ?")}
            <select className={fieldClass} data-prior-state value={priorState} onChange={e=>{setPriorState(e.target.value as Prior["state"]);setConfirmed(false);}}>
              <option value="unavailable">{t("Je ne sais pas / je n’ai pas les résultats")}</option>
              <option value="first">{t("Non, c’est ma première publication")}</option>
              <option value="provided">{t("Oui, je dispose de résultats précédents")}</option>
            </select>
          </label>
          {priorState==="provided" && <div className="mt-4 space-y-4">
            <p className="text-sm text-[#475569]">{t("Saisissez les résultats de")+" "}{profile.year-1}{" "+t("que vous connaissez. Laissez vide si indisponible. Aucun ancien PDF à transmettre.")}</p>
            <div className="grid gap-3 md:grid-cols-3">{priorMetrics.slice(0,3).map(k=><div key={k}>
              <label className={labelClass}>{t(PRIOR_LABELS[k])}<input type="number" min="0" step="any" data-prior-metric={k} disabled={priorFirst.includes(k)} className={fieldClass} value={priorValues[k]??""} onChange={e=>{setPriorValues(old=>({...old,[k]:e.target.value}));setConfirmed(false);}}/></label>
              <label className="mt-1 flex gap-2 text-xs"><input type="checkbox" checked={priorFirst.includes(k)} onChange={e=>{setPriorFirst(old=>e.target.checked?[...old,k]:old.filter(x=>x!==k));setConfirmed(false);}}/>{t("Première publication de cet indicateur")}</label>
            </div>)}</div>
            <details className="rounded-lg border p-3"><summary className="cursor-pointer font-semibold text-[#0B3A63]">{t("Autres indicateurs énergétiques (si déjà publiés)")}</summary>
              <div className="mt-3 grid gap-3 md:grid-cols-2">{priorMetrics.slice(3).map(k=><div key={k}>
                <label className={labelClass}>{t(PRIOR_LABELS[k])}<input type="number" min="0" step="any" data-prior-metric={k} disabled={priorFirst.includes(k)} className={fieldClass} value={priorValues[k]??""} onChange={e=>{setPriorValues(old=>({...old,[k]:e.target.value}));setConfirmed(false);}}/></label>
                <label className="mt-1 flex gap-2 text-xs"><input type="checkbox" checked={priorFirst.includes(k)} onChange={e=>{setPriorFirst(old=>e.target.checked?[...old,k]:old.filter(x=>x!==k));setConfirmed(false);}}/>{t("Première publication de cet indicateur")}</label>
              </div>)}</div>
            </details>
            <label className="flex items-start gap-2 text-sm"><input type="checkbox" data-prior-comparable checked={priorComparable} onChange={e=>{setPriorComparable(e.target.checked);setConfirmed(false);}}/>{t("Je confirme que le périmètre et la méthode sont identiques. Les écarts repérés par le simulateur resteront signalés.")}</label>
          </div>}
        </fieldset>
        <div className={panelClass}>
          <label className="flex items-start gap-3 text-sm leading-relaxed text-[#0B3A63]">
            <input required type="checkbox" className="mt-1 h-4 w-4" data-confirm-assessment checked={confirmed}
              onChange={(event) => { setConfirmed(event.target.checked); setResult(null); }} />
            <span>
              {t("Je confirme mes réponses. Le résultat est une estimation, pas un audit.")}
            </span>
          </label>
          <button type="button" onClick={()=>{setConfirmed(false);setStep(1);setError("");}} className="mr-3 mt-5 min-h-12 rounded-xl border border-[#0B3A63] px-5 py-3 font-semibold text-[#0B3A63]">{t("Retour")}</button>
          <button type="submit"
            className="mt-5 min-h-12 rounded-xl bg-[#0B3A63] px-7 py-3 font-semibold text-white hover:bg-[#082C4B]">
            {t("Calculer ma simulation gratuite")}
          </button>
          {error && <p id="carbon-calculation-error" tabIndex={-1} role="alert" className="mt-4 rounded-xl bg-red-50 p-4 text-sm text-red-800">{error}</p>}
        </div>
        </>}
      </form>}

      <section id="resultats-simulation-fournisseur" aria-live="polite" className="mt-8 scroll-mt-28">
        {step===3 && result && (
          <div className={panelClass}>
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-[#0B3A63]">
              {t("Simulation indicative · non commercialisable")}
            </p>
            <h2 className="mt-2 text-2xl font-extrabold text-[#0B3A63]">{t("Votre diagnostic carbone gratuit")}</h2>
            <p className="mt-1 text-sm text-[#475569]">{t("Indicateurs énergie et émissions — rubrique B3 · du")+" "}{result.assessment.start.split("-").reverse().join("/")}{" "+t("au")+" "}{result.assessment.end.split("-").reverse().join("/")}</p>
            <p className="mt-3 text-sm text-[#475569]">
              {t("Les résultats portent sur vos réponses. Les facteurs restent en validation ; aucun bilan commercial n’est délivré dans cet aperçu.")}
            </p>
            {result.warnings.includes("ELECTRICITY_EXACT_YEAR_UNAVAILABLE_DEMO_ONLY") && (
              <p className="mt-3 rounded-lg bg-amber-50 p-3 text-sm text-amber-900">
                {t("Aucun facteur électrique du millésime demandé n’est validé dans ce prototype. Le résultat électrique utilise uniquement la référence historique de 2023 à titre de démonstration, pas un facteur de l’exercice sélectionné.")}
              </p>
            )}
            <div className="mt-6 rounded-2xl bg-[#0B3A63] p-5 text-white" data-diagnostic-total>
              <p className="text-sm font-semibold">{result.report.total.value===null?t("Total scopes 1 et 2 indisponible"):t("Émissions totales — scopes 1 et 2")}</p>
              <p className="mt-2 text-3xl font-bold">{result.report.total.value!==null&&(result.lines.length||result.assessment.processEmissions.length)?fmt(result.report.total.value)+" tCO₂e":result.lines.length||result.assessment.processEmissions.length?fmt(result.report.total.knownSum)+t(" tCO₂e (partiel)"):t("Non calculé")}</p>
              {result.report.total.value!==null&&result.report.total.value>0&&<p className="mt-1 text-sm">{fmt(result.report.total.value*1000)} kg CO₂e</p>}
              {result.report.total.value===null&&(result.lines.length>0||result.assessment.processEmissions.length>0)&&<p className="mt-2 text-sm">{t("Sous-total calculé :")+" "}{fmt(result.report.total.knownSum)}{" "+t("tCO₂e. Ce n’est pas le total de votre entreprise.")}</p>}
              <p className="mt-2 text-sm">{t("Exercice")+" "}{result.assessment.year}{" "+t("· Scope 3 non calculé")}</p>
            </div>
            {result.coverage==="partial"&&(
              <div data-diagnostic-partial className="mt-4 rounded-xl border border-amber-300 bg-amber-50 p-4 text-amber-950">
                <h3 className="font-bold">{t("Pourquoi le résultat est-il partiel ?")}</h3>
                {result.missing.length>0&&<>
                  <p className="mt-2 text-sm">{t("Les postes ci-dessous ne sont pas inclus dans le calcul. Pour chacun, indiquez une quantité si vous la connaissez, ou sélectionnez « Ce poste ne me concerne pas » s’il ne s’applique pas. Si vous ne connaissez pas la quantité, laissez « Quantité inconnue ».")}</p>
                  <ul className="mt-2 divide-y divide-amber-900/15">
                    {CATEGORIES.filter(key=>result.missing.includes(key)).map(key=>(
                      <li key={key}>
                        <button type="button" className="min-h-12 w-full rounded-md text-left text-sm font-semibold underline underline-offset-2 focus-visible:outline focus-visible:outline-2" onClick={()=>reviewSource(key)} data-review-source={key}>
                          {t("Vérifier :")+" "}{t(SOURCE_LABELS[key])}
                        </button>
                      </li>
                    ))}
                  </ul>
                </>}
                {result.assessment.thermalPurchases.length>0&&<p className="mt-2 text-sm">{t("Votre consommation de chaleur ou de froid est comptée dans l’énergie. Faute de facteur d’émission validé pour le réseau, les émissions correspondantes ne sont pas calculées.")}</p>}
                {result.assessment.exclusions&&<p className="mt-2 text-sm">{t("Les activités que vous avez exclues ne sont pas incluses dans les totaux.")}</p>}
              </div>
            )}
            {rteElectricity.length>0 && (
              <div data-rte-electricity-note className="mt-3 rounded-xl border border-[#0B3A63]/15 bg-[#F8FAFC] p-4 text-sm text-[#475569]">
                <p className="font-semibold text-[#0B3A63]">{t("Comment l’électricité 2025 est-elle calculée ?")}</p>
                <p className="mt-1">{t("On multiplie vos kWh par la moyenne française publiée par RTE : 20 g de CO₂e par kWh.")+" "}<strong>{fmt(rteKwh)} kWh → {fmt(rteKg)} kg de CO₂e</strong>{" "+t("pour l’électricité déclarée.")}</p>
                <details className="mt-2">
                  <summary className="cursor-pointer font-semibold text-[#0B3A63]">{t("Source et limite de cette estimation")}</summary>
                  <p className="mt-2">{t("Source :")+" "}<a className="underline" href="https://analysesetdonnees.rte-france.com/bilan-electrique-2025/emissions" target="_blank" rel="noopener noreferrer">{t("Bilan électrique 2025 de RTE")}</a>{t(". Cette moyenne annuelle de consommation tient compte des échanges d’électricité avec les autres pays. RTE inclut la Corse dans la consommation brute du bilan et l’exclut de sa série horaire continentale. Nous devons encore confirmer le périmètre de la moyenne annuelle. La méthode diffère de celle des facteurs ADEME historiques. Une variation des émissions ne prouve donc pas une économie d’énergie. Son usage dans le rapport payant reste à valider.")}</p>
                </details>
              </div>
            )}
            <div className="mt-3 grid gap-3 sm:grid-cols-3">
              {([{label:t("Émissions directes (scope 1)"),help:t("Combustibles, véhicules et autres émissions directes"),metric:result.report.scope1,unit:"tCO₂e",hasData:result.lines.some(l=>l.factor.scope===1)||result.assessment.processEmissions.length>0},{label:t("Énergie achetée (scope 2)"),help:t("Émissions liées à l’énergie achetée"),metric:result.report.scope2,unit:"tCO₂e",hasData:result.lines.some(l=>l.factor.scope===2)},{label:t("Énergie consommée"),help:t("Consommation totale déclarée"),metric:result.report.energy,unit:"MWh",hasData:result.lines.some(l=>category(l.kind)!=="refrigerants")||result.assessment.thermalPurchases.length>0}]).map(item=><div key={item.label} className="rounded-xl bg-[#F8FAFC] p-4">
                <p className="text-sm font-semibold text-[#0B3A63]">{item.label}</p>
                <p className="mt-1 text-xl font-bold text-[#0B3A63]">{item.metric.value!==null&&(result.lines.length||result.assessment.processEmissions.length||result.assessment.thermalPurchases.length)?fmt(item.metric.value)+" "+item.unit:item.hasData?fmt(item.metric.knownSum)+" "+item.unit:t("Non calculé")}</p>
                {item.metric.value===null&&item.hasData&&<p className="mt-1 text-xs font-semibold text-amber-900">{t("Résultat partiel · données renseignées uniquement")}</p>}
                <p className="mt-1 text-xs text-[#475569]">{item.help}</p>
              </div>)}
            </div>
            {result.report.scopeShares && <div className="mt-5 rounded-xl border border-[#0B3A63]/15 p-5">
              <h3 className="font-bold text-[#0B3A63]">{t("Répartition des émissions déclarées")}</h3>
              <div className="mt-3 flex h-4 overflow-hidden rounded-full bg-[#E2E8F0]" aria-hidden="true">
                <div className="bg-[#0B3A63]" style={{width:result.report.scopeShares.scope1*100+"%"}}/>
                <div className="bg-[#54A9C6]" style={{width:result.report.scopeShares.scope2*100+"%"}}/>
              </div>
              <p className="mt-2 text-sm text-[#475569]">Scope 1 : {fmt(result.report.scopeShares.scope1*100)} % · Scope 2 : {fmt(result.report.scopeShares.scope2*100)} %</p>
            </div>}
            <div className="mt-5 rounded-xl border border-[#0B3A63]/15 p-5 text-sm text-[#475569]">
              <h3 className="font-bold text-[#0B3A63]">{t("Énergie déclarée")}</h3>
              {b3&&<div data-b3-energy className="mt-4 space-y-3">
                {([{label:t("Électricité"),keys:["electricityTotal","electricityRenewable","electricityNonRenewable"]},{label:t("Combustibles"),keys:["fuelsTotal","fuelsRenewable","fuelsNonRenewable"]},{label:t("Autres énergies achetées"),keys:["thermalTotal","thermalRenewable","thermalNonRenewable"]},{label:t("Total énergie"),keys:["energy","energyRenewable","energyNonRenewable"]}] as {label:string;keys:Metric[]}[]).map(row=><div key={row.label} className="rounded-lg bg-[#F8FAFC] p-3">
                  <div className="flex flex-wrap items-baseline justify-between gap-2"><strong>{row.label}</strong><strong className="text-[#0B3A63]">{b3[row.keys[0]]===null?t("Non disponible"):fmt(b3[row.keys[0]]!)+" MWh"}</strong></div>
                  <div className="mt-1 grid grid-cols-2 gap-2 text-xs"><span>{t("Renouvelable :")+" "}{b3[row.keys[1]]===null?t("N/D"):fmt(b3[row.keys[1]]!)+" MWh"}</span><span>{t("Non renouvelable :")+" "}{b3[row.keys[2]]===null?t("N/D"):fmt(b3[row.keys[2]]!)+" MWh"}</span></div>
                </div>)}
                <p className="text-xs">{t("N/D : information non disponible. Une absence confirmée est indiquée par 0 ; une donnée inconnue ne devient jamais un zéro.")}</p>
              </div>}
              <p className="mt-2">
                {result.report.energy.value !== null
                  ? t("Total énergétique des sources déclarées : ") + fmt(result.report.energy.value) + " MWh."
                  : t("Total énergétique incomplet : ") + fmt(result.energyMwh) + t(" MWh pour les lignes renseignées seulement.")}
              </p>
              <p className="mt-2">
                {t("Part renouvelable :")+" "}{result.report.energyMix?.renewableMwh == null
                  ? t("inconnue / non justifiée") : fmt(result.report.energyMix.renewableMwh) + " MWh"}.
                {" "}{t("Part non renouvelable :")+" "}{result.report.energyMix?.nonRenewableMwh == null
                  ? t("inconnue / non justifiée") : fmt(result.report.energyMix.nonRenewableMwh) + " MWh"}.
              </p>
              {result.report.energyMix!==null&&result.report.energyMix.renewableMwh!==null&&result.report.energyMix.nonRenewableMwh!==null&&result.report.energy.value!==null&&result.report.energy.value>0&&<div className="mt-4">
                <div className="flex h-3 overflow-hidden rounded-full bg-[#E2E8F0]" aria-hidden="true"><div className="bg-[#1FB6C1]" style={{width:100*result.report.energyMix.renewableMwh/result.report.energy.value+"%"}}/><div className="bg-[#0B3A63]" style={{width:100*result.report.energyMix.nonRenewableMwh/result.report.energy.value+"%"}}/></div>
                <p className="mt-2 text-xs">{t("Renouvelable :")+" "}{fmt(100*result.report.energyMix.renewableMwh/result.report.energy.value)}{" "+t("% · Non renouvelable :")+" "}{fmt(100*result.report.energyMix.nonRenewableMwh/result.report.energy.value)} %</p>
              </div>}
              {result.biogenicCO2T > 0 && <p className="mt-2">{t("CO₂ biogénique séparé (hors total) :")+" "}{fmt(result.biogenicCO2T)} t.</p>}
            </div>
            {result.lines.length === 0 && result.assessment.processEmissions.length===0 && (
              <p className="mt-4 text-sm font-semibold text-amber-900">
                {t("Aucune émission calculée. N’interprétez pas les zéros comme une absence d’émissions.")}
              </p>
            )}
            {eligibility && (
              <div className="mt-5 rounded-xl border border-[#0B3A63]/15 p-5 text-sm text-[#475569]">
                <h3 className="font-bold text-[#0B3A63]">{t("Périmètre de votre bilan")}</h3>
                {orderScope && <p className="mt-2" data-order-scope={orderScope}>{({
                  combustion_excluded: t("Le rapport payant ne couvre pas encore le gaz, les carburants, le fioul ou le bois. Gardez toutes vos consommations dans le CSV gratuit."),
                  annual_rte_review: t("Pour 2025, le périmètre du facteur électrique reste à confirmer. Seule la simulation est disponible. Conservez le CSV gratuit."),
                  year_unavailable: t("Aucun facteur électrique validé pour cet exercice. La simulation utilise une référence historique. Conservez le CSV gratuit."),
                  reference_matched: t("La référence électrique correspond à votre exercice. La vente reste fermée en attendant la validation de la méthode. Conservez le CSV gratuit."),
                  reference_mismatch: t("La référence électrique a changé et doit être vérifiée avant tout achat. Conservez le CSV gratuit."),
                  needs_review: t("Vérifiez les données et les sources signalées avant tout achat. Conservez le CSV gratuit."),
                })[orderScope]}</p>}
                {eligibility.dataBlockers.length>0 && <ul className="mt-2 list-disc space-y-1 pl-5">
                  {eligibility.dataBlockers.map(code=><li key={code}>{({
                    GEOGRAPHY_UNCONFIRMED:t("Périmètre géographique à confirmer."),
                    PERIOD_NOT_FULL_CALENDAR_YEAR:t("Exercice calendaire complet requis pour la première version commerciale envisagée."),
                    MISSING_REQUIRED_TOTAL:t("Consommation totale ou émissions incomplètes."),
                    DECLARED_EXCLUSIONS:t("Sources exclues à clarifier."),
                    SOURCE_OUTSIDE_LAUNCH_SCOPE:t("Une source nécessite une méthode complémentaire."),
                    NO_DOCUMENTED_ACTIVITY:t("Aucune activité documentée ; vérifier les zéros."),
                    ACTIVITY_NOT_DOCUMENTED:t("Consommations à documenter.")
                  })[code]}</li>)}
                </ul>}
                {(eligibility.releaseBlockers.includes("ARCHIVED_ROAD_FUEL_FACTOR") ||
                  eligibility.releaseBlockers.includes("GAS_FACTOR_VALIDITY_EXPIRED") ||
                  eligibility.releaseBlockers.includes("HISTORICAL_HEATING_OIL_FACTOR")) && (
                  <div className="mt-3 space-y-2 border-l-2 border-amber-600 pl-3 text-amber-900" data-factor-review-notices role="note">
                    {eligibility.releaseBlockers.includes("ARCHIVED_ROAD_FUEL_FACTOR") && <p data-archived-road-fuel>{t("Au moins un facteur de carburant utilisé dans cette simulation (diesel B7 ou essence E10) est archivé par l’ADEME depuis le 18 juin 2026. Le résultat reste indicatif ; les nouveaux facteurs européens doivent être qualifiés avant toute délivrance payante.")}</p>}
                    {eligibility.releaseBlockers.includes("GAS_FACTOR_VALIDITY_EXPIRED") && <p data-expired-gas-factor>{t("Le facteur historique de gaz naturel utilisé dans cette simulation a une date de validité au 28 février 2025. Son application à cet exercice ultérieur n’est pas validée pour une attestation commerciale.")}</p>}
                    {eligibility.releaseBlockers.includes("HISTORICAL_HEATING_OIL_FACTOR") && <p data-historical-fuel-oil>{t("Le facteur du fioul domestique date de 2017. Son utilisation pour cet exercice reste à valider. Si votre facture indique les kWh PCI, saisissez-les pour éviter une estimation à partir des litres.")}</p>}
                    <p data-combustion-review>{t("Conservez le CSV gratuit. Avant de comparer le scope 1, vérifiez les facteurs des deux exercices et les unités des factures.")}</p>
                  </div>
                )}
                <p className="mt-2 font-semibold">{t("Commande indisponible : version de travail non commercialisée.")}</p>
              </div>
            )}
            <p className="mt-4 text-sm text-[#475569]">{t("Comparatifs annuels :")+" "}{result.assessment.previous?.state==="first"?t("première publication"):result.assessment.previous?.state==="provided"?t("données précédentes déclarées, conservées avec ce calcul"):t("historique non fourni")}{t(". Aucune transmission d’un ancien PDF.")}</p>
            {comparisonNote && <p data-comparison-limit={limit} className="mt-2 text-sm text-[#475569]">{comparisonNote}</p>}
            {b3&&result.assessment.previous?.state==="provided"&&<details className="mt-3 rounded-xl border border-[#0B3A63]/15 p-4" data-b3-comparisons>
              <summary className="cursor-pointer font-semibold text-[#0B3A63]">{t("Voir les comparatifs")+" "}{result.assessment.year-1} / {result.assessment.year}</summary>
              <div className="mt-3 space-y-3">{priorMetrics.map(key=>{
                const previous=b3Comparison(result,key,b3[key]);
                return <div key={key} data-comparison-metric={key} className="border-b border-[#0B3A63]/10 pb-2 text-sm"><p className="font-semibold">{t(PRIOR_LABELS[key])}</p>
                  <p>{result.assessment.year-1} : {previous.value==null?t("N/D"):fmt(previous.value)} · {result.assessment.year} : {b3[key]===null?t("N/D"):fmt(b3[key]!)}</p>
                  <p className="text-xs text-[#475569]">{previous.status==="premiere_publication"?t("Première publication"):previous.status==="comparable"?t("Comparabilité déclarée"):previous.status==="non_disponible"?t("Historique indisponible"):t("Comparabilité non établie")}</p></div>;
              })}</div>
            </details>}
            <button type="button" onClick={()=>{setConfirmed(false);setResult(null);setStep(2);}} className="mt-4 min-h-12 rounded-xl px-2 py-2 font-semibold text-[#0B3A63] underline">{t("Modifier mes données")}</button>
            <div className="mt-3 grid items-start gap-4 md:grid-cols-2" data-diagnostic-offers>
            <div className="min-w-0 rounded-2xl border border-[#0B3A63]/20 p-5">
              <h3 className="text-lg font-bold text-[#0B3A63]">{t("Diagnostic et CSV gratuits")}</h3>
              <button type="button" data-download-diagnostic-csv aria-describedby="csv-import-help" onClick={() => downloadSimulationCsv(result)}
                className="mt-3 min-h-12 w-full rounded-xl bg-[#0B3A63] px-4 py-3 font-semibold text-white hover:bg-[#082C4B]">
                {t("Télécharger mon CSV gratuit")}
              </button>
              <p id="csv-import-help" className="mt-2 text-sm leading-relaxed text-[#475569]">
                {t("Pour ouvrir le CSV dans un tableur, choisissez UTF-8, le point-virgule entre les colonnes et le point pour les décimales (0.24 = 0,24).")}
              </p>
              <p className="mt-2 text-sm leading-relaxed text-[#475569]">
                {t("Le CSV est généré localement, sans envoi au serveur. Il ne contient ni l’identité de l’entreprise, ni les références des justificatifs, ni un total énergétique inventé lorsque des sources sont inconnues. Il ne constitue pas la fiche PDF commerciale.")}
              </p>
            </div>
            <div className="min-w-0 rounded-2xl border border-[#0B3A63]/20 p-5">
              <div className="flex flex-wrap items-baseline justify-between gap-2"><h3 className="text-lg font-bold text-[#0B3A63]">{t("Rapport personnalisé · 4 pages")}</h3><span className="text-2xl font-bold text-[#0B3A63]">89 €</span></div>
              <p className="mt-3 text-sm text-[#475569]">{t("Synthèse, énergie, détail des facteurs, comparatifs annuels et QR de vérification. Les données saisies serviront au rapport, sans recommencer le questionnaire.")}</p>
              <a href="/fr/fiche-carbone-fournisseur/specimen/" className="mt-3 inline-block font-semibold text-[#0B3A63] underline" target="_blank" rel="noopener noreferrer">{t("Voir un exemple de rapport")}</a>
              {eligibility?.dataStatus==="launch_candidate" && (
                <fieldset className="mt-4 min-w-0 space-y-3 rounded-xl border border-[#0B3A63]/15 p-4" data-order-identity>
                  <legend className="px-1 text-sm font-bold text-[#0B3A63]">{t("Identification pour le PDF")}</legend>
                  <p className="text-xs text-[#475569]">{t("Complétez uniquement les informations manquantes. Les consommations déjà saisies ne changent pas.")}</p>
                  <label className={labelClass}>{t("Nom de l’entreprise")}
                    <input data-order-company maxLength={180} className={fieldClass} value={profile.company} onChange={e=>setProfile(old=>({...old,company:e.target.value}))}/>
                  </label>
                  <label className={labelClass}>{t("SIREN (9 chiffres)")}
                    <input data-order-siren inputMode="numeric" maxLength={9} className={fieldClass} value={profile.identifier} onChange={e=>setProfile(old=>({...old,identifier:e.target.value}))}/>
                  </label>
                  <label className={labelClass}>{t("Nom du déclarant")}
                    <input data-order-declarant maxLength={180} className={fieldClass} value={profile.declarant} onChange={e=>setProfile(old=>({...old,declarant:e.target.value}))}/>
                  </label>
                  <p className="text-xs text-[#475569]" data-order-identity-status aria-live="polite">{orderIdentityValid?t("Informations renseignées au format attendu."):t("Renseignez le nom, les 9 chiffres du SIREN et le déclarant.")}{" "+t("Aucune donnée envoyée au serveur ; le SIREN n’est pas vérifié auprès d’un registre.")}</p>
                </fieldset>
              )}
              <button type="button" data-preview-personal-report disabled={!canPreviewDiagnosticDraft(result)} onClick={()=>openDraft(result)} className="mt-4 min-h-12 w-full rounded-xl bg-[#0B3A63] px-4 py-3 font-semibold text-white disabled:opacity-50">{t("Prévisualiser mon bilan (4 pages)")}</button>
              <p className="mt-2 text-xs text-[#475569]" data-preview-report-note>{canPreviewDiagnosticDraft(result)?t("Aperçu de vos chiffres dans le modèle original, avec QR de démonstration. Non valable, sans paiement. Imprimez la nouvelle page pour enregistrer le PDF.") : t("Complétez les consommations et les émissions des sources couvertes pour prévisualiser le rapport.")}</p>
              {draftError&&<p role="alert" className="mt-2 text-sm text-red-800">{t("Impossible d’ouvrir l’aperçu. Vérifiez les données saisies.")}</p>}
              {localCheckout ? <>
                <button type="button" data-local-checkout onClick={checkLocalCheckout} disabled={checkoutChecking || eligibility?.dataStatus !== "launch_candidate"} className="mt-4 w-full rounded-xl border border-[#0B3A63]/20 bg-[#F8FAFC] px-4 py-3 font-semibold text-[#475569]">
                  {checkoutChecking ? t("Vérification en cours…") : t("Tester la commande (sans paiement)")}
                </button>
                <p className="mt-2 text-sm" role="status" data-local-checkout-status>{checkoutNote}</p>
              </> : hostedTrial && locale==="fr" && eligibility?.dataStatus==="launch_candidate" ? (
                <ReviewTrialForm result={result} />
              ) : (
                <div data-order-unavailable className="mt-4 border-t border-[#0B3A63]/15 pt-3 text-sm text-[#475569]">
                  <p className="font-semibold text-[#0B3A63]">{t("Rapport personnalisé non disponible à la commande dans cet aperçu.")}</p>
                  <p className="mt-1">{t("Vous pouvez consulter l’exemple de rapport et télécharger votre CSV. Aucun paiement ni crédit n’est utilisé.")}</p>
                </div>
              )}
            </div>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
