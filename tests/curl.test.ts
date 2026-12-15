import test from "node:test";
import assert from "node:assert/strict";
import { computeCurl, curlRadius, curlSpan } from "../src/reader/curlMath.ts";

test("flat page has no lifted strips", () => {
  const l = computeCurl(0, 40, 26);
  assert.equal(l.strips.length, 0);
  assert.equal(l.flap, null);
});

test("strips tile the lifted region without gaps", () => {
  const R = 40, c = 150;
  const l = computeCurl(c, R, 26);
  assert.equal(l.strips.length, 26);
  for (let i = 1; i < l.strips.length; i++) assert.ok(Math.abs(l.strips[i].x1 - l.strips[i - 1].x0) < 1e-9);
  assert.ok(Math.abs(l.strips[0].x1 - c) < 1e-9);
});

test("beyond πR a flat mirrored flap appears and the edge is where the mirror says", () => {
  const R = 40, c = 300;
  const l = computeCurl(c, R, 26);
  assert.ok(l.flap);
  assert.ok(Math.abs(l.flap!.width - (c - Math.PI * R)) < 1e-9);
  assert.ok(Math.abs(l.edge - (2 * c - Math.PI * R)) < 1e-9);
});

test("strips face away (back) after a quarter turn", () => {
  const l = computeCurl(400, 40, 26);
  assert.equal(l.strips[0].back, false);
  assert.equal(l.strips[25].back, true);
  assert.ok(l.strips[25].sx < 0);
});

test("full span clears the right edge", () => {
  const W = 390, R = curlRadius(W);
  const c = curlSpan(W, R);
  const l = computeCurl(c, R, 26);
  // the left-most point of the roll is c - R, which must be beyond the page edge
  assert.ok(c - R >= W);
  assert.ok(l.edge >= W);
});
