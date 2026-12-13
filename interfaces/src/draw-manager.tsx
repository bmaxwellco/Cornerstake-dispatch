import { useSyncExternalStore as useSyncExternalStoreMB } from 'react';

import React, { useState, useMemo, useEffect } from 'react';
import {
initializeBlock,
useBase,
useRecords,
expandRecord,
} from '@airtable/blocks/interface/ui';

// ── Table IDs ─────────────────────────────────────────────────────────
const JOB_TABLE_ID = 'tblvUqxhBS6JYmRU1';
const DRAWS_TABLE_ID = 'tblQOVRvIFmycP2Si';
const CR_TABLE_ID = 'tbluzVOV4rKdyiOuZ';

// ── Job fields ────────────────────────────────────────────────────────
const J_NAME = 'fldreXXwWHylHOUEA';
const J_CONTRACT_TYPE = 'fld9CbJqseYlwg3eL'; // Contract Type: Spec | Homeowner - Lump Sum
const J_ORIG_CONTRACT = 'fldtiGUuvN9hqvMoQ'; // Original Contract Price (homeowner jobs)
const J_REV_CONTRACT = 'fldbC7syWV0ACtzQV'; // Revised Contract Price (homeowner jobs)
const J_CLIENT = 'fldyPCznTORjjlfCh'; // Client / Owner (homeowner jobs)
// Homeowner contract type, matched by its choice ID (and the 'Homeowner' prefix as a fallback)
// so renaming it - Fixed Bid -> Lump Sum on 11/9/26 - never turns homeowner jobs back into spec jobs.
const HOMEOWNER_CHOICE = 'sel2odrbDESpOnGGi';

// ── Draw fields ───────────────────────────────────────────────────────
const D_NUM = 'fldwZxchpCQJyLQrt';
const D_JOB = 'fld1Shq1fol90YQlT';
const D_DATE = 'fldrVyJEn57FXPMy0';
const D_TOTAL = 'fldE7PwgBLkcvPFOe';
const D_MISS_REC = 'fld9cFBfhTUVyW6He';
const D_MISS_LN = 'fldUkAanvCfmWBKAl';
const D_BACKUP = 'fldXBSpcmPEaSvIqY';
const D_BANK = 'fldy4AUzzGhaxhBew';
const D_STATUS = 'fldW0z4Kgh7MGQsFV';
const D_SUBMIT = 'fldray4E8BlUWmmNv';
const D_FUNDED_D = 'fld8V25FdzSx913d2';
const D_CR = 'fldzjIm9rSMUPCEVg';
const D_PACKET = 'fldkzTskT4KxvNJHL';
const D_CHECKS = 'fldob6cSi3HDiCYjT';
const D_APPROVAL = 'fld9gOJlK6zkPQhO8';
const D_FUNDED = 'fld0FdYYnP4JFdQir';
const D_VARIANCE = 'fldX6Vmpzw01Gm1bF';
const D_NOTES = 'fldM6qMeyziak5eSi';
const D_COPIES = 'fldk4kGhfsKETqA6U';
const D_CR_ATT = 'fldunqBoKCoCod3aa';

// ── Check Register fields ─────────────────────────────────────────────
const CR_VENDOR = 'fldv546FED4o2pauM';
const CR_DATE = 'fldOQk1zGX6568DW4';
const CR_AMOUNT = 'fld45ZMQrojbbWUqP';
const CR_RECEIPT = 'fldLwybPf2OhgV3Xq';
const CR_DESC = 'fldBcdLXI9kZiX4Ok';
const CR_CHECK_N = 'fldhvDZSEX0uxxAOG';
const CR_CHECK_C = 'fldkziHtzfMktZpZt';
const CR_LIEN = 'fldioYLJa0QSrvHch';
const CR_NEEDS_L = 'fldFO0vk6GrVB7Ojj';
const CR_PAY_TO = 'fldmzOr06NKLmE6fC';
const CR_INVOICE = 'fldTSwA3j5iOovnfl'; // Invoice # (aiText — extracted from receipt)
const CR_SUB_LNK = 'fldUUpXGxJTXjnwVu'; // Subcontractor link (multipleRecordLinks)
const CR_SUB_NAME = 'fldfB52ABzy33CkPo'; // Subcontractor company name (multipleLookupValues)

// ── Budget table ID & fields ──────────────────────────────────────────
const BUD_TABLE_ID = 'tbllh928KBntp8uFZ';
const B_JOB = 'fld0mVf12vQmQqKUU'; // Job link (reversed)
const B_CAT = 'fldMWbqrQtnveW4zU'; // Category (item description)
const B_DIV = 'flddhAjh7Vp8ovtXV'; // Division (1-Soft Costs … 30-Bank Fees)
const B_FORECAST = 'fld2jSTRmGYv6BFNv'; // Scheduled Value / Forecast
const B_SPENT = 'fldolgTJ8geC4CSUJ'; // Spent to Date
const B_EST_CMPL = 'fld4tDQn6FoWhqZDA'; // Balance to Finish
const B_CO = 'fldR510bVnJHa18ps'; // Change Orders
const B_CODE = 'fldwfJcdy89zfpFCr'; // Bank Cost Code
const CR_BUDGET = 'fldAn8FAS69tbVFOd'; // Budget Line item link (on CR records)
// Homeowner (lump sum) pay apps use the client's schedule of values instead of the builder's cost budget.
const B_CONTRACT_V = 'fldQvaCNBhtHjNmug'; // Contract Value (frozen from Forecast at signing)
const B_SOV_CHG = 'flddXK6MZVrePv4yv'; // Client SOV Changes (client reallocations + approved owner COs)
const B_INTERNAL = 'fldEzxlerPre3dq2L'; // Internal Only (never on a homeowner pay app)
const B_TRUEUPS = 'fld8Caw6a5ZGIGoTi'; // Billing True-Ups (billed to the client, not cost)
const B_OWNER_CO = 'fldVzhVdqHdnzjFVi'; // Owner CO total: approved owner change orders only (the client's contract changes)

// ── Cornerstake master: converted 12/12/26 from Lux Builders' page. Builder name, logo and accent come from Settings > Live.
const SETTINGS_TABLE = 'tbl0dq2LqgK5LPSG7';
const ST_SET = 'fldWcJeMtQ4B8NYu7';
const ST_BUILDER = 'fldHT0mJv3tp0M1EY';
const ST_LOGO = 'flddlfui9NH3MqJbJ';
const ST_ACCENT = 'fldWaJfwMt7pHxfuL';
const DEFAULT_ACCENT = '#0E9F8E';
let BRAND_NAME = '';
let BRAND_LOGO = '';
let ORANGE = DEFAULT_ACCENT; // accent; name kept from the Lux source
const INK = '#14171A';
const MUTED = '#5B6168';
const RULE = '#DCDDD8';
const RULE_STRONG = '#B7BAB3';
const PANEL = '#F6F6F3';
const ATTN = '#B45309';

const HEAD_FONT = "'Inter Tight', Inter, 'Segoe UI', system-ui, sans-serif";
const BODY_FONT = "'Inter Tight', Inter, 'Segoe UI', system-ui, sans-serif";
const PAGE_X = 40;

const EYEBROW: React.CSSProperties = {
fontSize: 12, fontWeight: 600, letterSpacing: '0.22em', textTransform: 'uppercase', color: MUTED,
};
const TH: React.CSSProperties = {
padding: '10px 12px', fontSize: 12, fontWeight: 700, letterSpacing: '0.18em',
textTransform: 'uppercase', color: MUTED, borderBottom: `1.5px solid ${RULE_STRONG}`, whiteSpace: 'nowrap', textAlign: 'left',
};
const TD: React.CSSProperties = {
padding: '11px 12px', borderBottom: `1px solid ${RULE}`, fontSize: 15, color: INK, verticalAlign: 'top',
};

function LuxMark({ size = 72 }: { size?: number }): React.ReactElement {
if (BRAND_LOGO) return <img src={BRAND_LOGO} alt={BRAND_NAME || 'Logo'} style={{ height: size, maxWidth: size * 3, objectFit: 'contain', display: 'block', flexShrink: 0 }} />;
return (
<svg width={size} height={size} viewBox="0 0 40 40" aria-label="Cornerstake HQ" style={{ flexShrink: 0 }}>
<rect x="7" y="7" width="26" height="26" fill="none" stroke="#B7BAB3" strokeWidth="1.5" strokeDasharray="3 3" />
<rect x="3" y="3" width="8" height="8" fill="#14171A" /><rect x="29" y="3" width="8" height="8" fill="#14171A" /><rect x="29" y="29" width="8" height="8" fill="#14171A" />
<rect x="3" y="29" width="8" height="8" fill={DEFAULT_ACCENT} />
</svg>
);
}

function Chip({ children, variant = 'outline' }: { children: React.ReactNode; variant?: 'outline' | 'solid' | 'open' }): React.ReactElement {
const styles: Record<string, React.CSSProperties> = {
outline: { background: 'transparent', color: INK, border: `1.5px solid ${INK}` },
solid: { background: INK, color: '#fff', border: `1.5px solid ${INK}` },
open: { background: 'transparent', color: ATTN, border: `1.5px dashed ${ATTN}`, fontWeight: 600 },
};
return (
<span style={{ display: 'inline-block', padding: '3px 14px', borderRadius: 999, fontSize: 14, lineHeight: 1.5, whiteSpace: 'nowrap', fontFamily: BODY_FONT, ...styles[variant] }}>{children}</span>
);
}

