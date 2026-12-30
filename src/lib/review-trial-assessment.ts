import "server-only";
import { createHash } from "node:crypto";
import { simulationCsv } from "./b3-preview-reporting";
import { recalculateOnServer } from "./carbon/server-calculation";
import { trialPayload, trialSample } from "./review-trial-payload";

const digest = (s: string) => createHash("sha256").update(s, "utf8").digest("hex");

// Authenticate the operator separately. Public fixture digests are NOT credentials.
// No contact data, arbitrary input or signed-off commercial factor is accepted.
export function readTrialAssessment(fields: URLSearchParams): string | null {
  const dossier = fields.get("dossier");
  const csv = fields.get("csv");
  if (fields.get("synthetic") !== "yes" || !dossier || !csv) return null;
  const sample = trialSample(digest(dossier), csv);
  if (!sample) return null;
  const data = JSON.parse(dossier);
  const assessment = JSON.stringify({
    ...data, company: sample.company, identifier: "TEST-ONLY", declarant: "Déclarant fictif",
    boundary: "Périmètre fictif de recette", exclusions: "",
    activities: data.activities.map((line: object, i: number) => ({
      ...line, id: "fixture-" + i, evidence: "Justificatif fictif " + i,
    })),
  });
  const { calculation, eligibility } = recalculateOnServer(assessment);
  if (eligibility.dataStatus !== "launch_candidate" || eligibility.canPurchase !== false ||
      trialPayload(calculation.assessment) !== dossier || digest(simulationCsv(calculation)) !== csv) return null;
  return assessment;
}
