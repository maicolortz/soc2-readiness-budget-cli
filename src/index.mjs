/**
 * soc2-readiness-budget-cli — Zero-dependency SaaS SOC 2 Type I/II budget
 * and 18-control Trust Services readiness modeler (Year 1 vs Year 2 TCO).
 */

export const PACK_PRICE_USD = 89;

export const CONTROLS = [
  { id: "CC1.1", domain: "Governance", title: "Code of Conduct & Ethics Policy", hrs: 8, defaultStatus: "ready" },
  { id: "CC1.2", domain: "Governance", title: "Board & Executive Security Oversight", hrs: 6, defaultStatus: "ready" },
  { id: "CC2.1", domain: "Communication", title: "Internal Security Policy Hub", hrs: 10, defaultStatus: "ready" },
  { id: "CC3.1", domain: "Risk", title: "Annual Risk Assessment Register", hrs: 14, defaultStatus: "in_progress" },
  { id: "CC3.2", domain: "Risk", title: "Fraud & Misuse Scenario Review", hrs: 8, defaultStatus: "not_started" },
  { id: "CC4.1", domain: "Monitoring", title: "Control Self-Audit Cadence", hrs: 10, defaultStatus: "not_started" },
  { id: "CC5.1", domain: "Controls", title: "Role-Based Access Control Matrix", hrs: 12, defaultStatus: "in_progress" },
  { id: "CC6.1", domain: "Access", title: "SSO & MFA Enforcement", hrs: 10, defaultStatus: "ready" },
  { id: "CC6.2", domain: "Access", title: "Joiner / Mover / Leaver Offboarding", hrs: 12, defaultStatus: "in_progress" },
  { id: "CC6.3", domain: "Access", title: "Quarterly User Access Review", hrs: 10, defaultStatus: "not_started" },
  { id: "CC6.6", domain: "Encryption", title: "TLS in Transit & AES-256 at Rest", hrs: 10, defaultStatus: "ready" },
  { id: "CC6.7", domain: "Endpoint", title: "MDM Disk Encryption & Patching", hrs: 14, defaultStatus: "not_started" },
  { id: "CC7.1", domain: "Operations", title: "Vulnerability Scanning & Triage", hrs: 14, defaultStatus: "in_progress" },
  { id: "CC7.2", domain: "Operations", title: "Centralized Logging & Alerting", hrs: 16, defaultStatus: "ready" },
  { id: "CC7.3", domain: "Incident", title: "Incident Response Plan & Tabletop", hrs: 12, defaultStatus: "not_started" },
  { id: "CC8.1", domain: "Change Mgmt", title: "PR Approvals & Branch Protection", hrs: 10, defaultStatus: "in_progress" },
  { id: "CC9.1", domain: "Vendor", title: "Critical Vendor Risk Inventory", hrs: 14, defaultStatus: "not_started" },
  { id: "CC9.2", domain: "BCM / DR", title: "Backups & Annual Restore Test", hrs: 12, defaultStatus: "not_started" },
];

const CPA_BASE = { boutique: 16000, mid: 32000, enterprise: 68000 };
const PENTEST_BASE = { startup: 7500, standard: 14000, enterprise: 28000 };
const CLOUD_MULT = { aws: 1.0, gcp: 1.0, azure: 1.05, multi: 1.22 };

export const DEMO_INPUT = {
  company: "CloudLedger B2B (28-person AWS SaaS)",
  auditType: "type2",
  headcount: 28,
  cloud: "aws",
  tscAvail: true,
  tscConf: false,
  tscProc: false,
  tscPriv: false,
  cpaTier: "mid",
  pentestTier: "standard",
  engRate: 135,
  saasAnnual: 18000,
  statuses: {},
};

function clampNum(value, min, max) {
  const n = Number(value);
  if (!Number.isFinite(n)) return min;
  if (max !== undefined && n > max) return max;
  return n < min ? min : n;
}

export function formatUsd(value) {
  const n = Math.round(Number.isFinite(Number(value)) ? Number(value) : 0);
  const sign = n < 0 ? "-" : "";
  return `${sign}$${Math.abs(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ",")} USD`;
}

