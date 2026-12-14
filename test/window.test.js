import { test } from "node:test";
import assert from "node:assert/strict";
import { windowBound } from "../plugin/src/period.js";

test("a bare date covers the whole day, so the window does not depend on the time of the run", () => {
  assert.equal(windowBound("2026-08-11"), "2026-08-11 00:00:00 +0000");
  assert.equal(windowBound("2026-11-11", true), "2026-11-11 23:59:59 +0000");
});

test("dates with a time and relative dates pass through unchanged", () => {
  assert.equal(windowBound("2026-11-11 23:59", true), "2026-11-11 23:59");
  assert.equal(windowBound("6 months ago"), "6 months ago");
  assert.equal(windowBound(null, true), null);
});
