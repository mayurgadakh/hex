"use client";
import { useEffect, useRef, useState } from "react";
import { Arrow, ArrowRight, Caret, Logo, SealCheck } from "./icons";

type Menu = { label: string; items?: string[]; mega?: { title: string; links: string[] }[] };
const MENUS: Menu[] = [
  { label: "Product", items: ["How it works", "Features", "Security & Compliance", "Integrations"] },
  {
    label: "Solutions",
    mega: [
      { title: "Capabilities", links: ["Data Processing", "Data Extraction", "Data Interpretation", "Straight Through Processing (STP)"] },
      { title: "Features", links: ["Fraud Detection", "Compliance Checks", "Audit Trail", "Validation Rules"] },
      { title: "Integration", links: ["SAP", "Tally", "QuickBooks", "REST API"] },
      { title: "Document Types", links: ["Invoices", "Bank Cheques", "KYC Documents", "Bills of Lading"] },
    ],
  },
  { label: "Industries", items: ["BFSI", "Healthcare", "Telecom", "Manufacturing"] },
  { label: "Pricing" },
  { label: "Resources", items: ["Blog", "Guides", "Newsroom", "API Documentation"] },
  { label: "Company", items: ["About", "Contact", "Careers"] },
];

export default function Header() {
  const [open, setOpen] = useState<string | null>(null);
  const [active, setActive] = useState<string | null>(null);
  const [megaTab, setMegaTab] = useState(0);
  const [drawer, setDrawer] = useState(false);
  const [stuck, setStuck] = useState(false);
  const [acc, setAcc] = useState<string | null>(null);
  const navRef = useRef<HTMLElement>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") { setOpen(null); setDrawer(false); } };
    const onDown = (e: MouseEvent) => { if (navRef.current && !navRef.current.contains(e.target as Node)) setOpen(null); };
    const onScroll = () => { setOpen(null); setStuck(window.scrollY > 8); };
    document.addEventListener("keydown", onKey); document.addEventListener("mousedown", onDown);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => { document.removeEventListener("keydown", onKey); document.removeEventListener("mousedown", onDown); window.removeEventListener("scroll", onScroll); };
  }, []);
  useEffect(() => { document.body.style.overflow = drawer ? "hidden" : ""; }, [drawer]);

  const hoverOpen = (l: string) => { clearTimeout(closeTimer.current); setOpen(l); };
  const hoverClose = () => { closeTimer.current = setTimeout(() => setOpen(null), 140); };
  const pick = (label: string) => { setActive(label); setOpen(null); setDrawer(false); };

  return (
    <header className="sticky top-0 z-50 px-3 pt-3 sm:px-6">
      <nav ref={navRef} aria-label="Primary" className={`mx-auto flex h-14 max-w-[1152px] items-center justify-between rounded-full border border-white/70 bg-white/70 pl-5 pr-2 backdrop-blur-md transition-shadow duration-300 ${stuck ? "shadow-pop" : "shadow-card"}`}>
        <a href="#top" className="shrink-0 rounded-full" aria-label="KlearStack home"><Logo className="h-8 w-[136px] sm:h-11 sm:w-[186px]" /></a>

        <ul className="hidden min-w-0 items-center lg:flex">
          {MENUS.map((m) => {
            const isOpen = open === m.label, isActive = active === m.label, hasMenu = !!(m.items || m.mega);
            return (
              <li key={m.label} className="relative" onMouseEnter={() => hasMenu && hoverOpen(m.label)} onMouseLeave={() => hasMenu && hoverClose()}>
                <button type="button" aria-haspopup={hasMenu || undefined} aria-expanded={hasMenu ? isOpen : undefined}
                  onClick={() => (hasMenu ? setOpen(isOpen ? null : m.label) : pick(m.label))}
                  className={`group relative flex items-center gap-1 rounded-full px-2 py-2 text-[13px] transition-colors ${isActive || isOpen ? "font-semibold text-amber" : "font-normal text-black hover:font-semibold hover:text-amber"}`}>
                  <span className="inline-grid"><span className="col-start-1 row-start-1">{m.label}</span><span aria-hidden="true" className="invisible col-start-1 row-start-1 font-semibold">{m.label}</span></span>{hasMenu && <Caret open={isOpen} size={14} />}
                  <span className={`absolute inset-x-2 -bottom-0.5 h-0.5 origin-left rounded bg-current transition-transform duration-200 ${isActive || isOpen ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100"}`} />
                </button>
                {isOpen && m.items && (
                  <div className="pop-in absolute left-0 top-full mt-3 w-52 rounded-2xl bg-white p-2 shadow-pop ring-1 ring-black/5">
                    {m.items.map((it) => (
                      <button key={it} onClick={() => pick(m.label)} className="block w-full rounded-lg px-3 py-2 text-left text-[13px] text-body transition-colors hover:bg-page hover:text-brand">{it}</button>
                    ))}
                  </div>
                )}
                {isOpen && m.mega && (
                  <div className="pop-in absolute left-0 top-full mt-3 flex w-[558px] overflow-hidden rounded-2xl bg-white shadow-pop ring-1 ring-black/5">
                    <div role="tablist" aria-orientation="vertical" className="w-[233px] shrink-0 border-r border-slate-100 p-4">
                      {m.mega.map((g, i) => (
                        <button key={g.title} role="tab" aria-selected={megaTab === i} onMouseEnter={() => setMegaTab(i)} onFocus={() => setMegaTab(i)} onClick={() => setMegaTab(i)}
                          className={`mb-2 flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-[15px] transition-colors ${megaTab === i ? "bg-[#dfeeff] font-semibold text-brand-deep" : "font-medium text-ink hover:bg-page"}`}>
                          <SealCheck />{g.title}
                        </button>
                      ))}
                    </div>
                    <ul role="tabpanel" className="flex-1 px-6 py-6">
                      {m.mega[megaTab].links.map((l, i) => (
                        <li key={l}>
                          <button onClick={() => pick(m.label)} className={`group/l flex w-full items-center gap-2 rounded-md py-[14px] text-left text-[14px] leading-[22px] transition-colors hover:text-brand ${i === 0 ? "font-semibold text-brand-deep" : "text-body"}`}>
                            {l}{i === 0 && <ArrowRight />}
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </li>
            );
          })}
        </ul>

        <div className="flex items-center gap-2">
          <a href="#demo" className="group hidden whitespace-nowrap h-12 items-center rounded-full border-[1.5px] border-brand bg-white px-6 text-[15px] font-semibold text-brand-dark transition-colors hover:bg-brand hover:text-white min-[1200px]:inline-flex min-[1200px]:items-center min-[1200px]:gap-2">Try it for Free <ArrowRight className="group-hover:brightness-0 group-hover:invert" /></a>
          <a href="#demo" className="btn-primary inline-flex items-center gap-2 h-12 whitespace-nowrap rounded-full px-4 text-[13px] font-semibold sm:px-6 sm:text-[16px]"><span className="sm:hidden">Free Demo</span><span className="hidden sm:inline">Get Free Demo</span> <Arrow /></a>
          <button type="button" className="grid h-10 w-10 place-items-center rounded-full text-ink hover:bg-white lg:hidden" aria-label="Open menu" aria-expanded={drawer} aria-controls="mobile-drawer" onClick={() => setDrawer(true)}>
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none"><path d="M3 6h14M3 10h14M3 14h14" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/></svg>
          </button>
        </div>
      </nav>

      <div className={`fixed inset-0 z-[60] lg:hidden ${drawer ? "" : "pointer-events-none"}`} aria-hidden={!drawer}>
        <div className={`absolute inset-0 bg-ink/40 transition-opacity duration-300 ${drawer ? "opacity-100" : "opacity-0"}`} onClick={() => setDrawer(false)} />
        <aside id="mobile-drawer" role="dialog" aria-modal="true" aria-label="Menu" className={`absolute right-0 top-0 flex h-full w-[86%] max-w-sm flex-col bg-white shadow-pop transition-transform duration-300 ${drawer ? "translate-x-0" : "translate-x-full"}`}>
          <div className="flex items-center justify-between p-4"><Logo /><button aria-label="Close menu" tabIndex={drawer ? 0 : -1} onClick={() => setDrawer(false)} className="grid h-10 w-10 place-items-center rounded-full hover:bg-page">✕</button></div>
          <ul className="flex-1 overflow-y-auto px-4">
            {MENUS.map((m) => {
              const links = m.items ?? m.mega?.flatMap((g) => g.links.map((l) => l)) ?? [];
              const isOpen = acc === m.label;
              return (
                <li key={m.label} className="border-b border-slate-100">
                  <button tabIndex={drawer ? 0 : -1} aria-expanded={links.length ? isOpen : undefined} onClick={() => (links.length ? setAcc(isOpen ? null : m.label) : pick(m.label))}
                    className={`flex w-full items-center justify-between py-4 text-left text-[15px] font-medium ${active === m.label ? "text-amber" : "text-ink"}`}>
                    {m.label}{links.length > 0 && <Caret open={isOpen} />}
                  </button>
                  <div className={`grid transition-all duration-300 ${isOpen ? "grid-rows-[1fr] pb-3" : "grid-rows-[0fr]"}`}>
                    <div className="overflow-hidden">
                      {m.mega
                        ? m.mega.map((g) => (<div key={g.title} className="mb-2"><p className="px-2 py-1 text-[11px] font-bold uppercase tracking-wider text-brand">{g.title}</p>{g.links.map((l) => <button key={l} tabIndex={isOpen && drawer ? 0 : -1} onClick={() => pick(m.label)} className="block w-full rounded-md px-2 py-2 text-left text-[14px] text-body hover:text-brand">{l}</button>)}</div>))
                        : links.map((l) => <button key={l} tabIndex={isOpen && drawer ? 0 : -1} onClick={() => pick(m.label)} className="block w-full rounded-md px-2 py-2 text-left text-[14px] text-body hover:text-brand">{l}</button>)}
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
          <div className="space-y-2 p-4"><a href="#demo" tabIndex={drawer ? 0 : -1} onClick={() => setDrawer(false)} className="btn-primary flex items-center justify-center gap-2 rounded-full py-3 text-sm font-semibold">Get Free Demo <Arrow /></a></div>
        </aside>
      </div>
    </header>
  );
}
