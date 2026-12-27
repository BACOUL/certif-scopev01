// Documentary acceptance study, not a production module. Synthetic data only.
const assert=require("node:assert/strict"), fs=require("node:fs"), path=require("node:path"), ts=require("typescript"), vm=require("node:vm");
const root=path.resolve(__dirname,"../src/lib/carbon"), cache=new Map();
function load(file){
 file=path.resolve(root,file); if(!file.startsWith(root+path.sep))throw Error("PATH");
 if(cache.has(file))return cache.get(file).exports;
 const module={exports:{}};cache.set(file,module);
 const js=ts.transpileModule(fs.readFileSync(file,"utf8"),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText;
 vm.runInNewContext(js,{module,exports:module.exports,require:n=>n==="server-only"?{}:n==="node:buffer"?require("node:buffer"):n==="node:crypto"?require("node:crypto"):n==="zod"?require("zod"):n.startsWith("./")?load(n+".ts"):(()=>{throw Error("DEPENDENCY "+n)})()},{filename:file});
 return module.exports;
}
const {calculate}=load("calculate.ts"),{CATEGORIES,FACTORS,category}=load("factors.ts");
const base=()=>({locale:"fr",company:"Entreprise fictive",identifier:"TEST-ONLY",country:"FR",year:2023,boundary:"Un site fictif",declarant:"Exemple",start:"2023-01-01",end:"2023-12-31",sources:Object.fromEntries(CATEGORIES.map(k=>[k,"not_applicable"])),activities:[],exclusions:"",confirmed:true});
function add(x,kind,quantity,extra={}){
 const group=category(kind);
 x.sources[group]="known";
 x.activities.push({id:"row"+x.activities.length,kind,quantity,unit:FACTORS[kind].unit,quality:"invoice",evidence:"FICTIVE-"+x.activities.length,...extra});return x;
}
function example(){return add(add(base(),"electricity",12000,{renewableEnergyKwh:8000}),"gas_pci",18000,{renewableEnergyKwh:0});}
// Read the actual engine report contract, not a separately implemented mock.
function view(r){
 const p=r.report;
 return {s1:p.scope1,s2:p.scope2,energy:p.energy,sum:p.total,
 shares:p.scopeShares?[p.scopeShares.scope1,p.scopeShares.scope2]:null,
 mix:p.energyMix?{renewable:p.energyMix.renewableMwh,nonRenewable:p.energyMix.nonRenewableMwh}:null,
 releaseApproved:p.releaseApproved};
}
let count=0; function test(name,fn){fn();count++;console.log("PASS "+name);}
const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-9,a+" != "+b);
test("specimen: same data, independent arithmetic",()=>{const r=calculate(example()),v=view(r);close(v.energy.value,30);close(v.s1.value,3.618);close(v.s2.value,.4728);close(v.sum.value,4.0908);close(v.mix.renewable,8);close(v.mix.nonRenewable,22);close(v.shares[0]+v.shares[1],1);assert.equal(v.releaseApproved,false);});
test("unknown gas: no full S1, energy or chart",()=>{const x=add(base(),"electricity",12000);x.sources.gas="unknown";const v=view(calculate(x));assert.equal(v.s1.value,null);assert.equal(v.energy.value,null);assert.equal(v.sum.value,null);assert.equal(v.shares,null);close(v.s2.value,.4728);});
test("unknown bought heat: no full S2 or energy",()=>{const x=example();x.sources.purchased_heat="unknown";const v=view(calculate(x));assert.equal(v.s2.value,null);assert.equal(v.energy.value,null);close(v.s1.value,3.618);});
test("unknown process emissions: energy unaffected, S1 partial",()=>{const x=example();x.sources.processes="unknown";const v=view(calculate(x));close(v.energy.value,30);assert.equal(v.s1.value,null);assert.equal(v.shares,null);});
test("unknown fugitive emissions: S1 partial",()=>{const x=example();x.sources.refrigerants="unknown";const v=view(calculate(x));assert.equal(v.s1.value,null);close(v.energy.value,30);});
test("unknown self generation: block both scopes pending boundary",()=>{const x=example();x.sources.self_generation="unknown";const v=view(calculate(x));assert.equal(v.s1.value,null);assert.equal(v.s2.value,null);assert.equal(v.energy.value,null);});
test("unstructured exclusion: no complete metrics",()=>{const x=example();x.exclusions="Source non précisée";const v=view(calculate(x));for(const k of ["s1","s2","energy","sum"])assert.equal(v[k].value,null);assert.equal(v.mix,null);});
test("missing renewables does not change location-based emissions",()=>{const x=example();delete x.activities[0].renewableEnergyKwh;const v=view(calculate(x));close(v.sum.value,4.0908);assert.equal(v.mix,null);});
test("known source with no row is unknown",()=>{const x=example();x.sources.other_fuels="known";const v=view(calculate(x));assert.equal(v.s1.value,null);assert.equal(v.energy.value,null);});
test("zero consumption: no division by zero",()=>{const v=view(calculate(add(base(),"electricity",0,{renewableEnergyKwh:0})));assert.equal(v.sum.value,0);assert.equal(v.shares,null);assert.equal(v.energy.value,0);});
test("actual prototype rejects contradictory source",()=>{const x=example();x.sources.gas="not_applicable";assert.throws(()=>calculate(x),/SOURCE_CONFLICT/);});
test("actual prototype rejects renewable over total",()=>{const x=example();x.activities[0].renewableEnergyKwh=12001;assert.throws(()=>calculate(x),/RENEWABLE_EXCEEDS_TOTAL_ENERGY/);});
test("actual prototype rejects wrong unit",()=>{const x=example();x.activities[1].unit="kWh PCS";assert.throws(()=>calculate(x),/UNIT_MISMATCH/);});
test("actual prototype rejects duplicate evidence",()=>{const x=example();x.activities.push({...x.activities[0],id:"dup"});assert.throws(()=>calculate(x),/DUPLICATE_EVIDENCE/);});
test("actual prototype rejects unsupported geographic code",()=>{const x=example();x.country="DE";assert.throws(()=>calculate(x));});
test("future exercise rejected at trusted reference date and unvalidated sale blocked",()=>{const {createAssessmentSchema}=load("schema.ts");const schema=createAssessmentSchema(()=>new Date("2026-11-28T10:00:00Z"));const x=example();x.year=2027;x.start="2027-01-01";x.end="2027-12-31";assert.throws(()=>schema.parse(x),/FUTURE_PERIOD_NOT_ALLOWED/);const r=calculate(example());assert.equal(r.saleEligible,false);assert.ok(r.warnings.includes("HISTORICAL_FACTORS"));assert.equal(view(r).releaseApproved,false);});
test("implausible fuel energy rejected",()=>{const x=add(base(),"diesel_b7",1,{energyKwh:100000});assert.throws(()=>calculate(x),/IMPLAUSIBLE_FUEL_ENERGY/);});
test("plausible diesel and E10 inputs preserved",()=>{const x=add(add(base(),"diesel_b7",100,{energyKwh:1000}),"petrol_e10",100,{energyKwh:900});const r=calculate(x);close(r.energyMwh,1.9);close(r.scope1T,.468);assert.equal(r.saleEligible,false);});
test("implausibly low fuel energy rejected",()=>{const x=add(base(),"petrol_e10",100,{energyKwh:1});assert.throws(()=>calculate(x),/IMPLAUSIBLE_FUEL_ENERGY/);});
test("CSV omits incomplete emissions and energy despite retained measured subtotal",()=>{const {simulationCsv}=load("export.ts");const x=example();x.exclusions="Une source manquante";const rows=simulationCsv(calculate(x)).replace(/^\uFEFF/,"").split("\r\n").map(l=>l.split(";"));assert.equal(rows[1][7],"");assert.equal(rows[1][8],"30");for(const i of [9,10,11])assert.equal(rows[1][i],"");});
test("verified 2024 electrical candidate chosen only for exact year",()=>{const x=example();x.year=2024;x.start="2024-01-01";x.end="2024-12-31";const r=calculate(x);close(r.report.scope2.value,.42);close(r.report.total.value,4.038);const f=r.lines[0].factor;assert.equal(f.id,"43642");assert.equal(f.row,"4a-V7kBU5QVSOA-uwyHZp");assert.equal(f.year,2024);assert.equal(f.selection,"exact_year_candidate");assert.equal(f.approvedForIssuance,false);assert.equal(r.saleEligible,false);});
test("2025 uses direct RTE consumption, not production or an ADEME proxy",()=>{
 const year=2025;
 const x={...example(),year,start:`${year}-01-01`,end:`${year}-12-31`};
 const r=calculate(x),f=r.lines[0].factor;
 assert.equal(f.id,"RTE-BE2025-CONSOMMATION");
 assert.equal(f.selection,"annual_rte_candidate");
 assert.equal(f.version,"RTE-BE2025-REVIEW");
 assert.equal(f.scope,2);
 assert.equal(f.approvedForIssuance,false);
 close(f.value,20/1000); // g CO2e/kWh consumed -> kg CO2e/kWh
 close(r.report.scope2.value,12000*20/1000000);
 assert.ok(r.warnings.includes("RTE_2025_METHOD_REVIEW_REQUIRED"));
 assert.ok(!r.warnings.includes("ELECTRICITY_EXACT_YEAR_UNAVAILABLE_DEMO_ONLY"));
 assert.equal(r.saleEligible,false);
 const rows=load("export.ts").simulationCsv(r).replace(/^\uFEFF/,"").trimEnd().split("\r\n").map(row=>row.split(";"));
 assert.equal(rows[1][16],"SIMULATION_NON_CERTIFIEE_RTE_2025_METHODE_A_VALIDER");
 assert.equal(rows[2][14],"RTE-BE2025-REVIEW");
 assert.equal(rows[2][16],"RTE_2025_METHOD_REVIEW_REQUIRED");
});
test("unsupported years never extrapolate the 2025 RTE factor",()=>{
 for(const year of [2026,2027]){
  const f=load("factors.ts").selectReviewFactor("electricity",year);
  assert.equal(f.id,"43273");assert.equal(f.year,2023);
  assert.equal(f.selection,"historical_demo_only");
  assert.equal(f.approvedForIssuance,false);
 }
});
test("historic 2023 comparison remains reproducible",()=>{const r=calculate(example());close(r.report.scope2.value,.4728);assert.equal(r.lines[0].factor.selection,"exact_year_candidate");assert.equal(r.lines[0].factor.id,"43273");assert.equal(r.saleEligible,false);});
test("additional fuel records and units exactly match archived ADEME data",()=>{const archive=JSON.parse(fs.readFileSync(path.resolve(__dirname,"../docs/refonte/evidence/B03_ADEME_PHYSICAL_20261127.json"),"utf8"));for(const kind of ["fuel_oil_pci","butane_pci","propane_pci"]){const f=FACTORS[kind];const ref=archive.candidates.find(x=>x.row._id===f.row).row;assert.equal(ref["Identifiant_de_l'élément"],f.id);assert.equal(ref.Type_poste,"Combustion");assert.equal(ref.Localisation_géographique,"France continentale");assert.equal(ref["Statut_de_l'élément"],"Valide générique");assert.equal(ref["Unité_français"],kind==="propane_pci"?"kgCO2e/GJ PCI":"kgCO2e/kWh PCI");close(f.value,ref.Total_poste_non_décomposé*(kind==="propane_pci"?0.0036:1));assert.equal(category(kind),"other_fuels");}});
test("three additional combustibles, scope 1 and energy without double counting",()=>{const x=add(add(add(example(),"fuel_oil_pci",10000,{renewableEnergyKwh:0}),"butane_pci",10000,{renewableEnergyKwh:0}),"propane_pci",10000,{renewableEnergyKwh:0});const r=calculate(x);close(r.report.scope1.value,11.0008);close(r.report.scope2.value,.4728);close(r.report.total.value,11.4736);close(r.report.energy.value,60);close(r.energyBreakdown.fuels.totalMwh,48);assert.equal(r.saleEligible,false);for(const l of r.lines.slice(2)){assert.equal(l.factor.selection,"historical_demo_only");assert.equal(l.factor.approvedForIssuance,false);}});
test("additional fuels reject litres in PCI-only entry",()=>{const x=add(base(),"fuel_oil_pci",500);x.activities[0].unit="L";assert.throws(()=>calculate(x),/UNIT_MISMATCH/);});
test("additional fuels cannot override a non-applicable category",()=>{const x=add(base(),"propane_pci",500);x.sources.other_fuels="not_applicable";assert.throws(()=>calculate(x),/SOURCE_CONFLICT/);});
test("unlisted fuel exclusion suppresses complete metrics and graphics",()=>{const x=add(example(),"butane_pci",1000);x.exclusions="Combustible bois non couvert";const r=calculate(x);assert.equal(r.report.scope1.value,null);assert.equal(r.report.total.value,null);assert.equal(r.report.scopeShares,null);assert.equal(r.saleEligible,false);});
test("owned photovoltaic self-consumption included once in energy, never offsetting imported electricity",()=>{const x=add(example(),"solar_pv_owned",5000,{generatedKwh:8000,exportedKwh:3000});const r=calculate(x);close(r.report.energy.value,35);close(r.energyBreakdown.electricity.totalMwh,17);close(r.report.scope1.value,3.618);close(r.report.scope2.value,.4728);close(r.report.total.value,4.0908);close(r.report.energyMix.renewableMwh,13);close(r.report.energyMix.nonRenewableMwh,22);assert.ok(r.warnings.includes("PV_OPERATIONAL_ONLY_NO_AVOIDED_EMISSIONS"));assert.equal(r.saleEligible,false);});
test("fully exported PV adds no consumed energy and no avoided emissions",()=>{const x=add(example(),"solar_pv_owned",0,{generatedKwh:8000,exportedKwh:8000});const r=calculate(x);close(r.report.energy.value,30);close(r.report.total.value,4.0908);});
test("PV rejects an inconsistent generation balance",()=>{const x=add(example(),"solar_pv_owned",5000,{generatedKwh:8000,exportedKwh:4000});assert.throws(()=>calculate(x),/PV_BALANCE_MISMATCH/);});
test("PV requires documented generation and injection figures",()=>{const x=add(example(),"solar_pv_owned",5000);assert.throws(()=>calculate(x),/PV_METERED_BALANCE_REQUIRED/);});
test("PV rejects unsupported renewable split and estimates",()=>{const x=add(example(),"solar_pv_owned",5000,{generatedKwh:8000,exportedKwh:3000,renewableEnergyKwh:4000});assert.throws(()=>calculate(x),/PV_RENEWABLE_MISMATCH/);const y=add(example(),"solar_pv_owned",5000,{generatedKwh:8000,exportedKwh:3000,quality:"estimate"});assert.throws(()=>calculate(y),/PV_METERED_BALANCE_REQUIRED/);});
test("non-PV activity cannot carry solar production balance",()=>{const x=example();x.activities[0].generatedKwh=1000;assert.throws(()=>calculate(x),/UNEXPECTED_GENERATION_BALANCE/);});
function thermalExample(){const x=example();x.sources.purchased_heat="known";x.thermalPurchases=[{id:"heat1",kind:"heat",network:"Réseau fictif",quantityKwh:5000,renewableEnergyKwh:2000,evidence:"TEST-HEAT"}];return x;}
test("known thermal energy without factor does not fabricate emissions",()=>{const r=calculate(thermalExample());close(r.report.energy.value,35);close(r.energyBreakdown.thermal.totalMwh,5);close(r.report.energyMix.renewableMwh,10);close(r.report.scope1.value,3.618);assert.equal(r.report.scope2.value,null);assert.equal(r.report.total.value,null);assert.equal(r.report.scopeShares,null);assert.ok(r.warnings.includes("THERMAL_EMISSION_FACTOR_UNAVAILABLE"));assert.equal(r.saleEligible,false);});
test("thermal source conflict and duplicate evidence rejected",()=>{let x=thermalExample();x.sources.purchased_heat="not_applicable";assert.throws(()=>calculate(x),/THERMAL_SOURCE_CONFLICT/);x=thermalExample();x.thermalPurchases.push({...x.thermalPurchases[0],id:"heat2"});assert.throws(()=>calculate(x),/DUPLICATE_THERMAL_EVIDENCE/);});
test("thermal renewable quantity cannot exceed delivered energy",()=>{let x=thermalExample();x.thermalPurchases[0].renewableEnergyKwh=6000;assert.throws(()=>calculate(x),/RENEWABLE_EXCEEDS_TOTAL_ENERGY/);});
test("thermal missing renewable mix remains unavailable while energy known",()=>{const x=thermalExample();delete x.thermalPurchases[0].renewableEnergyKwh;const r=calculate(x);close(r.report.energy.value,35);assert.equal(r.report.energyMix,null);assert.equal(r.report.scope2.value,null);});
test("all three thermal purchases preserve quantities and no emission factor",()=>{const x=thermalExample();x.thermalPurchases.push({id:"steam1",kind:"steam",network:"Fictif",quantityKwh:1000,evidence:"TEST-STEAM"},{id:"cold1",kind:"cooling",network:"Fictif",quantityKwh:2000,evidence:"TEST-COOLING"});const r=calculate(x);close(r.report.energy.value,38);close(r.energyBreakdown.thermal.totalMwh,8);assert.equal(r.report.scope2.value,null);});
test("thermal input cannot supply an arbitrary emission factor",()=>{const x=thermalExample();x.thermalPurchases[0].factor=0;assert.throws(()=>calculate(x));});
test("wood commercial GIEC Tier1 and AR6 arithmetic with separate biogenic CO2",()=>{const r=calculate(add(base(),"wood_commercial_pci",10000,{renewableEnergyKwh:10000}));close(r.report.scope1.value,.330912);close(r.biogenicCO2T,4.032);close(r.report.energy.value,10);close(r.report.energyMix.renewableMwh,10);assert.ok(r.warnings.includes("WOOD_TIER1_AR6_CANDIDATE_GWP_HARMONISATION_REQUIRED"));assert.equal(r.saleEligible,false);});
test("industrial wood uses distinct CH4 factor",()=>{const r=calculate(add(base(),"wood_industrial_pci",10000,{renewableEnergyKwh:10000}));close(r.report.scope1.value,.068472);close(r.biogenicCO2T,4.032);assert.equal(r.lines[0].factor.approvedForIssuance,false);});
test("wood requires PCI units, rejects inconsistent pure biomass split",()=>{let x=add(base(),"wood_commercial_pci",1000,{renewableEnergyKwh:500});assert.throws(()=>calculate(x),/PURE_WOOD_RENEWABLE_MISMATCH/);x=add(base(),"wood_industrial_pci",1000);x.activities[0].unit="kg";assert.throws(()=>calculate(x),/UNIT_MISMATCH/);});
test("unknown wood renewable share not replaced by zero",()=>{const r=calculate(add(base(),"wood_commercial_pci",1000));close(r.report.energy.value,1);assert.equal(r.report.energyMix,null);});
test("biogenic CO2 from wood is not added to scope 1 total",()=>{const r=calculate(add(example(),"wood_commercial_pci",10000,{renewableEnergyKwh:10000}));close(r.report.total.value,4.421712);close(r.biogenicCO2T,4.032);close(r.report.energy.value,40);assert.equal(r.saleEligible,false);});
function processExample(){const x=example();x.sources.processes="known";x.processEmissions=[{id:"p1",process:"Réaction fictive",grossTCO2e:2.5,method:"Mesure documentée",gwpBasis:"AR6 100 ans",evidence:"TEST-PROCESS",confirmedBoundary:true}];return x;}
test("documented process total contributes once to Scope 1 and not energy",()=>{const r=calculate(processExample());close(r.processTCO2e,2.5);close(r.report.scope1.value,6.118);close(r.report.scope2.value,.4728);close(r.report.total.value,6.5908);close(r.report.energy.value,30);close(r.biogenicCO2T,0);assert.ok(r.warnings.includes("DECLARED_PROCESS_TOTALS_UNVERIFIED_GWP_REVIEW_REQUIRED"));assert.equal(r.saleEligible,false);});
test("known process without record leaves Scope 1 and total unavailable",()=>{const x=processExample();x.processEmissions=[];const r=calculate(x);assert.equal(r.report.scope1.value,null);assert.equal(r.report.total.value,null);close(r.report.energy.value,30);});
test("process source conflict and duplicate evidence rejected",()=>{let x=processExample();x.sources.processes="not_applicable";assert.throws(()=>calculate(x),/PROCESS_SOURCE_CONFLICT/);x=processExample();x.processEmissions.push({...x.processEmissions[0],id:"p2"});assert.throws(()=>calculate(x),/DUPLICATE_PROCESS_EVIDENCE/);});
test("process requires nonnegative gross emissions, reference method and boundary confirmation",()=>{for(const patch of [{grossTCO2e:-1},{method:""},{gwpBasis:""},{evidence:""},{confirmedBoundary:false},{factor:0}]){const x=processExample();Object.assign(x.processEmissions[0],patch);assert.throws(()=>calculate(x));}});
test("duplicate IDs rejected across energy and process categories",()=>{const x=processExample();x.processEmissions[0].id=x.activities[0].id;assert.throws(()=>calculate(x),/DUPLICATE_ACTIVITY/);});
test("process explicit zero is distinct from missing data",()=>{const x=processExample();x.processEmissions[0].grossTCO2e=0;const r=calculate(x);close(r.report.total.value,4.0908);assert.equal(r.saleEligible,false);});
test("process CSV includes declared amount without private source labels",()=>{const r=calculate(processExample());const csv=load("export.ts").simulationCsv(r);assert.match(csv,/detail_procede;2023;processes;1;;tCO2e;;2\.5;/);assert.ok(!csv.includes("TEST-PROCESS"));assert.ok(!csv.includes("Réaction fictive"));});
const {createAssessmentSchema}=load("schema.ts"),{reportingYears,reportingToday,reportingPeriod,REVIEW_GEOGRAPHY}=load("period.ts"),{selectReviewFactor}=load("factors.ts");
function dateCase(year,start,end){return {...example(),year,start,end,geography:REVIEW_GEOGRAPHY};}
test("2027 and 2028 periods accepted when actually elapsed",()=>{const s=createAssessmentSchema(()=>new Date("2028-04-15T10:00:00Z"));assert.equal(s.parse(dateCase(2027,"2027-01-01","2027-12-31")).year,2027);assert.equal(s.parse(dateCase(2028,"2028-01-01","2028-04-15")).year,2028);assert.throws(()=>s.parse(dateCase(2028,"2028-01-01","2028-04-16")),/FUTURE_PERIOD_NOT_ALLOWED/);assert.throws(()=>s.parse(dateCase(2029,"2029-01-01","2029-01-01")),/FUTURE_PERIOD_NOT_ALLOWED/);});
test("Paris civil date at UTC year boundary and DST transition",()=>{const t=new Date("2026-12-31T23:30:00Z");assert.equal(reportingToday(t),"2027-01-01");assert.equal(reportingYears(t)[0],2027);assert.equal(reportingPeriod(2027,t).end,"2027-01-01");assert.equal(reportingToday(new Date("2027-07-01T22:30:00Z")),"2027-07-02");});
test("leap day valid only in leap year; malformed and reversed dates rejected",()=>{const s=createAssessmentSchema(()=>new Date("2029-01-01T00:00:00Z"));s.parse(dateCase(2028,"2028-02-29","2028-02-29"));for(const [y,a,b] of [[2027,"2027-02-29","2027-03-01"],[2028,"2028-04-31","2028-05-01"],[2028,"2028-12-31","2028-01-01"],[2028,"2027-07-01","2028-06-30"]])assert.throws(()=>s.parse(dateCase(y,a,b)),/INVALID_PERIOD/);});
test("calendar defaults choose actual year end, never future period",()=>{const t=new Date("2031-02-04T10:00:00Z");assert.equal(reportingYears(t)[0],2031);assert.equal(reportingYears(t).at(-1),2023);assert.equal(reportingPeriod(2031,t).end,"2031-02-04");assert.equal(reportingPeriod(2030,t).end,"2030-12-31");});
test("noncontinental and foreign factor lookups fail closed",()=>{for(const g of ["FR-CORSE","FR-GUADELOUPE","DE"]){assert.throws(()=>selectReviewFactor("electricity",2024,g),/UNSUPPORTED_GEOGRAPHY/);const x=dateCase(2024,"2024-01-01","2024-12-31");x.geography=g;assert.throws(()=>calculate(x));}});
test("continental factor metadata explicit and missing year remains demonstration",()=>{const f=selectReviewFactor("electricity",2027,REVIEW_GEOGRAPHY);assert.equal(f.geography,REVIEW_GEOGRAPHY);assert.equal(f.year,2023);assert.equal(f.selection,"historical_demo_only");assert.equal(f.approvedForIssuance,false);const r=calculate(dateCase(2024,"2024-01-01","2024-12-31"));assert.equal(r.lines[0].factor.geography,REVIEW_GEOGRAPHY);assert.ok(!r.warnings.includes("LEGACY_GEOGRAPHY_NOT_EXPLICITLY_CONFIRMED"));assert.ok(calculate(example()).warnings.includes("LEGACY_GEOGRAPHY_NOT_EXPLICITLY_CONFIRMED"));});
const {evaluateLaunch,LAUNCH_SOURCE_CANDIDATES}=load("eligibility.ts");
const launchExample=()=>({...example(),geography:REVIEW_GEOGRAPHY});
test("ordinary documented company is a launch candidate but cannot purchase",()=>{const e=evaluateLaunch(calculate(launchExample()));assert.equal(e.dataStatus,"launch_candidate");assert.equal(e.dataBlockers.length,0);assert.equal(e.canPurchase,false);assert.ok(e.releaseBlockers.includes("FACTORS_NOT_APPROVED"));assert.ok(e.releaseBlockers.includes("SERVER_ISSUANCE_DISABLED"));assert.ok(e.releaseBlockers.includes("COMPARATIVE_REVIEW_PENDING"));});
test("missing optional renewable split does not block candidate data",()=>{const x=launchExample();delete x.activities[0].renewableEnergyKwh;const e=evaluateLaunch(calculate(x));assert.equal(e.dataStatus,"launch_candidate");assert.equal(e.renewableSplitAvailable,false);assert.equal(e.canPurchase,false);});
test("unknown sources and exclusions prevent candidate status",()=>{const x=launchExample();x.sources.refrigerants="unknown";assert.ok(evaluateLaunch(calculate(x)).dataBlockers.includes("MISSING_REQUIRED_TOTAL"));x.sources.refrigerants="not_applicable";x.exclusions="Autre source";const e=evaluateLaunch(calculate(x));assert.ok(e.dataBlockers.includes("DECLARED_EXCLUSIONS"));assert.equal(e.canPurchase,false);});
test("partial period and unconfirmed geography prevent candidate status",()=>{const x=launchExample();x.end="2023-10-31";delete x.geography;const e=evaluateLaunch(calculate(x));assert.ok(e.dataBlockers.includes("PERIOD_NOT_FULL_CALENDAR_YEAR"));assert.ok(e.dataBlockers.includes("GEOGRAPHY_UNCONFIRMED"));});
test("empty inventory distinct from explicit documented zero",()=>{const x={...base(),geography:REVIEW_GEOGRAPHY};assert.ok(evaluateLaunch(calculate(x)).dataBlockers.includes("NO_DOCUMENTED_ACTIVITY"));const e=evaluateLaunch(calculate(add(x,"electricity",0)));assert.equal(e.dataStatus,"launch_candidate");assert.equal(e.canPurchase,false);});
test("estimates remain in simulation but not documented candidate",()=>{const x=launchExample();x.activities[0].quality="estimate";delete x.activities[0].renewableEnergyKwh;const r=calculate(x);assert.ok(r.report.total.value>0);assert.ok(evaluateLaunch(r).dataBlockers.includes("ACTIVITY_NOT_DOCUMENTED"));});
test("complex sources retained in simulation but not candidate scope",()=>{for(const x of [thermalExample(),processExample(),add(launchExample(),"wood_commercial_pci",1000),add(launchExample(),"solar_pv_owned",5000,{generatedKwh:8000,exportedKwh:3000})]){x.geography=REVIEW_GEOGRAPHY;const e=evaluateLaunch(calculate(x));assert.ok(e.dataBlockers.includes("SOURCE_OUTSIDE_LAUNCH_SCOPE"));assert.equal(e.canPurchase,false);}});
test("2025 and 2026 have distinct release blockers and neither can be purchased",()=>{
 for(const [year,end,blocker,other] of [
  [2025,"2025-12-31","RTE_2025_METHOD_REVIEW_REQUIRED","HISTORICAL_ELECTRICITY_PROXY"],
  [2026,"2026-10-31","HISTORICAL_ELECTRICITY_PROXY","RTE_2025_METHOD_REVIEW_REQUIRED"]
 ]){
  const x={...launchExample(),year,start:`${year}-01-01`,end};
  const e=evaluateLaunch(calculate(x));
  assert.ok(e.releaseBlockers.includes(blocker));
  assert.ok(!e.releaseBlockers.includes(other));
  assert.equal(e.canPurchase,false);
 }
});
test("archived v23.12 road fuels are explicitly blocked for commercial issuance",()=>{
 for(const [kind,energyKwh,id] of [["diesel_b7",1000,"25775"],["petrol_e10",900,"13988"]]){
  const x={...base(),geography:REVIEW_GEOGRAPHY,year:2025,start:"2025-01-01",end:"2025-12-31"};
  // Synthetic meter values for 100 L. Reject incomplete inputs first,
  // then reach the actual eligibility check with a documented quantity.
  assert.throws(()=>calculate(add({...x,activities:[],sources:{...x.sources}},kind,100)),/FUEL_ENERGY_REQUIRED/);
  const result=calculate(add(x,kind,100,{energyKwh}));
  const e=evaluateLaunch(result);
  assert.equal(result.lines.length,1);
  assert.equal(result.lines[0].factor.id,id);
  assert.equal(e.dataBlockers.length,0);
  assert.ok(e.releaseBlockers.includes("ARCHIVED_ROAD_FUEL_FACTOR"));
  assert.equal(e.canPurchase,false);
 }
});
test("historical heating oil remains excluded from sale on a complete 2025 file",()=>{
 const x={...base(),geography:REVIEW_GEOGRAPHY,year:2025,start:"2025-01-01",end:"2025-12-31"};
 const result=calculate(add(x,"fuel_oil_pci",1000));
 assert.equal(result.lines[0].factor.id,"14085");
 assert.equal(result.lines[0].factor.selection,"historical_demo_only");
 assert.ok(evaluateLaunch(result).releaseBlockers.includes("FACTORS_NOT_APPROVED"));
 assert.equal(evaluateLaunch(result).canPurchase,false);
});
test("gas validity expiry is explicit and historical simulations are retained",()=>{
 for(const kind of ["gas_pcs","gas_pci"]){
  for(const year of [2024,2025]){
   const x={...base(),geography:REVIEW_GEOGRAPHY,year,start:year+"-01-01",end:year+"-12-31"};
   const result=calculate(add(x,kind,100));
   const e=evaluateLaunch(result);
   assert.equal(e.releaseBlockers.includes("GAS_FACTOR_VALIDITY_EXPIRED"),year===2025);
   assert.equal(e.canPurchase,false);
  }
 }
});
test("launch scope contains only explicitly selected ordinary candidate kinds",()=>{assert.equal(LAUNCH_SOURCE_CANDIDATES.join(","),"electricity,gas_pcs,gas_pci,diesel_b7,petrol_e10,fuel_oil_pci");});
const {recalculateOnServer,prepareDeclarationOrder,MAX_ASSESSMENT_BYTES}=load("server-calculation.ts");
test("server recalculates raw activity without trusting browser totals",()=>{const r=recalculateOnServer(JSON.stringify(launchExample()));close(r.calculation.report.total.value,4.0908);assert.equal(r.eligibility.canPurchase,false);assert.equal(r.calculation.saleEligible,false);});
test("server rejects forged top-level totals, approval and eligibility",()=>{for(const key of ["totalCO2e","report","saleEligible","methodology","eligibility","factorVersion","canPurchase","price"]){const x=launchExample();x[key]=true;assert.throws(()=>recalculateOnServer(JSON.stringify(x)),/INVALID_ASSESSMENT/);}});
test("server rejects nested factor substitution and fabricated emissions",()=>{for(const key of ["factor","kgCO2e","approvedForIssuance","scope","value"]){const x=launchExample();x.activities[0][key]=0;assert.throws(()=>recalculateOnServer(JSON.stringify(x)),/INVALID_ASSESSMENT/);}});
test("server rejects missing geography even though old fixtures simulate",()=>{assert.throws(()=>recalculateOnServer(JSON.stringify(example())),/GEOGRAPHY_REQUIRED/);});
test("server refuses malformed nonobject and oversized UTF8 request bodies",()=>{for(const raw of ["","{","null","[]","123",undefined])assert.throws(()=>recalculateOnServer(raw),/INVALID_BODY|INVALID_ASSESSMENT/);assert.throws(()=>recalculateOnServer("é".repeat(MAX_ASSESSMENT_BYTES/2+1)),/BODY_TOO_LARGE/);});
test("server sanitizes validation errors and rejects contradictory declarations",()=>{const x=launchExample();x.sources.gas="not_applicable";x.company="PRIVATE-FIXTURE";assert.throws(()=>recalculateOnServer(JSON.stringify(x)),e=>e.message==="INVALID_ASSESSMENT"&&!e.message.includes("PRIVATE-FIXTURE"));});
test("order preparation always fails closed, including compatible data and zero",()=>{for(const x of [launchExample(),add({...base(),geography:REVIEW_GEOGRAPHY},"electricity",0)])assert.throws(()=>prepareDeclarationOrder(JSON.stringify(x)),/ISSUANCE_DISABLED/);});
test("server independently recalculates changed consumption and preserves incomplete coverage",()=>{const x=launchExample();x.activities[0].quantity=24000;const r=recalculateOnServer(JSON.stringify(x));close(r.calculation.report.scope2.value,.9456);x.sources.refrigerants="unknown";const p=recalculateOnServer(JSON.stringify(x));assert.equal(p.calculation.report.total.value,null);assert.ok(p.eligibility.dataBlockers.includes("MISSING_REQUIRED_TOTAL"));});
const {createReviewSnapshot,readReviewSnapshot,replayReviewArithmetic,MAX_SNAPSHOT_BYTES}=load("snapshot.ts");
test("snapshot freezes assessment, factors, policy and results from server only",()=>{const {body,sha256}=createReviewSnapshot(JSON.stringify(launchExample()));const s=readReviewSnapshot(body,sha256);assert.equal(s.format,"CS-B3-REVIEW-SNAPSHOT-1");assert.equal(s.purpose,"review_only");assert.equal(s.record.calculation.lines[0].factor.value,.0394);assert.equal(s.record.calculation.lines[0].factor.id,"43273");assert.equal(s.record.calculation.methodology,"CS-ENERGY-1.9.0-REVIEW");assert.equal(s.record.eligibility.canPurchase,false);close(s.record.calculation.report.total.value,4.0908);assert.ok(Date.parse(s.calculatedAt)>0);});
test("archived arithmetic unaffected by a changed current factor registry",()=>{const snapshot=createReviewSnapshot(JSON.stringify(launchExample()));const old=FACTORS.electricity.value;try{FACTORS.electricity.value=.99;const newResult=calculate(launchExample());close(newResult.report.scope2.value,11.88);const r=replayReviewArithmetic(snapshot.body,snapshot.sha256);close(r.replay.scope2LocationT,.4728);close(r.replay.totalT,4.0908);close(r.replay.energyMwh,30);}finally{FACTORS.electricity.value=old;}});
test("snapshot rejects altered amount, identity, factor and eligibility with trusted hash",()=>{const {body,sha256}=createReviewSnapshot(JSON.stringify(launchExample()));for(const [a,b] of [["4.0908","0.0908"],["Entreprise fictive","Autre entreprise"],["0.0394","0.9999"],['"canPurchase":false','"canPurchase":true']]){assert.ok(body.includes(a));assert.throws(()=>readReviewSnapshot(body.replace(a,b),sha256),/SNAPSHOT_INTEGRITY_FAILURE/);}});
test("snapshot refuses malformed digest, oversized body and client-supplied result",()=>{const s=createReviewSnapshot(JSON.stringify(launchExample()));assert.throws(()=>readReviewSnapshot(s.body,"bad"),/INVALID_SNAPSHOT/);assert.throws(()=>readReviewSnapshot("x".repeat(MAX_SNAPSHOT_BYTES+1),s.sha256),/INVALID_SNAPSHOT/);const x=launchExample();x.report={total:0};assert.throws(()=>createReviewSnapshot(JSON.stringify(x)),/INVALID_ASSESSMENT/);});
test("snapshot preserves partial metrics without converting unknown to zero",()=>{const x=launchExample();x.sources.refrigerants="unknown";const s=createReviewSnapshot(JSON.stringify(x));const r=replayReviewArithmetic(s.body,s.sha256);assert.equal(r.report.scope1.value,null);assert.equal(r.report.total.value,null);close(r.replay.totalT,4.0908);});
test("snapshot replay covers declared process and thermal and biogenic energy",()=>{const x=thermalExample();x.geography=REVIEW_GEOGRAPHY;x.sources.processes="known";x.processEmissions=processExample().processEmissions;add(x,"wood_commercial_pci",10000,{renewableEnergyKwh:10000});const s=createReviewSnapshot(JSON.stringify(x));const r=replayReviewArithmetic(s.body,s.sha256);close(r.replay.scope1T,6.448912);close(r.replay.biogenicCO2T,4.032);close(r.replay.energyMwh,45);assert.equal(r.report.scope2.value,null);});
test("snapshot rejects unknown format even with matching digest",()=>{const s=createReviewSnapshot(JSON.stringify(launchExample()));const body=s.body.replace("CS-B3-REVIEW-SNAPSHOT-1","CS-B3-REVIEW-SNAPSHOT-999");const digest=require("node:crypto").createHash("sha256").update(body).digest("hex");assert.throws(()=>readReviewSnapshot(body,digest),/UNSUPPORTED_SNAPSHOT/);});
test("local simulation can omit SIREN and declarant without weakening server boundary",()=>{const x=launchExample();x.identifier="";x.declarant="";assert.throws(()=>calculate(x),/ISSUANCE_IDENTITY_REQUIRED/);x.simulationOnly=true;close(calculate(x).report.total.value,4.0908);assert.throws(()=>recalculateOnServer(JSON.stringify(x)),/INVALID_ASSESSMENT/);assert.throws(()=>createReviewSnapshot(JSON.stringify(x)),/INVALID_ASSESSMENT/);});
test("simulation marker cannot authorize server orders even with identity populated",()=>{const x=launchExample();x.simulationOnly=true;assert.throws(()=>prepareDeclarationOrder(JSON.stringify(x)),/INVALID_ASSESSMENT/);});
console.log("RESULT "+count+" study assertions passed; actual engine and CSV report contract, NOT production acceptance.");
