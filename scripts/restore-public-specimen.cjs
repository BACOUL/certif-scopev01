// Decode the reviewed fictional PDF and its real raster pages at build time.
// This is a fixed asset, not a document generator or customer-data workflow.
const fs=require("node:fs");
const path=require("node:path");
const assert=require("node:assert/strict");
const root=path.resolve(__dirname,"..");
const packed={...JSON.parse(fs.readFileSync(path.join(root,"specimen-assets","fr-v2.json"),"utf8")),...JSON.parse(fs.readFileSync(path.join(root,"specimen-assets","fr-v2-annexes.json"),"utf8"))};
const names=["bilan-carbone-fr.pdf",...[1,2,3,4].map(n=>`bilan-carbone-fr-page-${n}.png`),"manifest.json"];
assert.deepEqual(Object.keys(packed).sort(),[...names].sort());
const out=path.join(root,"public","specimens");
fs.mkdirSync(out,{recursive:true});
for(const n of names){
 const data=packed[n];
 assert.ok(typeof data==="string"&&data.length<=2_000_000&&/^[A-Za-z0-9+/=]+$/.test(data));
 const b=Buffer.from(data,"base64");
 assert.equal(b.toString("base64"),data);
 fs.writeFileSync(path.join(out,n),b);
}
require("./verify-public-specimen.cjs").verify();
