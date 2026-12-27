#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { DEMO_INPUT, computeSoc2Budget, formatUsd } from "../src/index.mjs";

function printHelp() {
  console.log(`soc2-readiness-budget-cli — SOC 2 Type I/II Budget & 18-Control Readiness CLI

Usage:
  node bin/cli.mjs --demo [--json]
  node bin/cli.mjs --in <scope.json> [--json]
  node bin/cli.mjs --help

Flags:
  --demo        Run 28-person AWS SaaS SOC 2 Type II scenario
  --in <path>   Load custom JSON scope file
  --json        Output structured JSON report
  --help        Show this help message
`);
}

function parseArgs(argv) {
  const args = { demo: false, json: false, help: false, inPath: null };
  for (let i = 0; i < argv.length; i += 1) {
    const token = argv[i];
    if (token === "--demo") args.demo = true;
    else if (token === "--json") args.json = true;
    else if (token === "--help" || token === "-h") args.help = true;
    else if (token === "--in" && argv[i + 1]) args.inPath = argv[++i];
    else throw new Error(`Unknown flag: ${token}`);
  }
  return args;
}

function main() {
  const args = parseArgs(process.argv.slice(2));
  if (args.help || (!args.demo && !args.inPath)) {
    printHelp();
    return;
  }

  const input = args.demo
    ? DEMO_INPUT
    : JSON.parse(fs.readFileSync(path.resolve(args.inPath), "utf8"));
  const res = computeSoc2Budget(input);

  if (args.json) {
    console.log(JSON.stringify(res, null, 2));
    return;
  }

  console.log("soc2-readiness-budget-cli — SOC 2 Year 1 vs Year 2 TCO (USD)");
  console.log("------------------------------------------------------------");
  console.log(`Scope              : ${res.company} (${res.scope.auditType}, ${res.scope.headcount} staff)`);
  console.log(`Control Readiness  : ${res.readiness.readyCount}/${res.readiness.totalControls} ready (${res.readiness.readinessPct.toFixed(1)}%)`);
  console.log(`Year 1 Prep Hours  : DIY ${res.hours.diyHoursY1}h vs GRC SaaS ${res.hours.saasHoursY1}h`);
  console.log(`Year 1 Total       : DIY+Pack ${res.formatted.diyY1} | GRC SaaS ${res.formatted.saasY1}`);
  console.log(`Year 2 Total       : DIY+Pack ${formatUsd(res.totals.diyY2)} | GRC SaaS ${formatUsd(res.totals.saasY2)}`);
  console.log(`2-Year Total TCO   : DIY+Pack ${res.formatted.twoYrDiy} | GRC SaaS ${res.formatted.twoYrSaas}`);
  console.log(`2-Year Delta       : ${res.formatted.twoYrDelta} (Lower: ${res.totals.lowerTcoPath})`);
  console.log("");
  console.log("Planning estimate only (not CPA audit quote). Browser tool ($0.00 USD):");
  console.log("https://tools.universomaoai.com/tools/saas-soc2-readiness-budget/");
}

try {
  main();
} catch (err) {
  console.error(`Error: ${err.message}`);
  process.exit(1);
}
