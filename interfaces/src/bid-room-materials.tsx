import { useSyncExternalStore as useSyncExternalStoreMB } from 'react';
import React, { useState, useMemo, useEffect } from 'react';
import {
initializeBlock,
useBase,
useRecords,
expandRecord,
} from '@airtable/blocks/interface/ui';

// ── Bid Room fields ───────────────────────────────────────────────────
const BID_TABLE_ID = 'tblk6afflqt7BHCcJ';
const B_STATUS = 'fld2x9aqygrh2noNc';
const B_SCOPE = 'fldWNkLriRsLaT56W';
const B_SUB_LINK = 'fldpaq1YR3luQsGWE';
const B_SUB_TEXT = 'fldzbSl3uTKNdmCWW';
const B_VENDOR_BID = 'fldqBFsjodNv2C6R7';
const B_BID = 'fld3L1f28yDbdTvjH';
const B_CONTRACTED = 'fldCNUDdoTHwBLgyP'; // lookup: Contracted Bid Amount (from Budget Line Item)
const B_EST = 'fldDz2n7mJwSeF6kQ'; // lookup: Line Item Estimate to Complete
const B_OVER_UNDER = 'fldCJ9xoLQf0YDfKC'; // formula: Bid $ over/(under) Estimate to Complete
const B_PHASE = 'flde0ZrD1HviYvcCM'; // lookup: Bid Phase (from Budget Line Item)
const B_JOB = 'fldJ7o5RISfY9pw6V'; // lookup: Job Name (from Budget Line Item)
const B_COUNTER = 'fldYPlh96TG6CosPC'; // currency: counter offer $ (countered to sub)
const B_BUDGET_LINK = 'fldZbWs8DkW02ZSrE'; // link: Budget Line Item
const B_DESC = 'fldeuil8gZEQuEaUV'; // lookup: Description (from Budget Line Item)
const B_CLAUDE = 'fldZCOBRU41rtBm6V'; // single select: Claude Bid Check (Matches / Review / Revise)
const B_CLAUDE_NOTES = 'fldmaLl1eJ2GVuq5W'; // long text: Claude Bid Notes
const B_CLAUDE_AT = 'fldDvdmDR3BCG2kfb'; // date/time: Claude Checked On
const B_SUB_EMAIL = 'fldTofy4N9TkjveSx'; // lookup: Email (from Subcontractor)
const B_SIGNER = 'fldqvUNz5mr9nC9ft'; // lookup: Signer Name (vendor contact name)

// ── Budgets (budget line items) fields ────────────────────────────────
const BUDGET_TABLE_ID = 'tbllh928KBntp8uFZ';
const L_JOB = 'fld0mVf12vQmQqKUU'; // link: Job Name
const L_STATUS = 'fld16PZ16p0CKHDKT'; // single select: Task Status
const L_EST = 'fld4tDQn6FoWhqZDA'; // formula: Est. to Complete
const L_FORECAST = 'fld2jSTRmGYv6BFNv'; // currency: Forecast Budget
const L_CONTRACTED = 'fldeFeKny6e4fWS8Z'; // rollup: Contracted bid amount
const L_SPENT = 'fldolgTJ8geC4CSUJ'; // formula: Spent @ actual
const L_PROJECTED = 'fld3hgFpkoO2H1seo'; // formula: Spent + Est. to Complete
const L_BID_VAR = 'fldbycnRhDlwm6ifZ'; // formula: Contracted over/(under) forecast
const L_VENDOR = 'fldThUiT5yD8rQBoQ'; // link: Vendors on the budget line
// Budget owner: Settings > Materials Budget Owner (vendor name). Blank = every line.
const COMPLETE_STATUS = 'Complete';
const NA_STATUS = 'Not Applicable';
const ONGOING_STATUS = 'Ongoing Job Cost';
const NEEDS_AUTH = 'Needs Authorization';
const PENDING_STATUSES = ['New', 'In Review', 'Needs Authorization', 'Countered to sub'];

const FALLBACK_STATUSES = ['New', 'In Review', 'Needs Authorization', 'Countered to sub', 'Accepted', 'Canceled'];
const HIDDEN_STATUS = 'Rejected';
const PHASE_ORDER = ['Precon', 'Phase 1', 'Phase 2', 'Finish Materials', 'Finish Labor', 'Do Not Send Email'];

// ── Cornerstake master: converted 12/12/26 from Lux Builders' page. Builder name, logo and accent come from Settings > Live.
const SETTINGS_TABLE = 'tbl0dq2LqgK5LPSG7';
const ST_SET = 'fldWcJeMtQ4B8NYu7';
const ST_BUILDER = 'fldHT0mJv3tp0M1EY';
const ST_OWNER = 'fldUA9Vuwy8WIxvg2'; // Materials Budget Owner (vendor name)
const ST_LOGO = 'flddlfui9NH3MqJbJ';
const ST_ACCENT = 'fldWaJfwMt7pHxfuL';
const DEFAULT_ACCENT = '#0E9F8E';
let BRAND_NAME = '';
let OWNER_NAME = '';
let BRAND_LOGO = '';
let ORANGE = DEFAULT_ACCENT; // accent; name kept from the Lux source
const INK = '#14171A';
const MUTED = '#5B6168';
const RULE = '#DCDDD8';
const RULE_STRONG = '#B7BAB3';
const PANEL = '#F6F6F3';
const ATTN = '#B45309';
const GREEN = '#2F7D4F';

