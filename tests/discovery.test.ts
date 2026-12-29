import test from "node:test";
import assert from "node:assert/strict";
import {discovery} from "../lib/discovery.ts";
const base={scope:"all",category:"home",product:"",engine:"Automatic Discovery",source:"alibaba" as const,market:"DE" as const,today:"2026-12-28",lead:45,history:[]};
test("all categories can exclude events and reuse history first",()=>{const r=discovery({...base,includeEvents:false,history:[{source:"alibaba",query:"existing query",rows:[{}]}]});assert.equal(r[0].query,"existing query");assert.equal(r[0].cached,true);assert.equal(r.length,7);});
test("class and specific scopes",()=>{assert.equal(discovery({...base,scope:"category"}).length,1);assert.equal(discovery({...base,scope:"specific",product:"phone stand"})[0].query,"phone stand");});
test("calendar rejects late events and unavailable engines return no candidates",()=>{const r=discovery({...base,engine:"Event-Driven"});assert.ok(r.some(x=>x.query.includes("easter")));assert.ok(!r.some(x=>x.query.includes("valentine")));assert.deepEqual(discovery({...base,engine:"Trend-Driven"}),[]);});
