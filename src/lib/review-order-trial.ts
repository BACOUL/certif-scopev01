import "server-only";
import {createHmac,timingSafeEqual} from "node:crypto";
import {readTrialAssessment} from "./review-trial-assessment";
import {CATEGORIES} from "./carbon/factors";
import {REVIEW_GEOGRAPHY} from "./carbon/period";
import {hostedReviewWebhookOrigin,reviewOrderTrialOrigin} from "./review-order-trial-state";
import type {startFictionalReviewCheckout} from "./review-start-checkout";

export function reviewTrialFixture(){
  // No entry from the visitor's diagnostic or personal data is sent anywhere.
  return JSON.stringify({
    company:"Atelier Horizon (exemple fictif)",identifier:"TEST-ONLY",locale:"fr",country:"FR",geography:REVIEW_GEOGRAPHY,
    year:2023,start:"2023-01-01",end:"2023-12-31",boundary:"Site fictif",declarant:"Déclarant fictif",confirmed:true,exclusions:"",
    sources:Object.fromEntries(CATEGORIES.map(k=>[k,k==="electricity"||k==="gas"?"known":"not_applicable"])),
    activities:[
      {id:"electricity",kind:"electricity",quantity:12000,unit:"kWh",renewableEnergyKwh:8000,quality:"invoice",evidence:"RELEVE FICTIF E"},
      {id:"gas",kind:"gas_pci",quantity:18000,unit:"kWh PCI",renewableEnergyKwh:0,quality:"invoice",evidence:"RELEVE FICTIF G"},
    ],
  });
}
function response(status:number,text:string){
  return new Response(text,{status,headers:{
    "Content-Type":"text/plain; charset=utf-8","Cache-Control":"no-store","X-Robots-Tag":"noindex, nofollow, noarchive",
    "Referrer-Policy":"no-referrer",
  }});
}
const keyFormat=/^[a-f0-9]{64}$/;
type TrialContext = {orderId:string;origin:string};
export function createReviewTrialOperation(action:(input:TrialContext)=>Promise<Response>,env:NodeJS.ProcessEnv=process.env){
  return guardedTrial(action,env,"operation");
}

// Only the separate questionnaire action may receive the three extra fields.
// Every other POST keeps its code-only contract and 256-byte cap.
function guardedTrial(action:(input:TrialContext,fields:URLSearchParams)=>Promise<Response>,env:NodeJS.ProcessEnv,kind:"operation"|"questionnaire"|"fixed"){
  const questionnaire=kind==="questionnaire";
  const maxBytes=questionnaire?4096:256;
  return async(request:Request)=>{
    const origin=reviewOrderTrialOrigin(env);
    const secret=env.CS_REVIEW_ORDER_TRIAL_CODE;
    if(!origin||!secret||!keyFormat.test(secret)||!hostedReviewWebhookOrigin(env)||!env.STRIPE_REVIEW_WEBHOOK_SECRET)return response(404,"Essai non disponible.");
    // A second isolated operator may run the other sample in the same deployment.
    // The historical fixed-fixture entry point keeps its original single code.
    const second=kind==="fixed"?undefined:env.CS_REVIEW_ORDER_TRIAL_SECOND_CODE;
    if(second!==undefined&&(!keyFormat.test(second)||second===secret))return response(404,"Essai non disponible.");
    if(request.method!=="POST"||request.headers.get("origin")!==origin||new URL(request.url).origin!==origin)return response(403,"Accès refusé.");
    if(!/^application\/x-www-form-urlencoded(?:\s*;|$)/i.test(request.headers.get("content-type")??""))return response(415,"Format non reconnu.");
    const size=request.headers.get("content-length");
    if(!size||!/^\d{1,4}$/.test(size)||Number(size)>maxBytes)return response(413,"Formulaire trop long.");
    const reader=request.body?.getReader();
    if(!reader)return response(400,"Formulaire absent.");
    const decoder=new TextDecoder();
    let body="",length=0;
    try{
      for(;;){
        const {done,value}=await reader.read();
        if(done)break;
        length+=value.byteLength;
        if(length>maxBytes){await reader.cancel();return response(413,"Formulaire trop long.");}
        body+=decoder.decode(value,{stream:true});
      }
      body+=decoder.decode();
    }catch{return response(400,"Formulaire illisible.");}
    finally{reader.releaseLock();}
    if(length!==Number(size))return response(400,"Formulaire invalide.");
    const fields=new URLSearchParams(body);
    const code=fields.get("code");
    if(fields.getAll("code").length!==1||!code||!keyFormat.test(code))return response(403,"Code d’essai incorrect.");
    const provided=Buffer.from(code,"hex");
    const primaryMatch=timingSafeEqual(provided,Buffer.from(secret,"hex"));
    const secondMatch=!!second&&timingSafeEqual(provided,Buffer.from(second,"hex"));
    if(!primaryMatch&&!secondMatch)return response(403,"Code d’essai incorrect.");
    fields.delete("code");
    if(questionnaire){
      if(fields.size!==3||!["dossier","csv","synthetic"].every(k=>fields.has(k)))return response(400,"Dossier de test incomplet.");
    }else if(fields.size!==0)return response(403,"Champs inattendus.");
    // One immutable test order per operator code, including on double click.
    const trustedOrderId=createHmac("sha256",code).update("certif-scope:hosted-checkout-fixture:v1").digest("hex").slice(0,48);
    try{return await action({orderId:trustedOrderId,origin},fields);}
    catch{return response(503,"La commande de test n’est pas disponible pour l’instant. Aucun débit réel n’est possible.");}
  };
}

type Start = (input:Parameters<typeof startFictionalReviewCheckout>[2])=>ReturnType<typeof startFictionalReviewCheckout>;
export function createReviewTrialHandler(start:Start,env:NodeJS.ProcessEnv=process.env){
  return checkoutHandler(start,env,false);
}
export function createQuestionnaireTrialHandler(start:Start,env:NodeJS.ProcessEnv=process.env){
  return checkoutHandler(start,env,true);
}
function checkoutHandler(start:Start,env:NodeJS.ProcessEnv,questionnaire:boolean){
  return guardedTrial(async({orderId,origin},fields)=>{
    const priceId=env.STRIPE_PRICE_ID;
    if(!priceId)throw Error("TEST_PRICE_REQUIRED");
    const rawAssessment=questionnaire?readTrialAssessment(fields):reviewTrialFixture();
    if(!rawAssessment)return response(422,"Dossier fictif ou CSV non conforme. Retournez au diagnostic pour vérifier les valeurs.");
    let order;
    try{order=await start({rawAssessment,trustedOrderId:orderId,priceId,reviewOrigin:origin});}
    catch(error){
      if(typeof error==="object" && error!==null && "message" in error && error.message==="SNAPSHOT_CONFLICT")
        return response(409,"Ce code correspond déjà à un autre dossier. La commande initiale est conservée.");
      throw error;
    }
    const url=new URL(order.url);
    // Stripe's hosted sandbox currently returns /g/pay; /c/pay remains valid.
    // Match the exact session already bound to this order, not just a prefix.
    if(url.origin!=="https://checkout.stripe.com"||url.username||url.password||
       !/^cs_test_[A-Za-z0-9_]+$/.test(order.sessionId)||
       !["/c/pay/","/g/pay/"].some(prefix=>url.pathname===prefix+order.sessionId))throw Error("INVALID_TEST_DESTINATION");
    return new Response(null,{status:303,headers:{Location:url.href,"Cache-Control":"no-store","Referrer-Policy":"no-referrer"}});
  },env,questionnaire?"questionnaire":"fixed");
}
