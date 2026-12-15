"use client";
import { useState } from "react";
import { Arrow, Logo } from "./icons";
import { validateEmail } from "@/lib/validation";

const COLS: [string, string[]][] = [
  ["Industries", ["BFSI", "Healthcare", "Telecom", "Manufacturing"]],
  ["Resources", ["Blog", "Guides", "Newsroom", "API Documentation", "Product Documentation"]],
  ["Tools", ["Compress PDF", "Merge PDF", "PDF to Image"]],
  ["Capabilities", ["Document Processing", "Document Interpretation", "Document Extraction", "Straight Through Protocol (STP)"]],
  ["Company", ["About", "Contact", "Careers"]],
];
const link = "inline-block text-[15px] leading-[23px] text-muted transition-all duration-200 hover:-translate-x-0.5 hover:text-brand";

const Social = ({ label, d }: { label: string; d: string }) => (
  <a href="#" onClick={(e) => e.preventDefault()} aria-label={label} className="grid h-8 w-8 place-items-center rounded-full bg-white/80 text-brand transition-all duration-200 hover:-translate-y-0.5 hover:bg-brand hover:text-white">
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>
  </a>
);

export default function Footer() {
  const [email, setEmail] = useState(""); const [err, setErr] = useState<string | null>(null); const [ok, setOk] = useState(false);
  const submit = (e: React.FormEvent) => { e.preventDefault(); const m = validateEmail(email, { business: false }); setErr(m); setOk(!m); if (!m) setEmail(""); };
  const colTitle = "font-display text-[15px] font-semibold leading-5 text-black";
  const bar = "mt-1.5 block h-0.5 w-6 bg-amber md:ml-auto";
  const stop = (e: React.MouseEvent) => e.preventDefault();
  return (
    <footer className="mt-20 overflow-hidden rounded-t-[40px] bg-gradient-to-b from-[#cce3ff] to-[#a2cdff] pt-14 sm:rounded-t-[80px] md:mt-[120px]">
      <div className="mx-auto max-w-[1008px] px-4 sm:px-6">
        <div className="grid gap-10 md:grid-cols-[1fr_auto]">
          <div className="md:pt-9"><div className="inline-flex h-12 items-center rounded-full bg-white px-6"><Logo light /></div>
            <p className="mt-6 max-w-[464px] text-[14px] leading-[26px] text-muted">Shift supply chain and loan compliance from bottleneck to AI-enabled confidence and operational excellence.</p>
            <div className="mt-4 flex gap-2"><Social label="Instagram" d="M7 3h10a4 4 0 014 4v10a4 4 0 01-4 4H7a4 4 0 01-4-4V7a4 4 0 014-4zm5 5a4 4 0 100 8 4 4 0 000-8zm5.5-1.5h.01" /><Social label="Email" d="M3 6h18v12H3zM3 7l9 6 9-6" /><Social label="WhatsApp" d="M3 21l1.6-4.6A8.5 8.5 0 1112 20.5a8.4 8.4 0 01-4-1z" /></div></div>
          <nav aria-label="Quick links" className="grid grid-cols-2 gap-x-10 gap-y-3 md:grid-cols-[auto_148px] md:gap-x-[58px] md:text-right">
            <ul className="space-y-5 md:pt-7">{["How it works?", "Check All Document Types", "Pricing", "Integrations"].map((l) => <li key={l}><a href="#" onClick={stop} className="group inline-flex items-center gap-2 whitespace-nowrap text-[15px] font-medium leading-5 text-black transition-colors hover:text-brand md:flex md:justify-end">{l}<span className="h-4 w-0.5 rounded bg-amber transition-all duration-200 group-hover:h-5 group-hover:bg-brand" /></a></li>)}</ul>
            <div><h3 className={colTitle}>Solutions<span className={bar} /></h3><ul className="mt-4 space-y-[20px]">{["Accounts Payable", "Supply Chain", "Consumer Loans", "ID Card"].map((l) => <li key={l}><a href="#" onClick={stop} className={link}>{l}</a></li>)}</ul></div>
          </nav>
        </div>

        <div className="mt-12 grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-3 md:flex md:justify-between md:gap-0 md:text-right">
          {COLS.map(([title, links]) => (
            <div key={title} className="md:min-w-[100px]"><h3 className={colTitle}>{title}<span className={bar} /></h3>
              <ul className="mt-4 space-y-[20px]">{links.map((l, i) => <li key={l}><a href="#" onClick={stop} className={title === "Industries" && i === 0 ? "inline-block rounded-full bg-brand px-3.5 py-1 text-[15px] font-semibold text-white" : link}>{l}</a></li>)}</ul></div>
          ))}
        </div>

        <form onSubmit={submit} noValidate className="mt-16 flex flex-col gap-4 md:flex-row md:items-center" aria-label="Newsletter">
          <p className="shrink-0 font-display text-[22px] leading-9 text-black">Our Newsletter on Latest Trends</p>
          <div className="flex-1">
            <label htmlFor="nl" className="sr-only">Email address</label>
            <input id="nl" type="email" value={email} onChange={(e) => { setEmail(e.target.value); setOk(false); }} placeholder="Enter your E-mail address" aria-invalid={!!err} aria-describedby="nl-msg" className={`h-12 w-full rounded-full border bg-white px-6 text-center text-[14px] font-light text-ink outline-none transition-shadow placeholder:text-muted focus:ring-2 focus:ring-brand/30 ${err ? "border-red-500" : "border-brand/30"}`} />
            <p id="nl-msg" role="status" className={`mt-1 min-h-4 text-center text-[12px] ${err ? "text-red-600" : "text-brand-dark"}`}>{err ?? (ok ? "Thanks — you're subscribed!" : "")}</p>
          </div>
          <button type="submit" className="btn-primary inline-flex h-12 items-center justify-center gap-2 rounded-full px-7 text-[16px] font-semibold">Subscribe <Arrow /></button>
        </form>

        <hr className="mt-6 border-0 border-t border-brand/25" />
        <div className="mt-10 grid gap-8 md:grid-cols-2 md:gap-[60px]">
          {[["India", "City Tower, Sixth Floor, 17,\nBoat Club Road, Pune, India", "+91 94220 84589", "sales@loremispu.com", true], ["USA", "Lorem ipsum, Inc.\n371 Hoes Lane, Suite 200, Piscataway, NJ 08854, USA", "+1 (973) 791-8875", "sales@loremispu.com", false]].map(([c, a, p, m, on]) => (
            <address key={c as string} className="not-italic"><p className="flex items-baseline gap-4 text-[18px] leading-6 text-black"><b className="font-bold">{c}</b><span className="font-display font-medium">Lorem ipsum</span></p><p className="mt-3 whitespace-pre-line text-[15px] leading-[22px] text-muted">{a}</p>
              <p className="mt-5 flex flex-wrap items-center gap-x-8 gap-y-3 text-[14px] leading-5">
                <a className={`inline-flex items-center gap-3 hover:underline ${on ? "font-medium text-brand" : "text-muted"}`} href={`tel:${(p as string).replace(/[^+\d]/g, "")}`}><span className={`grid h-8 w-8 place-items-center rounded-full ${on ? "bg-brand-deep text-white" : "bg-white text-brand"}`}><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 005 5L15 13l5 2v4a2 2 0 01-2 2A16 16 0 013 6a2 2 0 012-2" /></svg></span>{p}</a>
                <a className="inline-flex items-center gap-3 text-muted hover:underline" href={`mailto:${m}`}><span className="grid h-8 w-8 place-items-center rounded-full bg-white text-brand"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 6h18v12H3zM3 7l9 6 9-6" /></svg></span>{m}</a></p></address>
          ))}
        </div>
        <div className="mt-10 flex flex-col justify-between gap-3 text-[14px] text-brand sm:flex-row">
          <p className="flex flex-wrap items-center gap-x-3">{["Privacy Policy", "Terms & Conditions", "Cookie Policy", "DPA"].map((l, i) => <span key={l} className="inline-flex items-center gap-3">{i > 0 && <span aria-hidden="true" className="text-[10px] text-[#64a1e9]">|</span>}<a href="#" onClick={stop} className="transition-colors hover:text-brand-dark hover:underline">{l}</a></span>)}</p>
          <p>© KlearStack 2026</p>
        </div>
        <p aria-hidden="true" className="-mb-[0.18em] mt-6 select-none overflow-hidden whitespace-nowrap text-center text-[19vw] font-bold leading-[0.85] text-transparent md:mt-4 md:text-[200px]" style={{ backgroundImage: "linear-gradient(180deg, rgba(255,255,255,.55), rgba(255,255,255,0))", WebkitBackgroundClip: "text", backgroundClip: "text", maxHeight: "0.78em" }}>Lorem Ipsu</p>
      </div>
    </footer>
  );
}