// ── Formatters ────────────────────────────────────────────────────────
function fmt(val: number | null | undefined): string {
if (val == null || Number.isNaN(val as number)) return '$0';
return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(val as number);
}

function parseNum(val: unknown): number {
if (val == null) return 0;
if (typeof val === 'number') return val;
const n = parseFloat(String(val).replace(/[$,]/g, ''));
return Number.isNaN(n) ? 0 : n;
}

function fmtCents(val: number | null | undefined): string {
if (val == null || isNaN(val as number)) return '—';
// Round to cents and turn -0 into 0 so tiny float leftovers never print as "-$0.00".
return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(Math.round((val as number) * 100) / 100 + 0);
}

function fmtDate(dateStr: string | null | undefined): string {
if (!dateStr) return '—';
const d = new Date(dateStr.length <= 10 ? dateStr + 'T00:00:00' : dateStr);
if (Number.isNaN(d.getTime())) return dateStr;
return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

// ── Attachment types ──────────────────────────────────────────────────
type Attachment = { id: string; url: string; filename: string; size?: number; type?: string; thumbnails?: { small?: { url: string }; large?: { url: string } } };

// ── AttachmentGrid ────────────────────────────────────────────────────
function AttachmentGrid({ attachments, label }: { attachments: Attachment[]; label: string }): React.ReactElement {
if (!attachments || attachments.length === 0) {
return (
<div style={{ padding: '16px 0', color: MUTED, fontSize: 15, borderBottom: `1px solid ${RULE}` }}>
No {label} attached
</div>
);
}
return (
<div style={{ display: 'flex', flexWrap: 'wrap', gap: 14, padding: '16px 0' }}>
{attachments.map((att) => {
const isImg = att.type?.startsWith('image/') || /\.(jpg|jpeg|png|gif|webp)$/i.test(att.filename);
const isPdf = att.type === 'application/pdf' || att.filename.toLowerCase().endsWith('.pdf');
const thumb = att.thumbnails?.small?.url || att.thumbnails?.large?.url;
return (
<a
key={att.id}
href={att.url}
target="_blank"
rel="noopener noreferrer"
style={{
display: 'flex', flexDirection: 'column', alignItems: 'stretch', gap: 8,
textDecoration: 'none', color: INK,
background: '#fff', border: `1.5px solid ${RULE_STRONG}`,
padding: 10, width: 120, boxSizing: 'border-box',
}}
>
{isImg && thumb ? (
<img src={thumb} alt={att.filename} style={{ width: '100%', height: 72, objectFit: 'cover', display: 'block' }} />
) : (
<div style={{
width: '100%', height: 72, display: 'flex', alignItems: 'center', justifyContent: 'center',
background: PANEL, borderTop: `3px solid ${isPdf ? ORANGE : INK}`, boxSizing: 'border-box',
fontFamily: HEAD_FONT, fontWeight: 600, fontSize: 18, letterSpacing: '0.16em', color: INK,
}}>
{isPdf ? 'PDF' : 'FILE'}
</div>
)}
<div style={{ fontSize: 12, color: MUTED, wordBreak: 'break-word', lineHeight: 1.35 }}>
{att.filename.length > 24 ? att.filename.slice(0, 22) + '…' : att.filename}
</div>
</a>
);
})}
</div>
);
}

function crLineLabel(r: { getCellValueAsString: (f: string) => string; id: string }): string {
const parts: string[] = [];
for (const f of [CR_SUB_NAME, CR_VENDOR, CR_DESC, CR_AMOUNT]) {
try {
const v = r.getCellValueAsString(f);
if (v) parts.push(v);
} catch {
/* field not available */
}
}
return parts.length ? parts.join(' — ') : r.id;
}

// ── Comments ──────────────────────────────────────────────────────────
// Opens the record's detail panel, where Airtable shows its comment thread (@mentions + notifications).
// Only shows when this page has a record detail page set for the table (with Comments turned on there).
function CommentsButton({ onClick, compact }: { onClick: () => void; compact?: boolean }): React.ReactElement {
return (
<button
type="button"
onClick={e => { e.stopPropagation(); onClick(); }}
title="Open this record's comments"
style={{
display: 'inline-flex', alignItems: 'center', gap: 5, padding: compact ? '3px 9px' : '6px 12px', border: `1.5px solid ${INK}`,
borderRadius: 4, background: '#fff', color: INK, fontSize: compact ? 12 : 14, fontWeight: 600, cursor: 'pointer',
whiteSpace: 'nowrap', fontFamily: BODY_FONT, boxSizing: 'border-box',
}}
>
<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={INK} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
</svg>
Comments
</button>
);
}

// ── AddFilesButton ────────────────────────────────────────────────────
const ADD_BTN: React.CSSProperties = {
padding: '9px 16px', borderRadius: 8, fontSize: 12, fontWeight: 700, fontFamily: BODY_FONT,
background: '#fff', color: INK, border: `1.5px solid ${INK}`, cursor: 'pointer',
letterSpacing: '0.18em', textTransform: 'uppercase', whiteSpace: 'nowrap',
};

function AddFilesButton({ onClick, disabled }: { onClick: () => void; disabled?: boolean }): React.ReactElement {
return (
<button type="button" onClick={onClick} disabled={disabled} style={{ ...ADD_BTN, opacity: disabled ? 0.45 : 1, cursor: disabled ? 'not-allowed' : 'pointer' }}>
+ Add files
</button>
);
}

// ── AIA portrait fit ──────────────────────────────────────────────────
// Letter portrait with 0.4in margins: 7.7in x 10.2in printable area (96 css px per inch).
const AIA_PAGE_W_PX = (8.5 - 0.8) * 96;
const AIA_PAGE_H_PX = (11 - 0.8) * 96 * 0.88; // 12% safety margin for the compact print fonts

// Finds the largest zoom at which the G702 cover (page 1) and the G703 schedule (page 2)
// each fit on a single portrait page.
function fitAiaZoom(): number {
const sheet = document.getElementById('aia-sheet');
const g702 = document.getElementById('aia-g702');
const g703 = document.getElementById('aia-g703');
if (!sheet || !g702 || !g703) return 0.6;
const prevWidth = sheet.style.width;
const prevMax = sheet.style.maxWidth;
let z = 1;
try {
for (; z > 0.36; z -= 0.02) {
sheet.style.maxWidth = 'none';
sheet.style.width = Math.round(AIA_PAGE_W_PX / z) + 'px';
const top = sheet.getBoundingClientRect().top;
const h1 = g702.getBoundingClientRect().bottom - top;
const h2 = g703.getBoundingClientRect().height;
if (Math.max(h1, h2) * z <= AIA_PAGE_H_PX) break;
}
} finally {
sheet.style.width = prevWidth;
sheet.style.maxWidth = prevMax;
}
return Math.max(z, 0.36);
}

// ── printSection helper ───────────────────────────────────────────────
function printSection(bodyClass: string): void {
document.body.classList.add(bodyClass);
// The AIA G702/G703 sheet prints letter portrait, scaled so each form fits one page.
let pageStyle: HTMLStyleElement | null = null;
const root = document.querySelector('.lux-print') as HTMLElement | null;
if (bodyClass === 'print-aia') {
// Pick a print scale so G702 fills page 1 and G703 fills page 2 (always 2 pages).
if (root) root.style.setProperty('zoom', String(fitAiaZoom()));
pageStyle = document.createElement('style');
pageStyle.id = 'draw-manager-aia-page';
pageStyle.textContent = '@page { size: letter portrait; margin: 0.4in; }';
document.head.appendChild(pageStyle);
}
let cleaned = false;
const cleanup = () => {
if (cleaned) return;
cleaned = true;
document.body.classList.remove(bodyClass);
if (pageStyle) pageStyle.remove();
if (root) root.style.removeProperty('zoom');
};
window.addEventListener('afterprint', cleanup, { once: true });
window.print();
// Fallback in case the browser never fires afterprint.
setTimeout(cleanup, 120000);
}

// ── Print / action button ─────────────────────────────────────────────
const PRINT_BTN: React.CSSProperties = {
padding: '9px 16px', borderRadius: 8, fontSize: 12, fontWeight: 700, fontFamily: BODY_FONT,
background: INK, color: '#fff', border: `1.5px solid ${INK}`, cursor: 'pointer',
letterSpacing: '0.18em', textTransform: 'uppercase', whiteSpace: 'nowrap',
};

// ── SectionCard ───────────────────────────────────────────────────────
function SectionCard({ title, sub, children, actions }: { title: string; sub?: string; children: React.ReactNode; actions?: React.ReactNode }): React.ReactElement {
const isMobile = useIsMobile();
return (
<div style={{ marginBottom: isMobile ? 24 : 36 }}>
<div style={{
display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap',
paddingBottom: 12, borderBottom: `3px solid ${INK}`,
}}>
<div style={{ display: 'flex', alignItems: 'baseline', gap: 14, flexWrap: 'wrap', minWidth: 0 }}>
<span style={{ width: 10, height: 10, background: ORANGE, display: 'inline-block', flexShrink: 0, alignSelf: 'center' }} />
<h2 style={{ margin: 0, fontFamily: HEAD_FONT, fontWeight: 600, fontSize: isMobile ? 20 : 24, letterSpacing: '-0.01em', color: INK }}>{title}</h2>
{sub && <span style={{ fontSize: 15, color: MUTED }}>{sub}</span>}
</div>
{actions && <div className="no-print" style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>{actions}</div>}
</div>
<div>{children}</div>
</div>
);
}

// ── KpiCard ───────────────────────────────────────────────────────────
function KpiCard({ label, value, tone = 'default', small }: { label: string; value: string; tone?: 'default' | 'primary' | 'warn'; small?: boolean }): React.ReactElement {
const isMobile = useIsMobile();
const bar = tone === 'primary' ? ORANGE : tone === 'warn' ? ATTN : INK;
return (
<div style={{
background: PANEL, padding: isMobile ? '12px 12px 14px' : '16px 18px 18px',
flex: '1 1 150px', minWidth: isMobile ? 0 : 130, borderTop: `3px solid ${bar}`,
}}>
<div style={{ ...EYEBROW, fontSize: 11, marginBottom: 10 }}>{label}</div>
<div style={{ fontFamily: HEAD_FONT, fontWeight: 500, fontSize: isMobile ? (small ? 15 : 20) : (small ? 18 : 26), color: tone === 'warn' ? ATTN : INK, lineHeight: 1.15, whiteSpace: 'nowrap' }}>{value}</div>
</div>
);
}

// ── StatusBadge ───────────────────────────────────────────────────────
const STATUS_VARIANT: Record<string, 'outline' | 'solid' | 'open'> = {
'In Process': 'open',
'Ready for Review': 'outline',
'Submitted': 'outline',
'Funded': 'solid',
'Closed': 'outline',
};

function StatusBadge({ status }: { status: string }): React.ReactElement {
return <Chip variant={STATUS_VARIANT[status] ?? 'outline'}>{status}</Chip>;
}

type CellReader = { id: string; getCellValue: (f: string) => unknown };

// ── Main Component ────────────────────────────────────────────────────
function DrawManager(): React.ReactElement {
const isMobile = useIsMobile();
const base = useBase();
const sTable = base.getTableByIdIfExists(SETTINGS_TABLE);
const sIds = [ST_SET, ST_BUILDER, ST_LOGO, ST_ACCENT].filter(id => !!(sTable && sTable.getFieldIfExists(id)));
const sRecs: any[] = (useRecords(sTable as any, { fields: sIds } as any) as any) || [];
const sHas = (id: string) => sIds.indexOf(id) >= 0;
const sLive = sRecs.find(r => String(sHas(ST_SET) ? r.getCellValueAsString(ST_SET) : r.name).trim() === 'Live');
const sStr = (id: string) => (sLive && sHas(id) ? String(sLive.getCellValueAsString(id) || '').trim() : '');
const sLogos: any[] = sLive && sHas(ST_LOGO) ? ((sLive.getCellValue(ST_LOGO) as any[]) || []) : [];
BRAND_NAME = sStr(ST_BUILDER);
BRAND_LOGO = sLogos.length ? String(sLogos[0].url || '') : '';
ORANGE = /^#[0-9a-fA-F]{6}$/.test(sStr(ST_ACCENT)) ? sStr(ST_ACCENT) : DEFAULT_ACCENT;

const jobTable = base.getTableByIdIfExists(JOB_TABLE_ID);
const drawsTable = base.getTableByIdIfExists(DRAWS_TABLE_ID);
const crTable = base.getTableByIdIfExists(CR_TABLE_ID);

const jobRecords = useRecords(jobTable, { fields: [J_NAME, J_CONTRACT_TYPE, J_ORIG_CONTRACT, J_REV_CONTRACT, J_CLIENT] });
const drawRecords = useRecords(drawsTable, { fields: [D_NUM, D_JOB, D_DATE, D_TOTAL, D_MISS_REC, D_MISS_LN, D_BACKUP, D_BANK, D_STATUS, D_SUBMIT, D_FUNDED_D, D_CR, D_PACKET, D_CHECKS, D_APPROVAL, D_FUNDED, D_VARIANCE, D_NOTES, D_COPIES, D_CR_ATT] });
const crRecords = useRecords(crTable, { fields: [CR_SUB_NAME, CR_VENDOR, CR_SUB_LNK, CR_DATE, CR_AMOUNT, CR_RECEIPT, CR_DESC, CR_CHECK_N, CR_CHECK_C, CR_LIEN, CR_NEEDS_L, CR_PAY_TO, CR_BUDGET, CR_INVOICE] });

const budTable = base.getTableByIdIfExists(BUD_TABLE_ID);
// useRecords cannot accept null — fall back to jobTable (always in config) when Budget table isn't configured yet
const _budFallbackTable = budTable ?? jobTable!;
const _rawBudRecords = useRecords(
_budFallbackTable,
{ fields: budTable ? [B_JOB, B_CAT, B_DIV, B_FORECAST, B_SPENT, B_EST_CMPL, B_CO, B_CODE, B_CONTRACT_V, B_SOV_CHG, B_INTERNAL, B_TRUEUPS, B_OWNER_CO] : [] }
);
const budRecords = budTable ? _rawBudRecords : [];

const [selectedJobId, setSelectedJobId] = useState<string>('');
const [selectedDrawId, setSelectedDrawId] = useState<string>('');
const [backupCrId, setBackupCrId] = useState<string>('');

// Inject print CSS into document.head (keeps it out of the render tree so it
// never appears as visible text, and targets @media print so nothing changes on screen)
useEffect(() => {
const existing = document.getElementById('draw-manager-print-styles');
if (existing) existing.remove();
const style = document.createElement('style');
style.id = 'draw-manager-print-styles';
style.textContent = [
"@import url('https://fonts.googleapis.com/css2?family=Inter+Tight:wght@400;500;600;700&display=swap');",
/* Always: hide the CR print-only header on screen */
'#cr-print-header { display: none; }',
'@media print {',
' body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }',
/* Hide every no-print element (hero, selectors, KPI, attachment cards, print buttons) */
' .no-print { display: none !important; }',
/* print-cr: hide AIA sheet entirely, reveal the CR print header */
' body.print-cr #aia-sheet { display: none !important; }',
' body.print-cr #cr-print-header { display: block !important; }',
/* print-aia: hide CR section entirely */
' body.print-aia #cr-section { display: none !important; }',
' body.print-aia #aia-sheet { box-shadow: none !important; border-radius: 0 !important; }',
/* G702 → G703 page break */
' #aia-g702 { page-break-after: always; break-after: page; }',
/* Compact G703 so it fits on one page */
' #aia-g703 th, #aia-g703 td { padding: 4px 7px !important; font-size: 11.5pt !important; }',
' .lux-print { zoom: 0.72; }',
/* AIA print: plain block layout (zoom + flex pagination can render blank pages) */
' body.print-aia .lux-print { display: block !important; min-height: 0 !important; }', ' .lux-px { padding-left: 6px !important; padding-right: 6px !important; padding-top: 8px !important; padding-bottom: 8px !important; }',
' .lux-print td, .lux-print th { padding-top: 5px !important; padding-bottom: 5px !important; }',
' #aia-g703 { page-break-inside: auto; }',
' #aia-g703 tr { page-break-inside: avoid; }',
'}',
'@page { margin: 0.4in; size: letter; }',
].join('\n');
document.head.appendChild(style);
return () => { const el = document.getElementById('draw-manager-print-styles'); if (el) el.remove(); };
}, []);

const jobOptions = useMemo(() => {
if (!jobRecords) return [];
return [...jobRecords]
.filter(r => r.getCellValue(J_NAME))
.sort((a, b) => String(a.getCellValue(J_NAME) ?? '').localeCompare(String(b.getCellValue(J_NAME) ?? '')))
.map(r => ({ value: r.id, label: String(r.getCellValue(J_NAME) ?? '') }));
}, [jobRecords]);

const jobDraws = useMemo(() => {
if (!selectedJobId || !drawRecords) return [];
return drawRecords
.filter(r => {
const links = r.getCellValue(D_JOB) as Array<{ id: string }> | null;
return Array.isArray(links) && links.some(l => l.id === selectedJobId);
})
.sort((a, b) => {
const na = parseInt(String(a.getCellValue(D_NUM) ?? '0'), 10);
const nb = parseInt(String(b.getCellValue(D_NUM) ?? '0'), 10);
return na - nb;
});
}, [selectedJobId, drawRecords]);

const drawOptions = useMemo(() =>
jobDraws.map(r => {
const num = String(r.getCellValue(D_NUM) ?? '');
const status = (r.getCellValue(D_STATUS) as { name: string } | null)?.name ?? '';
return { value: r.id, label: `Draw ${num} — ${status}` };
}),
[jobDraws]);

const selectedDraw = useMemo(() =>
drawRecords?.find(r => r.id === selectedDrawId) ?? null,
[selectedDrawId, drawRecords]);

const handleJobChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
setSelectedJobId(e.target.value);
setSelectedDrawId('');
setBackupCrId('');
};

const drawCRItems = useMemo(() => {
if (!selectedDrawId || !crRecords || !selectedDraw) return [];
const crLinks = selectedDraw.getCellValue(D_CR) as Array<{ id: string }> | null;
if (!Array.isArray(crLinks) || crLinks.length === 0) return [];
const crIds = new Set(crLinks.map(l => l.id));
return crRecords.filter(r => crIds.has(r.id));
}, [selectedDrawId, selectedDraw, crRecords]);

const drawTotal = parseNum(selectedDraw?.getCellValue(D_TOTAL));
const funded = parseNum(selectedDraw?.getCellValue(D_FUNDED));
const variance = parseNum(selectedDraw?.getCellValue(D_VARIANCE));
const missReceipts = parseNum(selectedDraw?.getCellValue(D_MISS_REC));
const missLiens = parseNum(selectedDraw?.getCellValue(D_MISS_LN));
const drawNum = String(selectedDraw?.getCellValue(D_NUM) ?? '');
const drawDate = selectedDraw?.getCellValue(D_DATE) as string | null;
const submitDate = selectedDraw?.getCellValue(D_SUBMIT) as string | null;
const fundedDate = selectedDraw?.getCellValue(D_FUNDED_D) as string | null;
const statusVal = (selectedDraw?.getCellValue(D_STATUS) as { name: string } | null)?.name ?? '';
const approvalVal = (selectedDraw?.getCellValue(D_APPROVAL) as { name: string } | null)?.name ?? '';
const notes = String(selectedDraw?.getCellValue(D_NOTES) ?? '');
const selectedJobName = jobRecords?.find(r => r.id === selectedJobId)?.getCellValue(J_NAME) as string ?? '';

// ── Spec vs homeowner: picked automatically from the job's Contract Type ──
// Spec jobs: the pay app is the lender draw, built from the builder's Forecast budget.
// Homeowner (lump sum) jobs: the pay app is the client's, built from the signed contract
// (Contract Value + client reallocations + approved owner change orders), Internal Only lines left off.
const selectedJobRec = jobRecords?.find(r => r.id === selectedJobId) ?? null;
const contractTypeVal = selectedJobRec?.getCellValue(J_CONTRACT_TYPE) as { id: string; name: string } | null;
const isHomeowner = !!contractTypeVal && (contractTypeVal.id === HOMEOWNER_CHOICE || /^homeowner/i.test(contractTypeVal.name ?? ''));
const clientName = selectedJobRec ? selectedJobRec.getCellValueAsString(J_CLIENT) : '';
const origContractPrice = parseNum(selectedJobRec?.getCellValue(J_ORIG_CONTRACT));
const revContractPrice = parseNum(selectedJobRec?.getCellValue(J_REV_CONTRACT));

const bankAttachments = (selectedDraw?.getCellValue(D_BANK) as Attachment[] | null) ?? [];
const packetAttachments = (selectedDraw?.getCellValue(D_PACKET) as Attachment[] | null) ?? [];
const checksAttachments = (selectedDraw?.getCellValue(D_CHECKS) as Attachment[] | null) ?? [];
const copiesAttachments = (selectedDraw?.getCellValue(D_COPIES) as Attachment[] | null) ?? [];
const crAttachments = (selectedDraw?.getCellValue(D_CR_ATT) as Attachment[] | null) ?? [];
// D_BACKUP is a multipleLookupValues field — each entry is { linkedRecordId, value: Attachment[] }
const backupLookup = selectedDraw?.getCellValue(D_BACKUP) as { linkedRecordId: string; value: Attachment[] }[] | null;
const backupAttachments = backupLookup?.flatMap(l => l.value ?? []) ?? [];

const crTotal = useMemo(() =>
drawCRItems.reduce((s, r) => s + parseNum(r.getCellValue(CR_AMOUNT)), 0),
[drawCRItems]);

// ── Budget items for selected job ────────────────────────────────────
const jobBudgetItems = useMemo(() => {
if (!selectedJobId || !budRecords) return [];
return budRecords
.filter(r => {
const links = r.getCellValue(B_JOB) as { id: string }[] | null;
if (!(Array.isArray(links) && links.some(l => l.id === selectedJobId))) return false;
// Internal Only lines (e.g. Buyout Variance) never appear on a homeowner pay app.
if (isHomeowner && r.getCellValue(B_INTERNAL)) return false;
return true;
})
.sort((a, b) => {
const da = (a.getCellValue(B_DIV) as { name: string } | null)?.name ?? 'zz';
const db = (b.getCellValue(B_DIV) as { name: string } | null)?.name ?? 'zz';
const na = parseInt(da, 10), nb = parseInt(db, 10);
if (!isNaN(na) && !isNaN(nb)) return na - nb;
return da.localeCompare(db, undefined, { numeric: true });
});
}, [selectedJobId, budRecords, isHomeowner]);

// ── Homeowner billing basis: builder cost on this job's draws, per budget line ──
// toDate = draws up to and including the selected one; prev = draws numbered before it.
// Only costs that are on a draw count, so reprinting an old draw shows what it billed then.
const selDrawNum = parseInt(String(selectedDraw?.getCellValue(D_NUM) ?? '0'), 10) || 0;
const hoCostByBud = useMemo(() => {
const toDate: Record<string, number> = {};
const prev: Record<string, number> = {};
if (!isHomeowner || !selectedDraw || !crRecords) return { toDate, prev };
const crById = new Map(crRecords.map(r => [r.id, r] as const));
for (const d of jobDraws) {
const isSel = d.id === selectedDrawId;
const n = parseInt(String(d.getCellValue(D_NUM) ?? '0'), 10) || 0;
if (!isSel && !(selDrawNum > 0 && n > 0 && n < selDrawNum)) continue;
const links = d.getCellValue(D_CR) as Array<{ id: string }> | null;
if (!Array.isArray(links)) continue;
for (const l of links) {
const cr = crById.get(l.id);
if (!cr) continue;
const budLinks = cr.getCellValue(CR_BUDGET) as { id: string }[] | null;
if (!Array.isArray(budLinks) || budLinks.length === 0) continue;
const share = parseNum(cr.getCellValue(CR_AMOUNT)) / budLinks.length;
for (const bl of budLinks) {
toDate[bl.id] = (toDate[bl.id] ?? 0) + share;
if (!isSel) prev[bl.id] = (prev[bl.id] ?? 0) + share;
}
}
}
return { toDate, prev };
}, [isHomeowner, selectedDraw, selectedDrawId, selDrawNum, jobDraws, crRecords]);

// ── Per-line AIA values (spec = Forecast budget, homeowner = client schedule of values) ──
// Homeowner (lump sum) lines bill earned value, never the builder's raw cost:
// % complete = builder cost on draws ÷ the builder's revised line budget (Forecast + budget COs), capped at 100%
// billed = % complete × the client's line value (Contract Value + client reallocations + owner COs)
// G703 columns: C Scheduled Value = Contract Value + client reallocations; CO = approved owner change orders only.
type LineVals = { original: number; scheduled: number; co: number; ownerCo: number; spent: number; prev: number; thisPer: number; balance: number };
const lineValues = (r: CellReader): LineVals => {
if (isHomeowner) {
const original = parseNum(r.getCellValue(B_CONTRACT_V));
const sovChanges = parseNum(r.getCellValue(B_SOV_CHG)); // client reallocations + approved owner COs
const ownerCo = parseNum(r.getCellValue(B_OWNER_CO)); // approved owner COs only
const scheduled = original + (sovChanges - ownerCo); // reallocations stay inside the scheduled value
const co = ownerCo;
const clientValue = scheduled + co;
const costBudget = parseNum(r.getCellValue(B_FORECAST)) + parseNum(r.getCellValue(B_CO));
const pct = (cost: number): number => {
if (cost <= 0) return 0;
if (costBudget <= 0) return 1;
return Math.min(1, cost / costBudget);
};
const earned = (cost: number): number => Math.round(pct(cost) * clientValue * 100) / 100;
const spent = earned(hoCostByBud.toDate[r.id] ?? 0);
const prev = earned(hoCostByBud.prev[r.id] ?? 0);
return { original, scheduled, co, ownerCo, spent, prev, thisPer: spent - prev, balance: clientValue - spent };
}
const spent = parseNum(r.getCellValue(B_SPENT));
const thisPer = thisPeriodByBudId[r.id] ?? 0;
return {
original: parseNum(r.getCellValue(B_FORECAST)),
scheduled: parseNum(r.getCellValue(B_FORECAST)),
co: parseNum(r.getCellValue(B_CO)),
ownerCo: 0,
spent,
prev: spent - thisPer,
thisPer,
balance: parseNum(r.getCellValue(B_EST_CMPL)),
};
};

// ── "This Period" amounts by budget record ID ─────────────────────────
const thisPeriodByBudId = useMemo(() => {
const map: Record<string, number> = {};
for (const item of drawCRItems) {
const budLinks = item.getCellValue(CR_BUDGET) as { id: string; name: string }[] | null;
if (!Array.isArray(budLinks)) continue;
const share = parseNum(item.getCellValue(CR_AMOUNT)) / (budLinks.length || 1);
for (const bl of budLinks) {
map[bl.id] = (map[bl.id] ?? 0) + share;
}
}
return map;
}, [drawCRItems]);

// ── Previous draws total (for G702 "Less Previous Certificates") ──────
const prevDrawsTotal = useMemo(() => {
if (!selectedDrawId || !drawRecords) return 0;
const selNum = parseInt(String(selectedDraw?.getCellValue(D_NUM) ?? '0'), 10);
return drawRecords
.filter(r => r.id !== selectedDrawId && (() => {
const links = r.getCellValue(D_JOB) as { id: string }[] | null;
return Array.isArray(links) && links.some(l => l.id === selectedJobId);
})())
// Only earlier draws count as previous certificates (reprinting an old draw ignores later ones).
.filter(r => !(selNum > 0) || parseInt(String(r.getCellValue(D_NUM) ?? '0'), 10) < selNum)
.reduce((s, r) => s + parseNum(r.getCellValue(D_TOTAL)), 0);
}, [selectedDrawId, selectedJobId, drawRecords, selectedDraw]);

// ── AIA G702 summary totals from budget ──────────────────────────────
const aiaTotals = useMemo(() => {
let original = 0, scheduled = 0, co = 0, ownerCo = 0, spent = 0, prev = 0, thisPer = 0, balance = 0;
for (const r of jobBudgetItems) {
const v = lineValues(r);
original += v.original;
scheduled += v.scheduled;
co += v.co;
ownerCo += v.ownerCo;
spent += v.spent;
prev += v.prev;
thisPer += v.thisPer;
balance += v.balance;
}
return { original, scheduled, co, ownerCo, contract: scheduled + co, spent, prev, thisPer, balance };
// eslint-disable-next-line react-hooks/exhaustive-deps
}, [jobBudgetItems, isHomeowner, hoCostByBud, thisPeriodByBudId]);

// Homeowner checks: the schedule of values must tie to the contract before the pay app goes out.
const hoNoContract = isHomeowner && Math.abs(aiaTotals.original) < 0.5;
const hoOrigMismatch = isHomeowner && !hoNoContract && origContractPrice > 0 && Math.abs(aiaTotals.original - origContractPrice) >= 1;
const hoRevMismatch = isHomeowner && !hoNoContract && revContractPrice > 0 && Math.abs(aiaTotals.contract - revContractPrice) >= 1;

// ── G702 cover figures ──────────────────────────────────────────────
// Homeowner: the client's contract plus approved owner change orders only (client reallocations
// move money between lines and net to zero), billed at earned value — never the builder's check register.
// Spec: the lender draw, as before (budget COs, draw totals).
const g702Contract = isHomeowner ? aiaTotals.original + aiaTotals.ownerCo : aiaTotals.contract;
const g702 = {
co: isHomeowner ? aiaTotals.ownerCo : aiaTotals.co,
contract: g702Contract,
done: aiaTotals.spent,
prev: isHomeowner ? aiaTotals.prev : prevDrawsTotal,
due: isHomeowner ? aiaTotals.thisPer : drawTotal,
balance: isHomeowner ? g702Contract - aiaTotals.spent : aiaTotals.balance,
};

const subLabel: React.CSSProperties = { ...EYEBROW, display: 'block', marginBottom: 8 };
const selectStyle = (enabled: boolean): React.CSSProperties => ({
width: '100%', padding: '9px 14px', borderRadius: 8, fontSize: 16, fontFamily: BODY_FONT,
background: enabled ? '#fff' : PANEL, color: enabled ? INK : MUTED,
border: `1.5px solid ${enabled ? INK : RULE}`, cursor: enabled ? 'pointer' : 'not-allowed', outline: 'none',
});

return (
<div className="lux-print" style={{ background: '#fff', minHeight: '100%', fontFamily: BODY_FONT, color: INK, display: 'flex', flexDirection: 'column' }}>

{/* HERO HEADER — hidden when printing */}
<div className="no-print" style={{ padding: isMobile ? '16px 12px 0' : `36px ${PAGE_X}px 0` }}>
<div style={{ display: 'flex', alignItems: 'center', gap: isMobile ? 14 : 28, flexWrap: 'wrap', paddingBottom: isMobile ? 16 : 26 }}>
<LuxMark size={isMobile ? 52 : 76} />
<div style={{ flex: isMobile ? '1 1 0' : '1 1 320px', minWidth: 0 }}>
<div style={{ ...EYEBROW, fontSize: isMobile ? 11 : 14, letterSpacing: isMobile ? '0.14em' : '0.24em', marginBottom: 6 }}>Draw Manager{BRAND_NAME ? ` · ${BRAND_NAME}` : ''}</div>
<div style={{ fontFamily: HEAD_FONT, fontWeight: 600, fontSize: isMobile ? 26 : 40, lineHeight: 1.1, letterSpacing: '-0.02em', overflowWrap: 'anywhere' }}>
{selectedJobName || 'Select a Project'}
</div>
</div>
{drawNum && (
<div style={{ display: 'flex', gap: isMobile ? 20 : 32, alignItems: 'center', flexWrap: 'wrap', width: isMobile ? '100%' : undefined }}>
<div>
<div style={{ ...EYEBROW, marginBottom: 8 }}>Draw</div>
<div style={{ fontFamily: HEAD_FONT, fontWeight: 500, fontSize: 22 }}>#{drawNum}</div>
</div>
{statusVal && (
<div>
<div style={{ ...EYEBROW, marginBottom: 8 }}>Status</div>
<StatusBadge status={statusVal} />
</div>
)}
{selectedDraw && drawsTable?.hasPermissionToExpandRecords() && (
<CommentsButton onClick={() => expandRecord(selectedDraw)} />
)}
</div>
)}
</div>
<div style={{ height: 4, background: INK }} />
</div>

{/* SELECTOR PANEL — hidden when printing */}
<div className="no-print" style={{ padding: isMobile ? '14px 12px' : `18px ${PAGE_X}px`, background: PANEL, borderBottom: `1px solid ${RULE}`, display: 'flex', gap: isMobile ? 14 : 24, flexWrap: 'wrap', alignItems: 'flex-end' }}>
<div style={{ flex: '1 1 240px', maxWidth: isMobile ? 'none' : 420, minWidth: 0 }}>
<label style={subLabel}>1 — Select Job</label>
<select value={selectedJobId} onChange={handleJobChange} style={selectStyle(true)}>
<option value="">Choose a project…</option>
{jobOptions.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
</select>
</div>
<div style={{ flex: '1 1 240px', maxWidth: isMobile ? 'none' : 420, minWidth: 0 }}>
<label style={{ ...subLabel, opacity: selectedJobId ? 1 : 0.55 }}>2 — Select Draw</label>
<select value={selectedDrawId} onChange={e => { setSelectedDrawId(e.target.value); setBackupCrId(''); }} disabled={!selectedJobId} style={selectStyle(!!selectedJobId)}>
<option value="">{selectedJobId ? `${drawOptions.length} draw${drawOptions.length !== 1 ? 's' : ''} available…` : 'Select a job first…'}</option>
{drawOptions.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
</select>
</div>
</div>

{/* DRAW CONTENT */}
<div style={{ flex: 1 }}>
{!selectedDrawId ? (
<div style={{ padding: isMobile ? '40px 12px' : `80px ${PAGE_X}px`, display: 'flex', flexDirection: 'column', gap: 10 }}>
<div style={{ ...EYEBROW }}>No draw selected</div>
<div style={{ fontFamily: HEAD_FONT, fontSize: 30, fontWeight: 600 }}>Select a job and draw to view details</div>
<div style={{ fontSize: 17, color: MUTED }}>All attachments, check register items, and draw summaries will appear here.</div>
</div>
) : (
<div className="lux-px" style={{ padding: isMobile ? '16px 12px 16px' : `32px ${PAGE_X}px 24px` }}>

{/* KPI / APPROVAL / ATTACHMENTS — hidden when printing */}
<div className="no-print">

{/* KPI SUMMARY BAR */}
<div style={{ display: isMobile ? 'grid' : 'flex', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: isMobile ? 10 : 14, flexWrap: 'wrap', marginBottom: 28 }}>
<KpiCard label="Draw Total" value={fmt(drawTotal)} tone="primary" />
<KpiCard label="Funded" value={funded > 0 ? fmt(funded) : '—'} />
<KpiCard label="Variance" value={funded > 0 ? fmt(variance) : '—'} tone={funded > 0 && Math.abs(variance) >= 0.01 ? 'warn' : 'default'} />
<KpiCard label="Draw Date" value={fmtDate(drawDate)} small />
<KpiCard label="Submitted" value={fmtDate(submitDate)} small />
<KpiCard label="Funded Date" value={fmtDate(fundedDate)} small />
<KpiCard label="Missing Receipts" value={String(Math.round(missReceipts))} tone={missReceipts > 0 ? 'warn' : 'default'} />
<KpiCard label="Missing Liens" value={String(Math.round(missLiens))} tone={missLiens > 0 ? 'warn' : 'default'} />
</div>

{/* APPROVAL / NOTES */}
{(approvalVal || notes) && (
<div style={{ background: PANEL, borderLeft: `6px solid ${ORANGE}`, padding: isMobile ? '14px 14px' : '20px 26px', marginBottom: 36, display: 'flex', gap: isMobile ? 18 : 40, flexWrap: 'wrap' }}>
{approvalVal && (
<div>
<div style={{ ...EYEBROW, color: INK, fontWeight: 700, marginBottom: 10 }}>Approval Status</div>
<Chip variant="outline">{approvalVal}</Chip>
</div>
)}
{notes && (
<div style={{ flex: 1, minWidth: isMobile ? 0 : 240 }}>
<div style={{ ...EYEBROW, color: INK, fontWeight: 700, marginBottom: 10 }}>Accounting Notes</div>
<div style={{ fontSize: 15, lineHeight: 1.6 }}>{notes}</div>
</div>
)}
</div>
)}

{/* BANK DRAW SHEET */}
<SectionCard title="Bank Draw Sheet (AIA)" actions={selectedDraw ? <AddFilesButton onClick={() => expandRecord(selectedDraw)} /> : undefined}>
<AttachmentGrid attachments={bankAttachments} label="bank draw sheet" />
</SectionCard>

{/* CHECK REGISTER ATTACHMENT */}
<SectionCard title="Check Register Attachment" actions={selectedDraw ? <AddFilesButton onClick={() => expandRecord(selectedDraw)} /> : undefined}>
<AttachmentGrid attachments={crAttachments} label="check register" />
</SectionCard>

{/* DRAW PACKET */}
<SectionCard title="Draw Packet">
<AttachmentGrid attachments={packetAttachments} label="draw packet" />
</SectionCard>

{/* CHECKS */}
{(checksAttachments.length > 0 || copiesAttachments.length > 0) && (
<SectionCard title="Checks">
{checksAttachments.length > 0 && (
<>
<div style={{ ...EYEBROW, padding: '16px 0 0', color: INK, fontWeight: 700 }}>Checks Coming In</div>
<AttachmentGrid attachments={checksAttachments} label="checks coming in" />
</>
)}
{copiesAttachments.length > 0 && (
<>
<div style={{ ...EYEBROW, padding: '16px 0 0', color: INK, fontWeight: 700 }}>Copy of Checks</div>
<AttachmentGrid attachments={copiesAttachments} label="check copies" />
</>
)}
</SectionCard>
)}

</div>{/* end .no-print wrapper */}

{/* CHECK REGISTER TABLE */}
<div id="cr-section">
{/* Print-only header — visible only when body.print-cr is set */}
<div id="cr-print-header" style={{ padding: '0 0 16px 0' }}>
<div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 16, borderBottom: `4px solid ${INK}`, paddingBottom: 12, marginBottom: 12 }}>
<div>
<div style={{ fontFamily: HEAD_FONT, fontSize: 24, fontWeight: 600, color: INK }}>Check Register</div>
<div style={{ fontSize: 12, color: MUTED, marginTop: 4, letterSpacing: '0.12em', textTransform: 'uppercase' }}>{selectedJobName} &nbsp;|&nbsp; Draw #{drawNum} &nbsp;|&nbsp; {fmtDate(drawDate)}</div>
</div>
<LuxMark size={52} />
</div>
</div>
<SectionCard
title="Check Register"
sub={drawCRItems.length + " items · Total: " + fmtCents(crTotal)}
actions={
<button onClick={() => printSection('print-cr')} style={PRINT_BTN}>
Print Check Register
</button>
}
>
{drawCRItems.length === 0 ? (
<div style={{ padding: '16px 0', color: MUTED, fontSize: 15, borderBottom: `1px solid ${RULE}` }}>No check register items linked to this draw</div>
) : (
<div style={{ overflowX: 'auto', margin: isMobile ? 0 : '0 -12px' }}>
<table data-mobile-cards style={{ width: '100%', borderCollapse: 'collapse' }}>
<thead>
<tr>
{['Subcontractor', 'Budget Line Item', 'Invoice #', 'Payment To', 'Amount', 'Check #'].map(h => (
<th key={h} style={{ ...TH, textAlign: h === 'Amount' ? 'right' : 'left' }}>{h}</th>
))}
</tr>
</thead>
<tbody>
{drawCRItems.map((item) => {
// Subcontractor company name: new multipleLookupValues field
const subNameLookup = item.getCellValue(CR_SUB_NAME) as { linkedRecordId: string; value: string }[] | null;
const subcontractor = subNameLookup?.[0]?.value ?? '—';
// Budget Line Item: link → look up B_CAT name from loaded budget records
const budLinks = item.getCellValue(CR_BUDGET) as { id: string; name: string }[] | null;
const budRec = budLinks?.[0] ? budRecords.find(r => r.id === budLinks[0].id) : null;
const budgetItem = (budRec?.getCellValue(B_CAT) as { name: string } | null)?.name ?? budLinks?.[0]?.name ?? '—';
// Invoice #: aiText returns {state, value} object
const invoiceRaw = item.getCellValue(CR_INVOICE) as { state: string; value: string | null } | null;
const invoiceNum = invoiceRaw?.value?.trim() || '—';
const payTo = (item.getCellValue(CR_PAY_TO) as { name: string } | null)?.name ?? '—';
const amount = parseNum(item.getCellValue(CR_AMOUNT));
const checkNum = item.getCellValue(CR_CHECK_N);
return (
<tr key={item.id} className="avoid-break">
<td style={{ ...TD, fontWeight: 600 }}>
<span style={{ display: 'inline-block', width: 8, height: 8, background: ORANGE, marginRight: 10 }} />
{subcontractor}
</td>
<td style={{ ...TD, maxWidth: 220, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }} title={budgetItem}>{budgetItem}</td>
<td style={{ ...TD, color: MUTED, maxWidth: 160, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }} title={invoiceNum}>{invoiceNum}</td>
<td style={{ ...TD, color: MUTED }}>{payTo}</td>
<td style={{ ...TD, fontWeight: 700, whiteSpace: 'nowrap', textAlign: 'right', fontVariantNumeric: 'tabular-nums' }}>{fmtCents(amount)}</td>
<td style={{ ...TD, color: MUTED }}>{checkNum ? String(checkNum) : '—'}</td>
</tr>
);
})}
</tbody>
<tfoot>
<tr>
<td colSpan={4} style={{ padding: '16px 12px', borderTop: `3px solid ${INK}`, fontWeight: 700, fontSize: 13, letterSpacing: '0.2em', textTransform: 'uppercase' }}>Total</td>
<td style={{ padding: '16px 12px', borderTop: `3px solid ${INK}`, textAlign: 'right', fontWeight: 700, fontSize: 18, fontVariantNumeric: 'tabular-nums' }}>{fmtCents(crTotal)}</td>
<td style={{ borderTop: `3px solid ${INK}` }} />
</tr>
</tfoot>
</table>
</div>
)}
</SectionCard>
</div>

{/* AIA G702 / G703 */}
<div id="aia-sheet" style={{ background: '#fff', marginBottom: 36 }}>
<SectionCard
title="AIA G702 / G703"
sub="Application for Payment"
actions={
<button onClick={() => printSection('print-aia')} style={PRINT_BTN}>
Print Application for Payment
</button>
}
>
<div style={{ padding: '24px 0 0' }} id="aia-content">

{/* Which pay app this is, and any contract tie-out problems — screen only */}
<div className="no-print" style={{ marginBottom: 20 }}>
<div style={{ background: PANEL, borderLeft: `6px solid ${isHomeowner ? ORANGE : INK}`, padding: '12px 18px', fontSize: 15, lineHeight: 1.5 }}>
<span style={{ ...EYEBROW, color: INK, fontWeight: 700, marginRight: 12 }}>{isHomeowner ? 'Homeowner pay app' : 'Lender draw'}</span>
{isHomeowner
? 'Built from the client contract: each line\'s Contract Value plus client reallocations and approved owner change orders, billed at % complete (builder cost on draws ÷ builder line budget, capped at 100%) × the client line value. Internal Only lines are left off.'
: 'Built from the Forecast budget and budget change orders.'}
</div>
{hoNoContract && (
<div style={{ marginTop: 10, borderLeft: `6px solid ${ATTN}`, background: '#FBF1E8', padding: '12px 18px', fontSize: 15, color: ATTN, fontWeight: 600 }}>
No Contract Value on this job's budget lines yet. Tick "Set Contract from Forecast" on the job before printing this pay app.
</div>
)}
{hoOrigMismatch && (
<div style={{ marginTop: 10, borderLeft: `6px solid ${ATTN}`, background: '#FBF1E8', padding: '12px 18px', fontSize: 15, color: ATTN, fontWeight: 600 }}>
Line Contract Values add up to {fmtCents(aiaTotals.original)}, but the Original Contract Price is {fmtCents(origContractPrice)}. Fix before sending.
</div>
)}
{hoRevMismatch && (
<div style={{ marginTop: 10, borderLeft: `6px solid ${ATTN}`, background: '#FBF1E8', padding: '12px 18px', fontSize: 15, color: ATTN, fontWeight: 600 }}>
Schedule of values comes to {fmtCents(aiaTotals.contract)}, but the Revised Contract Price is {fmtCents(revContractPrice)}. Check the job's change orders (type and client approval) before sending.
</div>
)}
</div>

{/* ── G702 Cover Sheet ─────────────────────────────────────── */}
<div id="aia-g702" style={{ marginBottom: 32 }}>
{/* AIA Header */}
<div style={{
display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 20,
borderBottom: `4px solid ${INK}`, paddingBottom: 16, marginBottom: 20,
}}>
<div>
<div style={{ fontFamily: HEAD_FONT, fontSize: 30, fontWeight: 600, color: INK, letterSpacing: '-0.01em' }}>
AIA Document G702
</div>
<div style={{ ...EYEBROW, marginTop: 6 }}>
Application and Certificate for Payment
</div>
</div>
<LuxMark size={60} />
</div>

{/* Project info grid */}
<div style={{ display: 'grid', gridTemplateColumns: isMobile ? 'minmax(0, 1fr)' : '1fr 1fr', gap: '0 40px', marginBottom: 24 }}>
{[
['To', isHomeowner ? (clientName || 'Owner') : 'Lender / Bank'],
['Project', selectedJobName],
['Contract For', isHomeowner ? 'General Construction — Lump Sum Contract' : 'General Construction'],
['Application No', `Draw #${drawNum}`],
['Period To', fmtDate(drawDate)],
['Submitted', fmtDate(submitDate)],
].map(([label, value]) => (
<div key={label} style={{ display: 'flex', gap: 12, alignItems: 'baseline', borderBottom: `1px solid ${RULE}`, padding: '10px 0' }}>
<span style={{ ...EYEBROW, fontSize: 11, minWidth: isMobile ? 100 : 140, flexShrink: 0 }}>{label}</span>
<span style={{ fontSize: 16, color: INK, fontWeight: 600 }}>{value}</span>
</div>
))}
</div>

{/* G702 financial summary table */}
<div style={{ overflowX: 'auto' }}><table style={{ width: '100%', minWidth: 420, borderCollapse: 'collapse', marginBottom: 8 }}>
<tbody>
{[
['1.', 'Original Contract Sum', fmtCents(aiaTotals.original), false],
['2.', 'Net Change by Change Orders', fmtCents(g702.co), false],
['3.', 'Contract Sum to Date (1 + 2)', fmtCents(g702.contract), true],
['4.', 'Total Completed & Stored to Date', fmtCents(g702.done), false],
['5.', 'Retainage', '$0', false],
['6.', 'Total Earned Less Retainage (4 − 5)', fmtCents(g702.done), true],
['7.', 'Less Previous Certificates for Payment', fmtCents(g702.prev), false],
['8.', 'Current Payment Due (6 − 7)', fmtCents(g702.due), true],
['9.', 'Balance to Finish, Plus Retainage (3 − 6)', fmtCents(g702.balance), false],
].map(([num, label, value, bold]) => (
<tr key={num as string} style={{ background: bold ? PANEL : '#fff', borderBottom: `1px solid ${RULE}` }}>
<td style={{ padding: '10px 12px', width: 36, color: MUTED, fontWeight: 600, fontSize: 14, borderLeft: num === '8.' ? `5px solid ${ORANGE}` : '5px solid transparent' }}>{num}</td>
<td style={{ padding: '10px 12px', fontWeight: bold ? 700 : 400, color: INK, fontSize: 15, letterSpacing: bold ? '0.02em' : undefined }}>{label}</td>
<td style={{ padding: '10px 14px', textAlign: 'right', fontWeight: bold ? 700 : 500, color: INK, fontSize: bold ? 18 : 16, fontVariantNumeric: 'tabular-nums' }}>{value}</td>
</tr>
))}
</tbody>
</table></div>

{/* % complete bar */}
{g702.contract > 0 && (() => {
const pct = Math.min(100, (g702.done / g702.contract) * 100);
return (
<div style={{ marginTop: 18 }}>
<div style={{ display: 'flex', justifyContent: 'space-between', ...EYEBROW, fontSize: 11, marginBottom: 8 }}>
<span>Overall % Complete</span>
<span style={{ color: INK }}>{pct.toFixed(1)}%</span>
</div>
<div style={{ background: RULE, height: 8, overflow: 'hidden' }}>
<div style={{ background: ORANGE, height: '100%', width: `${pct}%` }} />
</div>
</div>
);
})()}
</div>

{/* ── G703 Continuation Sheet ──────────────────────────────── */}
<div id="aia-g703">
<div style={{
borderTop: `4px solid ${INK}`, paddingTop: 16, marginBottom: 12,
display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 16, flexWrap: 'wrap',
}}>
<div>
<div style={{ fontFamily: HEAD_FONT, fontSize: 26, fontWeight: 600, color: INK }}>AIA Document G703</div>
<div style={{ ...EYEBROW, marginTop: 6 }}>Continuation Sheet — Schedule of Values</div>
</div>
<div style={{ fontSize: 14, color: MUTED }}>
Application No: Draw #{drawNum} &nbsp;|&nbsp; {fmtDate(drawDate)}
</div>
</div>

{jobBudgetItems.length === 0 ? (
<div style={{ padding: '16px 0', color: MUTED, fontSize: 15, borderBottom: `1px solid ${RULE}` }}>
No budget items found for this project.
</div>
) : (
<div style={{ overflowX: 'auto' }}>
<table data-mobile-cards style={{ width: '100%', tableLayout: 'fixed', borderCollapse: 'collapse', fontSize: 13 }}>
<thead>
<tr>
{([
['A', 'Item\nNo.', '6%'],
['B', 'Description of Work', '16%'],
['C', 'Scheduled\nValue', '12%'],
['CO', 'Change\nOrders', '10%'],
['D', 'Work Completed\nFrom Previous\nApplication', '13%'],
['E', 'Work Completed\nThis Period', '13%'],
['F', 'Total Completed\n& Stored to Date\n(D+E)', '13%'],
['G', '%\n(F÷C)', '6%'],
['H', 'Balance\nto Finish\n(C−F)', '11%'],
] as [string, string, string][]).map(([letter, label, width]) => (
<th key={letter as string} style={{
...TH, padding: '8px 8px', fontSize: 10, letterSpacing: '0.1em', textAlign: 'center', whiteSpace: 'pre-line',
width: width as string, verticalAlign: 'bottom',
}}>
<div style={{ fontSize: 11, color: ATTN, marginBottom: 3, letterSpacing: '0.1em' }}>{letter}</div>
{label}
</th>
))}
</tr>
</thead>
<tbody>
{(() => {
// Aggregate all budget items into one row per division
type DivAgg = { divNum: number; divName: string; code: number | null; scheduled: number; co: number; prev: number; thisPer: number; spent: number; balance: number };
const divMap = new Map<string, DivAgg>();

for (const r of jobBudgetItems) {
const divRaw = (r.getCellValue(B_DIV) as { name: string } | null)?.name ?? 'Uncategorized';
const divNum = parseInt(divRaw, 10) || 99;
const divName = divRaw.replace(/^\d+-/, '').trim();
const rawCode = r.getCellValue(B_CODE);
const code = rawCode != null ? parseNum(rawCode) : null;
const v = lineValues(r);
const sched = v.scheduled;
const co = v.co;
const spent = v.spent;
const bal = v.balance;
// Homeowner: earned value this period; spec: the draw's check register amounts.
const thisPer = isHomeowner ? v.thisPer : (thisPeriodByBudId[r.id] ?? 0);
const existing = divMap.get(divRaw) ?? { divNum, divName, code: null, scheduled: 0, co: 0, prev: 0, thisPer: 0, spent: 0, balance: 0 };
divMap.set(divRaw, {
...existing,
code: existing.code ?? code,
scheduled: existing.scheduled + sched,
co: existing.co + co,
prev: existing.prev + v.prev,
thisPer: existing.thisPer + thisPer,
spent: existing.spent + spent,
balance: existing.balance + bal,
});
}

const sorted = Array.from(divMap.values()).sort((a, b) => a.divNum - b.divNum);
const g703Td: React.CSSProperties = { padding: '8px 8px', borderBottom: `1px solid ${RULE}`, fontSize: 13, fontVariantNumeric: 'tabular-nums', color: INK };

return sorted.map((agg) => {
const contract = agg.scheduled + agg.co;
const fromPrev = isHomeowner ? agg.prev : Math.max(0, agg.spent - agg.thisPer);
const pctComp = contract > 0 ? (agg.spent / contract * 100) : 0;
return (
<tr key={agg.divName}>
<td style={{ ...g703Td, textAlign: 'center', color: MUTED, fontWeight: 700 }}>
{agg.code != null ? agg.code : (agg.divNum < 99 ? agg.divNum : '')}
</td>
<td style={{ ...g703Td, fontWeight: 600, overflowWrap: 'anywhere' }}>{agg.divName}</td>
<td style={{ ...g703Td, textAlign: 'right', fontWeight: 600 }}>{fmtCents(agg.scheduled)}</td>
<td style={{ ...g703Td, textAlign: 'right', color: Math.abs(agg.co) >= 0.005 ? ATTN : MUTED }}>{Math.abs(agg.co) >= 0.005 ? fmtCents(agg.co) : '—'}</td>
<td style={{ ...g703Td, textAlign: 'right' }}>{fromPrev > 0 ? fmtCents(fromPrev) : '—'}</td>
<td style={{ ...g703Td, textAlign: 'right', fontWeight: Math.abs(agg.thisPer) >= 0.005 ? 700 : 400, color: Math.abs(agg.thisPer) >= 0.005 ? INK : MUTED }}>
{Math.abs(agg.thisPer) >= 0.005 ? fmtCents(agg.thisPer) : '—'}
</td>
<td style={{ ...g703Td, textAlign: 'right', fontWeight: 600 }}>{agg.spent > 0 ? fmtCents(agg.spent) : '—'}</td>
<td style={{ ...g703Td, textAlign: 'center', color: pctComp >= 100 ? INK : MUTED, fontWeight: pctComp >= 100 ? 700 : 400 }}>
{pctComp > 0 ? `${pctComp.toFixed(0)}%` : '—'}
</td>
<td style={{ ...g703Td, textAlign: 'right', color: agg.balance < 0 ? ATTN : INK, fontWeight: agg.balance < 0 ? 700 : 400 }}>
{fmtCents(agg.balance)}
</td>
</tr>
);
});
})()}

{/* Totals row */}
{(() => {
const totSched = aiaTotals.scheduled;
const totCO = aiaTotals.co;
const totContract = aiaTotals.contract;
const totSpent = aiaTotals.spent;
const totBalance = aiaTotals.balance;
const totThis = isHomeowner ? aiaTotals.thisPer : Object.values(thisPeriodByBudId).reduce((s, v) => s + v, 0);
const totPrev = isHomeowner ? aiaTotals.prev : Math.max(0, totSpent - totThis);
const totPct = totContract > 0 ? (totSpent / totContract * 100) : 0;
const tf: React.CSSProperties = { padding: '12px 8px', borderTop: `3px solid ${INK}`, fontWeight: 700, fontSize: 13, fontVariantNumeric: 'tabular-nums', color: INK };
return (
<tr>
<td colSpan={2} style={{ ...tf, fontSize: 12, letterSpacing: '0.2em', textTransform: 'uppercase' }}>
Grand Totals
</td>
<td style={{ ...tf, textAlign: 'right' }}>{fmtCents(totSched)}</td>
<td style={{ ...tf, textAlign: 'right' }}>{Math.abs(totCO) >= 0.005 ? fmtCents(totCO) : '—'}</td>
<td style={{ ...tf, textAlign: 'right' }}>{fmtCents(totPrev)}</td>
<td style={{ ...tf, textAlign: 'right' }}>{fmtCents(totThis)}</td>
<td style={{ ...tf, textAlign: 'right' }}>{fmtCents(totSpent)}</td>
<td style={{ ...tf, textAlign: 'center' }}>{totPct.toFixed(1)}%</td>
<td style={{ ...tf, textAlign: 'right' }}>{fmtCents(totBalance)}</td>
</tr>
);
})()}
</tbody>
</table>
</div>
)}
</div>

</div>{/* end #aia-content */}
</SectionCard>
</div>{/* end AIA section */}

{/* BACKUP ATTACHMENTS — screen only, never printed */}
<div className="no-print">
<SectionCard
title="Backup Attachments (Receipts & Invoices)"
sub={backupAttachments.length + " file" + (backupAttachments.length !== 1 ? "s" : "")}
actions={
<>
<select
value={backupCrId}
onChange={(e) => setBackupCrId(e.target.value)}
style={{ padding: '8px 12px', borderRadius: 8, fontSize: 14, fontFamily: BODY_FONT, border: `1.5px solid ${RULE_STRONG}`, background: '#fff', color: INK, maxWidth: 320 }}
>
<option value="">Select check register line…</option>
{drawCRItems.map((r) => (
<option key={r.id} value={r.id}>{crLineLabel(r)}</option>
))}
</select>
<AddFilesButton
disabled={!backupCrId}
onClick={() => {
const rec = drawCRItems.find((r) => r.id === backupCrId);
if (rec) expandRecord(rec);
}}
/>
</>
}
>
<AttachmentGrid attachments={backupAttachments} label="backup attachments" />
</SectionCard>
</div>

</div>
)}
</div>

{/* Footer — screen only */}
<div className="no-print">
<div style={{ padding: isMobile ? '16px 12px 18px' : `20px ${PAGE_X}px 22px`, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 24, flexWrap: 'wrap' }}>
<div style={{ fontWeight: 700, fontSize: 14, letterSpacing: '0.26em', textTransform: 'uppercase' }}>Cornerstake HQ</div>
<div style={{ fontSize: 14, color: MUTED, flex: '1 1 300px', textAlign: 'center' }}>
{BRAND_NAME ? `Prepared for ${BRAND_NAME} · ` : ''}Internal document
</div>
</div>
<div style={{ height: 14, background: ORANGE }} />
</div>
</div>
);
}

