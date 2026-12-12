import type { Calculation } from "./calculate";
import { renderDeclarationReportHtml } from "./declaration-report-template";

// Compatibility adapter for the historical research tests. No separate layout.
export function renderCompactDeclarationSpecimen(calculation:Calculation,logo:string,qrDataUrl?:string):string {
 return renderDeclarationReportHtml(calculation,logo,{
  kind:"specimen",reference:"SPECIMEN-2023-0001",issuedDate:"2024-01-15",qrDataUrl
 });
}
