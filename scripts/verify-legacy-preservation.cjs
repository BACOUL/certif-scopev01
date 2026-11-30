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
 const body=fs.readFileSync(path);
 const digest=crypto.createHash("sha1").update("blob "+body.length+"\0").update(body).digest("hex");
 assert.equal(digest,sha,"Historical handler altered: "+path);
}
console.log("PASS six historical payment, credit and issuance handlers exactly preserved; no production data accessed.");