const MOBILE_BASE_CSS = `@media (max-width: 700px){
input,select,textarea{font-size:16px !important;}
button{touch-action:manipulation;}
table[data-mobile-cards],table[data-mobile-cards] tbody,table[data-mobile-cards] tr,table[data-mobile-cards] td{display:block !important;width:100% !important;min-width:0 !important;max-width:100% !important;box-sizing:border-box !important;}
table[data-mobile-cards] thead,table[data-mobile-cards] colgroup{display:none !important;}
table[data-mobile-cards] tfoot{display:block !important;}
table[data-mobile-cards] tfoot tr{display:flex !important;flex-wrap:wrap;justify-content:space-between;align-items:baseline;gap:4px 12px;background:rgba(128,128,128,0.08);}
table[data-mobile-cards] tfoot td{width:auto !important;flex:0 1 auto;display:block !important;border:0 !important;text-align:right !important;}
table[data-mobile-cards] tfoot td[colspan]{text-align:left !important;}
table[data-mobile-cards] tfoot td:empty{display:none !important;}
table[data-mobile-cards] tr{border:1px solid rgba(128,128,128,0.35) !important;border-radius:8px;margin:0 0 10px !important;padding:4px 12px !important;}
table[data-mobile-cards] tr:has(> td[colspan]){border:0 !important;padding:0 !important;}
table[data-mobile-cards] td{display:flex !important;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:4px 12px;text-align:right !important;border:0 !important;border-bottom:1px solid rgba(128,128,128,0.18) !important;padding:8px 0 !important;min-height:0 !important;height:auto !important;white-space:normal !important;}
table[data-mobile-cards] tr > td:last-child{border-bottom:0 !important;}
table[data-mobile-cards] td[data-label]::before{content:attr(data-label);flex:0 0 38%;max-width:45%;text-align:left;font-size:11px;font-weight:600;letter-spacing:0.04em;text-transform:uppercase;opacity:0.65;}
table[data-mobile-cards] td[colspan]{display:block !important;text-align:left !important;border-bottom:1px solid rgba(128,128,128,0.5) !important;}
}`;

