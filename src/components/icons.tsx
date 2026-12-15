export const Arrow = ({ className = "" }: { className?: string }) => (
  <svg className={`arrow ${className}`} width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M3 8h10m0 0L9 4m4 4L9 12" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"/></svg>
);
export const Caret = ({ open = false }: { open?: boolean }) => (
  <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true" className={`transition-transform duration-200 ${open ? "rotate-180" : ""}`}><path d="M2.5 4.5L6 8l3.5-3.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
);
export const SealCheck = () => (
  <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l2.4 1.8 3-.1 1 2.8 2.5 1.7-.9 2.9.9 2.9-2.5 1.7-1 2.8-3-.1L12 22l-2.4-1.8-3 .1-1-2.8L3.1 16l.9-2.9L3.1 10l2.5-1.7 1-2.8 3 .1z" fill="#1873de"/><path d="M8.5 12.2l2.4 2.4 4.6-4.8" stroke="#fff" strokeWidth="1.8" fill="none" strokeLinecap="round" strokeLinejoin="round"/></svg>
);
export const CheckCircle = () => (
  <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="10" fill="#d99723"/><path d="M6 10.3l2.6 2.6L14 7.5" stroke="#fff" strokeWidth="1.8" fill="none" strokeLinecap="round" strokeLinejoin="round"/></svg>
);
export const Logo = ({ light = false }: { light?: boolean }) => (
  <span className="inline-flex items-center gap-1.5 text-[20px] sm:gap-2 sm:text-[26px] font-bold tracking-tight">
    <svg width="26" height="26" viewBox="0 0 32 32" aria-hidden="true"><path d="M5 5l9 11-9 11h6l9-11-9-11z" fill="#fabf5a"/><path d="M14 5l9 11-9 11h6l9-11-9-11z" fill="#1873de"/></svg>
    <span className={light ? "text-brand-dark" : "text-brand"}>Klear<span className="font-normal">Stack</span></span>
  </span>
);
