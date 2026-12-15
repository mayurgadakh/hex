// Google Apps Script — receives leads from the Next.js API route and appends a row.
// Setup: Extensions > Apps Script > paste this > set SECRET below (same value as SHEETS_WEBHOOK_SECRET in Vercel)
// > Deploy > New deployment > Web app > Execute as: Me, Who has access: Anyone > copy the /exec URL.
const SECRET = "PASTE_A_LONG_RANDOM_STRING_HERE";
const SHEET_NAME = "Leads";

function doPost(e) {
  try {
    const d = JSON.parse(e.postData.contents);
    if (d.secret !== SECRET) return out({ ok: false, error: "unauthorized" });
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sh = ss.getSheetByName(SHEET_NAME) || ss.insertSheet(SHEET_NAME);
    if (sh.getLastRow() === 0) sh.appendRow(["Timestamp", "Name", "Email", "Phone", "Solution", "Documents", "Pain point"]);
    const safe = (v) => { v = String(v || ""); return /^[=+\-@]/.test(v) ? "'" + v : v; }; // block formula injection
    sh.appendRow([d.timestamp, safe(d.name), safe(d.email), safe(d.phone), safe(d.solution), safe(d.docCount), safe(d.message)]);
    return out({ ok: true });
  } catch (err) {
    return out({ ok: false, error: "bad request" });
  }
}
function out(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
