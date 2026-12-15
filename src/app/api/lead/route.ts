import { NextResponse } from "next/server";
import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";
import { clean, escapeHtml, validateLead, normalizePhone, type LeadFields } from "@/lib/validation";

const SITE_ORIGIN_ALLOW = (process.env.ALLOWED_ORIGINS ?? "").split(",").map((s) => s.trim()).filter(Boolean);

let limiter: Ratelimit | null = null;
function getLimiter() {
  if (limiter || !process.env.UPSTASH_REDIS_REST_URL || !process.env.UPSTASH_REDIS_REST_TOKEN) return limiter;
  limiter = new Ratelimit({ redis: Redis.fromEnv(), limiter: Ratelimit.slidingWindow(5, "10 m"), prefix: "lead" });
  return limiter;
}
const mem = new Map<string, number[]>(); // dev fallback only
function memLimit(ip: string) {
  const now = Date.now(), hits = (mem.get(ip) ?? []).filter((t) => now - t < 600_000);
  hits.push(now); mem.set(ip, hits); return hits.length <= 5;
}

const fail = (status: number, message: string, extra: object = {}) => NextResponse.json({ ok: false, message, ...extra }, { status });

function originAllowed(req: Request) {
  const origin = req.headers.get("origin");
  if (!origin) return false;
  const host = req.headers.get("host");
  try {
    const o = new URL(origin);
    return o.host === host || SITE_ORIGIN_ALLOW.includes(o.origin);
  } catch { return false; }
}

async function withTimeout<T>(p: (s: AbortSignal) => Promise<T>, ms = 8000): Promise<T> {
  const c = new AbortController(); const t = setTimeout(() => c.abort(), ms);
  try { return await p(c.signal); } finally { clearTimeout(t); }
}

// HubSpot is moving to dated API versions; legacy private apps can no longer be created, so we use a Service Key.
// We try the documented dated path first and fall back to /crm/v3 if the account doesn't serve it (404).
const HS_BASES = ["https://api.hubapi.com/crm/objects/2026-09/contacts", "https://api.hubapi.com/crm/v3/objects/contacts"];

async function pushHubspot(l: LeadFields) {
  const token = process.env.HUBSPOT_TOKEN; if (!token) throw new Error("HUBSPOT_TOKEN missing");
  const [first, ...rest] = l.name.split(" ");
  const properties = {
    email: l.email, firstname: first, lastname: rest.join(" ") || "-", phone: l.phone,
    message: `Solution: ${l.solution}\nDocuments: ${l.docCount}\nPain point: ${l.message || "-"}`,
    lifecyclestage: "lead",
  };
  const headers = { Authorization: `Bearer ${token}`, "Content-Type": "application/json" };
  let lastStatus = 0;
  for (const base of HS_BASES) {
    const res = await withTimeout((signal) => fetch(base, { method: "POST", headers, body: JSON.stringify({ properties }), signal }));
    lastStatus = res.status;
    if (res.status === 404) continue; // path not served for this account → try next base
    if (res.status === 409) { // contact exists → update by email (idempotent re-submits)
      const up = await withTimeout((signal) => fetch(`${base}/${encodeURIComponent(l.email)}?idProperty=email`, { method: "PATCH", headers, body: JSON.stringify({ properties }), signal }));
      if (!up.ok) throw new Error(`HubSpot update ${up.status}`);
      return;
    }
    if (!res.ok) throw new Error(`HubSpot ${res.status}`);
    return;
  }
  throw new Error(`HubSpot ${lastStatus}`);
}

async function pushSheet(l: LeadFields) {
  const url = process.env.SHEETS_WEBHOOK_URL, secret = process.env.SHEETS_WEBHOOK_SECRET;
  if (!url || !secret) throw new Error("Sheets webhook not configured");
  const res = await withTimeout((signal) => fetch(url, { method: "POST", redirect: "follow", headers: { "Content-Type": "text/plain" }, signal,
    body: JSON.stringify({ secret, timestamp: new Date().toISOString(), ...l }) }));
  const body = await res.text();
  if (!res.ok || !body.includes('"ok":true')) throw new Error(`Sheets ${res.status}`);
}

