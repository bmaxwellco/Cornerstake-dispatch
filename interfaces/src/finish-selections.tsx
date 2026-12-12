import { useSyncExternalStore as useSyncExternalStoreMB } from 'react';
import React, { useState, useMemo, useEffect } from 'react';
import {
initializeBlock,
useBase,
useRecords,
CellRenderer,
expandRecord,
} from '@airtable/blocks/interface/ui';

// ── Table IDs ─────────────────────────────────────────────────────────
const JOB_TABLE_ID = 'tblvUqxhBS6JYmRU1';
const FIN_TABLE_ID = 'tblo23G67GbSnBfW5'; // Finish Schedule
const PROD_TABLE_ID = 'tblmo7a06uUCr2jeT'; // Product Library
const BID_TABLE_ID = 'tblk6afflqt7BHCcJ'; // Bid Room
const BUDGET_TABLE_ID = 'tbllh928KBntp8uFZ'; // Budgets (line items)

// ── Budget line fields ────────────────────────────────────────────────
const L_FORECAST = 'fld2jSTRmGYv6BFNv'; // Forecast Budget
const L_TOTAL_AT_COMPLETE = 'fld3hgFpkoO2H1seo'; // Total @ Complete
const L_ACTUAL_OVER = 'fldbycnRhDlwm6ifZ'; // Actual Bid Over/Under
const L_BIDDING_SUBS = 'fldThUiT5yD8rQBoQ'; // Subcontractors for Bidding

// ── Job fields ────────────────────────────────────────────────────────
const J_NAME = 'fldreXXwWHylHOUEA';
const J_SEL_STATUS = 'fldJO6pZBofjMYzqB'; // Selections Status (single select)

// ── Finish Schedule fields ────────────────────────────────────────────
const F_SELECTION = 'fldMrqYXZqCj7ByhV'; // "Room – Item" (text, no job suffix)
const F_JOB = 'fldD3NDZibeVlHr7g';
const F_ROOM = 'fldO3sJMqnFMcybIa';
const F_STEP = 'fld3lOU0XMM1HEDrg';
const F_UNIT = 'fld0jO33IKZkC924N';
const F_PRICE = 'fldv7xAoZZS0WtCcR';
const F_QTY = 'fldG51NhWftf29XRQ';
const F_STATUS = 'fldLqG6zzOK4Ah3pR';
const F_PRODUCT = 'fldpHzk4f8JDzXE82';
const F_PHOTO = 'fldwU5Hn3bLrAGqWE'; // Spec Photo (from Product) lookup
const F_NOTES = 'fldfGJSI74xKaU2PD'; // Notes (long text)
const F_BUDGET_LINES = 'fldcjfj8WRaSFStus'; // Budget Lines (links to Budgets)

// ── Bid Room fields ───────────────────────────────────────────────────
const B_STATUS = 'fld2x9aqygrh2noNc';
const B_LINE = 'fldZbWs8DkW02ZSrE'; // Budget Line Item
const B_OVER = 'fldCJ9xoLQf0YDfKC'; // Bid $ over/(under) Estimate to Complete
const BID_APPROVED_STATUS = 'Accepted';
const BID_IN_REVIEW_STATUS = 'In Review';

// ── Product Library fields ────────────────────────────────────────────
const P_NAME = 'fldtxb0XEDrPG0Nvk';
const P_CATEGORY = 'fldfbxoujEnb54EGB';
const P_BRAND = 'fldsOjOqP5HBUWU19';
const P_MODEL = 'fldKHKd9Gnr2ITMrt';
const P_COLOR = 'fldO9skJMI0gRvPkY';
const P_COST = 'fldLADF8LZnevljAo';
const P_STATUS = 'fldRdLafldtvIA39k';

