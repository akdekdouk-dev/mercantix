import test from "node:test";
import assert from "node:assert/strict";
import {parseEurostat,logisticsCost} from "../lib/strategy.ts";
test("logistics cost and invalid input",()=>{assert.equal(logisticsCost(100,100,50,1,2),4.5);assert.equal(logisticsCost(0,1,1,1,1),null);assert.equal(logisticsCost(10,-1,0,0,0),null)});
test("Eurostat latest nonmissing observation, flags and missing country",()=>{const rows=parseEurostat({id:["geo","time"],size:[2,2],dimension:{geo:{category:{index:{DE:0,FR:1}}},time:{category:{index:{"2024":0,"2025":1}}}},value:{"0":80,"2":70,"3":75},status:{"3":"e"}});assert.equal(rows.find(r=>r.country==="DE")?.year,"2024");assert.equal(rows.find(r=>r.country==="FR")?.flag,"e");assert.equal(rows.find(r=>r.country==="NL")?.value,null)});