async function sendEmail(l: LeadFields, status: Record<string, string>) {
  const key = process.env.RESEND_API_KEY, from = process.env.RESEND_FROM, to = process.env.NOTIFY_TO ?? "ai-labs@hexanovate.com";
  if (!key || !from) throw new Error("Resend not configured");
  const row = (k: string, v: string) => `<tr><td style="padding:6px 12px;color:#48586a"><b>${k}</b></td><td style="padding:6px 12px">${escapeHtml(v) || "-"}</td></tr>`;
  const failed = Object.entries(status).filter(([, v]) => v !== "ok");
  const html = `<div style="font-family:Inter,Arial,sans-serif"><h2>New KlearStack enquiry</h2>
  <table style="border-collapse:collapse">${row("Name", l.name)}${row("Email", l.email)}${row("Phone", l.phone)}${row("Solution", l.solution)}${row("Documents", l.docCount)}${row("Pain point", l.message)}${row("Received", new Date().toISOString())}</table>
  <h3>Delivery status</h3><ul>${Object.entries(status).map(([k, v]) => `<li>${k}: ${v === "ok" ? "✅ ok" : "❌ failed — add manually"}</li>`).join("")}</ul></div>`;
  const res = await withTimeout((signal) => fetch("https://api.resend.com/emails", { method: "POST", signal,
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from, to: [to], reply_to: l.email, subject: `${failed.length ? "[ACTION NEEDED] " : ""}New enquiry: ${l.name} (${l.email})`, html }) }));
  if (!res.ok) throw new Error(`Resend ${res.status}`);
}

export async function POST(req: Request) {
  if (!originAllowed(req)) return fail(403, "Request not allowed.");
  if (!(req.headers.get("content-type") ?? "").includes("application/json")) return fail(415, "Unsupported request.");

  const ip = (req.headers.get("x-forwarded-for") ?? "unknown").split(",")[0].trim();
  const rl = getLimiter();
  const allowed = rl ? (await rl.limit(ip)).success : memLimit(ip);
  if (!allowed) return fail(429, "Too many submissions. Please try again in a few minutes.");

  let raw: Record<string, unknown>;
  try { raw = await req.json(); } catch { return fail(400, "Invalid request."); }
  if (raw.website) return NextResponse.json({ ok: true }); // honeypot: pretend success, store nothing

  const lead: LeadFields = {
    name: clean(raw.name, 80), phone: normalizePhone(clean(raw.phone, 25)), email: clean(raw.email, 254).toLowerCase(),
    solution: clean(raw.solution, 60), docCount: clean(raw.docCount, 60), message: clean(raw.message, 1000),
  };
  const errors = validateLead(lead);
  if (Object.keys(errors).length) return fail(422, "Please fix the highlighted fields.", { errors });

  const [crm, sheet] = await Promise.allSettled([pushHubspot(lead), pushSheet(lead)]);
  const status: Record<string, string> = { CRM: crm.status === "fulfilled" ? "ok" : "failed", "Google Sheet": sheet.status === "fulfilled" ? "ok" : "failed" };
  for (const [k, r] of [["CRM", crm], ["Sheet", sheet]] as const) if (r.status === "rejected") console.error(`[lead] ${k} failed:`, (r.reason as Error)?.message);
  let emailOk = true;
  try { await sendEmail(lead, status); } catch (e) { emailOk = false; console.error("[lead] email failed:", (e as Error).message); }

  // Succeed if the lead was captured anywhere durable; never show provider errors to the user.
  if (status.CRM === "ok" || status["Google Sheet"] === "ok" || emailOk) return NextResponse.json({ ok: true });
  console.error("[lead] ALL SINKS FAILED", JSON.stringify({ email: lead.email, name: lead.name }));
  return fail(502, "We couldn't save your request right now. Please try again in a minute or email us directly.");
}
