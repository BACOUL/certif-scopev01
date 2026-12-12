// Same PNG generation settings as the original attestation issue route.
// Shared by the new local draft and hosted paid-test pipeline.
// No signing key, network access or registry write in the QR encoder.
export const ORIGINAL_QR_OPTIONS={
 errorCorrectionLevel:"H",
 width:600,
 margin:4,
 color:{dark:"#000000",light:"#FFFFFF"},
} as const;
export async function renderReportQr(url:string):Promise<string>{
 const png=await require("qrcode").toDataURL(url,ORIGINAL_QR_OPTIONS);
 if(typeof png!=="string"||!/^data:image\/png;base64,[A-Za-z0-9+/=]+$/.test(png))throw Error("INVALID_QR_IMAGE");
 return png;
}
