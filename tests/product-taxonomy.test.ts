import {test} from "node:test";
import assert from "node:assert/strict";
import {classMatches,classQuery} from "../lib/product-taxonomy.ts";
test("mobile maps to several precise classes",()=>assert.equal(classMatches("mobile").length,3));
test("unknown class is not silently substituted",()=>assert.equal(classQuery("unknown","DE"),null));
test("localized class query",()=>assert.equal(classQuery("phone-stand","DE"),"Handyhalterung"));
