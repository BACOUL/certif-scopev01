const assert = require("node:assert/strict");
const { test } = require("node:test");
const { checkProof, checks, documents } = require("./candidate-proof.cjs");

const sha = "a".repeat(40), other = "b".repeat(40);
const current = {
  revision: sha, buildId: "offline",
  files: Object.fromEntries(documents.map(file => [file, "1".repeat(64)])),
};
const proof = { ...current, passed: [...checks, "test-candidate-dossiers.cjs"] };
const preview = {
  name: "certif-scope-revue-2026", id: "dpl_fixture", target: null,
  readyState: "READY", meta: { githubCommitSha: sha },
};

test("same tested revision in plan, clean build and preview", () => {
  assert.equal(checkProof(proof, current, sha, preview).match, true);
});

for (const [label, change, reason] of [
  ["older preview", { meta: { githubCommitSha: other } }, "PREVIEW_REVISION_MISMATCH"],
  ["different sources", { gitSource: { sha: other } }, "PREVIEW_REVISION_MISMATCH"],
  ["missing revision", { meta: {} }, "PREVIEW_REVISION_MISSING"],
  ["abbreviated SHA", { meta: { githubCommitSha: sha.slice(0, 7) } }, "PREVIEW_REVISION_MISSING"],
  ["production", { target: "production" }, "NOT_ISOLATED_PREVIEW"],
  ["unknown target", { target: undefined }, "NOT_ISOLATED_PREVIEW"],
  ["another project", { name: "other" }, "NOT_ISOLATED_PREVIEW"],
  ["pending", { readyState: "BUILDING" }, "PREVIEW_NOT_READY"],
]) {
  test(label, () => assert.throws(() => checkProof(proof, current, sha, { ...preview, ...change }),
    { message: reason }));
}

test("unplanned commit", () => assert.throws(() => checkProof(proof, current, other, preview),
  /LOCAL_REVISION_MISMATCH/));
test("replaced build", () => assert.throws(() =>
  checkProof(proof, { ...current, buildId: "new" }, sha, preview), /BUILD_CHANGED/));
test("test omitted", () => assert.throws(() =>
  checkProof({ ...proof, passed: checks }, current, sha, preview), /TESTS_INCOMPLETE/));
test("documents replaced after test", () => {
  for (const name of documents) assert.throws(() => checkProof(proof, {
    ...current, files: { ...current.files, [name]: "2".repeat(64) },
  }, sha, preview), /DOCUMENT_CHANGED/);
});
