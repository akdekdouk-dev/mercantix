import {evaluate,type Decision} from "./trust.ts";
// No authenticated evidence store or category/country policy registry exists yet.
// All real offers are blocked by design. Do not accept evidence from requests.
export function observedOfferDecision(offerId:string):Decision {
 return evaluate({offerId,market:"",category:"",supplierId:""},[],Date.now());
}
export function withTrust<T extends {url:string}>(row:T) {
 return {...row,trust:observedOfferDecision(row.url)};
}
export function requireCommercialEligibility(_offerId:string,_market:string,_action:"purchase"|"import"|"publish"|"sell"):never {
 // Real commerce is not enabled. Future handlers must load reviewed evidence and
 // applicable policy server-side, re-evaluate, audit and require human approval.
 throw new Error("Action commerciale bloquée : vérification et autorisation non disponibles.");
}