const HEAD_FONT = "'Inter Tight', Inter, 'Segoe UI', system-ui, sans-serif";
const BODY_FONT = "'Inter Tight', Inter, 'Segoe UI', system-ui, sans-serif";

const EYEBROW: React.CSSProperties = {
fontSize: 12, fontWeight: 600, letterSpacing: '0.22em', textTransform: 'uppercase', color: MUTED,
};
const TH: React.CSSProperties = {
padding: '10px 8px', fontSize: 11, fontWeight: 700, letterSpacing: '0.1em', lineHeight: 1.25,
textTransform: 'uppercase', color: MUTED, borderBottom: `1.5px solid ${RULE_STRONG}`, verticalAlign: 'bottom',
};
const TD: React.CSSProperties = {
padding: '10px 8px', borderBottom: `1px solid ${RULE}`, fontSize: 14, color: INK, verticalAlign: 'middle', overflowWrap: 'anywhere',
};
const INPUT: React.CSSProperties = {
border: `1.5px solid ${RULE_STRONG}`, background: '#fff', padding: '8px 10px', fontSize: 16,
fontFamily: BODY_FONT, color: INK, borderRadius: 4, boxSizing: 'border-box',
};

// ── Helpers ───────────────────────────────────────────────────────────
function fmtMoney(val: number | null | undefined): string {
if (val == null || Number.isNaN(val)) return '—';
const abs = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(Math.abs(val));
return val < 0 ? `(${abs})` : abs;
}

function parseMoney(s: string | null | undefined): number | null {
if (s == null) return null;
const t = String(s).trim();
if (t === '') return null;
const neg = /^\(.*\)$/.test(t) || t.startsWith('-');
const n = parseFloat(t.replace(/[^0-9.]/g, ''));
if (Number.isNaN(n)) return null;
return neg ? -n : n;
}

function selName(v: unknown): string {
if (v && typeof v === 'object' && 'name' in (v as Record<string, unknown>)) return String((v as { name: string }).name);
return '';
}

const FONT_CSS = `@import url('https://fonts.googleapis.com/css2?family=Inter+Tight:wght@400;500;600;700&display=swap');`;
function injectFonts() {
if (document.getElementById('cs-fonts')) return;
const st = document.createElement('style');
st.id = 'cs-fonts';
st.textContent = FONT_CSS;
document.head.appendChild(st);
}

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

type Attachment = { id: string; url: string; filename: string; type?: string; thumbnails?: { small?: { url: string }; large?: { url: string } } };

function NumberInput({ value, onCommit, disabled, width = '100%' }: {
value: number | null; onCommit: (v: number | null) => void; disabled?: boolean; width?: number | string;
}): React.ReactElement {
const [text, setText] = useState<string>(value == null ? '' : String(value));
useEffect(() => { setText(value == null ? '' : String(value)); }, [value]);
const commit = () => {
const t = text.trim();
const parsed = t === '' ? null : parseFloat(t.replace(/[$,]/g, ''));
const next = parsed != null && Number.isNaN(parsed) ? value : parsed;
if (next === value) { setText(value == null ? '' : String(value)); return; }
onCommit(next);
};
return (
<div style={{ display: 'flex', alignItems: 'center', gap: 3, width: '100%', justifyContent: 'flex-end' }}>
<span style={{ color: MUTED }}>$</span>
<input
type="number" step="any" value={text} disabled={disabled}
onChange={e => setText(e.target.value)}
onBlur={commit}
onKeyDown={e => { if (e.key === 'Enter') (e.target as HTMLInputElement).blur(); }}
style={{ ...INPUT, fontSize: 14, padding: '5px 6px', width, minWidth: 0, textAlign: 'right', opacity: disabled ? 0.6 : 1 }}
/>
</div>
);
}

function VendorBidButton({ count, onClick }: { count: number; onClick: () => void }): React.ReactElement {
if (count === 0) return <span style={{ color: MUTED }}>—</span>;
return (
<button
onClick={onClick}
title={`View vendor bid (${count} ${count === 1 ? 'file' : 'files'})`}
style={{
position: 'relative', width: 40, height: 40, border: `1.5px solid ${INK}`, background: '#fff', cursor: 'pointer',
display: 'inline-flex', alignItems: 'center', justifyContent: 'center', borderRadius: 4, padding: 0,
}}
>
<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={INK} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" />
<path d="M14 3v5h5" />
<path d="M9 13h6M9 17h6" />
</svg>
{count > 1 && (
<span style={{
position: 'absolute', top: -7, right: -7, minWidth: 18, height: 18, borderRadius: 9, background: ORANGE, color: INK,
fontSize: 11, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '0 4px', boxSizing: 'border-box',
}}>{count}</span>
)}
</button>
);
}

