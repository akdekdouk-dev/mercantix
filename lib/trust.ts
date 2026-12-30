// Pure policy evaluator. Evidence must come from a trusted server-side review store,
 // never from supplier claims, browser inputs, scores or marketplace badges.
export const policyVersion = "baseline-1";
export const checks = ["supplierTrust","transactionProtection","productCompliance","mandatoryDocuments","authenticity","traceability","productSafety","resaleRights"] as const;
export type Check = typeof checks[number];
export type Scope = {offerId:string; market:string; category:string; supplierId:string};
export type Evidence = {check:Check; outcome:"pass"|"fail"; scope:Scope; policy:string; reference:string; reviewedBy:string; reviewedAt:string; expiresAt:string};
export type Decision = {status:"eligible"|"pending_verification"|"rejected"; policy:string; missing:Check[]; failed:Check[]; allowed:boolean};
export function evaluate(scope:Scope, evidence:readonly Evidence[], now:number):Decision {
 const validScope = !!scope.offerId.trim() && !!scope.supplierId.trim() && !!scope.category.trim() && /^[A-Z]{2}$/.test(scope.market);
 const relevant = evidence.filter(e=>validScope && e.policy===policyVersion &&
 checks.includes(e.check) && e.scope.offerId===scope.offerId && e.scope.supplierId===scope.supplierId &&
 e.scope.market===scope.market && e.scope.category===scope.category &&
 !!e.reference.trim() && !!e.reviewedBy.trim() && Number.isFinite(now) &&
 Number.isFinite(Date.parse(e.reviewedAt)) && Date.parse(e.reviewedAt)<=now &&
 Number.isFinite(Date.parse(e.expiresAt)) && Date.parse(e.expiresAt)>Date.parse(e.reviewedAt));
 // A known failure remains blocking even after expiry; a new verified review process
 // must explicitly resolve it. A pass expires and cannot override a failure.
 const failed=checks.filter(c=>relevant.some(e=>e.check===c&&e.outcome==="fail"));
 const missing=checks.filter(c=>!failed.includes(c)&&!relevant.some(e=>e.check===c&&e.outcome==="pass"&&Date.parse(e.expiresAt)>now));
 const status=failed.length?"rejected":missing.length?"pending_verification":"eligible";
 return {status,policy:policyVersion,missing,failed,allowed:status==="eligible"};
}
export const checkLabels:Record<Check,string>={supplierTrust:"Fiabilité fournisseur",transactionProtection:"Protection transactionnelle",productCompliance:"Conformité réglementaire",mandatoryDocuments:"Documents obligatoires",authenticity:"Authenticité",traceability:"Traçabilité",productSafety:"Sécurité",resaleRights:"Droits de revente"};
