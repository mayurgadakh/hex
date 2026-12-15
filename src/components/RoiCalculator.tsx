"use client";
import { useMemo, useState } from "react";
import Select from "./Select";
import { Arrow } from "./icons";
import { DEFAULT_SALARY, DEFAULT_VOLUME, DOC_TYPES, MAX_SALARY, MIN_SALARY, SALARY_STEP, VOLUME_STEPS, calculateRoi, formatINR, formatNumber, tierOf, type Model } from "@/lib/roi";

export default function RoiCalculator() {
  const [docType, setDocType] = useState("");
  const [model, setModel] = useState<Model>("single");
  const [volIdx, setVolIdx] = useState(VOLUME_STEPS.indexOf(DEFAULT_VOLUME));
  const [salary, setSalary] = useState(DEFAULT_SALARY);

  const volume = VOLUME_STEPS[volIdx];
  const tier3 = tierOf(docType) === "tier3";
  const effectiveModel: Model = tier3 ? "single" : model;
  const r = useMemo(() => calculateRoi({ docType, model: effectiveModel, volume, salary }), [docType, effectiveModel, volume, salary]);
  const pct = (v: number, min: number, max: number) => `${((v - min) / (max - min)) * 100}%`;

  const out = (label: string, value: string, sub: string, accent = false) => (
    <div className="rounded-2xl border border-slate-200/70 bg-white p-4 text-center shadow-card sm:p-5">
      <p className={`text-[11px] font-bold uppercase tracking-wider ${accent ? "text-brand" : "text-ink"}`}>{label}</p>
      <p className={`mt-2 font-display text-[28px] font-semibold tabular-nums sm:text-[32px] ${accent ? "text-brand" : "text-ink"}`} aria-live="polite">{value}</p>
      <p className="mt-1 text-[10px] font-semibold uppercase tracking-wide text-body/60">{sub}</p>
    </div>
  );

  return (
    <section aria-labelledby="roi-h" className="mx-auto mt-20 w-full max-w-[1008px] px-4 sm:px-6 md:mt-[120px]">
      <div className="rounded-[28px] border border-white/80 bg-[#f8fbff] p-5 shadow-card sm:p-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h2 id="roi-h" className="font-display text-[24px] font-semibold text-ink sm:text-[26px]">Calculate Your Savings</h2>
            <p className="mt-1 text-[12px] text-body">See how much time and money you can save with KlearStack AI.</p>
          </div>
          <div role="radiogroup" aria-label="Processing model" className="inline-flex self-start rounded-lg bg-[#eef2f7] p-1 text-[11px] font-semibold">
            {(["single", "multi"] as const).map((m) => {
              const disabled = m === "multi" && tier3, on = effectiveModel === m;
              return (
                <button key={m} role="radio" aria-checked={on} disabled={disabled} title={disabled ? "Tier 3 documents support Single-Shot only" : undefined} onClick={() => setModel(m)}
                  className={`rounded-md px-3 py-1.5 transition-all ${on ? "bg-brand text-white shadow" : "text-body hover:text-brand"} ${disabled ? "cursor-not-allowed opacity-40" : ""}`}>
                  {m === "single" ? "Single-Shot Model" : "Multi-Shot Model"}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-6 rounded-2xl border border-slate-200/80 bg-white p-4 sm:p-6">
          <label htmlFor="doc-type" className="text-[10px] font-bold uppercase tracking-wider text-body/70">Document Type</label>
          <Select id="doc-type" label="Document type" compact className="mt-2" placeholder="Select Document Type" value={docType} options={DOC_TYPES.map((d) => d.name)} onChange={(v) => { setDocType(v); if (tierOf(v) === "tier3") setModel("single"); }} />
          {tier3 && <p className="mt-2 text-[11px] text-body">Tier 3 documents support the Single-Shot model only.</p>}

          <div className="mt-6 grid gap-8 md:grid-cols-2 md:gap-10">
            <div>
              <label htmlFor="vol" className="text-[10px] font-bold uppercase tracking-wider text-body/70">Document Volume (Pages / year)</label>
              <div className="relative mt-9 pb-1">
                <output className="absolute -top-8 -translate-x-1/2 whitespace-nowrap rounded-full bg-brand px-3 py-1 text-[11px] font-bold text-white" style={{ left: `clamp(40px, ${pct(volIdx, 0, VOLUME_STEPS.length - 1)}, calc(100% - 40px))` }}>{formatNumber(volume)} pages</output>
                <input id="vol" type="range" className="slider" min={0} max={VOLUME_STEPS.length - 1} step={1} value={volIdx} onChange={(e) => setVolIdx(+e.target.value)} style={{ "--p": pct(volIdx, 0, VOLUME_STEPS.length - 1) } as React.CSSProperties}
                  aria-valuetext={`${formatNumber(volume)} pages per year`} />
                <div className="mt-2 flex justify-between text-[10px] text-body/60"><span>{formatNumber(VOLUME_STEPS[0])}</span><span>{formatNumber(VOLUME_STEPS.at(-1)!)}</span></div>
              </div>
            </div>
            <div>
              <label htmlFor="sal" className="text-[10px] font-bold uppercase tracking-wider text-body/70">Average Monthly Salary per Resource</label>
              <div className="relative mt-9 pb-1">
                <output className="absolute -top-8 -translate-x-1/2 whitespace-nowrap rounded-full bg-brand px-3 py-1 text-[11px] font-bold text-white" style={{ left: `clamp(32px, ${pct(salary, MIN_SALARY, MAX_SALARY)}, calc(100% - 32px))` }}>{formatINR(salary)}</output>
                <input id="sal" type="range" className="slider" min={MIN_SALARY} max={MAX_SALARY} step={SALARY_STEP} value={salary} onChange={(e) => setSalary(+e.target.value)} style={{ "--p": pct(salary, MIN_SALARY, MAX_SALARY) } as React.CSSProperties} aria-valuetext={`${formatINR(salary)} per month`} />
                <div className="mt-2 flex justify-between text-[10px] text-body/60"><span>{formatINR(MIN_SALARY)}</span><span>{formatINR(MAX_SALARY)}</span></div>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-5 grid gap-4 md:grid-cols-3">
          {out("Net Monthly Savings", r.ok ? formatINR(r.netMonthlySavings) : "₹0", "Compared to manual labor", true)}
          {out("Annual Savings", r.ok ? formatINR(r.annualSavings) : "₹0", "Total saved per year")}
          {out("Equivalent Resources", r.ok ? String(r.equivalentResources) : "0", "People replaced by KlearStack")}
        </div>
        <p className="mt-3 text-center text-[10px] font-semibold text-body/70" role="status">{r.ok || !docType ? "* 15% lesser price in the Annual Plan" : r.message}</p>
        <div className="mt-5 flex justify-center"><a href="#demo" className="btn-primary inline-flex items-center gap-2 h-12 rounded-full px-8 text-[16px] font-semibold">Automate your workflows with us <Arrow /></a></div>
      </div>
    </section>
  );
}
