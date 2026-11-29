// Verify that the static images published by Vercel come from the same
// reviewed PDF and current source. No network or credentials.
const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");
const assert = require("node:assert/strict");
const root = path.resolve(__dirname, "..");
const out = path.join(root, "public", "specimens");
const names = ["bilan-carbone-fr.pdf","bilan-carbone-fr-page-1.png","bilan-carbone-fr-page-2.png"];
const digest = data => crypto.createHash("sha256").update(data).digest("hex");
function sourceHash() {
 const files = ["scripts/generate-public-specimen.cjs","scripts/verify-public-specimen.cjs","src/lib/attestation-pdf-template.ts","package-lock.json"];
 const carbon = path.join(root,"src/lib/carbon");
 for(const n of fs.readdirSync(carbon).sort())if(/\.tsx?$/.test(n))files.push("src/lib/carbon/"+n);
 return digest(JSON.stringify(files.map(n=>[n,digest(fs.readFileSync(path.join(root,n)))])));
}
function createManifest(){
 const manifest={format:"CS-SPECIMEN-PDF-RASTER-1",sourceSha256:sourceHash(),files:Object.fromEntries(names.map(n=>[n,digest(fs.readFileSync(path.join(out,n)))]))};
 fs.writeFileSync(path.join(out,"manifest.json"),JSON.stringify(manifest,null,2)+"\n");
 return manifest;
}
function verify(){
 const manifest=JSON.parse(fs.readFileSync(path.join(out,"manifest.json"),"utf8"));
 assert.equal(manifest.format,"CS-SPECIMEN-PDF-RASTER-1");
 assert.equal(manifest.sourceSha256,sourceHash(),"Specimen needs regeneration after report source changes");
 assert.deepEqual(Object.keys(manifest.files).sort(),[...names].sort());
 for(const n of names)assert.equal(digest(fs.readFileSync(path.join(out,n))),manifest.files[n],"Invalid specimen asset "+n);
 const pdf=fs.readFileSync(path.join(out,names[0]));
 assert.equal((pdf.toString("latin1").match(/\/Type\s*\/Page\b/g)||[]).length,2);
 for(const n of names.slice(1))assert.equal(fs.readFileSync(path.join(out,n)).subarray(0,8).toString("hex"),"89504e470d0a1a0a");
 console.log("Exact PDF and two raster pages verified against reviewed source and manifest.");
}
module.exports={createManifest,verify};
if(require.main===module)verify();
