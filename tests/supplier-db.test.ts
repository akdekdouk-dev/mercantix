import {test} from "node:test";
import assert from "node:assert/strict";
import {neonEndpoint,normalizeQuery} from "../lib/supplier-db.ts";
test("Neon endpoint only accepts PostgreSQL Neon hosts",()=>{
 assert.equal(neonEndpoint("postgresql://test:dummy@ep-example-pooler.eu-central-1.aws.neon.tech/db?sslmode=require"),"https://api.eu-central-1.aws.neon.tech/sql");
 assert.throws(()=>neonEndpoint("postgresql://test:dummy@neon.tech.evil.example/db"));
 assert.throws(()=>neonEndpoint("https://test:dummy@ep-example.eu-central-1.aws.neon.tech/db"));
 assert.equal(normalizeQuery("  Easter Gift Bags "),"easter gift bags");
});
