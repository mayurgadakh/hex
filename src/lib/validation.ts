// Shared by the browser (UX) and the API route (the real enforcement).
export const FREE_EMAIL_DOMAINS = new Set([
  "gmail.com","googlemail.com","yahoo.com","yahoo.in","yahoo.co.in","yahoo.co.uk","ymail.com","outlook.com","outlook.in","hotmail.com","hotmail.co.uk",
  "live.com","msn.com","icloud.com","me.com","mac.com","proton.me","protonmail.com","pm.me","rediffmail.com","rediff.com","aol.com","gmx.com","gmx.net",
  "mail.com","zoho.com","zohomail.in","yandex.com","yandex.ru","mail.ru","inbox.com","fastmail.com","tutanota.com","tuta.io","hey.com","qq.com","163.com","126.com",
  "sina.com","naver.com","rocketmail.com","mailinator.com","guerrillamail.com","10minutemail.com","tempmail.com","sharklasers.com","yopmail.com","trashmail.com",
]);

export const SOLUTIONS = ["Accounts Payable","Supply Chain","Consumer Loans","ID Card / KYC","Invoice Processing","Other"];
export const DOC_COUNTS = ["Less than 1,000 / month","1,000 – 10,000 / month","10,000 – 50,000 / month","50,000+ / month"];

export type LeadFields = { name: string; phone: string; email: string; solution: string; docCount: string; message: string };
export type FieldErrors = Partial<Record<keyof LeadFields, string>>;

const EMAIL_RE = /^[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]+@[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?(?:\.[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?)+$/;

export function validateEmail(v: string, { business = true } = {}): string | null {
  const e = v.trim().toLowerCase();
  if (!e) return "Please enter your work email.";
  if (e.length > 254 || !EMAIL_RE.test(e)) return "That doesn't look like a valid email address (e.g. name@company.com).";
  if (business) {
    const domain = e.split("@")[1];
    if (FREE_EMAIL_DOMAINS.has(domain)) return "Please use your work email — personal addresses like Gmail or Yahoo aren't accepted.";
  }
  return null;
}

export function normalizePhone(v: string): string {
  return v.replace(/[\s().-]/g, "");
}

export function validatePhone(v: string): string | null {
  const p = normalizePhone(v);
  if (!p) return "Please enter your contact number.";
  if (!/^\+?\d+$/.test(p)) return "Use digits only, with an optional country code like +91.";
  if (p.startsWith("+")) {
    const digits = p.slice(1);
    if (digits.length < 8 || digits.length > 15) return "Enter a valid number with country code (8–15 digits after +).";
    if (digits.startsWith("91") && !/^[6-9]\d{9}$/.test(digits.slice(2))) return "Indian numbers need 10 digits starting with 6–9, e.g. +91 98765 43210.";
    return null;
  }
  const local = p.startsWith("0") ? p.slice(1) : p;
  if (!/^[6-9]\d{9}$/.test(local)) return "Enter a 10-digit mobile number, or add a country code like +1 for other countries.";
  return null;
}

export function validateName(v: string): string | null {
  const n = v.trim();
  if (!n) return "Please tell us your name.";
  if (n.length < 2) return "Name looks too short.";
  if (n.length > 80) return "Name is too long (max 80 characters).";
  if (!/^[\p{L}][\p{L}\p{M} .'’-]*$/u.test(n)) return "Names can only include letters, spaces, apostrophes and hyphens.";
  return null;
}

export function validateLead(f: LeadFields): FieldErrors {
  const errors: FieldErrors = {};
  const n = validateName(f.name); if (n) errors.name = n;
  const p = validatePhone(f.phone); if (p) errors.phone = p;
  const e = validateEmail(f.email); if (e) errors.email = e;
  if (!SOLUTIONS.includes(f.solution)) errors.solution = "Please choose the solution you need.";
  if (!DOC_COUNTS.includes(f.docCount)) errors.docCount = "Please choose your document volume.";
  if (f.message.length > 1000) errors.message = "Please keep this under 1000 characters.";
  return errors;
}

export function validateSingle(key: keyof LeadFields, f: LeadFields): string | null {
  return validateLead(f)[key] ?? null;
}

/** Strip control chars, collapse whitespace, cap length. */
export function clean(v: unknown, max: number): string {
  return String(v ?? "").replace(/[\u0000-\u0008\u000B-\u001F\u007F]/g, "").trim().slice(0, max);
}
export const escapeHtml = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
