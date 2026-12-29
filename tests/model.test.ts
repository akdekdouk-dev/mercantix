import { test } from "node:test";
import assert from "node:assert/strict";
import {
  economics,
  initialLedger,
  planPurchase,
  receivePurchase,
  recordSale,
  remaining,
  scenario,
} from "../lib/model.ts";
import { opportunities } from "../lib/demo.ts";
const o = opportunities[0];
test("unit economics use cents and include costs", () => {
  assert.deepEqual(
    economics(
      { unitCost: 400, inbound: 100 },
      { price: 1500, feeBps: 1500, fulfillment: 300, reserve: 50 },
    ),
    { landed: 500, fee: 225, profit: 425, margin: 425 / 1500, roi: 425 / 500 },
  );
});
test("minimum, integer and cumulative supplier stock validated", () => {
  assert.throws(() => planPurchase(initialLedger, o, 1, "p"));
  assert.throws(() => planPurchase(initialLedger, o, 24.5, "p"));
  const l = planPurchase(initialLedger, o, o.offer.available, "p");
  assert.throws(() => planPurchase(l, o, o.offer.moq, "q"));
});
test("purchase, receive and retail sale reduce stock without overselling", () => {
  const planned = planPurchase(initialLedger, o, 24, "p");
  assert.throws(() => recordSale(planned, "p", o.market, 1, "s"));
  const received = receivePurchase(planned, "p");
  assert.throws(() => receivePurchase(received, "p"));
  const sold = recordSale(received, "p", o.market, 3, "s");
  assert.equal(remaining(sold, sold.purchases[0]), 21);
  assert.equal(sold.sales[0].profit, o.economics.profit * 3);
  assert.throws(() => recordSale(sold, "p", o.market, 22, "s2"));
  assert.throws(() =>
    recordSale(sold, "p", { ...o.market, id: "other" }, 1, "s2"),
  );
});
test("stress scenario reduces profit", () =>
  assert.ok(
    scenario(o.offer, o.market, 0.15, 0.1).profit < o.economics.profit,
  ));