function BidViewer({ title, files, onClose }: { title: string; files: Attachment[]; onClose: () => void }): React.ReactElement {
const isMobile = useIsMobile();
useEffect(() => {
const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
window.addEventListener('keydown', onKey);
return () => window.removeEventListener('keydown', onKey);
}, [onClose]);
return (
<div
onClick={onClose}
style={{ position: 'fixed', inset: 0, background: 'rgba(27,27,27,0.65)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: isMobile ? 8 : 24 }}
>
<div
onClick={e => e.stopPropagation()}
style={{ background: '#fff', width: 'min(860px, 100%)', maxHeight: '100%', display: 'flex', flexDirection: 'column', fontFamily: BODY_FONT, borderTop: `6px solid ${ORANGE}` }}
>
<div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16, padding: isMobile ? '12px 14px' : '16px 24px', borderBottom: `3px solid ${INK}` }}>
<div>
<div style={EYEBROW}>Vendor bid</div>
<div style={{ fontFamily: HEAD_FONT, fontWeight: 600, fontSize: isMobile ? 18 : 24, marginTop: 4 }}>{title}</div>
</div>
<button onClick={onClose} style={{ ...INPUT, cursor: 'pointer', fontSize: 14, padding: '6px 14px' }}>Close</button>
</div>
<div style={{ overflowY: 'auto', padding: isMobile ? 12 : 24, display: 'flex', flexDirection: 'column', gap: 28 }}>
{files.map(f => {
const isImage = (f.type ?? '').startsWith('image/');
const src = isImage ? f.url : (f.thumbnails?.large?.url ?? f.thumbnails?.small?.url ?? '');
return (
<div key={f.id}>
<div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 16, marginBottom: 10, flexWrap: 'wrap' }}>
<div style={{ fontWeight: 600, fontSize: 15, wordBreak: 'break-word' }}>{f.filename}</div>
<a href={f.url} target="_blank" rel="noopener noreferrer"
style={{ color: INK, fontSize: 14, textDecoration: 'underline', textDecorationColor: ORANGE, textUnderlineOffset: 3 }}>
Open full file
</a>
</div>
{src ? (
<img src={src} alt={f.filename} style={{ display: 'block', maxWidth: '100%', margin: '0 auto', border: `1px solid ${RULE}` }} />
) : (
<div style={{ background: PANEL, color: MUTED, padding: 32, textAlign: 'center', fontSize: 14 }}>No preview available. Use Open full file.</div>
)}
</div>
);
})}
</div>
</div>
</div>
);
}

// Claude's bid check: Matches / Review / Revise (advisory; it never accepts or rejects a bid). Click to show the notes.
function ClaudePill({ verdict, hasNotes, open, onClick }: { verdict: string; hasNotes: boolean; open: boolean; onClick: () => void }): React.ReactElement {
const short = verdict.replace(/^Claude:\s*/, '').trim();
if (!short) return <span style={{ fontSize: 13, color: MUTED }}>Not checked</span>;
const tone = short === 'Matches' ? { fg: GREEN, bg: '#E7F3EC' } : short === 'Revise' ? { fg: '#B42318', bg: '#FDECEA' } : { fg: ATTN, bg: '#FFF4E0' };
return (
<button
type="button"
onClick={onClick}
disabled={!hasNotes}
title={hasNotes ? (open ? "Hide Claude's notes" : "Show Claude's notes") : "Claude's check (no notes)"}
style={{ all: 'unset', cursor: hasNotes ? 'pointer' : 'default', display: 'inline-flex', alignItems: 'center', gap: 6, padding: '3px 10px',
borderRadius: 999, fontSize: 12, fontWeight: 700, letterSpacing: '0.04em', color: tone.fg, background: tone.bg, border: `1px solid ${tone.fg}`, whiteSpace: 'nowrap' }}
>
{short}{hasNotes && <span style={{ fontSize: 9 }}>{open ? '▲' : '▼'}</span>}
</button>
);
}

function StatusPill({ name }: { name: string }): React.ReactElement {
if (!name) return <span style={{ color: MUTED }}>—</span>;
let style: React.CSSProperties = { background: 'transparent', color: INK, border: `1.5px solid ${INK}` };
if (name === 'Accepted') style = { background: GREEN, color: '#fff', border: `1.5px solid ${GREEN}` };
else if (name === 'Needs Authorization') style = { background: 'transparent', color: ATTN, border: `1.5px dashed ${ATTN}`, fontWeight: 600 };
else if (name === 'Rejected' || name === 'Canceled') style = { background: 'transparent', color: MUTED, border: `1.5px solid ${RULE_STRONG}` };
else if (name === 'New') style = { background: INK, color: '#fff', border: `1.5px solid ${INK}` };
return (
<span style={{
display: 'inline-block', padding: '3px 12px', borderRadius: 999, fontSize: 13, whiteSpace: 'nowrap',
fontFamily: BODY_FONT, ...style,
}}>{name}</span>
);
}

// ── Email the sub ─────────────────────────────────────────────────────
// Opens a new email draft to the sub's address on their Vendors record, sent from whoever clicks.
// Desktop: Outlook on the web. Phone-size screens: the default mail app.
// The draft never includes Claude's notes (they compare prices against other bids and the budget).
function subEmails(raw: string): string[] {
const out: string[] = [];
raw.split(/[\s,;]+/).forEach(part => {
const e = part.trim();
if (/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e) && !out.some(o => o.toLowerCase() === e.toLowerCase())) out.push(e);
});
return out;
}

function emailDraftUrl(to: string[], subject: string, body: string, mobile: boolean): string {
const q = `subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
if (mobile) return `mailto:${to.join(',')}?${q}`;
return `https://outlook.office.com/mail/deeplink/compose?to=${encodeURIComponent(to.join(','))}&${q}`;
}

