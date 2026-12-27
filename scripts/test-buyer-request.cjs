// Run from the repository root with Node 22. Synthetic, offline, no customer text.
const assert = require("node:assert/strict");
const { test } = require("node:test");
const fs = require("node:fs");
const vm = require("node:vm");
const ts = require("typescript");

const source = fs.readFileSync("src/lib/request-analysis/review-fr.ts", "utf8");
const { outputText } = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
});
// Do not provide access to network, DOM, storage, other modules or customer records.
const rule = {};
vm.runInNewContext(outputText, { exports: rule });
const { reviewRequest, reviewAnswers, topicIds, REQUEST_LIMIT } = rule;
const sufficient = "Une estimation CO₂e indicative suffit.";

function check(text, ...expected) {
  const review = reviewRequest(text);
  assert.equal(review.status, expected.length ? "outside" : "clarify");
  assert.deepEqual(Array.from(review.findings, row => row.topic), expected);
  for (const { topic, quote } of review.findings) {
    assert.ok(quote && text.includes(quote));
    assert.ok(rule.topics[topic].reason);
    assert.ok(review.question.includes(rule.topics[topic].question));
  }
  assert.ok(review.question.endsWith("?"));
  assert.doesNotMatch(JSON.stringify(review), /https?:|@|89 €|commander|acheter|compatible/i);
  return review;
}

test("reference 1 — requested scope 3 overrides an indicative format", () => {
  const r = check("Merci de transmettre impérativement vos émissions des scopes 1, 2 et 3 pour 2025. Une estimation CO₂e indicative suffit.", "scope3");
  assert.equal(r.findings[0].quote, "scopes 1, 2 et 3");
});
test("reference 2 — location of consumption outside mainland France", () => {
  const r = check("Pour notre revue fournisseur, une estimation CO₂e indicative suffit. Elle doit porter sur notre usine de Berlin en Allemagne, pour l’exercice 2025.", "site");
  assert.equal(r.findings[0].quote, "usine de Berlin");
});
test("reference 3 — footprint per unit", () => {
  const r = check("Pour chaque produit livré, fournissez une empreinte par unité en kg CO₂e. Une estimation CO₂e indicative suffit.", "product");
  assert.equal(r.findings[0].quote, "empreinte par unité");
});
test("reference 4 — incomplete brief prompts a question", () => {
  const r = check("Merci de nous retourner votre bilan carbone pour notre dossier d’achat.");
  assert.match(r.question, /sites de consommation.*exercice/);
});

for (const [topic, samples] of Object.entries({
  scope3: ["SCOPE3", "scopes 1/2/3", "S1 + S2 + S3", "scopes 1 à 3", "ScOpe ₃", "scopes 1, 2 & 3",
    "scopes 1, 2, et 3", "Le scope 3 n’est pas facultatif", "Scope 3 requis"],
  site: ["établissement en Corse", "site situé à Bruxelles", "usine en Guadeloupe",
    "consommations à l’étranger", "sites hors de France continentale", "atelier à Berlin"],
  product: ["PCF", "ACV", "Empreinte carbone du produit", "kgCO₂e/pièce", "émissions par article",
    "analyse du cycle de vie", "empreinte par unité"],
  assurance: ["vérification externe exigée", "audit indépendant", "BEGES réglementaire", "certification officielle"],
})) {
  for (const sample of samples) test("still signals " + sample, () => {
    check(sample + ". " + sufficient, topic);
    check(sufficient + " " + sample + ".", topic);
  });
}

for (const text of [
  "Sans scope 3", "Scope 3 non demandé", "Le scope 3 n’est pas requis", "Scope 3 facultatif",
  "Scope 3 exclu", "Hors scope 3", "Le scope 3 est-il nécessaire ?", "Pas d’audit", "ACV non exigée",
  "Aucune vérification externe n’est requise.", "Sans empreinte par produit", "Pas de site à Berlin",
  "Le client est à Berlin, l’usine est en France continentale.",
  "Vos scopes 1 et 2 en tCO₂e pour 2025.", "Site à Lima, exercice 2025.", "Scope 30, S34", sufficient,
]) test("clarify rather than approve or presume a requirement — " + text, () => check(text));

test("each requirement is assessed independently, including repeated mentions", () => {
  const r = check("Sans scope 3 pour 2024. En 2025, S3 obligatoire, rapport par produit et audit de notre site en Allemagne. " + sufficient,
    "scope3", "site", "product", "assurance");
  assert.equal(r.findings[0].quote, "S3");
  check("Le scope 3 est obligatoire. Notre courrier précédent disait « sans scope 3 ».", "scope3");
  check("Pas de scope 3, mais une vérification par un tiers est exigée.", "assurance");
});
test("original excerpt and hints do not reproduce the rest of the message", () => {
  const r = check("📄 Société EXEMPLE-PRIVE contact@example.invalid — Site en France continentale. Exercice 2025. SCOPES 1,\n2 et 3. ISO 14064-1 en kWh et tCO₂e. <script>alert(1)</script>", "scope3");
  assert.equal(r.findings[0].quote, "SCOPES 1,\n2 et 3");
  const hints = Array.from(r.hints).flatMap(h => [...h.quotes]);
  for (const word of ["Site", "2025", "France continentale", "ISO 14064-1", "kWh", "tCO₂e"]) assert.ok(hints.includes(word));
  assert.doesNotMatch(JSON.stringify(r), /EXEMPLE-PRIVE|<script>|alert/);
});
test("no silent truncation of a requirement at the end", () => {
  const text = "x".repeat(REQUEST_LIMIT - 8) + " scope 3";
  check(text, "scope3");
  assert.throws(() => reviewRequest(text + " "), /INVALID_REQUEST_LENGTH/);
  assert.throws(() => reviewRequest(" \n\t "), /INVALID_REQUEST_LENGTH/);
});
test("manual and assisted checks give the same reasons and questions", () => {
  for (const topic of topicIds) {
    const r = reviewAnswers({ [topic]: "yes" });
    assert.equal(r.status, "outside");
    assert.equal(r.findings[0].topic, topic);
    assert.equal(r.question, rule.topics[topic].question);
  }
  assert.equal(reviewAnswers({}).status, "clarify");
  const none = Object.fromEntries(topicIds.map(t => [t, "no"]));
  assert.equal(reviewAnswers(none).status, "manual-check");
  assert.equal(reviewAnswers({ ...none, site: "unknown" }).status, "clarify");
  assert.equal(reviewAnswers({ scope3: "yes", site: "yes" }).findings.length, 2);
});
