const assert=require("node:assert/strict"),fs=require("node:fs"),vm=require("node:vm"),ts=require("typescript"),crypto=require("node:crypto");
const mod={exports:{}};
vm.runInNewContext(ts.transpileModule(fs.readFileSync("src/lib/legacy-credit-review.ts","utf8"),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText,{module:mod,exports:mod.exports,require:n=>n==="server-only"?{}:require(n),Buffer});
const {planLegacyCreditImport,legacyCreditRow}=mod.exports;
const secret="synthetic-review-secret-not-production";
const key=n=>{const h=n.toString(16).toUpperCase().padStart(16,"0").match(/.{4}/g).join("-");const body="CS-"+h;return body+"-"+crypto.createHmac("sha256",secret).update(body).digest("hex").slice(0,8).toUpperCase()};
const entries=[
 {key:key(1),value:{credits:5,usedCredits:2,expiresAt:"2027-01-01T00:00:00.000Z"}},
 {key:key(2),value:{credits:1,usedCredits:1,expiresAt:"2027-01-01T00:00:00Z"}},
 {key:key(3),value:{credits:"10",usedCredits:"3",expiresAt:"2026-01-01T00:00:00Z"}},
 {key:key(4),value:{credits:1,usedCredits:0,used:true}},
 {key:key(5),value:{credits:1,usedCredits:0}},
 {key:"processed:cs_test_fixture",value:{}}
];
const p=planLegacyCreditImport(entries,secret,"2026-11-30T00:00:00Z");
assert.equal(JSON.stringify(p.totals),JSON.stringify({credits:18,used:6,remaining:11,usable:4}));
assert.equal(p.skippedNonCredit,1);assert.equal(p.invalid,0);assert.equal(p.canImport,false);
assert.ok(p.rows.every(r=>/^[a-f0-9]{64}$/.test(r.digest)));
assert.ok(!JSON.stringify(p).includes("CS-"));
assert.equal(planLegacyCreditImport([...entries,entries[0]],secret,"2026-11-30").invalid,1);
for(const value of [{credits:1,usedCredits:-1},{credits:1},{credits:1,usedCredits:2},{credits:1,usedCredits:0,expiresAt:"not a date"},{credits:1,usedCredits:0,expiresAt:"2026-02-30T00:00:00Z"},{credits:1,usedCredits:0,used:"true"}])assert.throws(()=>legacyCreditRow({key:key(8),value},secret));
assert.throws(()=>legacyCreditRow({...entries[0],key:key(1).slice(0,-8)+"00000000"},secret));
console.log("PASS legacy credit reconciliation: original signature, exact historical balances, expiration, used flags, duplicate rejection, malformed record quarantine and no raw keys.");
