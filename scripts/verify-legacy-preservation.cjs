// Review gate: compare the actual historical handlers to the original branch
// blobs. No access to live credits or environment secrets.
const assert=require("node:assert/strict"),fs=require("node:fs"),crypto=require("node:crypto");
const expected={
 "src/app/api/stripe/webhook/route.ts":"4c938e6652bda7b3b545ec47918687b4cc488164",
 "src/app/api/key/consume/route.ts":"6e8e903b00bd4efc0d6a1f14306e3bf2ddfe9727",
 "src/app/api/redeem-key/route.ts":"cb81a05120b536d68fff8e5e6f0157766bd2f759",
 "src/lib/key-download.ts":"1fb2c5ffe38217598c7b68b7dae4b09acfe956b8",
 "src/app/api/attestation/issue/route.ts":"460a68dc7b2bcc59707b4a00409a859548b07ea6",
 "src/app/api/attestation/eu/route.ts":"4317c9981a12a46351cb86c6397f2225160b8ef5",
};
for(const [path,sha] of Object.entries(expected)){
 let body=fs.readFileSync(path);
 // Check the precise approved dispatch guards, then reconstruct the original
 // byte-for-byte; never replace the baseline hashes with candidate hashes.
 if(path==="src/app/api/redeem-key/route.ts"){
  const guard="    const payload = await req.json();\n    // Never consume an old credit for an unapproved versioned B3 order.\n    if (payload && Object.prototype.hasOwnProperty.call(payload, \"productVersion\")) {\n      return NextResponse.json(\n        { error: payload.productVersion === \"b3-v2\" ? \"ISSUANCE_DISABLED\" : \"UNSUPPORTED_PRODUCT_VERSION\" },\n        { status: payload.productVersion === \"b3-v2\" ? 503 : 400 },\n      );\n    }\n";
  let source=body.toString("utf8");
  assert.ok(source.includes("  try {\n"+guard),"B3 credit guard missing or misplaced");
  source=source.replace(guard,"").replace("    const KEY_SECRET = getEnv(\"KEY_SECRET\");\n\n","    const KEY_SECRET = getEnv(\"KEY_SECRET\");\n\n    const payload = await req.json();\n");
  body=Buffer.from(source);
 }
 if(path==="src/app/api/stripe/webhook/route.ts"){
  const guard="  // A signed B3 event must not fall through to legacy fulfillment or\n  // be marked processed before the new PDF delivery is enabled.\n  if (metadata.product === \"certif-scope-v2\") {\n    return NextResponse.json({ error: \"ISSUANCE_DISABLED\" }, { status: 503 });\n  }\n";
  const dispatchImport="import { hostedReviewLegacyTarget } from \"@/lib/review-order-trial-state\";\n";
  const dispatchWrapper="// REVIEW_ONLY_LOCK: the candidate cannot execute historical fulfillment.\n// Preserve the old handler for release integration, but route only the\n// strictly isolated sandbox event to the signed webhook implementation.\nexport async function POST(req: Request) {\n  if(hostedReviewLegacyTarget(\"/api/stripe/webhook\",req.method,req.headers.get(\"content-type\"))){\n    const { POST: confirm } = await import(\"../../../fr/commande-test/confirmation/route\");\n    return confirm(req);\n  }\n  return NextResponse.json({error:\"ISSUANCE_DISABLED\"},{status:403,headers:{\"Cache-Control\":\"no-store\"}});\n}\n\n";
  let source=body.toString("utf8");
  assert.ok(source.includes(dispatchImport),"independent sandbox dispatch import missing");
  assert.ok(source.includes(dispatchWrapper+"async function legacyPOST(req: Request) {"),"independent webhook guard missing or misplaced");
  source=source.replace(dispatchImport,"").replace(dispatchWrapper+"async function legacyPOST(req: Request) {","export async function POST(req: Request) {");
  assert.ok(source.includes("  const metadata = session.metadata || {};\n"+guard),"B3 webhook guard missing or misplaced");
  body=Buffer.from(source.replace(guard,""));
 }
 const digest=crypto.createHash("sha1").update("blob "+body.length+"\0").update(body).digest("hex");
 assert.equal(digest,sha,"Historical handler altered: "+path);
}
console.log("PASS historical handler bodies preserved after removing exact reviewed B3 dispatch guards; no production data accessed.");