export function computeSoc2Budget(inputs = {}) {
  const isType2 = inputs.auditType === "type2";
  const headcount = clampNum(inputs.headcount ?? 25, 1, 5000);
  const cloudKey = CLOUD_MULT[inputs.cloud] ? inputs.cloud : "aws";
  const cloudMult = CLOUD_MULT[cloudKey];
  const extraTsc =
    (inputs.tscAvail ? 1 : 0) +
    (inputs.tscConf ? 1 : 0) +
    (inputs.tscProc ? 1 : 0) +
    (inputs.tscPriv ? 1 : 0);
  const cpaBase = CPA_BASE[inputs.cpaTier] || 32000;
  const pentestY1 = PENTEST_BASE[inputs.pentestTier] || 14000;
  const engRate = clampNum(inputs.engRate ?? 125, 25, 500);
  const saasYr = clampNum(inputs.saasAnnual ?? 18000, 0, 200000);

  const typeMult = isType2 ? 1.25 : 1.0;
  const tscMult = 1 + extraTsc * 0.12;
  const hcFactor = 1 + Math.max(0, headcount - 20) * 0.008;

  const cpaY1 = Math.round(cpaBase * typeMult * tscMult * (0.95 + Math.min(0.5, headcount / 200)));
  const cpaY2 = Math.round(cpaBase * 1.15 * tscMult * (0.95 + Math.min(0.5, headcount / 200)));
  const pentestY2 = pentestY1;

  const statusMap = inputs.statuses || {};
  let readyCount = 0;
  let inProgCount = 0;
  let notStartedCount = 0;
  let remainingBaseHrs = 0;
  const controlBreakdown = CONTROLS.map((c) => {
    const st = statusMap[c.id] || c.defaultStatus;
    if (st === "ready") readyCount += 1;
    else if (st === "in_progress") {
      inProgCount += 1;
      remainingBaseHrs += c.hrs * 0.5;
    } else {
      notStartedCount += 1;
      remainingBaseHrs += c.hrs;
    }
    return { id: c.id, domain: c.domain, title: c.title, status: st, baseHours: c.hrs };
  });

  const readinessPct = Math.round((readyCount / CONTROLS.length) * 1000) / 10;
  const scopeMult = cloudMult * hcFactor * (1 + extraTsc * 0.08) * (isType2 ? 1.2 : 1.0);
  const diyHoursY1 = Math.round(remainingBaseHrs * scopeMult);
  const saasHoursY1 = Math.round(diyHoursY1 * 0.62);
  const diyHoursY2 = Math.round(68 * cloudMult * (1 + extraTsc * 0.07));
  const saasHoursY2 = Math.round(diyHoursY2 * 0.65);

  const diyEngY1 = diyHoursY1 * engRate;
  const saasEngY1 = saasHoursY1 * engRate;
  const diyEngY2 = diyHoursY2 * engRate;
  const saasEngY2 = saasHoursY2 * engRate;

  const diyY1 = cpaY1 + pentestY1 + diyEngY1 + PACK_PRICE_USD;
  const saasY1 = cpaY1 + pentestY1 + saasEngY1 + saasYr;
  const diyY2 = cpaY2 + pentestY2 + diyEngY2;
  const saasY2 = cpaY2 + pentestY2 + saasEngY2 + saasYr;
  const twoYrDiy = diyY1 + diyY2;
  const twoYrSaas = saasY1 + saasY2;
  const twoYrDelta = twoYrSaas - twoYrDiy;

  return {
    company: String(inputs.company || "Unnamed SOC 2 Scope"),
    scope: {
      auditType: isType2 ? "Type II" : "Type I",
      headcount,
      cloud: cloudKey,
      extraTrustCriteria: extraTsc,
      cpaTier: inputs.cpaTier || "mid",
      pentestTier: inputs.pentestTier || "standard",
    },
    readiness: {
      readinessPct,
      readyCount,
      inProgressCount: inProgCount,
      notStartedCount,
      totalControls: CONTROLS.length,
    },
    hours: { diyHoursY1, saasHoursY1, diyHoursY2, saasHoursY2 },
    lines: [
      { item: "CPA Audit Firm Fee", diyY1, saasY1: cpaY1, diyY2: cpaY2, saasY2: cpaY2 },
      { item: "External Penetration Test", diyY1: pentestY1, saasY1: pentestY1, diyY2: pentestY2, saasY2: pentestY2 },
      { item: "Internal Engineering Labor", diyY1: diyEngY1, saasY1: saasEngY1, diyY2: diyEngY2, saasY2: saasEngY2 },
      { item: "Evidence Pack / GRC SaaS", diyY1: PACK_PRICE_USD, saasY1: saasYr, diyY2: 0, saasY2: saasYr },
    ],
    totals: {
      diyY1,
      saasY1,
      diyY2,
      saasY2,
      twoYrDiy,
      twoYrSaas,
      twoYrDelta,
      lowerTcoPath: twoYrDiy <= twoYrSaas ? "DIY + Evidence Pack" : "Automated GRC SaaS",
    },
    formatted: {
      diyY1: formatUsd(diyY1),
      saasY1: formatUsd(saasY1),
      twoYrDiy: formatUsd(twoYrDiy),
      twoYrSaas: formatUsd(twoYrSaas),
      twoYrDelta: formatUsd(twoYrDelta),
    },
    controls: controlBreakdown,
  };
}