// ── Status groupings ──────────────────────────────────────────────────
const PICKED_STATUSES = ['Selected', 'Owner Approved', 'Ordered', 'Delivered'];
const NA_STATUS = 'N/A';
const FALLBACK_STATUSES = ['Not Started', 'Options Sent', 'Selected', 'Owner Approved', 'Ordered', 'Delivered', 'N/A'];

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
padding: '12px 12px', fontSize: 12, fontWeight: 700, letterSpacing: '0.2em',
textTransform: 'uppercase', color: MUTED, borderBottom: `1.5px solid ${RULE_STRONG}`, whiteSpace: 'nowrap',
};
const TD: React.CSSProperties = {
padding: '10px 12px', borderBottom: `1px solid ${RULE}`, fontSize: 15, color: INK, verticalAlign: 'middle',
};
const INPUT: React.CSSProperties = {
border: `1.5px solid ${RULE_STRONG}`, background: '#fff', padding: '6px 8px', fontSize: 15,
fontFamily: BODY_FONT, color: INK, borderRadius: 4, boxSizing: 'border-box',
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

const FONT_CSS = `@import url('https://fonts.googleapis.com/css2?family=Inter+Tight:wght@400;500;600;700&display=swap');`;

function injectFonts() {
if (document.getElementById('cs-fonts')) return;
const st = document.createElement('style');
st.id = 'cs-fonts';
st.textContent = FONT_CSS;
document.head.appendChild(st);
}

// ── Helpers ───────────────────────────────────────────────────────────
function fmtMoney(val: number | null | undefined): string {
if (val == null || Number.isNaN(val)) return '$0';
return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(val);
}

function num(val: unknown): number | null {
if (val == null || val === '') return null;
if (typeof val === 'number') return val;
const n = parseFloat(String(val).replace(/[$,]/g, ''));
return Number.isNaN(n) ? null : n;
}

function statusName(rec: any): string {
const v = rec.getCellValue(F_STATUS) as { name?: string } | null;
return v?.name ?? '';
}

type Bucket = 'picked' | 'tbd' | 'na';
function bucketOf(rec: any): Bucket {
const s = statusName(rec);
if (s === NA_STATUS) return 'na';
if (PICKED_STATUSES.includes(s)) return 'picked';
return 'tbd';
}

function selectionLabel(rec: any): string {
const v = rec.getCellValue(F_SELECTION);
return v ? String(v) : (rec.name ?? 'Untitled selection');
}

// ── Small components ──────────────────────────────────────────────────
function NumberInput({ value, onCommit, prefix, width, disabled, step }: {
value: number | null; onCommit: (n: number | null) => void; prefix?: string; width: number; disabled?: boolean; step?: string;
}): React.ReactElement {
const [text, setText] = useState<string>(value == null ? '' : String(value));
useEffect(() => { setText(value == null ? '' : String(value)); }, [value]);

const commit = () => {
const parsed = num(text);
if (parsed === value || (parsed == null && value == null)) return;
onCommit(parsed);
};

return (
<div style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
{prefix && <span style={{ color: MUTED }}>{prefix}</span>}
<input
type="number"
step={step ?? 'any'}
value={text}
disabled={disabled}
onChange={e => setText(e.target.value)}
onBlur={commit}
onKeyDown={e => { if (e.key === 'Enter') (e.target as HTMLInputElement).blur(); }}
style={{ ...INPUT, width, textAlign: 'right', opacity: disabled ? 0.6 : 1 }}
/>
</div>
);
}

function StatusPill({ name }: { name: string }): React.ReactElement {
const picked = PICKED_STATUSES.includes(name);
const na = name === NA_STATUS;
return (
<span style={{
display: 'inline-block', padding: '2px 12px', borderRadius: 999, fontSize: 13, whiteSpace: 'nowrap',
border: `1.5px ${picked || na ? 'solid' : 'dashed'} ${picked ? GREEN : na ? RULE_STRONG : ATTN}`,
color: picked ? GREEN : na ? MUTED : ATTN, fontWeight: 600,
}}>{name || 'Not set'}</span>
);
}

function fmtOverUnder(val: number): string {
const r = Math.round(val);
if (r === 0) return '$0';
return r > 0 ? `+${fmtMoney(r)}` : `-${fmtMoney(-r)}`;
}

function overUnderLabel(val: number, count: number, noun = 'bid'): string {
if (count === 0) return `No ${noun}s on these budget lines`;
const r = Math.round(val);
const word = r > 0 ? 'Over budget' : r < 0 ? 'Under budget' : 'On budget';
return `${word} · ${count} ${noun}${count === 1 ? '' : 's'}`;
}

function overUnderColor(val: number, count: number): string {
if (count === 0) return RULE_STRONG;
const r = Math.round(val);
return r > 0 ? ATTN : r < 0 ? GREEN : INK;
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

function NotesEditor({ value, onCommit, isMobile }: { value: string; onCommit: (v: string) => Promise<void> | void; isMobile: boolean }): React.ReactElement {
const [text, setText] = useState<string>(value);
const [focused, setFocused] = useState(false);
useEffect(() => { if (!focused) setText(value); }, [value, focused]);
return (
<div style={{ display: 'flex', gap: 10, alignItems: 'flex-start', flexDirection: isMobile ? 'column' : 'row' }}>
<div style={{ ...EYEBROW, paddingTop: 8, minWidth: 56 }}>Notes</div>
<textarea
value={text}
placeholder="Add notes for this selection…"
rows={text ? Math.min(6, Math.max(2, text.split('\n').length)) : 2}
onFocus={() => setFocused(true)}
onChange={e => setText(e.target.value)}
onBlur={async () => { setFocused(false); if (text !== value) await onCommit(text); }}
style={{ ...INPUT, flex: 1, width: '100%', resize: 'vertical', lineHeight: 1.4 }}
/>
</div>
);
}

function SummaryCard({ label, value, sub, color, active, onClick }: {
label: string; value: string; sub?: string; color: string; active?: boolean; onClick?: () => void;
}): React.ReactElement {
const isMobile = useIsMobile();
return (
<div
onClick={onClick}
style={{
flex: isMobile ? '1 1 100%' : '1 1 180px', padding: isMobile ? '12px 14px' : '16px 20px', background: active ? '#fff' : PANEL, cursor: onClick ? 'pointer' : 'default',
border: active ? `2px solid ${INK}` : '2px solid transparent', borderLeft: `${isMobile ? 4 : 6}px solid ${color}`, boxSizing: 'border-box',
}}
>
<div style={{ ...EYEBROW, fontSize: 12, marginBottom: 6 }}>{label}</div>
<div style={{ fontFamily: HEAD_FONT, fontWeight: 500, fontSize: isMobile ? 26 : 34, color: INK, lineHeight: 1.1 }}>{value}</div>
{sub && <div style={{ fontSize: 14, color: MUTED, marginTop: 4 }}>{sub}</div>}
</div>
);
}

// ── Main ──────────────────────────────────────────────────────────────
function FinishSelections(): React.ReactElement {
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
const jobTable = base.getTableByIdIfExists(JOB_TABLE_ID);
const finTable = base.getTableByIdIfExists(FIN_TABLE_ID);
const prodTable = base.getTableByIdIfExists(PROD_TABLE_ID);

const jobRecords = useRecords(jobTable, { fields: [J_NAME, J_SEL_STATUS] });
const finRecords = useRecords(finTable, { fields: [F_SELECTION, F_JOB, F_ROOM, F_STEP, F_UNIT, F_PRICE, F_QTY, F_STATUS, F_PRODUCT, F_PHOTO, F_BUDGET_LINES, F_NOTES] });
const prodRecords = useRecords(prodTable, { fields: [P_NAME, P_CATEGORY, P_BRAND, P_MODEL, P_COLOR, P_COST, P_STATUS] });
const bidTable = base.getTableByIdIfExists(BID_TABLE_ID);
const bidRecords = useRecords(bidTable, { fields: [B_STATUS, B_LINE, B_OVER] });
const lineTable = base.getTableByIdIfExists(BUDGET_TABLE_ID);
const lineRecords = useRecords(lineTable, { fields: [L_FORECAST, L_TOTAL_AT_COMPLETE, L_ACTUAL_OVER, L_BIDDING_SUBS] });

const [jobId, setJobId] = useState<string>('');
const [filter, setFilter] = useState<'all' | Bucket>('all');
const [pickerRowId, setPickerRowId] = useState<string | null>(null);
const [search, setSearch] = useState('');
const [rowSearch, setRowSearch] = useState('');
const [allCategories, setAllCategories] = useState(false);
const [error, setError] = useState<string>('');
const [lightbox, setLightbox] = useState<{ url: string; name: string } | null>(null);

useEffect(() => {
if (!lightbox) return;
const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setLightbox(null); };
window.addEventListener('keydown', onKey);
return () => window.removeEventListener('keydown', onKey);
}, [lightbox]);

const canEdit = finTable ? finTable.hasPermissionToUpdateRecords() : false;
const canCreate = finTable ? finTable.hasPermissionToCreateRecords() : false;
const canComment = finTable ? finTable.hasPermissionToExpandRecords() : false;

// Add line item form
const [showAdd, setShowAdd] = useState(false);
const [newRoom, setNewRoom] = useState('');
const [newStep, setNewStep] = useState('');
const [newItem, setNewItem] = useState('');
const [newQty, setNewQty] = useState('');
const [newUnit, setNewUnit] = useState('');
const [newPrice, setNewPrice] = useState('');
const [adding, setAdding] = useState(false);
const [notice, setNotice] = useState('');

const choiceNames = (fieldId: string): string[] => {
const field: any = finTable?.getFieldIfExists(fieldId);
const choices = field?.config?.options?.choices as { name: string }[] | undefined;
return choices ? choices.map(c => c.name) : [];
};
const roomChoices = useMemo(() => choiceNames(F_ROOM), [finTable]);
const stepChoices = useMemo(() => choiceNames(F_STEP), [finTable]);
const unitChoices = useMemo(() => choiceNames(F_UNIT), [finTable]);

const canEditJob = jobTable ? jobTable.hasPermissionToUpdateRecords() : false;
const selStatusChoices = useMemo(() => {
const field: any = jobTable?.getFieldIfExists(J_SEL_STATUS);
const choices = field?.config?.options?.choices as { id: string; name: string }[] | undefined;
return choices ?? [];
}, [jobTable]);

async function saveSelectionsStatus(choiceId: string) {
if (!jobTable || !jobId) return;
const rec = (jobRecords ?? []).find(r => r.id === jobId);
if (!rec) return;
setError('');
try {
await jobTable.updateRecordAsync(rec, { [J_SEL_STATUS]: choiceId ? { id: choiceId } : null } as any);
} catch (e: any) {
setError(e?.message ? `Couldn't save the selections status: ${e.message}` : "Couldn't save the selections status.");
}
}

const [confirmApprove, setConfirmApprove] = useState(false);
const [approving, setApproving] = useState(false);

async function approveAll() {
if (!finTable) return;
const targets = jobRows.filter(r => statusName(r) === 'Selected');
setError(''); setNotice('');
setApproving(true);
try {
for (let i = 0; i < targets.length; i += 50) {
const batch = targets.slice(i, i + 50).map(r => ({ id: r.id, fields: { [F_STATUS]: { name: 'Owner Approved' } } }));
await finTable.updateRecordsAsync(batch as any);
}
setNotice(`Approved ${targets.length} selection${targets.length === 1 ? '' : 's'}.`);
} catch (e: any) {
setError(e?.message ? `Couldn't approve all selections: ${e.message}` : "Couldn't approve all selections.");
} finally {
setApproving(false);
setConfirmApprove(false);
}
}

function resetAddForm() {
setNewRoom(''); setNewStep(''); setNewItem(''); setNewQty(''); setNewUnit(''); setNewPrice('');
}

async function addLineItem() {
if (!finTable || !jobId) return;
const item = newItem.trim();
if (!newRoom || !item) {
setError('Pick a room and enter an item name to add a line item.');
return;
}
setError(''); setNotice(''); setAdding(true);
try {
const fields: Record<string, unknown> = {
[F_SELECTION]: `${newRoom} – ${item}`,
[F_JOB]: [{ id: jobId }],
[F_ROOM]: { name: newRoom },
[F_STATUS]: { name: 'Not Started' },
};
if (newStep) fields[F_STEP] = { name: newStep };
if (newUnit) fields[F_UNIT] = { name: newUnit };
const qty = num(newQty);
const price = num(newPrice);
if (qty != null) fields[F_QTY] = qty;
if (price != null) fields[F_PRICE] = price;
await finTable.createRecordAsync(fields as any);
setNotice(`Added "${newRoom} – ${item}" to ${jobOptions.find(j => j.id === jobId)?.name ?? 'this property'}.`);
setFilter('all');
resetAddForm();
setShowAdd(false);
} catch (e: any) {
setError(e?.message ? `Couldn't add that line item: ${e.message}` : "Couldn't add that line item.");
} finally {
setAdding(false);
}
}

// Jobs that have finish rows, so the dropdown stays short
const jobsWithRows = useMemo(() => {
const ids = new Set<string>();
(finRecords ?? []).forEach(r => {
const links = r.getCellValue(F_JOB) as { id: string }[] | null;
links?.forEach(l => ids.add(l.id));
});
return ids;
}, [finRecords]);

const jobOptions = useMemo(() => {
return [...(jobRecords ?? [])]
.filter(r => r.getCellValue(J_NAME) && jobsWithRows.has(r.id))
.sort((a, b) => String(a.getCellValue(J_NAME)).localeCompare(String(b.getCellValue(J_NAME))))
.map(r => ({ id: r.id, name: String(r.getCellValue(J_NAME)) }));
}, [jobRecords, jobsWithRows]);

const statusChoices: string[] = useMemo(() => {
const field: any = finTable?.getFieldIfExists(F_STATUS);
const choices = field?.config?.options?.choices as { name: string }[] | undefined;
return choices && choices.length ? choices.map(c => c.name) : FALLBACK_STATUSES;
}, [finTable]);

// Room order follows the select option order
const roomOrder: string[] = useMemo(() => {
const field: any = finTable?.getFieldIfExists(F_ROOM);
const choices = field?.config?.options?.choices as { name: string }[] | undefined;
return choices ? choices.map(c => c.name) : [];
}, [finTable]);

const jobRows = useMemo(() => {
if (!jobId) return [];
return (finRecords ?? []).filter(r => {
const links = r.getCellValue(F_JOB) as { id: string }[] | null;
return !!links?.some(l => l.id === jobId);
});
}, [finRecords, jobId]);

// Summary
const summary = useMemo(() => {
let picked = 0, tbd = 0, na = 0, pickedCost = 0;
const tbdNames: string[] = [];
jobRows.forEach(r => {
const b = bucketOf(r);
if (b === 'picked') {
picked++;
pickedCost += (num(r.getCellValue(F_PRICE)) ?? 0) * (num(r.getCellValue(F_QTY)) ?? 0);
} else if (b === 'tbd') {
tbd++;
tbdNames.push(selectionLabel(r));
} else na++;
});
const active = picked + tbd;
return { picked, tbd, na, pickedCost, tbdNames, active, pct: active > 0 ? Math.round((picked / active) * 100) : 0 };
}, [jobRows]);

// Bid rollups: bids on the budget lines these selections are attached to
const bidSummary = useMemo(() => {
const lineIds = new Set<string>();
jobRows.forEach(r => {
const links = r.getCellValue(F_BUDGET_LINES) as { id: string }[] | null;
links?.forEach(l => lineIds.add(l.id));
});
const out = {
approved: { total: 0, count: 0 },
review: { total: 0, count: 0 },
lines: lineIds.size,
};
if (lineIds.size === 0) return out;
// Approved: sum of Actual Bid Over/Under on the budget lines where the Materials Budget Owner (Settings) is a bidding subcontractor; every line when blank
(lineRecords ?? []).forEach(l => {
if (!lineIds.has(l.id)) return;
const subs = l.getCellValue(L_BIDDING_SUBS) as { id: string }[] | null;
if (OWNER_NAME && !subs?.some(v => String((v as any).name || '').trim().toLowerCase() === OWNER_NAME.toLowerCase())) return;
const v = num(l.getCellValue(L_ACTUAL_OVER)) ?? 0;
if (Math.abs(v) < 0.005) return;
out.approved.count++;
out.approved.total += v;
});
(bidRecords ?? []).forEach(b => {
const links = b.getCellValue(B_LINE) as { id: string }[] | null;
if (!links?.some(l => lineIds.has(l.id))) return;
const st = (b.getCellValue(B_STATUS) as { name?: string } | null)?.name;
if (st === BID_IN_REVIEW_STATUS) {
out.review.count++;
out.review.total += num(b.getCellValue(B_OVER)) ?? 0;
}
});
return out;
}, [jobRows, bidRecords, lineRecords]);

const visibleRows = useMemo(() => {
const q = rowSearch.trim().toLowerCase();
return jobRows.filter(r => {
if (bucketOf(r) === 'na' || !(filter === 'all' || bucketOf(r) === filter)) return false;
if (!q) return true;
const room = (r.getCellValue(F_ROOM) as { name?: string } | null)?.name ?? '';
const step = (r.getCellValue(F_STEP) as { name?: string } | null)?.name ?? '';
const notes = String(r.getCellValue(F_NOTES) ?? '');
const prod = ((r.getCellValue(F_PRODUCT) as { name?: string }[] | null) ?? []).map(x => x.name ?? '').join(' ');
return `${selectionLabel(r)} ${room} ${step} ${notes} ${prod} ${statusName(r)}`.toLowerCase().includes(q);
});
}, [jobRows, filter, rowSearch]);

const grouped = useMemo(() => {
const map = new Map<string, typeof visibleRows>();
visibleRows.forEach(r => {
const room = (r.getCellValue(F_ROOM) as { name?: string } | null)?.name ?? 'Other';
if (!map.has(room)) map.set(room, []);
map.get(room)!.push(r);
});
const keys = [...map.keys()].sort((a, b) => {
const ia = roomOrder.indexOf(a), ib = roomOrder.indexOf(b);
return (ia === -1 ? 999 : ia) - (ib === -1 ? 999 : ib);
});
return keys.map(room => ({
room,
rows: map.get(room)!.sort((a, b) => selectionLabel(a).localeCompare(selectionLabel(b))),
}));
}, [visibleRows, roomOrder]);

async function save(rec: any, fieldId: string, value: unknown) {
if (!finTable) return;
setError('');
try {
await finTable.updateRecordAsync(rec, { [fieldId]: value } as any);
} catch (e: any) {
setError(e?.message ? `Couldn't save that change: ${e.message}` : "Couldn't save that change.");
}
}

const pickerRow = pickerRowId ? jobRows.find(r => r.id === pickerRowId) ?? null : null;
const pickerStepName = pickerRow ? ((pickerRow.getCellValue(F_STEP) as { name?: string } | null)?.name ?? '') : '';

const pickerProducts = useMemo(() => {
if (!pickerRow) return [];
const q = search.trim().toLowerCase();
return (prodRecords ?? [])
.filter(p => (p.getCellValue(P_STATUS) as { name?: string } | null)?.name !== 'Discontinued')
.filter(p => {
if (allCategories || !pickerStepName) return true;
return (p.getCellValue(P_CATEGORY) as { name?: string } | null)?.name === pickerStepName;
})
.filter(p => {
if (!q) return true;
const hay = [P_NAME, P_BRAND, P_MODEL, P_COLOR].map(f => String(p.getCellValue(f) ?? '')).join(' ').toLowerCase();
return hay.includes(q);
})
.sort((a, b) => String(a.getCellValue(P_NAME) ?? '').localeCompare(String(b.getCellValue(P_NAME) ?? '')))
.slice(0, 40);
}, [prodRecords, pickerRow, search, allCategories, pickerStepName]);

function openPicker(rowId: string) {
setPickerRowId(pickerRowId === rowId ? null : rowId);
setSearch('');
setAllCategories(false);
}

const photoField = finTable?.getFieldIfExists(F_PHOTO) ?? null;
function hasPhoto(rec: any): boolean {
const v = rec.getCellValue(F_PHOTO);
return Array.isArray(v) && v.length > 0;
}

function photoInfo(rec: any): { url: string; name: string } | null {
const v = rec.getCellValue(F_PHOTO);
if (!Array.isArray(v) || v.length === 0) return null;
const a: any = v[0];
const url = a?.thumbnails?.large?.url ?? a?.url ?? a?.value?.url ?? null;
const full = a?.url ?? a?.value?.url ?? url;
if (!full) return null;
return { url: full, name: a?.filename ?? a?.value?.filename ?? selectionLabel(rec) };
}

const jobName = jobOptions.find(j => j.id === jobId)?.name ?? '';
const jobRecord = jobId ? (jobRecords ?? []).find(r => r.id === jobId) ?? null : null;
const currentSelStatusId = (jobRecord?.getCellValue(J_SEL_STATUS) as { id?: string } | null)?.id ?? '';

return (
<div style={{ fontFamily: BODY_FONT, color: INK, background: '#fff', minHeight: '100%', padding: isMobile ? '14px 12px' : '28px 32px', boxSizing: 'border-box' }}>
{lightbox && (
<div
onClick={() => setLightbox(null)}
style={{ position: 'fixed', inset: 0, zIndex: 1000, background: 'rgba(0,0,0,0.8)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24, cursor: 'zoom-out' }}
>
<button
type="button"
aria-label="Close photo"
onClick={() => setLightbox(null)}
style={{ position: 'absolute', top: 16, right: 20, background: 'rgba(255,255,255,0.15)', color: '#fff', border: 'none', borderRadius: 999, width: 40, height: 40, fontSize: 24, lineHeight: '40px', cursor: 'pointer' }}
>
×
</button>
<img
src={lightbox.url}
alt={lightbox.name}
onClick={e => e.stopPropagation()}
style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain', background: '#fff', boxShadow: '0 10px 40px rgba(0,0,0,0.5)', cursor: 'default' }}
/>
</div>
)}
{/* Header */}
<div style={{ display: 'flex', alignItems: 'center', gap: isMobile ? 14 : 28, flexWrap: 'wrap', paddingBottom: isMobile ? 16 : 26 }}>
<LuxMark size={isMobile ? 52 : 76} />
<div style={{ flex: isMobile ? '1 1 0' : '1 1 320px', minWidth: 0 }}>
<div style={{ ...EYEBROW, fontSize: isMobile ? 11 : 14, letterSpacing: isMobile ? '0.14em' : '0.24em', marginBottom: 6 }}>Design &amp; Materials{BRAND_NAME ? ` · ${BRAND_NAME}` : ''}</div>
<h1 style={{ margin: 0, fontFamily: HEAD_FONT, fontWeight: 600, fontSize: isMobile ? 26 : 44, lineHeight: 1.1, letterSpacing: '-0.02em', overflowWrap: 'anywhere' }}>
Finish selections{jobName ? ` — ${jobName}` : ''}
</h1>
</div>
<div style={{ width: isMobile ? '100%' : undefined }}>
<div style={{ ...EYEBROW, marginBottom: 6 }}>Property</div>
<select
value={jobId}
onChange={e => { setJobId(e.target.value); setRowSearch(''); setConfirmApprove(false); setFilter('all'); setPickerRowId(null); setShowAdd(false); setNotice(''); }}
style={{ ...INPUT, minWidth: isMobile ? 0 : 280, width: isMobile ? '100%' : undefined, fontSize: 16, padding: '8px 10px' }}
>
<option value="">Select a property…</option>
{jobOptions.map(j => <option key={j.id} value={j.id}>{j.name}</option>)}
</select>
</div>
{jobId && selStatusChoices.length > 0 && (
<div style={{ width: isMobile ? '100%' : undefined }}>
<div style={{ ...EYEBROW, marginBottom: 6 }}>Selections status</div>
<select
value={currentSelStatusId}
disabled={!canEditJob}
onChange={e => saveSelectionsStatus(e.target.value)}
style={{ ...INPUT, minWidth: isMobile ? 0 : 200, width: isMobile ? '100%' : undefined, fontSize: 16, padding: '8px 10px', fontWeight: 600 }}
>
<option value="">Not set</option>
{selStatusChoices.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
</select>
</div>
)}
</div>
<div style={{ height: 4, background: INK, marginBottom: 24 }} />

{!canEdit && finTable && (
<div style={{ background: PANEL, padding: '10px 14px', marginBottom: 16, fontSize: 14, color: MUTED }}>
You have view-only access, so selections can't be edited here.
</div>
)}
{notice && (
<div style={{ background: '#E7F3EB', color: GREEN, padding: '10px 14px', marginBottom: 16, fontSize: 14 }}>{notice}</div>
)}
{error && (
<div style={{ background: '#FBE9E7', color: '#8A1C0E', padding: '10px 14px', marginBottom: 16, fontSize: 14 }}>{error}</div>
)}

{!jobId ? (
<div style={{ padding: '48px 0', color: MUTED, fontSize: 17, borderTop: `3px solid ${INK}` }}>
Pick a property above to start making selections.
</div>
) : (
<>
{/* Approve all */}
{canEdit && (() => {
const pending = jobRows.filter(r => statusName(r) === 'Selected').length;
return (
<div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', marginBottom: 16 }}>
{!confirmApprove ? (
<button
type="button"
disabled={pending === 0 || approving}
onClick={() => setConfirmApprove(true)}
style={{ padding: '10px 22px', background: pending === 0 ? RULE_STRONG : GREEN, color: '#fff', border: 'none', borderRadius: 4, cursor: pending === 0 ? 'default' : 'pointer', fontSize: 15, fontWeight: 700, fontFamily: BODY_FONT, letterSpacing: '0.04em', width: isMobile ? '100%' : undefined }}
>✓ Approve all{pending > 0 ? ` (${pending})` : ''}</button>
) : (
<>
<span style={{ fontSize: 14 }}>Mark {pending} selected item{pending === 1 ? '' : 's'} as Owner Approved{jobName ? ` for ${jobName}` : ''}?</span>
<button type="button" disabled={approving} onClick={approveAll}
style={{ padding: '8px 18px', background: GREEN, color: '#fff', border: 'none', borderRadius: 4, cursor: 'pointer', fontSize: 14, fontWeight: 700, fontFamily: BODY_FONT }}
>{approving ? 'Approving…' : 'Yes, approve'}</button>
<button type="button" disabled={approving} onClick={() => setConfirmApprove(false)}
style={{ padding: '8px 18px', background: '#fff', color: INK, border: `1.5px solid ${RULE_STRONG}`, borderRadius: 4, cursor: 'pointer', fontSize: 14, fontFamily: BODY_FONT }}
>Cancel</button>
</>
)}
{pending === 0 && !confirmApprove && <span style={{ fontSize: 13, color: MUTED }}>No items waiting for approval</span>}
</div>
);
})()}

{/* Summary */}
<div style={{ display: 'flex', gap: isMobile ? 10 : 16, flexWrap: 'wrap', marginBottom: 12 }}>
<SummaryCard
label="Items picked" value={String(summary.picked)} color={GREEN}
sub={`${summary.pct}% of ${summary.active} active selections`}
active={filter === 'picked'} onClick={() => setFilter(filter === 'picked' ? 'all' : 'picked')}
/>
<SummaryCard
label="To be determined" value={String(summary.tbd)} color={ATTN}
sub={summary.tbd === 0 ? 'Everything is picked' : 'Not started or options sent'}
active={filter === 'tbd'} onClick={() => setFilter(filter === 'tbd' ? 'all' : 'tbd')}
/>
<SummaryCard
label="Est. cost of picked items" value={fmtMoney(summary.pickedCost)} color={INK}
sub={`${summary.na} marked N/A`}
/>
</div>

{/* Bid rollups */}
<div style={{ display: 'flex', gap: isMobile ? 10 : 16, flexWrap: 'wrap', marginBottom: 12 }}>
<SummaryCard
label="Approved bids over/(under) budget"
value={bidSummary.approved.count === 0 ? '—' : fmtOverUnder(bidSummary.approved.total)}
color={overUnderColor(bidSummary.approved.total, bidSummary.approved.count)}
sub={overUnderLabel(bidSummary.approved.total, bidSummary.approved.count, 'line item')}
/>
<SummaryCard
label="In review bids over/(under) budget"
value={bidSummary.review.count === 0 ? '—' : fmtOverUnder(bidSummary.review.total)}
color={overUnderColor(bidSummary.review.total, bidSummary.review.count)}
sub={overUnderLabel(bidSummary.review.total, bidSummary.review.count)}
/>
</div>

{/* Progress bar */}
<div style={{ height: 8, background: PANEL, marginBottom: 12 }}>
<div style={{ height: '100%', width: `${summary.pct}%`, background: GREEN }} />
</div>

{summary.tbd > 0 && (
<div style={{ marginBottom: 24, fontSize: 14, color: MUTED }}>
<span style={{ ...EYEBROW, fontSize: 11, marginRight: 8 }}>Still to decide</span>
{summary.tbdNames.slice(0, 10).join(' · ')}
{summary.tbdNames.length > 10 ? ` · +${summary.tbdNames.length - 10} more` : ''}
</div>
)}

{/* Add line item */}
{canCreate && (
<div style={{ marginBottom: 16 }}>
{!showAdd ? (
<button
type="button"
onClick={() => { setShowAdd(true); setNotice(''); setError(''); }}
style={{ padding: '10px 22px', background: ORANGE, color: INK, border: 'none', borderRadius: 4, cursor: 'pointer', fontSize: 15, fontWeight: 700, fontFamily: BODY_FONT, letterSpacing: '0.04em' }}
>+ Add line item</button>
) : (
<div style={{ background: PANEL, padding: isMobile ? '14px 12px' : '18px 20px', border: `1.5px solid ${RULE_STRONG}` }}>
<div style={{ ...EYEBROW, marginBottom: 12 }}>New line item{jobName ? ` — ${jobName}` : ''}</div>
<div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(200px, 100%), 1fr))', gap: 12, marginBottom: 14 }}>
<label style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: 13, color: MUTED }}>
Room *
<select value={newRoom} onChange={e => setNewRoom(e.target.value)} style={INPUT}>
<option value="">Select a room…</option>
{roomChoices.map(c => <option key={c} value={c}>{c}</option>)}
</select>
</label>
<label style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: 13, color: MUTED, gridColumn: isMobile ? undefined : 'span 2' }}>
Item *
<input
value={newItem}
onChange={e => setNewItem(e.target.value)}
placeholder="e.g. Range hood, Pendant lights, Backsplash tile"
style={INPUT}
/>
</label>
<label style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: 13, color: MUTED }}>
Category
<select value={newStep} onChange={e => setNewStep(e.target.value)} style={INPUT}>
<option value="">None</option>
{stepChoices.map(c => <option key={c} value={c}>{c}</option>)}
</select>
</label>
<label style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: 13, color: MUTED }}>
Quantity
<input type="number" step="any" value={newQty} onChange={e => setNewQty(e.target.value)} style={INPUT} />
</label>
<label style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: 13, color: MUTED }}>
Unit
<select value={newUnit} onChange={e => setNewUnit(e.target.value)} style={INPUT}>
<option value="">None</option>
{unitChoices.map(c => <option key={c} value={c}>{c}</option>)}
</select>
</label>
<label style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: 13, color: MUTED }}>
Unit price
<input type="number" step="any" value={newPrice} onChange={e => setNewPrice(e.target.value)} style={INPUT} />
</label>
</div>
<div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
<button
type="button"
disabled={adding}
onClick={addLineItem}
style={{ padding: '8px 20px', background: INK, color: '#fff', border: 'none', borderRadius: 4, cursor: adding ? 'default' : 'pointer', fontSize: 15, fontWeight: 600, fontFamily: BODY_FONT, opacity: adding ? 0.6 : 1 }}
>{adding ? 'Adding…' : 'Add to this property'}</button>
<button
type="button"
onClick={() => { setShowAdd(false); resetAddForm(); setError(''); }}
style={{ ...INPUT, cursor: 'pointer', padding: '8px 16px' }}
>Cancel</button>
</div>
</div>
)}
</div>
)}

