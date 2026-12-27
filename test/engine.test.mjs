import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { CONTROLS, DEMO_INPUT, PACK_PRICE_USD, computeSoc2Budget } from "../src/index.mjs";

const DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const CLI = path.join(DIR, "bin", "cli.mjs");

test("tracks all 18 Trust Services controls and baseline readiness", () => {
  const res = computeSoc2Budget(DEMO_INPUT);
  assert.equal(CONTROLS.length, 18);
  assert.equal(res.readiness.readyCount, 6);
  assert.equal(res.readiness.inProgressCount, 5);
  assert.equal(res.readiness.notStartedCount, 7);
  assert.equal(res.lines[3].diyY1, PACK_PRICE_USD);
});

test("marking all controls ready drives Year 1 engineering prep hours to zero", () => {
  const allReady = Object.fromEntries(CONTROLS.map((c) => [c.id, "ready"]));
  const res = computeSoc2Budget({ ...DEMO_INPUT, statuses: allReady });
  assert.equal(res.readiness.readinessPct, 100);
  assert.equal(res.hours.diyHoursY1, 0);
  assert.equal(res.hours.saasHoursY1, 0);
});

test("Type II scope costs more than Type I for identical org", () => {
  const t1 = computeSoc2Budget({ ...DEMO_INPUT, auditType: "type1" });
  const t2 = computeSoc2Budget({ ...DEMO_INPUT, auditType: "type2" });
  assert.ok(t2.totals.diyY1 > t1.totals.diyY1);
  assert.ok(t2.lines[0].diyY1 > t1.lines[0].diyY1);
});

test("two-year totals match sum of Year 1 and Year 2 accurately", () => {
  const res = computeSoc2Budget(DEMO_INPUT);
  assert.equal(res.totals.twoYrDiy, res.totals.diyY1 + res.totals.diyY2);
  assert.equal(res.totals.twoYrSaas, res.totals.saasY1 + res.totals.saasY2);
  assert.equal(res.totals.twoYrDelta, res.totals.twoYrSaas - res.totals.twoYrDiy);
});

test("CLI runs --demo, --demo --json, --in fixture, and --help cleanly", () => {
  const demo = execFileSync("node", [CLI, "--demo"], { encoding: "utf8" });
  assert.ok(demo.includes("https://tools.universomaoai.com/tools/saas-soc2-readiness-budget/"));
  assert.ok(demo.includes("USD"));

  const jsonOut = JSON.parse(execFileSync("node", [CLI, "--demo", "--json"], { encoding: "utf8" }));
  assert.equal(jsonOut.readiness.totalControls, 18);

  const fxOut = JSON.parse(
    execFileSync("node", [CLI, "--in", path.join(DIR, "examples", "seed-type1.json"), "--json"], { encoding: "utf8" })
  );
  assert.equal(fxOut.scope.auditType, "Type I");

  const help = execFileSync("node", [CLI, "--help"], { encoding: "utf8" });
  assert.ok(help.includes("Usage:"));
});
