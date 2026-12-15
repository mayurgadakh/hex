"use client";
/* eslint-disable @next/next/no-img-element */
import { useState } from "react";
import Select from "./Select";
import { Arrow, CheckCircle, Logo } from "./icons";
import { DOC_COUNTS, SOLUTIONS, validateLead, validateSingle, type FieldErrors, type LeadFields } from "@/lib/validation";

const EMPTY: LeadFields = { name: "", phone: "", email: "", solution: "", docCount: "", message: "" };
const LOGOS = ["LANDMARK GROUP", "network›", "ELITE", "Finovate", "Northwind"];
const CAL = "https://cal.com/mayurgadakh";

function Rating({ score, badge }: { score: string; badge: "g2" | "tp" }) {
  return (
    <div className="flex items-center gap-1.5">
      <div className="flex flex-col items-end">
        <div className="flex gap-1" aria-hidden="true">
          {[0, 1, 2, 3].map((i) => <img key={i} src="/icons/star.svg" width={13} height={13} alt="" />)}
          <img src="/icons/star-half.svg" width={13} height={12} alt="" />
        </div>
        <div className="mt-0.5 font-[family-name:var(--font-roboto)] text-[14px] leading-5">{score}</div>
      </div>
      <img src={badge === "g2" ? "/icons/badge-g2.png" : "/icons/badge-trustpilot.png"} width={36} height={36} alt={badge === "g2" ? "G2" : "Trustpilot"} className="shrink-0" />
    </div>
  );
}

function Marquee() {
  const row = LOGOS.map((l, i) => <span key={i} className="mx-6 shrink-0 whitespace-nowrap font-display text-lg font-semibold text-brand-dark/70 sm:mx-8">{l}</span>);
  return (
    <div className="marquee relative flex items-center gap-4 overflow-hidden"  aria-label="Trusted by leading companies">
      <p className="relative z-10 w-[106px] shrink-0 text-[15px] leading-[22px] text-black">Used by Many, Loved by All!</p>
      <div className="min-w-0 flex-1 overflow-hidden" style={{ maskImage: "linear-gradient(90deg, #000 82%, transparent)" }}><div className="marquee-track" aria-hidden="true"><div className="flex">{row}</div><div className="flex">{row}</div></div></div>
    </div>
  );
}

function Booking({ lead, onReset }: { lead: LeadFields; onReset: () => void }) {
  const [len, setLen] = useState<"15min" | "30min">("30min");
  const src = `${CAL}/${len}?embed=true&layout=month_view&name=${encodeURIComponent(lead.name)}&email=${encodeURIComponent(lead.email)}`;
  return (
    <div className="p-5 sm:p-6" role="status">
      <div className="flex items-center gap-2 text-ink"><CheckCircle /><h3 className="font-display text-[18px] font-semibold">Thanks, {lead.name.split(" ")[0]} — we&apos;ve got your request!</h3></div>
      <p className="mt-2 text-[13px] text-body">Pick a time that works for you and we&apos;ll walk you through a live demo.</p>
      <div className="mt-3 inline-flex rounded-lg bg-[#eef2f7] p-1 text-[12px] font-semibold" role="radiogroup" aria-label="Meeting length">
        {(["15min", "30min"] as const).map((l) => <button key={l} role="radio" aria-checked={len === l} onClick={() => setLen(l)} className={`rounded-md px-3 py-1.5 ${len === l ? "bg-brand text-white" : "text-body"}`}>{l === "15min" ? "15 min" : "30 min"}</button>)}
      </div>
      <iframe key={len} title="Book a demo slot" src={src} loading="lazy" className="mt-3 h-[600px] w-full rounded-xl border border-slate-200 bg-white" />
      <p className="mt-3 text-[12px] text-body">Prefer to book later? <a className="font-semibold text-brand underline" href={CAL} target="_blank" rel="noopener noreferrer">Open the scheduler</a> · <button onClick={onReset} className="font-semibold text-brand underline">Submit another request</button></p>
    </div>
  );
}

