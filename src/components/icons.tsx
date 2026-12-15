/* eslint-disable @next/next/no-img-element */
// Every icon below is the exact asset exported from the Figma file (see /public/icons).
export const Arrow = ({ className = "" }: { className?: string }) => (
  <img src="/icons/arrow-btn.png" width={16} height={16} alt="" aria-hidden="true" className={`arrow shrink-0 ${className}`} />
);
export const ArrowRight = ({ className = "" }: { className?: string }) => (
  <img src="/icons/arrow-right.svg" width={20} height={20} alt="" aria-hidden="true" className={`arrow shrink-0 ${className}`} />
);
export const Caret = ({ open = false, size = 20 }: { open?: boolean; size?: number }) => (
  <img src="/icons/caret.svg" width={size} height={size} alt="" aria-hidden="true" className={`shrink-0 transition-transform duration-200 ${open ? "rotate-180" : ""}`} />
);
export const SealCheck = () => <img src="/icons/seal-check.svg" width={36} height={36} alt="" aria-hidden="true" className="shrink-0" />;
export const CheckCircle = () => <img src="/icons/check.svg" width={20} height={20} alt="" aria-hidden="true" className="shrink-0" />;
export const Logo = ({ className = "h-11 w-[186px]" }: { light?: boolean; className?: string }) => (
  <img src="/logo.svg" width={186} height={44} alt="KlearStack" className={`max-w-none ${className}`} />
);