function bidEmailDraft(r: { job: string; description: string; scope: string; contact: string }): { subject: string; body: string } {
const parts = [r.job, r.description || r.scope].filter(Boolean);
const subject = parts.length ? `${parts.join(' - ')} bid` : 'Your bid';
const first = r.contact.split(',')[0].trim().split(/\s+/)[0];
return { subject, body: `Hi ${first || 'there'},\n\n` };
}

function EmailSubButton({ to, subject, body, compact }: { to: string[]; subject: string; body: string; compact?: boolean }): React.ReactElement {
const isMobile = useIsMobile();
if (to.length === 0) {
return <span title="No email on this sub's Vendors record" style={{ fontSize: 12, color: MUTED, whiteSpace: 'nowrap' }}>No email on file</span>;
}
return (
<a
href={emailDraftUrl(to, subject, body, isMobile)}
target="_blank"
rel="noopener noreferrer"
title={`New email to ${to.join(', ')}`}
style={{
display: 'inline-flex', alignItems: 'center', gap: 5, padding: compact ? '3px 9px' : '6px 12px', border: `1.5px solid ${INK}`,
borderRadius: 4, background: '#fff', color: INK, fontSize: compact ? 12 : 14, fontWeight: 600, textDecoration: 'none',
whiteSpace: 'nowrap', fontFamily: BODY_FONT, boxSizing: 'border-box',
}}
>
<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke={INK} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
<rect x="3" y="5" width="18" height="14" rx="2" />
<path d="M3 7l9 6 9-6" />
</svg>
{compact ? 'Email' : 'Email sub'}
</a>
);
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

function SummaryCard({ label, value, sub, color, compact }: {
label: string; value: string; sub?: string; color: string; compact?: boolean;
}): React.ReactElement {
return (
<div style={{ padding: compact ? '10px 12px' : '14px 18px', background: PANEL, borderLeft: `${compact ? 4 : 6}px solid ${color}`, boxSizing: 'border-box', minWidth: 0 }}>
<div style={{ ...EYEBROW, fontSize: compact ? 10 : 11, letterSpacing: compact ? '0.12em' : '0.22em', marginBottom: 6 }}>{label}</div>
<div style={{ fontFamily: HEAD_FONT, fontWeight: 500, fontSize: compact ? 20 : 30, color: INK, lineHeight: 1.1, overflowWrap: 'anywhere' }}>{value}</div>
{sub && <div style={{ fontSize: compact ? 12 : 13, color: MUTED, marginTop: 4 }}>{sub}</div>}
</div>
);
}

function varColor(v: number): string { return v > 0.5 ? ATTN : v < -0.5 ? GREEN : INK; }
function varWord(v: number, over: string, under: string): string { return v > 0.5 ? over : v < -0.5 ? under : 'on target'; }

// ── Main ──────────────────────────────────────────────────────────────
function BidsByJob(): React.ReactElement {
const isMobile = useIsMobile();
useEffect(() => { injectFonts(); }, []);
const base = useBase();
const sTable = base.getTableByIdIfExists(SETTINGS_TABLE);
const sIds = [ST_SET, ST_BUILDER, ST_OWNER, ST_LOGO, ST_ACCENT].filter(id => !!(sTable && sTable.getFieldIfExists(id)));
const sRecs: any[] = (useRecords(sTable as any, { fields: sIds } as any) as any) || [];
const sHas = (id: string) => sIds.indexOf(id) >= 0;
const sLive = sRecs.find(r => String(sHas(ST_SET) ? r.getCellValueAsString(ST_SET) : r.name).trim() === 'Live');
const sStr = (id: string) => (sLive && sHas(id) ? String(sLive.getCellValueAsString(id) || '').trim() : '');
const sLogos: any[] = sLive && sHas(ST_LOGO) ? ((sLive.getCellValue(ST_LOGO) as any[]) || []) : [];
BRAND_NAME = sStr(ST_BUILDER);
OWNER_NAME = sStr(ST_OWNER);
BRAND_LOGO = sLogos.length ? String(sLogos[0].url || '') : '';
ORANGE = /^#[0-9a-fA-F]{6}$/.test(sStr(ST_ACCENT)) ? sStr(ST_ACCENT) : DEFAULT_ACCENT;
const bidTable = base.getTableByIdIfExists(BID_TABLE_ID);

const bidRecords = useRecords(bidTable, {
fields: [B_STATUS, B_SCOPE, B_SUB_LINK, B_SUB_TEXT, B_VENDOR_BID, B_BID, B_COUNTER, B_CONTRACTED, B_EST, B_OVER_UNDER, B_PHASE, B_JOB, B_BUDGET_LINK, B_DESC, B_CLAUDE, B_CLAUDE_NOTES, B_CLAUDE_AT, B_SUB_EMAIL, B_SIGNER].filter(id => bidTable?.getFieldIfExists(id)),
});
const budgetTable = base.getTableByIdIfExists(BUDGET_TABLE_ID);
const budgetRecords = useRecords(budgetTable, {
fields: [L_JOB, L_STATUS, L_EST, L_FORECAST, L_CONTRACTED, L_SPENT, L_PROJECTED, L_BID_VAR, L_VENDOR],
});

const [jobName, setJobName] = useState<string>('');
const [viewer, setViewer] = useState<{ title: string; files: Attachment[] } | null>(null);
const [error, setError] = useState<string>('');
const [collapsed, setCollapsed] = useState<Set<string>>(new Set());
// Bids whose Claude bid-check notes are open
const [openNotes, setOpenNotes] = useState<Set<string>>(new Set());
const toggleNotes = (id: string) => setOpenNotes(prev => {
const next = new Set(prev);
if (next.has(id)) next.delete(id); else next.add(id);
return next;
});
const toggleGroup = (phase: string) => setCollapsed(prev => {
const next = new Set(prev);
if (next.has(phase)) next.delete(phase); else next.add(phase);
return next;
});

const canEdit = bidTable ? bidTable.hasPermissionToUpdateRecords() : false;
const canComment = bidTable ? bidTable.hasPermissionToExpandRecords() : false;

const statusChoices: string[] = useMemo(() => {
const field: any = bidTable?.getFieldIfExists(B_STATUS);
const choices = field?.config?.options?.choices as { name: string }[] | undefined;
return (choices && choices.length ? choices.map(c => c.name) : FALLBACK_STATUSES);
}, [bidTable]);

async function save(rowId: string, fieldId: string, value: unknown) {
if (!bidTable) return;
const rec = (bidRecords ?? []).find(r => r.id === rowId);
if (!rec) return;
setError('');
try {
await bidTable.updateRecordAsync(rec, { [fieldId]: value } as any);
} catch (e: any) {
setError(e?.message ? `Couldn't save that change: ${e.message}` : "Couldn't save that change.");
}
}

// Pre-compute display rows once
const rows = useMemo(() => {
return (bidRecords ?? []).map(r => {
const subLink = r.getCellValue(B_SUB_LINK) as { id: string; name: string }[] | null;
const attachments = (r.getCellValue(B_VENDOR_BID) as Attachment[] | null) ?? [];
const bid = r.getCellValue(B_BID);
const counter = r.getCellValue(B_COUNTER);
const overUnder = r.getCellValue(B_OVER_UNDER);
const bl = r.getCellValue(B_BUDGET_LINK) as { id: string; name: string }[] | null;
return {
id: r.id,
lineId: bl && bl.length ? bl[0].id : '',
job: r.getCellValueAsString(B_JOB).trim(),
phase: r.getCellValueAsString(B_PHASE).trim(),
status: selName(r.getCellValue(B_STATUS)),
scope: selName(r.getCellValue(B_SCOPE)).trim(),
description: r.getCellValueAsString(B_DESC).trim(),
sub: (subLink && subLink.length ? subLink.map(s => s.name).join(', ') : r.getCellValueAsString(B_SUB_TEXT)).trim(),
attachments,
bid: typeof bid === 'number' ? bid : null,
counter: typeof counter === 'number' ? counter : null,
contracted: parseMoney(r.getCellValueAsString(B_CONTRACTED)),
est: parseMoney(r.getCellValueAsString(B_EST)),
overUnder: typeof overUnder === 'number' ? overUnder : parseMoney(r.getCellValueAsString(B_OVER_UNDER)),
claude: (() => { try { return selName(r.getCellValue(B_CLAUDE)); } catch { return ''; } })(),
claudeNotes: (() => { try { return r.getCellValueAsString(B_CLAUDE_NOTES).trim(); } catch { return ''; } })(),
claudeAt: (() => { try { return r.getCellValueAsString(B_CLAUDE_AT); } catch { return ''; } })(),
emails: (() => { try { return subEmails(r.getCellValueAsString(B_SUB_EMAIL)); } catch { return [] as string[]; } })(),
contact: (() => { try { return r.getCellValueAsString(B_SIGNER).trim(); } catch { return ''; } })(),
};
});
}, [bidRecords]);

// Budget line items by id, plus per-job lists
const lines = useMemo(() => {
return (budgetRecords ?? []).map(r => {
const num = (f: string): number => {
const v = r.getCellValue(f);
if (typeof v === 'number') return v;
return parseMoney(r.getCellValueAsString(f)) ?? 0;
};
const vendors = (r.getCellValue(L_VENDOR) as { id: string }[] | null) ?? [];
return {
id: r.id,
isOwner: !OWNER_NAME || vendors.some(v => String((v as any).name || '').trim().toLowerCase() === OWNER_NAME.toLowerCase()),
job: r.getCellValueAsString(L_JOB).trim(),
status: selName(r.getCellValue(L_STATUS)),
est: num(L_EST),
forecast: num(L_FORECAST),
contracted: num(L_CONTRACTED),
spent: num(L_SPENT),
projected: num(L_PROJECTED),
bidVar: num(L_BID_VAR),
};
});
}, [budgetRecords]);

const lineById = useMemo(() => {
const m = new Map<string, (typeof lines)[number]>();
lines.forEach(l => m.set(l.id, l));
return m;
}, [lines]);

// A bid is hidden when its budget line has $0 estimate to complete or is marked Complete
function lineIsClosed(r: { lineId: string; est: number | null }): boolean {
const l = r.lineId ? lineById.get(r.lineId) : undefined;
if (l) return l.status === COMPLETE_STATUS || Math.abs(l.est) < 0.005;
return r.est != null && Math.abs(r.est) < 0.005;
}

const jobOptions = useMemo(() => {
const set = new Set<string>();
rows.forEach(r => { if (r.job) set.add(r.job); });
return Array.from(set).sort((a, b) => a.localeCompare(b));
}, [rows]);

const grouped = useMemo(() => {
if (!jobName) return [] as { phase: string; rows: typeof rows }[];
const filtered = rows
.filter(r => r.job === jobName && r.status !== HIDDEN_STATUS && !lineIsClosed(r))
.sort((a, b) => {
if (!a.scope && b.scope) return 1;
if (a.scope && !b.scope) return -1;
return a.scope.localeCompare(b.scope) || a.sub.localeCompare(b.sub);
});
const map = new Map<string, typeof rows>();
filtered.forEach(r => {
const key = r.phase || 'No phase';
if (!map.has(key)) map.set(key, []);
map.get(key)!.push(r);
});
return Array.from(map.entries())
.sort(([a], [b]) => {
const ia = PHASE_ORDER.indexOf(a); const ib = PHASE_ORDER.indexOf(b);
return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib) || a.localeCompare(b);
})
.map(([phase, rs]) => ({ phase, rows: rs }));
}, [rows, jobName, lineById]);

const renderEmailSub = (r: { emails: string[]; job: string; description: string; scope: string; contact: string }, compact?: boolean) => {
const d = bidEmailDraft(r);
return <EmailSubButton to={r.emails} subject={d.subject} body={d.body} compact={compact} />;
};

const openComments = (rowId: string) => {
const rec = (bidRecords ?? []).find(x => x.id === rowId);
if (rec) expandRecord(rec);
};

const totalShown = grouped.reduce((n, g) => n + g.rows.length, 0);

const summary = useMemo(() => {
if (!jobName) return null;
const jl = lines.filter(l => l.job === jobName && l.status !== NA_STATUS && l.isOwner);
const sum = (f: (l: (typeof lines)[number]) => number) => jl.reduce((n, l) => n + f(l), 0);
const forecast = sum(l => l.forecast);
const contracted = sum(l => l.contracted);
const contractedLines = jl.filter(l => l.contracted > 0).length;
const bidVar = sum(l => l.bidVar);
const spent = sum(l => l.spent);
const est = sum(l => l.est);
const projected = sum(l => l.projected);
const shown = grouped.flatMap(g => g.rows);
const pending = shown.filter(r => PENDING_STATUSES.includes(r.status));
const accepted = shown.filter(r => r.status === NEEDS_AUTH);
const pendingTotal = pending.reduce((n, r) => n + (r.bid ?? 0), 0);
const acceptedTotal = accepted.reduce((n, r) => n + (r.bid ?? 0), 0);
const acceptedVar = accepted.reduce((n, r) => n + (r.overUnder ?? 0), 0);
const withBid = new Set(shown.map(r => r.lineId).filter(Boolean));
const openNoBid = jl.filter(l => l.status !== COMPLETE_STATUS && l.status !== ONGOING_STATUS && l.status !== NA_STATUS && Math.abs(l.est) >= 0.005 && !withBid.has(l.id)).length;
return { forecast, contracted, contractedLines, bidVar, spent, est, projected, lineCount: jl.length,
pendingCount: pending.length, pendingTotal, acceptedCount: accepted.length, acceptedTotal, acceptedVar, openNoBid };
}, [jobName, lines, grouped]);

return (
<div style={{ fontFamily: BODY_FONT, color: INK, background: '#fff', minHeight: '100%', padding: isMobile ? '14px 12px' : '24px 20px', boxSizing: 'border-box' }}>
{/* Header */}
<div style={{ display: 'flex', alignItems: 'center', gap: isMobile ? 14 : 28, flexWrap: 'wrap', paddingBottom: isMobile ? 16 : 26 }}>
<LuxMark size={isMobile ? 52 : 76} />
<div style={{ flex: isMobile ? '1 1 0' : '1 1 320px', minWidth: 0 }}>
<div style={{ ...EYEBROW, fontSize: isMobile ? 11 : 14, letterSpacing: isMobile ? '0.14em' : '0.24em', marginBottom: 6 }}>Bidding &amp; Vendor Management{BRAND_NAME ? ` · ${BRAND_NAME}` : ''}</div>
<h1 style={{ margin: 0, fontFamily: HEAD_FONT, fontWeight: 600, fontSize: isMobile ? 26 : 44, lineHeight: 1.1, letterSpacing: '-0.02em', overflowWrap: 'anywhere' }}>
Bid room{jobName ? ` — ${jobName}` : ''}
</h1>
</div>
<div style={{ display: 'flex', gap: 20, flexWrap: 'wrap', width: isMobile ? '100%' : undefined }}>
<div style={{ width: isMobile ? '100%' : undefined }}>
<div style={{ ...EYEBROW, marginBottom: 6 }}>Property</div>
<select
value={jobName}
onChange={e => setJobName(e.target.value)}
style={{ ...INPUT, minWidth: isMobile ? 0 : 280, width: isMobile ? '100%' : undefined }}
>
<option value="">Select a property…</option>
{jobOptions.map(j => <option key={j} value={j}>{j}</option>)}
</select>
</div>
</div>
</div>
<div style={{ height: 4, background: INK, marginBottom: 24 }} />

{!canEdit && bidTable && (
<div style={{ background: PANEL, padding: '10px 14px', marginBottom: 16, fontSize: 14, color: MUTED }}>
You have view-only access, so statuses and counter offers can't be edited here.
</div>
)}
{error && (
<div style={{ background: '#FBE9E7', color: '#8A1C0E', padding: '10px 14px', marginBottom: 16, fontSize: 14 }}>{error}</div>
)}

{!bidTable && (
<div style={{ background: '#FBE9E7', color: '#8A1C0E', padding: '10px 14px', marginBottom: 16, fontSize: 14 }}>
The Bid Room table isn't available to this page.
</div>
)}

{!jobName ? (
<div style={{ padding: '48px 0', color: MUTED, fontSize: 17, borderTop: `3px solid ${INK}` }}>
Pick a property above to see its bids.
</div>
) : (
<>
{summary && (
<div style={{ marginBottom: 26 }}>
<div style={{ ...EYEBROW, marginBottom: 10 }}>{OWNER_NAME ? `${OWNER_NAME}’s budget lines` : 'Budget lines'}</div>
<div style={{ display: 'grid', gridTemplateColumns: isMobile ? 'repeat(2, minmax(0, 1fr))' : 'repeat(auto-fit, minmax(210px, 1fr))', gap: 12, marginBottom: 20 }}>
<SummaryCard compact={isMobile} label="Forecast budget" value={fmtMoney(summary.forecast)} sub={`${summary.lineCount} budget lines`} color={INK} />
<SummaryCard compact={isMobile} label="Total contracted" value={fmtMoney(summary.contracted)} sub={`${summary.contractedLines} lines contracted`} color={ORANGE} />
<SummaryCard compact={isMobile} label="Contracted vs forecast" value={fmtMoney(summary.bidVar)}
sub={`${varWord(summary.bidVar, 'above', 'below')} forecast on contracted lines`} color={varColor(summary.bidVar)} />
<SummaryCard compact={isMobile} label="Spent to date" value={fmtMoney(summary.spent)}
sub={summary.forecast ? `${Math.round((summary.spent / summary.forecast) * 100)}% of forecast budget` : undefined} color={INK} />
<SummaryCard compact={isMobile} label="Est. to complete" value={fmtMoney(summary.est)} sub="remaining across open lines" color={ORANGE} />
<SummaryCard compact={isMobile} label="Projected total" value={fmtMoney(summary.projected)}
sub={`${fmtMoney(Math.abs(summary.projected - summary.forecast))} ${varWord(summary.projected - summary.forecast, 'over', 'under')} forecast budget`}
color={varColor(summary.projected - summary.forecast)} />
</div>
<div style={{ ...EYEBROW, marginBottom: 10 }}>Bidding</div>
<div style={{ display: 'grid', gridTemplateColumns: isMobile ? 'repeat(2, minmax(0, 1fr))' : 'repeat(auto-fit, minmax(210px, 1fr))', gap: 12 }}>
<SummaryCard compact={isMobile} label="Bids awaiting decision" value={String(summary.pendingCount)} sub={`${fmtMoney(summary.pendingTotal)} total`} color={ORANGE} />
<SummaryCard compact={isMobile} label="Needs authorization" value={fmtMoney(summary.acceptedTotal)} sub={`${summary.acceptedCount} ${summary.acceptedCount === 1 ? 'bid' : 'bids'} to authorize`} color={ATTN} />
<SummaryCard compact={isMobile} label="Needs authorization vs estimate" value={fmtMoney(summary.acceptedVar)}
sub={`${varWord(summary.acceptedVar, 'above', 'below')} estimate to complete`} color={varColor(summary.acceptedVar)} />
<SummaryCard compact={isMobile} label="Open lines with no bid" value={String(summary.openNoBid)} sub="still need a bid" color={summary.openNoBid > 0 ? ATTN : GREEN} />
</div>
</div>
)}
<div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8, color: MUTED, fontSize: 14, gap: 12, flexWrap: 'wrap' }}>
<div style={{ display: 'flex', gap: 8 }}>
<button onClick={() => setCollapsed(new Set())} style={{ ...INPUT, fontSize: 13, padding: '5px 12px', cursor: 'pointer' }}>Expand all</button>
<button onClick={() => setCollapsed(new Set(grouped.map(g => g.phase)))} style={{ ...INPUT, fontSize: 13, padding: '5px 12px', cursor: 'pointer' }}>Collapse all</button>
</div>
<div style={{ fontSize: isMobile ? 12 : 14 }}>{totalShown} {totalShown === 1 ? 'bid' : 'bids'} · grouped by bid phase · rejected, complete and $0 lines hidden</div>
</div>
<div style={{ overflowX: 'auto' }}>
<table data-mobile-cards style={{ width: '100%', minWidth: 1160, tableLayout: 'fixed', borderCollapse: 'collapse' }}>
<colgroup>
<col style={{ width: '10%' }} />
<col style={{ width: '12%' }} />
<col style={{ width: '11%' }} />
<col style={{ width: '12%' }} />
<col style={{ width: '6%' }} />
<col style={{ width: '9%' }} />
<col style={{ width: '8%' }} />
<col style={{ width: '9%' }} />
<col style={{ width: '8%' }} />
<col style={{ width: '8%' }} />
<col style={{ width: '7%' }} />
</colgroup>
<thead>
<tr>
<th style={{ ...TH, textAlign: 'left' }}>Status</th>
<th style={{ ...TH, textAlign: 'left' }}>Scope of work</th>
<th style={{ ...TH, textAlign: 'left' }}>Budget line item description</th>
<th style={{ ...TH, textAlign: 'left' }}>Subcontractor</th>
<th style={{ ...TH, textAlign: 'center' }}>Vendor bid</th>
<th style={{ ...TH, textAlign: 'left' }}>Claude check / Email</th>
<th style={{ ...TH, textAlign: 'right' }}>Bid $</th>
<th style={{ ...TH, textAlign: 'right' }}>Countered to sub $</th>
<th style={{ ...TH, textAlign: 'right' }}>Contracted bid</th>
<th style={{ ...TH, textAlign: 'right' }}>Est. to complete</th>
<th style={{ ...TH, textAlign: 'right' }}>Bid over/(under) est.</th>
</tr>
</thead>
<tbody>
{grouped.length === 0 && (
<tr><td colSpan={11} style={{ ...TD, textAlign: 'center', color: MUTED, padding: '28px 12px' }}>No bids for this property</td></tr>
)}
{grouped.map(g => (
<React.Fragment key={g.phase}>
<tr onClick={() => toggleGroup(g.phase)} style={{ cursor: 'pointer' }}>
<td colSpan={11} style={{ padding: '22px 8px 8px', borderBottom: `2px solid ${INK}`, fontFamily: HEAD_FONT, fontWeight: 600, fontSize: 22, userSelect: 'none' }}>
<span style={{ display: 'inline-block', width: 22, fontSize: 14, color: ORANGE }}>{collapsed.has(g.phase) ? '▶' : '▼'}</span>
{g.phase}
<span style={{ ...EYEBROW, fontSize: 12, marginLeft: 14 }}>{g.rows.length} {g.rows.length === 1 ? 'bid' : 'bids'}</span>
<span style={{ ...EYEBROW, fontSize: 12, marginLeft: 14, color: INK }}>
{fmtMoney(g.rows.reduce((n, r) => n + (r.bid ?? 0), 0))} total bid $
</span>
</td>
</tr>
{!collapsed.has(g.phase) && g.rows.map(r => (
<React.Fragment key={r.id}>
<tr>
<td style={TD}>
{canEdit ? (
<>
<select
value={r.status}
onChange={e => save(r.id, B_STATUS, e.target.value ? { name: e.target.value } : null)}
style={{ ...INPUT, fontSize: 13, padding: '5px 4px', width: '100%', minWidth: 0 }}
>
<option value="">Not set</option>
{statusChoices.map(st => <option key={st} value={st}>{st}</option>)}
</select>
<div style={{ marginTop: 4 }}><StatusPill name={r.status} /></div>
</>
) : <StatusPill name={r.status} />}
</td>
<td style={{ ...TD, fontWeight: 600 }}>
{r.scope || '—'}
{canComment && <div style={{ marginTop: 6 }}><CommentsButton compact onClick={() => openComments(r.id)} /></div>}
</td>
<td style={TD}>{r.description || '—'}</td>
<td style={TD}>{r.sub || '—'}</td>
<td style={{ ...TD, textAlign: 'center' }}>
<VendorBidButton
count={r.attachments.length}
onClick={() => setViewer({ title: `${r.scope || 'Bid'}${r.sub ? ` — ${r.sub}` : ''}`, files: r.attachments })}
/>
</td>
<td style={TD}>
<ClaudePill verdict={r.claude} hasNotes={!!r.claudeNotes} open={openNotes.has(r.id)} onClick={() => toggleNotes(r.id)} />
<div style={{ marginTop: 6 }}>{renderEmailSub(r, true)}</div>
</td>
<td style={{ ...TD, textAlign: 'right', fontVariantNumeric: 'tabular-nums' }}>{fmtMoney(r.bid)}</td>
<td style={{ ...TD, textAlign: 'right' }}>
<NumberInput value={r.counter} disabled={!canEdit} onCommit={v => save(r.id, B_COUNTER, v)} />
</td>
<td style={{ ...TD, textAlign: 'right', fontVariantNumeric: 'tabular-nums' }}>{fmtMoney(r.contracted)}</td>
<td style={{ ...TD, textAlign: 'right', fontVariantNumeric: 'tabular-nums' }}>{fmtMoney(r.est)}</td>
<td style={{
...TD, textAlign: 'right', fontVariantNumeric: 'tabular-nums', fontWeight: 600,
color: r.overUnder == null ? MUTED : r.overUnder > 0 ? ATTN : r.overUnder < 0 ? GREEN : INK,
}}>{fmtMoney(r.overUnder)}</td>
</tr>
{openNotes.has(r.id) && r.claudeNotes && (
<tr>
<td colSpan={11} style={{ ...TD, background: PANEL, whiteSpace: 'pre-wrap', fontSize: 14, lineHeight: 1.45, padding: '12px 14px' }}>
<div style={{ ...EYEBROW, fontSize: 10, marginBottom: 6 }}>{`Claude's bid check${r.claudeAt ? ` · ${r.claudeAt}` : ''}`}</div>
{r.claudeNotes}
</td>
</tr>
)}
</React.Fragment>
))}
</React.Fragment>
))}
</tbody>
</table>
</div>
</>
)}

{viewer && <BidViewer title={viewer.title} files={viewer.files} onClose={() => setViewer(null)} />}

{/* Footer */}
<div style={{ marginTop: 40 }}>
<div style={{ padding: '20px 0 22px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 24, flexWrap: 'wrap' }}>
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
table[data-mobile-cards] thead,table[data-mobile-cards] colgroup,table[data-mobile-cards] tfoot{display:none !important;}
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

initializeBlock({ interface: () => <BidsByJob /> });