export default function LeadForm() {
  const [f, setF] = useState<LeadFields>(EMPTY);
  const [errs, setErrs] = useState<FieldErrors>({});
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [banner, setBanner] = useState("");
  const [hp, setHp] = useState("");
  const [done, setDone] = useState<LeadFields | null>(null);

  const set = (k: keyof LeadFields) => (v: string) => { const next = { ...f, [k]: v }; setF(next); if (errs[k]) setErrs((e) => ({ ...e, [k]: validateSingle(k, next) ?? undefined })); };
  const blur = (k: keyof LeadFields) => () => setErrs((e) => ({ ...e, [k]: validateSingle(k, f) ?? undefined }));
  const invalid = Object.values(validateLead(f)).length > 0;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (state === "sending") return;
    const v = validateLead(f); setErrs(v);
    if (Object.keys(v).length) { document.getElementById(`f-${Object.keys(v)[0]}`)?.focus(); return; }
    setState("sending"); setBanner("");
    try {
      const res = await fetch("/api/lead", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...f, website: hp }) });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.ok) { setDone(f); setState("done"); return; }
      if (data.errors) setErrs(data.errors);
      setBanner(data.message || "Something went wrong. Please try again."); setState("error");
    } catch { setBanner("Network problem — please check your connection and try again."); setState("error"); }
  }

  const input = (k: "name" | "phone" | "email", ph: string, type = "text", ac = "off") => (
    <div>
      <div className="fld">
        <input id={`f-${k}`} name={k} type={type} autoComplete={ac} inputMode={k === "phone" ? "tel" : undefined} value={f[k]} onChange={(e) => set(k)(e.target.value)} onBlur={blur(k)} placeholder={ph} aria-label={ph.replace("*", "")} aria-required="true" aria-invalid={!!errs[k]} aria-describedby={errs[k] ? `e-${k}` : undefined} maxLength={k === "email" ? 254 : 80}
          className="fld-input h-12 w-full rounded-lg px-5 text-[14px] text-ink outline-none transition-shadow placeholder:text-[#374151] focus:ring-2 focus:ring-brand/20" />
      </div>
      {errs[k] && <p id={`e-${k}`} role="alert" className="mt-1.5 text-[12px] text-red-600">{errs[k]}</p>}
    </div>
  );

  return (
    <div className="relative overflow-x-clip">
    <div aria-hidden="true" className="pointer-events-none absolute -left-[250px] -bottom-[387px] h-[700px] w-[800px]" style={{ background: "radial-gradient(closest-side, #dcebfc 0%, rgba(220,235,252,0) 100%)" }} />
    <section id="demo" aria-labelledby="lead-h" className="mx-auto mt-20 w-full max-w-[1056px] scroll-mt-24 px-4 sm:px-6 md:mt-[120px]">
      <div className="grid overflow-hidden rounded-[28px] border border-white/80 bg-white/60 shadow-card md:grid-cols-[minmax(0,1.46fr)_minmax(0,1fr)]">
        <div className="flex min-w-0 flex-col justify-between gap-10 overflow-hidden bg-gradient-to-br from-[#cce4ff] to-[#dbebff] p-6 sm:py-10 sm:pl-[52px] sm:pr-10">
          <div>
            <Logo />
            <h2 id="lead-h" className="mt-9 max-w-[500px] font-display text-[30px] font-semibold leading-[1.25] text-black sm:text-[39px] sm:leading-[54px]">The Only Document AI With Fraud, Compliance, &amp; Audit Checks Built In</h2>
            <p className="mt-5 max-w-[460px] text-[16px] leading-[26px] text-[#374151]">No templates. No setup calls. See your documents, processed live, right now.</p>
            <ul className="mt-6 space-y-2 pl-3 text-[15px] font-normal text-[#374151]">
              <li className="flex items-center gap-3"><CheckCircle /><span><b className="font-semibold text-[#252525]">99%*</b> World Class Accuracy</span></li>
              <li className="flex items-center gap-3"><CheckCircle /><span><b className="font-semibold text-[#252525]">Proprietary AI</b> for Ultimate Security</span></li>
              <li className="flex items-center gap-3"><CheckCircle /><span><b className="font-semibold text-[#252525]">Pilot Ready</b> in Less than 7 Hours*</span></li>
            </ul>
          </div>
          <Marquee />
        </div>

        <div className="relative z-10 min-w-0 bg-[#f4f9ff]">
          {state === "done" && done ? <Booking lead={done} onReset={() => { setF(EMPTY); setErrs({}); setDone(null); setState("idle"); }} /> : (
            <form onSubmit={submit} noValidate className="space-y-2 p-5 sm:px-8 sm:py-8 md:-ml-[33px] md:py-7 md:pl-0 md:pr-8" aria-label="Request a free demo">
              <p className="mb-4 pr-1 text-right font-display text-[17px] font-medium leading-[25px] text-black md:mb-5 md:pt-1">Bring your messiest documents.<br />We&apos;ll process them live.</p>
              {input("name", "Name*", "text", "name")}
              {input("phone", "Contact no.*", "tel", "tel")}
              {input("email", "Email ID*", "email", "email")}
              <div className="grid gap-2 sm:grid-cols-2">
                <Select id="f-solution" notch="sm" label="Solution required" placeholder="Solution Required*" value={f.solution} options={SOLUTIONS} onChange={set("solution")} onBlur={blur("solution")} error={errs.solution} />
                <Select id="f-docCount" solid label="Number of documents" placeholder="No. of Documents*" value={f.docCount} options={DOC_COUNTS} onChange={set("docCount")} onBlur={blur("docCount")} error={errs.docCount} />
              </div>
              <div>
                <div className="fld fld-lg">
                  <textarea id="f-message" name="message" rows={4} maxLength={1000} value={f.message} onChange={(e) => set("message")(e.target.value)} onBlur={blur("message")} placeholder="Pain Point and Expectations (optional)" aria-label="Pain point and expectations"
                    className="fld-input h-[107px] w-full resize-none rounded-lg px-5 py-3 text-[14px] text-ink outline-none transition-shadow placeholder:text-[#374151] focus:ring-2 focus:ring-brand/20" />
                </div>
                {errs.message && <p role="alert" className="mt-1.5 text-[12px] text-red-600">{errs.message}</p>}
              </div>
              <div className="absolute -left-[9999px] !mt-0 h-0 w-0 overflow-hidden" aria-hidden="true"><label>Website<input tabIndex={-1} autoComplete="off" value={hp} onChange={(e) => setHp(e.target.value)} /></label></div>
              {state === "error" && <p role="alert" className="rounded-lg bg-red-50 px-3 py-2.5 text-[13px] text-red-700">{banner}</p>}
              <div className="flex justify-end pt-[7px]">
                <button type="submit" disabled={state === "sending" || (invalid && Object.keys(errs).length > 0)} aria-busy={state === "sending"}
                  className="btn-primary inline-flex h-12 w-[209px] items-center justify-center gap-2 rounded-full text-[16px] font-semibold disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:transform-none disabled:hover:shadow-none">
                  {state === "sending" ? (<><span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" aria-hidden="true" />Sending…</>) : (<>Free Live Demo <Arrow /></>)}
                </button>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-3 pt-2 text-[11px] text-body">
                <div className="flex w-full justify-end gap-5 font-[family-name:var(--font-roboto)] text-[14px] text-black">
                  <Rating score="4.9/5 G2" badge="g2" /><Rating score="4.7/5 Trustpilot" badge="tp" />
                </div>
                <span className="w-full pt-3 text-right text-[13px] font-light italic text-black">All your data is safe and secure with us!</span>
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
    </div>
  );
}
