// Local, read-only release comparison. See docs/refonte/CONTROLE_REVISION.md.
const fs = require("node:fs");
const path = require("node:path");
const { execFileSync } = require("node:child_process");
const { createHash } = require("node:crypto");

const directory = ".next/candidate-proof";
const record = path.join(directory, "proof.json");
const documents = ["Specimen-2023.csv", "Specimen-2023.pdf", "Specimen-2025.csv", "Specimen-2025.pdf"];
const checks = [
  "test-candidate-proof.cjs", "test-v2-order-snapshot.cjs", "test-checkout-return.cjs",
  "test-checkout-return-browser.cjs", "verify-legacy-preservation.cjs",
  "test-buyer-request.cjs", "test-buyer-request-browser.cjs",
  "test-electricity.cjs", "test-combustion.cjs", "b03-b3-coverage-study.cjs",
];
const fullSha = value => typeof value === "string" && /^[a-f0-9]{40}$/.test(value);
const requireThat = (ok, code) => { if (!ok) throw Error(code); };
const git = (...args) => execFileSync("git", args, { encoding: "utf8" }).trim();

function localRevision() {
  requireThat(!git("status", "--porcelain", "--untracked-files=normal"), "WORKTREE_NOT_CLEAN");
  return git("rev-parse", "--verify", "HEAD");
}

function evidence() {
  const buildId = fs.readFileSync(".next/BUILD_ID", "utf8").trim();
  requireThat(buildId.length > 0, "BUILD_ID_MISSING");
  const files = Object.fromEntries(documents.map(name => [
    name, createHash("sha256").update(fs.readFileSync(path.join(directory, name))).digest("hex"),
  ]));
  return { revision: localRevision(), buildId, files };
}

function checkProof(proof, current, intended, deployment) {
  requireThat(fullSha(intended), "EXPECTED_FULL_COMMIT");
  requireThat(proof?.revision === intended && current?.revision === intended, "LOCAL_REVISION_MISMATCH");
  requireThat(proof.buildId && proof.buildId === current.buildId, "BUILD_CHANGED");
  requireThat(JSON.stringify(proof.passed) === JSON.stringify([...checks, "test-candidate-dossiers.cjs"]),
    "TESTS_INCOMPLETE");
  requireThat(documents.every(name => /^[a-f0-9]{64}$/.test(proof.files?.[name]) &&
    proof.files[name] === current.files?.[name]), "DOCUMENT_CHANGED");

  // Minimal fields from the trusted deployment record, never the entire provider response.
  requireThat(deployment?.name === "certif-scope-revue-2026" &&
    (deployment.target === null || deployment.target === "preview") &&
    /^dpl_[a-zA-Z0-9]+$/.test(deployment.id), "NOT_ISOLATED_PREVIEW");
  requireThat(deployment.readyState === "READY", "PREVIEW_NOT_READY");
  const sources = [deployment.gitSource?.sha, deployment.meta?.githubCommitSha,
    deployment.meta?.gitCommitSha].filter(s => s != null);
  requireThat(sources.length && sources.every(fullSha), "PREVIEW_REVISION_MISSING");
  requireThat(sources.every(sha => sha === intended), "PREVIEW_REVISION_MISMATCH");
  return { revision: intended, buildId: proof.buildId, match: true };
}

async function build() {
  const revision = localRevision();
  requireThat(!process.env.VERCEL && !process.env.VERCEL_ENV &&
    !fs.readdirSync(".").some(f => /^\.env($|\.)/.test(f)), "LOCAL_CLEAN_ENV_REQUIRED");
  const env = { ...process.env, NEXT_TELEMETRY_DISABLED: "1" };
  const options = { stdio: "inherit", env };
  if (fs.existsSync(record)) fs.unlinkSync(record);
  execFileSync("npm", ["run", "build", "--", "--webpack"], options);
  const buildId = fs.readFileSync(".next/BUILD_ID", "utf8").trim();
  for (const test of checks) execFileSync(process.execPath, ["scripts/" + test], options);
  fs.mkdirSync(directory, { recursive: true });
  await require("./test-candidate-dossiers.cjs").run(directory);
  const result = evidence();
  requireThat(result.revision === revision && result.buildId === buildId, "SOURCE_OR_BUILD_CHANGED");
  const proof = { ...result, passed: [...checks, "test-candidate-dossiers.cjs"] };
  fs.writeFileSync(record, JSON.stringify(proof, null, 2) + "\n", { flag: "wx" });
  console.log("LOCAL_TESTS_PASSED", revision, buildId);
}

async function main() {
  const [action, intended] = process.argv.slice(2);
  if (action === "build") return build();
  requireThat(action === "compare", "EXPECTED_BUILD_OR_COMPARE");
  const proof = JSON.parse(fs.readFileSync(record, "utf8"));
  const deployment = JSON.parse(fs.readFileSync(0, "utf8"));
  console.log(JSON.stringify(checkProof(proof, evidence(), intended, deployment)));
}

module.exports = { checkProof, checks, documents };
if (require.main === module) main().catch(error => {
  // Never echo deployment metadata, URLs or credentials on a malformed input.
  console.error(/^[A-Z_]+$/.test(error.message) ? error.message : "CANDIDATE_CHECK_FAILED");
  process.exitCode = 1;
});
