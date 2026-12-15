// ROI logic — ported from "Logic and Pricing" + "ROI Calculator" tabs of the provided workbook.
// NOTE: the workbook's formulas reference 'Logic & Pricing' while the tab is named
// 'Logic and Pricing', so every lookup fails and silently falls back to 0 (pricing key "|single").
// We implement the intended behaviour (tier lookup works) — see docs/PROCESS.md.

export type Model = "single" | "multi";
export type Tier = "tier1" | "tier2" | "tier3";

export const DOC_TYPES: { name: string; tier: Tier }[] = [
  { name: "Bank Cheques", tier: "tier1" },
  { name: "Bank Documents", tier: "tier1" },
  { name: "ID Cards", tier: "tier1" },
  { name: "KYC Documents", tier: "tier1" },
  { name: "Invoice", tier: "tier2" },
  { name: "Bill of Lading", tier: "tier2" },
  { name: "Packing List", tier: "tier2" },
  { name: "Purchase Order", tier: "tier2" },
  { name: "Contract", tier: "tier3" },
  { name: "P&L Statements", tier: "tier3" },
  { name: "Cashflow Statements", tier: "tier3" },
];

export const VOLUME_STEPS = [
  3000, 6000, 10000, 20000, 36000, 60000, 90000, 120000, 200000, 300000, 500000, 750000, 1000000,
];
export const MIN_SALARY = 5000;
export const MAX_SALARY = 200000;
export const SALARY_STEP = 1000;
export const DEFAULT_VOLUME = 36000;
export const DEFAULT_SALARY = 73000; // as shown in the Figma design

const PAGES_PER_RESOURCE = 30000;
// [fixed annual cost, rate 36,001–120k, 120,001–300k, 300,001–500k, 500,001–1M, >1M]
const PRICING: Record<string, [number, number, number, number, number, number]> = {
  "tier1|single": [25000, 0.07, 0.06, 0.05, 0.04, 0.03],
  "tier1|multi": [18000, 0.05, 0.04, 0.03, 0.02, 0.01],
  "tier2|single": [36000, 0.09, 0.08, 0.07, 0.05, 0.04],
  "tier2|multi": [27000, 0.07, 0.06, 0.05, 0.04, 0.03],
  "tier3|single": [54000, 0.15, 0.14, 0.13, 0.12, 0.11],
};

export type RoiInput = { docType: string; model: Model; volume: number; salary: number };
export type RoiResult =
  | { ok: false; message: string }
  | {
      ok: true;
      resources: number;
      monthlyManualCost: number;
      annualCost: number;
      monthlyCost: number;
      netMonthlySavings: number;
      annualSavings: number;
      equivalentResources: number;
      paybackMonths: number;
    };

export function tierOf(docType: string): Tier | "" {
  return DOC_TYPES.find((d) => d.name === docType)?.tier ?? "";
}

export function calculateRoi({ docType, model, volume, salary }: RoiInput): RoiResult {
  const tier = tierOf(docType);
  if (tier === "tier3" && model === "multi") return { ok: false, message: "Tier 3 supports Single only" };
  if (!docType || !model || !(volume > 0) || !(salary > 0)) return { ok: false, message: "Complete all inputs" };
  const [fixed, r1, r2, r3, r4, r5] = PRICING[`${tier}|${model}`] ?? [0, 0, 0, 0, 0, 0];

  const resources = volume / PAGES_PER_RESOURCE;
  const monthlyManualCost = resources * salary;
  const annualCost =
    fixed +
    Math.max(Math.min(volume, 120000) - 36000, 0) * r1 +
    Math.max(Math.min(volume, 300000) - 120000, 0) * r2 +
    Math.max(Math.min(volume, 500000) - 300000, 0) * r3 +
    Math.max(Math.min(volume, 1000000) - 500000, 0) * r4 +
    Math.max(volume - 1000000, 0) * r5;
  const monthlyCost = annualCost / 12;
  const netMonthlySavings = monthlyManualCost - monthlyCost;
  return {
    ok: true,
    resources,
    monthlyManualCost,
    annualCost,
    monthlyCost,
    netMonthlySavings,
    annualSavings: netMonthlySavings * 12,
    equivalentResources: Math.ceil(resources),
    paybackMonths: monthlyManualCost > 0 ? Math.round((monthlyCost / monthlyManualCost) * 10) / 10 : 0,
  };
}

const inr = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 });
export const formatINR = (n: number) => `${n < 0 ? "-" : ""}₹${inr.format(Math.abs(Math.round(n)))}`;
export const formatNumber = (n: number) => inr.format(n);