{/* Filter chips */}
<div style={{ display: 'flex', gap: 8, marginBottom: 12, alignItems: 'center', flexWrap: 'wrap' }}>
{(['all', 'tbd', 'picked'] as const).map(f => (
<button
key={f}
onClick={() => setFilter(f)}
style={{
padding: '4px 16px', borderRadius: 999, fontSize: 14, cursor: 'pointer', fontFamily: BODY_FONT,
border: `1.5px solid ${INK}`, background: filter === f ? INK : 'transparent', color: filter === f ? '#fff' : INK,
}}
>{f === 'all' ? 'All' : f === 'tbd' ? 'To be determined' : 'Picked'}</button>
))}
<input
type="search"
value={rowSearch}
onChange={e => setRowSearch(e.target.value)}
onKeyDown={e => { if (e.key === 'Escape') setRowSearch(''); }}
placeholder="Search selections…"
aria-label="Search selections"
style={{ ...INPUT, flex: isMobile ? '1 1 100%' : '0 1 280px', minWidth: 0, fontSize: 15, padding: '5px 10px', marginLeft: isMobile ? 0 : 8 }}
/>
<span style={{ marginLeft: isMobile ? 0 : 'auto', color: MUTED, fontSize: 14 }}>{visibleRows.length} shown</span>
</div>