function labelMobileTables(): void {
document.querySelectorAll('table[data-mobile-cards]').forEach(table => {
const labels: string[] = [];
table.querySelectorAll('thead th').forEach(th => {
const span = (th as HTMLTableCellElement).colSpan || 1;
for (let i = 0; i < span; i++) labels.push((th.textContent ?? '').trim());
});
table.querySelectorAll('tbody tr').forEach(tr => {
let col = 0;
Array.from(tr.children).forEach(cell => {
const td = cell as HTMLTableCellElement;
const span = td.colSpan || 1;
const label = span === 1 ? labels[col] : '';
if (label) {
if (td.getAttribute('data-label') !== label) td.setAttribute('data-label', label);
} else if (td.hasAttribute('data-label')) {
td.removeAttribute('data-label');
}
col += span;
});
});
});
}

let mobileNow = typeof window !== 'undefined' && window.innerWidth <= 700;
const mobileSubscribers = new Set<() => void>();
let mobileReady = false;
let mobileFrame = 0;

function scheduleMobileLabels(): void {
if (!mobileNow) return;
cancelAnimationFrame(mobileFrame);
mobileFrame = requestAnimationFrame(labelMobileTables);
}

function initMobileSupport(): void {
if (mobileReady || typeof document === 'undefined') return;
mobileReady = true;
const st = document.createElement('style');
st.id = 'mobile-base-css';
st.textContent = MOBILE_BASE_CSS;
document.head.appendChild(st);
mobileNow = window.innerWidth <= 700;
window.addEventListener('resize', () => {
const next = window.innerWidth <= 700;
if (next !== mobileNow) {
mobileNow = next;
mobileSubscribers.forEach(fn => fn());
}
scheduleMobileLabels();
});
new MutationObserver(scheduleMobileLabels).observe(document.body, { childList: true, subtree: true });
scheduleMobileLabels();
}

function useIsMobile(): boolean {
return useSyncExternalStoreMB(
cb => {
initMobileSupport();
mobileSubscribers.add(cb);
return () => { mobileSubscribers.delete(cb); };
},
() => mobileNow,
() => false,
);
}

initializeBlock({ interface: () => <DrawManager /> });
