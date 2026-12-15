"use client";
import { useEffect, useId, useRef, useState } from "react";
import { Caret } from "./icons";

type Props = { label: string; value: string; options: string[]; onChange: (v: string) => void; onBlur?: () => void; error?: string | null; placeholder: string; id?: string; className?: string; compact?: boolean };

export default function Select({ label, value, options, onChange, onBlur, error, placeholder, id, className = "", compact }: Props) {
  const [open, setOpen] = useState(false);
  const [hi, setHi] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  const uid = useId(); const listId = `${uid}-list`; const errId = `${uid}-err`;

  useEffect(() => {
    const h = (e: MouseEvent) => { if (!ref.current?.contains(e.target as Node)) { if (open) onBlur?.(); setOpen(false); } };
    document.addEventListener("mousedown", h); return () => document.removeEventListener("mousedown", h);
  }, [open, onBlur]);

  const choose = (v: string) => { onChange(v); setOpen(false); onBlur?.(); };
  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") { setOpen(false); return; }
    if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); if (!open) { setOpen(true); setHi(Math.max(0, options.indexOf(value))); } else setHi((h) => (h + (e.key === "ArrowDown" ? 1 : -1) + options.length) % options.length); }
    if ((e.key === "Enter" || e.key === " ") && open) { e.preventDefault(); choose(options[hi]); }
    if (e.key === "Tab" && open) { setOpen(false); onBlur?.(); }
  };

  return (
    <div ref={ref} className={`relative ${className}`}>
      <button type="button" id={id} role="combobox" aria-label={label} aria-expanded={open} aria-controls={listId} aria-haspopup="listbox" aria-invalid={!!error} aria-describedby={error ? errId : undefined}
        onClick={() => { setOpen((o) => !o); setHi(Math.max(0, options.indexOf(value))); }} onKeyDown={onKey}
        className={`flex w-full items-center justify-between gap-2 rounded-lg border bg-white px-4 text-left text-[14px] transition-colors hover:border-brand/60 ${compact ? "h-10 bg-[#f1f5f9]" : "h-[52px]"} ${error ? "border-red-500" : "border-slate-200"} ${value ? "text-ink" : "text-body"}`}>
        <span className="truncate">{value || placeholder}</span><span className="text-brand"><Caret open={open} /></span>
      </button>
      {open && (
        <ul id={listId} role="listbox" aria-label={label} className="pop-in absolute left-0 right-0 z-30 mt-1 max-h-60 overflow-auto rounded-xl bg-white p-1 shadow-pop ring-1 ring-black/5">
          {options.map((o, i) => (
            <li key={o} role="option" aria-selected={o === value} onMouseEnter={() => setHi(i)} onMouseDown={(e) => e.preventDefault()} onClick={() => choose(o)}
              className={`cursor-pointer rounded-lg px-3 py-2.5 text-[14px] ${i === hi ? "bg-page text-brand" : "text-body"} ${o === value ? "font-semibold" : ""}`}>{o}</li>
          ))}
        </ul>
      )}
      {error && <p id={errId} role="alert" className="mt-1.5 text-[12px] text-red-600">{error}</p>}
    </div>
  );
}