{/* Table */}
<div style={{ overflowX: 'auto' }}>
<table data-mobile-cards style={{ width: '100%', borderCollapse: 'collapse' }}>
<thead>
<tr>
<th style={{ ...TH, textAlign: 'left', width: 96 }}>Spec photo</th>
<th style={{ ...TH, textAlign: 'left' }}>Selection</th>
<th style={{ ...TH, textAlign: 'right' }}>Unit price</th>
<th style={{ ...TH, textAlign: 'right' }}>Quantity</th>
<th style={{ ...TH, textAlign: 'left' }}>Status</th>
<th style={{ ...TH, textAlign: 'left' }}>Product library</th>
</tr>
</thead>
<tbody>
{grouped.length === 0 && (
<tr><td colSpan={6} style={{ ...TD, textAlign: 'center', color: MUTED, padding: '28px 12px' }}>No selections match this filter or search</td></tr>
)}
{grouped.map(g => (
<React.Fragment key={g.room}>
<tr>
<td colSpan={6} style={{ padding: '18px 12px 8px', borderBottom: `2px solid ${INK}`, fontFamily: HEAD_FONT, fontWeight: 600, fontSize: 20 }}>
{g.room}
</td>
</tr>
{g.rows.map(r => {
const product = r.getCellValue(F_PRODUCT) as { id: string; name: string }[] | null;
const unit = (r.getCellValue(F_UNIT) as { name?: string } | null)?.name;
const sName = statusName(r);
return (
<React.Fragment key={r.id}>
<tr>
<td style={{ ...TD, width: 96, padding: '8px 12px' }}>
<div style={{ position: 'relative', width: 72, height: 72, background: PANEL, border: `1px solid ${RULE}`, overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
{photoField && hasPhoto(r)
? <CellRenderer record={r} field={photoField} />
: <span style={{ ...EYEBROW, fontSize: 9, letterSpacing: '0.12em', color: RULE_STRONG, textAlign: 'center' }}>No photo</span>}
{photoField && hasPhoto(r) && (
<button
type="button"
aria-label="Enlarge photo"
title="Click to enlarge"
onClick={e => {
e.stopPropagation();
const info = photoInfo(r);
if (info) setLightbox(info);
}}
style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', background: 'transparent', border: 'none', padding: 0, cursor: 'zoom-in' }}
/>
)}
</div>
</td>
<td style={{ ...TD, fontWeight: 600 }}>
{selectionLabel(r)}
{canComment && <div style={{ marginTop: 6 }}><CommentsButton compact onClick={() => expandRecord(r)} /></div>}
</td>
<td style={{ ...TD, textAlign: 'right' }}>
<NumberInput
value={num(r.getCellValue(F_PRICE))} prefix="$" width={100} disabled={!canEdit}
onCommit={n => save(r, F_PRICE, n)}
/>
</td>
<td style={{ ...TD, textAlign: 'right', whiteSpace: 'nowrap' }}>
<NumberInput
value={num(r.getCellValue(F_QTY))} width={80} disabled={!canEdit}
onCommit={n => save(r, F_QTY, n)}
/>
{unit && <span style={{ marginLeft: 6, color: MUTED, fontSize: 13 }}>{unit}</span>}
</td>
<td style={TD}>
{canEdit ? (
<select
value={sName}
onChange={e => save(r, F_STATUS, e.target.value ? { name: e.target.value } : null)}
style={{ ...INPUT, minWidth: isMobile ? 0 : 150 }}
>
<option value="">Not set</option>
{statusChoices.map(s => <option key={s} value={s}>{s}</option>)}
</select>
) : <StatusPill name={sName} />}
{canEdit && <div style={{ marginTop: 4 }}><StatusPill name={sName} /></div>}
</td>
<td style={TD}>
<div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
{product && product.length > 0 ? (
<>
<span style={{ fontWeight: 600 }}>{product.map(p => p.name).join(', ')}</span>
{canEdit && (
<>
<button onClick={() => openPicker(r.id)} style={{ ...INPUT, cursor: 'pointer', padding: '3px 10px', fontSize: 13 }}>Change</button>
<button onClick={() => save(r, F_PRODUCT, [])} title="Remove product" style={{ ...INPUT, cursor: 'pointer', padding: '3px 8px', fontSize: 13, color: MUTED }}>✕</button>
</>
)}
</>
) : (
canEdit ? (
<button
onClick={() => openPicker(r.id)}
style={{ padding: '5px 14px', border: `1.5px dashed ${ATTN}`, background: 'transparent', color: ATTN, borderRadius: 999, cursor: 'pointer', fontSize: 14, fontFamily: BODY_FONT, fontWeight: 600 }}
>+ Choose product</button>
) : <span style={{ color: MUTED }}>None chosen</span>
)}
</div>
</td>
</tr>

<tr>
<td colSpan={6} style={{ ...TD, padding: isMobile ? '4px 12px 12px' : '0 12px 12px 12px', background: '#fff' }}>
<NotesEditor
isMobile={isMobile}
value={String(r.getCellValue(F_NOTES) ?? '')}
onCommit={v => save(r, F_NOTES, v)}
/>
</td>
</tr>

{pickerRowId === r.id && (
<tr>
<td colSpan={6} style={{ background: PANEL, padding: isMobile ? '12px 12px' : '16px 20px', borderBottom: `1px solid ${RULE_STRONG}` }}>
<div style={{ display: 'flex', gap: 16, alignItems: 'center', flexWrap: 'wrap', marginBottom: 12 }}>
<input
autoFocus
placeholder="Search products by name, brand, model or finish…"
value={search}
onChange={e => setSearch(e.target.value)}
style={{ ...INPUT, flex: isMobile ? '1 1 100%' : '1 1 320px', minWidth: 0, fontSize: 16, padding: '8px 12px' }}
/>
{pickerStepName && (
<label style={{ fontSize: 14, color: MUTED, display: 'flex', alignItems: 'center', gap: 6 }}>
<input type="checkbox" checked={allCategories} onChange={e => setAllCategories(e.target.checked)} />
Show all categories (default: {pickerStepName})
</label>
)}
<button onClick={() => setPickerRowId(null)} style={{ ...INPUT, cursor: 'pointer' }}>Close</button>
</div>
{pickerProducts.length === 0 ? (
<div style={{ color: MUTED, fontSize: 15 }}>
No matching products. Add new products in the Product Library first, then choose them here.
</div>
) : (
<div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(280px, 100%), 1fr))', gap: 10 }}>
{pickerProducts.map(p => {
const cost = num(p.getCellValue(P_COST));
const detail = [p.getCellValue(P_BRAND), p.getCellValue(P_COLOR)].filter(Boolean).join(' · ');
return (
<div
key={p.id}
onClick={async () => { await save(r, F_PRODUCT, [{ id: p.id }]); setPickerRowId(null); }}
style={{ background: '#fff', padding: '10px 14px', border: `1.5px solid ${RULE_STRONG}`, cursor: 'pointer' }}
>
<div style={{ fontWeight: 600, fontSize: 15 }}>{String(p.getCellValue(P_NAME) ?? 'Untitled product')}</div>
{detail && <div style={{ fontSize: 13, color: MUTED }}>{detail}</div>}
<div style={{ fontSize: 13, color: MUTED }}>
{p.getCellValue(P_MODEL) ? `${p.getCellValue(P_MODEL)} · ` : ''}{cost != null ? `Last known $${cost.toLocaleString()}` : 'No price on file'}
</div>
</div>
);
})}
</div>
)}
</td>
</tr>
)}
</React.Fragment>
);
})}
</React.Fragment>
))}
</tbody>
</table>
</div>
</>
)}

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

initializeBlock({ interface: () => <FinishSelections /> });
