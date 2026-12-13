import React, { useState, useMemo, useEffect, useSyncExternalStore } from 'react';
import {
initializeBlock,
useBase,
useRecords,
expandRecord,
} from '@airtable/blocks/interface/ui';

/* eslint-disable @typescript-eslint/no-explicit-any */

// ── Table & field IDs ──────────────────────────────────────────────────
const CO_TABLE_ID = 'tblFgmRAyNyMr2GaP';
const BUDGET_TABLE_ID = 'tbllh928KBntp8uFZ';

// Change Orders
const CO_NUMBER = 'fldRAYqMAeWvA0RCZ';
const CO_BUDGET_LINE = 'fldkLD30rg3OlWqqC';
const CO_JOB_NAME = 'fld56WRwkPkIFhdX1';
const CO_AMOUNT = 'fldfMqPvVK7K4GM6F';
const CO_CREATED = 'fldZxL4eajUEZSvCU';
const CO_LUX_INITIATED = 'fld16Uh4Zs6DE1V1p';
const CO_NOTES = 'fldcjmIY7AJoGWYQb';
const CO_BILL = 'fldicV7vquMp97x6F';
const CO_PAID = 'fldCTSsKQ55PkeUXq';
const CO_TYPE = 'fldHeRR83C0sxLis8';
const CO_OWNER_PRICE = 'fldSxU5I0gJRAp6DR';
const CO_STATUS = 'fldm36XhD92NGWDeM';
const CO_APPROVED_ON = 'fldc99dRv6Swv0XUi';
const CO_DAYS = 'fldosRbyfpMQmTO3H';

// Budgets
const B_DESCRIPTION = 'fldMWbqrQtnveW4zU';
const B_JOB = 'fld0mVf12vQmQqKUU';
const B_FORECAST = 'fld2jSTRmGYv6BFNv';
const B_EST_TO_COMPLETE = 'fld4tDQn6FoWhqZDA';
const B_BID_VARIANCE = 'fld9jeX1CcRMiBOxq';
const B_CO_AMOUNT = 'fldR510bVnJHa18ps';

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
const GOOD = '#2F6B3A';
const BAD = '#A32E1F';

const HEAD_FONT = "'Inter Tight', Inter, 'Segoe UI', system-ui, sans-serif";
const BODY_FONT = "'Inter Tight', Inter, 'Segoe UI', system-ui, sans-serif";

const EYEBROW: React.CSSProperties = {
fontFamily: BODY_FONT, fontSize: 12, fontWeight: 600, letterSpacing: '0.22em',
textTransform: 'uppercase', color: MUTED,
};

const STYLE_CSS = `
@import url('https://fonts.googleapis.com/css2?family=Inter+Tight:wght@400;500;600;700&display=swap');
.lux-co input, .lux-co select, .lux-co textarea { font-family: ${BODY_FONT}; color: ${INK}; }
.lux-co .lux-cell { border: 1px solid transparent; background: transparent; border-radius: 4px; padding: 6px 8px; font-size: 14px; width: 100%; box-sizing: border-box; }
.lux-co .lux-cell:hover:not(:disabled) { border-color: ${RULE}; background: #fff; }
.lux-co .lux-cell:focus { outline: none; border-color: ${ORANGE}; background: #fff; box-shadow: 0 0 0 2px rgba(20,23,26,0.15); }
.lux-co .lux-cell:disabled { cursor: default; color: ${MUTED}; }
.lux-co .lux-job-btn:hover { border-color: ${INK}; }
.lux-co tr.lux-row:hover td { background: #FBFAF7; }
`;

function injectStyles() {
if (document.getElementById('lux-co-styles')) return;
const s = document.createElement('style');
s.id = 'lux-co-styles';
s.textContent = STYLE_CSS;
document.head.appendChild(s);
}

// ── Mobile hook ────────────────────────────────────────────────────────
function useIsMobile(): boolean {
return useSyncExternalStore(
(cb) => {
window.addEventListener('resize', cb);
return () => window.removeEventListener('resize', cb);
},
() => window.innerWidth < 720,
() => false,
);
}

// ── Helpers ────────────────────────────────────────────────────────────
function fmt(val: number | null | undefined): string {
if (val == null || Number.isNaN(val)) return '$0';
return new Intl.NumberFormat('en-US', {
style: 'currency', currency: 'USD', minimumFractionDigits: 0, maximumFractionDigits: 0,
}).format(val);
}

function parseNum(val: unknown): number {
if (val == null) return 0;
if (typeof val === 'number') return val;
const n = parseFloat(String(val).replace(/[$,]/g, ''));
return Number.isNaN(n) ? 0 : n;
}

function namesOf(rec: any, fid: string): string[] {
const out: string[] = [];
const v = rec.getCellValue(fid);
if (Array.isArray(v)) {
v.forEach((x: any) => {
if (x == null) return;
if (typeof x === 'string') out.push(x);
else if (typeof x.name === 'string') out.push(x.name);
else if (x.value != null) {
if (typeof x.value === 'string') out.push(x.value);
else if (typeof x.value.name === 'string') out.push(x.value.name);
}
});
} else if (typeof v === 'string') {
out.push(v);
}
if (!out.length) {
const s = rec.getCellValueAsString(fid);
if (s) s.split(',').forEach((t: string) => { const tt = t.trim(); if (tt) out.push(tt); });
}
return Array.from(new Set(out));
}

function choicesOf(field: any): string[] {
const cfg = field?.config;
const choices = cfg?.options?.choices;
if (!Array.isArray(choices)) return [];
return choices.map((c: any) => c.name as string);
}

// ── Inline-edit controls ───────────────────────────────────────────────
type Save = (record: any, fieldId: string, value: unknown) => Promise<void>;

function TextCell({ record, fieldId, save, disabled, multiline }: {
record: any; fieldId: string; save: Save; disabled: boolean; multiline?: boolean;
}) {
const current: string = record.getCellValueAsString(fieldId);
const [draft, setDraft] = useState(current);
const [focus, setFocus] = useState(false);
useEffect(() => { if (!focus) setDraft(current); }, [current, focus]);
const commit = () => {
setFocus(false);
if (draft !== current) void save(record, fieldId, draft === '' ? null : draft);
};
if (multiline) {
return (
<textarea
className="lux-cell" rows={2} disabled={disabled} value={draft}
onFocus={() => setFocus(true)} onChange={(e) => setDraft(e.target.value)} onBlur={commit}
style={{ resize: 'vertical', minHeight: 44, lineHeight: 1.35 }}
/>
);
}
return (
<input
className="lux-cell" disabled={disabled} value={draft}
onFocus={() => setFocus(true)} onChange={(e) => setDraft(e.target.value)} onBlur={commit}
onKeyDown={(e) => { if (e.key === 'Enter') (e.target as HTMLInputElement).blur(); }}
/>
);
}

function NumberCell({ record, fieldId, save, disabled, currency }: {
record: any; fieldId: string; save: Save; disabled: boolean; currency?: boolean;
}) {
const raw = record.getCellValue(fieldId);
const current = raw == null ? '' : String(raw);
const [draft, setDraft] = useState(current);
const [focus, setFocus] = useState(false);
useEffect(() => { if (!focus) setDraft(current); }, [current, focus]);
const commit = () => {
setFocus(false);
if (draft === current) return;
if (draft.trim() === '') { void save(record, fieldId, null); return; }
const n = parseFloat(draft.replace(/[$,]/g, ''));
if (Number.isNaN(n)) { setDraft(current); return; }
void save(record, fieldId, n);
};
return (
<div style={{ position: 'relative' }}>
{currency && (
<span style={{ position: 'absolute', left: 10, top: 7, fontSize: 14, color: MUTED, pointerEvents: 'none' }}>$</span>
)}
<input
className="lux-cell" disabled={disabled} value={draft} inputMode="decimal"
onFocus={() => setFocus(true)} onChange={(e) => setDraft(e.target.value)} onBlur={commit}
onKeyDown={(e) => { if (e.key === 'Enter') (e.target as HTMLInputElement).blur(); }}
style={{ textAlign: 'right', paddingLeft: currency ? 20 : 8, fontVariantNumeric: 'tabular-nums' }}
/>
</div>
);
}

function SelectCell({ record, fieldId, options, save, disabled }: {
record: any; fieldId: string; options: string[]; save: Save; disabled: boolean;
}) {
const cur = record.getCellValue(fieldId);
const name: string = cur?.name ?? '';
return (
<select
className="lux-cell" disabled={disabled} value={name}
onChange={(e) => void save(record, fieldId, e.target.value === '' ? null : { name: e.target.value })}
>
<option value="">—</option>
{name && !options.includes(name) && <option value={name}>{name}</option>}
{options.map((o) => <option key={o} value={o}>{o}</option>)}
</select>
);
}

function DateCell({ record, fieldId, save, disabled }: {
record: any; fieldId: string; save: Save; disabled: boolean;
}) {
const cur = record.getCellValue(fieldId);
const value = typeof cur === 'string' ? cur.slice(0, 10) : '';
return (
<input
className="lux-cell" type="date" disabled={disabled} value={value}
onChange={(e) => void save(record, fieldId, e.target.value === '' ? null : e.target.value)}
/>
);
}

function CheckCell({ record, fieldId, save, disabled }: {
record: any; fieldId: string; save: Save; disabled: boolean;
}) {
const checked = record.getCellValue(fieldId) === true;
return (
<input
type="checkbox" disabled={disabled} checked={checked}
onChange={(e) => void save(record, fieldId, e.target.checked)}
style={{ width: 18, height: 18, accentColor: ORANGE, cursor: disabled ? 'default' : 'pointer' }}
/>
);
}

// ── Delete button with inline confirm ──────────────────────────────────
function DeleteCell({ label, onDelete, disabled }: {
label: string; onDelete: () => Promise<void>; disabled: boolean;
}) {
const [confirming, setConfirming] = useState(false);
const [busy, setBusy] = useState(false);
const small: React.CSSProperties = {
padding: '4px 8px', fontSize: 11, fontWeight: 700, fontFamily: BODY_FONT, borderRadius: 4,
cursor: busy ? 'default' : 'pointer', letterSpacing: '0.06em', textTransform: 'uppercase',
};
if (confirming) {
return (
<div style={{ display: 'flex', gap: 4, justifyContent: 'center' }}>
<button
type="button" disabled={busy} title={`Confirm delete ${label}`}
style={{ ...small, background: BAD, color: '#fff', border: `1px solid ${BAD}`, opacity: busy ? 0.6 : 1 }}
onClick={async () => {
setBusy(true);
try { await onDelete(); } finally { setBusy(false); setConfirming(false); }
}}
>
{busy ? '…' : 'Delete'}
</button>
<button
type="button" disabled={busy} title="Cancel"
style={{ ...small, background: '#fff', color: INK, border: `1px solid ${RULE_STRONG}` }}
onClick={() => setConfirming(false)}
>
No
</button>
</div>
);
}
return (
<button
type="button" disabled={disabled} title={disabled ? "You don't have permission to delete" : `Delete ${label}`}
aria-label={`Delete ${label}`}
onClick={() => setConfirming(true)}
style={{
border: 'none', background: 'transparent', padding: 4, color: BAD,
cursor: disabled ? 'default' : 'pointer', opacity: disabled ? 0.35 : 1, lineHeight: 0,
}}
>
<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
<polyline points="3 6 5 6 21 6" />
<path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
<path d="M10 11v6M14 11v6" />
<path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
</svg>
</button>
);
}

// ── Brand pieces ───────────────────────────────────────────────────────
function LuxMark({ size = 56 }: { size?: number }): React.ReactElement {
if (BRAND_LOGO) return <img src={BRAND_LOGO} alt={BRAND_NAME || 'Logo'} style={{ height: size, maxWidth: size * 3, objectFit: 'contain', display: 'block', flexShrink: 0 }} />;
return (
<svg width={size} height={size} viewBox="0 0 40 40" aria-label="Cornerstake HQ" style={{ flexShrink: 0 }}>
<rect x="7" y="7" width="26" height="26" fill="none" stroke="#B7BAB3" strokeWidth="1.5" strokeDasharray="3 3" />
<rect x="3" y="3" width="8" height="8" fill="#14171A" /><rect x="29" y="3" width="8" height="8" fill="#14171A" /><rect x="29" y="29" width="8" height="8" fill="#14171A" />
<rect x="3" y="29" width="8" height="8" fill={DEFAULT_ACCENT} />
</svg>
);
}

function StatCard({ label, value, sub, color = INK }: {
label: string; value: string; sub: string; color?: string;
}) {
return (
<div style={{ background: PANEL, borderTop: `3px solid ${ORANGE}`, padding: '16px 20px', minWidth: 0 }}>
<div style={{ ...EYEBROW, marginBottom: 10 }}>{label}</div>
<div style={{ fontFamily: HEAD_FONT, fontWeight: 500, fontSize: 30, color, lineHeight: 1.1, whiteSpace: 'nowrap' }}>{value}</div>
<div style={{ fontFamily: BODY_FONT, fontSize: 13, color: MUTED, marginTop: 8 }}>{sub}</div>
</div>
);
}

const BTN: React.CSSProperties = {
padding: '10px 18px', borderRadius: 8, fontSize: 13, fontWeight: 700, fontFamily: BODY_FONT,
background: INK, color: '#fff', border: `1.5px solid ${INK}`, cursor: 'pointer',
letterSpacing: '0.18em', textTransform: 'uppercase', whiteSpace: 'nowrap',
};
const BTN_GHOST: React.CSSProperties = { ...BTN, background: '#fff', color: INK };

const TH: React.CSSProperties = {
...EYEBROW, fontSize: 11, textAlign: 'left', padding: '10px 8px', background: PANEL,
borderBottom: `1.5px solid ${RULE_STRONG}`, position: 'sticky', top: 0, zIndex: 1, whiteSpace: 'nowrap',
};
const TD: React.CSSProperties = {
padding: '6px 4px', borderBottom: `1px solid ${RULE}`, verticalAlign: 'top', background: '#fff',
};

// ── New change order modal ─────────────────────────────────────────────
function NewCOModal({ budgetLines, typeOptions, defaultJob, onClose, onCreate }: {
budgetLines: any[]; typeOptions: string[]; defaultJob: string;
onClose: () => void;
onCreate: (vals: {
lineId: string; type: string; amount: number | null; ownerPrice: number | null; notes: string; days: number | null; lux: boolean; bill: boolean;
}) => Promise<void>;
}) {
const [search, setSearch] = useState('');
const [lineId, setLineId] = useState('');
const [type, setType] = useState(typeOptions.includes('Owner Change Order') ? 'Owner Change Order' : (typeOptions[0] ?? ''));
const [amount, setAmount] = useState('');
const [ownerPrice, setOwnerPrice] = useState('');
const [days, setDays] = useState('');
const [notes, setNotes] = useState('');
const [lux, setLux] = useState(false);
const [bill, setBill] = useState(true);
const [busy, setBusy] = useState(false);

const matches = useMemo(() => {
const q = search.trim().toLowerCase();
return budgetLines
.map((b) => ({ id: b.id as string, name: b.name as string }))
.filter((b) => !q || b.name.toLowerCase().includes(q))
.sort((a, b) => a.name.localeCompare(b.name))
.slice(0, 80);
}, [budgetLines, search]);

const selected = budgetLines.find((b) => b.id === lineId);
const num = (s: string): number | null => {
if (s.trim() === '') return null;
const n = parseFloat(s.replace(/[$,]/g, ''));
return Number.isNaN(n) ? null : n;
};
const input: React.CSSProperties = {
width: '100%', boxSizing: 'border-box', padding: '9px 10px', fontSize: 14,
border: `1px solid ${RULE_STRONG}`, borderRadius: 6, background: '#fff', fontFamily: BODY_FONT,
};

return (
<div style={{
position: 'fixed', inset: 0, background: 'rgba(27,27,27,0.45)', zIndex: 50,
display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16,
}}>
<div style={{ background: '#fff', width: 'min(640px, 100%)', maxHeight: '92vh', overflowY: 'auto', borderTop: `4px solid ${ORANGE}`, padding: 24, boxSizing: 'border-box' }}>
<div style={{ fontFamily: HEAD_FONT, fontSize: 24, fontWeight: 500, color: INK }}>New change order</div>
<div style={{ fontFamily: BODY_FONT, fontSize: 13, color: MUTED, marginTop: 4, marginBottom: 18 }}>
{defaultJob || 'All jobs'}
</div>

<div style={{ ...EYEBROW, marginBottom: 6 }}>Budget line item</div>
{selected ? (
<div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '9px 10px', border: `1.5px solid ${ORANGE}`, borderRadius: 6, marginBottom: 16, fontFamily: BODY_FONT, fontSize: 14 }}>
<span style={{ flex: 1 }}>{selected.name}</span>
<button type="button" onClick={() => setLineId('')} style={{ ...BTN_GHOST, padding: '4px 10px', fontSize: 11 }}>Change</button>
</div>
) : (
<div style={{ marginBottom: 16 }}>
<input style={input} placeholder="Search budget lines…" value={search} onChange={(e) => setSearch(e.target.value)} />
<div style={{ maxHeight: 190, overflowY: 'auto', border: `1px solid ${RULE}`, borderTop: 'none' }}>
{matches.length === 0 && (
<div style={{ padding: 12, fontSize: 13, color: MUTED, fontFamily: BODY_FONT }}>No matching budget lines.</div>
)}
{matches.map((m) => (
<div
key={m.id} onClick={() => setLineId(m.id)}
style={{ padding: '8px 10px', fontSize: 14, cursor: 'pointer', borderBottom: `1px solid ${RULE}`, fontFamily: BODY_FONT }}
onMouseEnter={(e) => { (e.currentTarget as HTMLElement).style.background = PANEL; }}
onMouseLeave={(e) => { (e.currentTarget as HTMLElement).style.background = '#fff'; }}
>
{m.name}
</div>
))}
</div>
</div>
)}

<div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginBottom: 14 }}>
<div>
<div style={{ ...EYEBROW, marginBottom: 6 }}>CO type</div>
<select style={input} value={type} onChange={(e) => setType(e.target.value)}>
<option value="">—</option>
{typeOptions.map((o) => <option key={o} value={o}>{o}</option>)}
</select>
</div>
<div>
<div style={{ ...EYEBROW, marginBottom: 6 }}>Schedule days added</div>
<input style={input} inputMode="numeric" value={days} onChange={(e) => setDays(e.target.value)} />
</div>
<div>
<div style={{ ...EYEBROW, marginBottom: 6 }}>Amount (builder cost)</div>
<input style={input} inputMode="decimal" placeholder="$0" value={amount} onChange={(e) => setAmount(e.target.value)} />
</div>
<div>
<div style={{ ...EYEBROW, marginBottom: 6 }}>Owner price</div>
<input style={input} inputMode="decimal" placeholder="$0" value={ownerPrice} onChange={(e) => setOwnerPrice(e.target.value)} />
</div>
</div>

<div style={{ ...EYEBROW, marginBottom: 6 }}>Notes</div>
<textarea style={{ ...input, minHeight: 80, resize: 'vertical' }} value={notes} onChange={(e) => setNotes(e.target.value)} />

<label style={{ display: 'flex', alignItems: 'center', gap: 8, margin: '14px 0 20px', fontFamily: BODY_FONT, fontSize: 14, color: INK }}>
<input type="checkbox" checked={lux} onChange={(e) => setLux(e.target.checked)} style={{ width: 18, height: 18, accentColor: ORANGE }} />
Builder initiated
</label>
<label style={{ display: 'flex', alignItems: 'center', gap: 8, margin: '-8px 0 20px', fontFamily: BODY_FONT, fontSize: 14, color: INK }}>
<input type="checkbox" checked={bill} onChange={(e) => setBill(e.target.checked)} style={{ width: 18, height: 18, accentColor: ORANGE }} />
Bill to customer
</label>

<div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
<button type="button" style={BTN_GHOST} onClick={onClose} disabled={busy}>Cancel</button>
<button
type="button" disabled={!lineId || busy}
style={{ ...BTN, background: ORANGE, borderColor: ORANGE, color: INK, opacity: !lineId || busy ? 0.5 : 1, cursor: !lineId || busy ? 'default' : 'pointer' }}
onClick={async () => {
setBusy(true);
try {
await onCreate({
lineId, type, amount: num(amount), ownerPrice: num(ownerPrice), notes, days: num(days), lux, bill,
});
} finally {
setBusy(false);
}
}}
>
{busy ? 'Creating…' : 'Create'}
</button>
</div>
</div>
</div>
);
}

// ── Main component ─────────────────────────────────────────────────────
function ChangeOrderPage(): React.ReactElement {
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
const coTable = base.getTableById(CO_TABLE_ID);
const budgetTable = base.getTableById(BUDGET_TABLE_ID);

injectStyles();

const allCOs = useRecords(coTable, {
fields: [
CO_NUMBER, CO_BUDGET_LINE, CO_JOB_NAME, CO_AMOUNT, CO_CREATED, CO_LUX_INITIATED, CO_NOTES,
CO_BILL, CO_PAID, CO_TYPE, CO_OWNER_PRICE, CO_STATUS, CO_APPROVED_ON, CO_DAYS,
],
});
const budgets = useRecords(budgetTable, {
fields: [B_DESCRIPTION, B_JOB, B_FORECAST, B_EST_TO_COMPLETE, B_BID_VARIANCE, B_CO_AMOUNT],
});

const [selectedJob, setSelectedJob] = useState<string>('');
const [showNew, setShowNew] = useState(false);
const [message, setMessage] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);

const canEdit = coTable.hasPermissionToUpdateRecords();
const canCreate = coTable.hasPermissionToCreateRecords();
const canDelete = coTable.hasPermissionToDeleteRecords();

const typeOptions = useMemo(() => choicesOf(coTable.getFieldIfExists(CO_TYPE)), [coTable]);
const statusOptions = useMemo(() => choicesOf(coTable.getFieldIfExists(CO_STATUS)), [coTable]);

const flash = (kind: 'ok' | 'err', text: string) => {
setMessage({ kind, text });
window.setTimeout(() => setMessage((m) => (m && m.text === text ? null : m)), 5000);
};

// All change orders (billable or not)
const billable = allCOs;

const jobOf = (r: any): string => namesOf(r, CO_JOB_NAME)[0] ?? 'Unknown job';

const jobs = useMemo(() => {
const m = new Map<string, number>();
billable.forEach((r: any) => { const n = jobOf(r); m.set(n, (m.get(n) ?? 0) + 1); });
return Array.from(m.entries()).map(([name, count]) => ({ name, count })).sort((a, b) => a.name.localeCompare(b.name));
// eslint-disable-next-line react-hooks/exhaustive-deps
}, [billable]);

useEffect(() => {
if (selectedJob && !jobs.some((j) => j.name === selectedJob)) setSelectedJob('');
}, [jobs, selectedJob]);

const rows = useMemo(
() => billable
.filter((r: any) => !selectedJob || jobOf(r) === selectedJob)
.sort((a: any, b: any) => parseNum(b.getCellValue(CO_NUMBER)) - parseNum(a.getCellValue(CO_NUMBER))),
// eslint-disable-next-line react-hooks/exhaustive-deps
[billable, selectedJob],
);

// Budget lines for the active job filter (all jobs shown on the page when no filter)
const jobNamesOnPage = useMemo(() => new Set(jobs.map((j) => j.name)), [jobs]);
const scopedBudgets = useMemo(
() => budgets.filter((b: any) => {
const names = namesOf(b, B_JOB);
if (selectedJob) return names.includes(selectedJob);
return names.some((n) => jobNamesOnPage.has(n));
}),
[budgets, selectedJob, jobNamesOnPage],
);

const totals = useMemo(() => {
const sumTotal = rows.reduce((s: number, r: any) => s + parseNum(r.getCellValue(CO_AMOUNT)), 0);
const ownerTotal = rows.reduce((s: number, r: any) => s + parseNum(r.getCellValue(CO_OWNER_PRICE)), 0);
let etc = 0;
let bidVar = 0;
let contingency = 0;
let contingencyOriginal = 0;
scopedBudgets.forEach((b: any) => {
etc += parseNum(b.getCellValue(B_EST_TO_COMPLETE));
bidVar += parseNum(b.getCellValue(B_BID_VARIANCE));
const desc = (b.getCellValue(B_DESCRIPTION)?.name ?? '').trim().toLowerCase();
if (desc === 'contingencies') {
contingency += parseNum(b.getCellValue(B_EST_TO_COMPLETE));
contingencyOriginal += parseNum(b.getCellValue(B_FORECAST));
}
});
return { sumTotal, ownerTotal, etc, bidVar, contingency, contingencyOriginal };
}, [rows, scopedBudgets]);

const save: Save = async (record, fieldId, value) => {
if (!coTable.hasPermissionToUpdateRecords()) {
flash('err', "You don't have permission to edit change orders.");
return;
}
try {
await coTable.updateRecordAsync(record, { [fieldId]: value } as any);
} catch (e) {
flash('err', 'That change could not be saved. Please try again.');
}
};

const createCO = async (v: {
lineId: string; type: string; amount: number | null; ownerPrice: number | null; notes: string; days: number | null; lux: boolean; bill: boolean;
}) => {
if (!coTable.hasPermissionToCreateRecords()) {
flash('err', "You don't have permission to create change orders.");
return;
}
const fields: Record<string, unknown> = {
[CO_BUDGET_LINE]: [{ id: v.lineId }],
[CO_BILL]: v.bill,
[CO_LUX_INITIATED]: v.lux,
};
if (v.type) fields[CO_TYPE] = { name: v.type };
if (v.amount != null) fields[CO_AMOUNT] = v.amount;
if (v.ownerPrice != null) fields[CO_OWNER_PRICE] = v.ownerPrice;
if (v.days != null) fields[CO_DAYS] = v.days;
if (v.notes.trim()) fields[CO_NOTES] = v.notes.trim();
if (statusOptions.includes('Draft')) fields[CO_STATUS] = { name: 'Draft' };
try {
await coTable.createRecordAsync(fields as any);
setShowNew(false);
flash('ok', 'Change order created.');
} catch (e) {
flash('err', 'The change order could not be created. Please try again.');
}
};

const deleteCO = async (record: any) => {
if (!coTable.hasPermissionToDeleteRecords([record])) {
flash('err', "You don't have permission to delete change orders.");
return;
}
try {
await coTable.deleteRecordAsync(record);
flash('ok', `Change order ${record.getCellValueAsString(CO_NUMBER)} deleted.`);
} catch (e) {
flash('err', 'The change order could not be deleted. Please try again.');
}
};

const PAGE_X = isMobile ? 12 : 40;
const dis = !canEdit;
const scopeLabel = selectedJob || 'All jobs';
const contingencyColor = totals.contingency < 0 ? BAD : INK;

const COLS: Array<{ label: string; width: number }> = [
{ label: 'CO #', width: 70 },
{ label: 'Job', width: 170 },
{ label: 'Budget line', width: 190 },
{ label: 'CO type', width: 190 },
{ label: 'Amount', width: 120 },
{ label: 'Owner price', width: 120 },
{ label: 'Client status', width: 140 },
{ label: 'Approved on', width: 140 },
{ label: 'Days', width: 70 },
{ label: 'Notes', width: 260 },
{ label: 'Bill to cust.', width: 84 },
{ label: 'Bldr init.', width: 64 },
{ label: 'Paid', width: 56 },
{ label: '', width: 44 },
{ label: '', width: 96 },
];

return (
<div className="lux-co" style={{ width: '100%', height: '100%', overflow: 'auto', background: '#fff', fontFamily: BODY_FONT, color: INK, boxSizing: 'border-box' }}>
<div style={{ padding: `28px ${PAGE_X}px 40px` }}>
{/* Header */}
<div style={{ display: 'flex', alignItems: 'center', gap: 18, flexWrap: 'wrap', paddingBottom: 20, borderBottom: `2px solid ${INK}` }}>
<LuxMark size={isMobile ? 44 : 56} />
<div style={{ flex: 1, minWidth: 200 }}>
<div style={{ ...EYEBROW, marginBottom: 6 }}>Operations{BRAND_NAME ? ` · ${BRAND_NAME}` : ''}</div>
<div style={{ fontFamily: HEAD_FONT, fontSize: isMobile ? 26 : 34, fontWeight: 500, lineHeight: 1.1 }}>Change Orders</div>
<div style={{ fontSize: 14, color: MUTED, marginTop: 4 }}>{scopeLabel} · {rows.length} change order{rows.length === 1 ? '' : 's'}</div>
</div>
<button
type="button" disabled={!canCreate}
style={{ ...BTN, background: ORANGE, borderColor: ORANGE, color: INK, opacity: canCreate ? 1 : 0.5, cursor: canCreate ? 'pointer' : 'default' }}
onClick={() => setShowNew(true)}
>
+ New change order
</button>
</div>

{message && (
<div style={{
marginTop: 14, padding: '10px 14px', fontSize: 14,
background: message.kind === 'ok' ? '#EAF3EC' : '#F8E8E5',
color: message.kind === 'ok' ? GOOD : BAD,
border: `1px solid ${message.kind === 'ok' ? GOOD : BAD}`,
}}>
{message.text}
</div>
)}

{/* Job filter dropdown */}
<div style={{ ...EYEBROW, margin: '22px 0 10px' }}>Filter by job</div>
<select
value={selectedJob} onChange={(e) => setSelectedJob(e.target.value)}
style={{
padding: '10px 14px', fontSize: 15, fontFamily: BODY_FONT, color: INK, background: '#fff',
border: `1.5px solid ${RULE_STRONG}`, borderRadius: 8, minWidth: isMobile ? '100%' : 320, maxWidth: '100%', cursor: 'pointer',
}}
>
<option value="">{`All jobs (${billable.length})`}</option>
{jobs.map((j) => <option key={j.name} value={j.name}>{`${j.name} (${j.count})`}</option>)}
</select>

{/* Cards */}
<div style={{
display: 'grid', gap: 14, marginTop: 22,
gridTemplateColumns: isMobile ? '1fr 1fr' : 'repeat(4, minmax(0, 1fr))',
}}>
<StatCard
label="Sum total" value={fmt(totals.sumTotal)}
sub={`Change order amount · owner price ${fmt(totals.ownerTotal)}`}
/>
<StatCard
label="Estimate to complete" value={fmt(totals.etc)}
sub={`Remaining budget · ${scopeLabel}`}
/>
<StatCard
label="Bid variance" value={fmt(totals.bidVar)}
sub={`Bought out vs. budget · ${scopeLabel}`}
color={totals.bidVar < 0 ? BAD : totals.bidVar > 0 ? GOOD : INK}
/>
<StatCard
label="Total contingency" value={fmt(totals.contingency)}
sub={`Remaining of ${fmt(totals.contingencyOriginal)} · ${scopeLabel}`}
color={contingencyColor}
/>
</div>

{/* Table */}
<div style={{ marginTop: 26, border: `1px solid ${RULE}`, overflow: 'auto', maxHeight: isMobile ? undefined : '60vh' }}>
<table style={{ borderCollapse: 'separate', borderSpacing: 0, width: '100%', minWidth: 1680, tableLayout: 'fixed' }}>
<colgroup>
{COLS.map((c, i) => <col key={i} style={{ width: c.width }} />)}
</colgroup>
<thead>
<tr>
{COLS.map((c, i) => (
<th key={i} style={{ ...TH, textAlign: ['Amount', 'Owner price', 'Days'].includes(c.label) ? 'right' : 'left' }}>{c.label}</th>
))}
</tr>
</thead>
<tbody>
{rows.length === 0 && (
<tr>
<td colSpan={COLS.length} style={{ ...TD, padding: 32, textAlign: 'center', color: MUTED, fontSize: 15 }}>
No change orders{selectedJob ? ' for this job' : ''}.
</td>
</tr>
)}
{rows.map((r: any) => (
<tr key={r.id} className="lux-row">
<td style={{ ...TD, padding: '12px 8px', fontFamily: HEAD_FONT, fontWeight: 600 }}>{r.getCellValueAsString(CO_NUMBER)}</td>
<td style={{ ...TD, padding: '12px 8px', fontSize: 14 }}>{jobOf(r)}</td>
<td style={{ ...TD, padding: '12px 8px', fontSize: 14, color: MUTED }}>{r.getCellValueAsString(CO_BUDGET_LINE) || '—'}</td>
<td style={TD}><SelectCell record={r} fieldId={CO_TYPE} options={typeOptions} save={save} disabled={dis} /></td>
<td style={TD}><NumberCell record={r} fieldId={CO_AMOUNT} save={save} disabled={dis} currency /></td>
<td style={TD}><NumberCell record={r} fieldId={CO_OWNER_PRICE} save={save} disabled={dis} currency /></td>
<td style={TD}><SelectCell record={r} fieldId={CO_STATUS} options={statusOptions} save={save} disabled={dis} /></td>
<td style={TD}><DateCell record={r} fieldId={CO_APPROVED_ON} save={save} disabled={dis} /></td>
<td style={TD}><NumberCell record={r} fieldId={CO_DAYS} save={save} disabled={dis} /></td>
<td style={TD}><TextCell record={r} fieldId={CO_NOTES} save={save} disabled={dis} multiline /></td>
<td style={{ ...TD, textAlign: 'center', paddingTop: 12 }}><CheckCell record={r} fieldId={CO_BILL} save={save} disabled={dis} /></td>
<td style={{ ...TD, textAlign: 'center', paddingTop: 12 }}><CheckCell record={r} fieldId={CO_LUX_INITIATED} save={save} disabled={dis} /></td>
<td style={{ ...TD, textAlign: 'center', paddingTop: 12 }}><CheckCell record={r} fieldId={CO_PAID} save={save} disabled={dis} /></td>
<td style={{ ...TD, textAlign: 'center', paddingTop: 8 }}>
{coTable.hasPermissionToExpandRecords() && (
<button
type="button" title="Open full record" onClick={() => expandRecord(r)}
style={{ border: 'none', background: 'transparent', cursor: 'pointer', fontSize: 18, color: ATTN, padding: 4 }}
>
⤢
</button>
)}
</td>
<td style={{ ...TD, textAlign: 'center', paddingTop: 10 }}>
<DeleteCell
label={`change order ${r.getCellValueAsString(CO_NUMBER)}`}
disabled={!canDelete}
onDelete={() => deleteCO(r)}
/>
</td>
</tr>
))}
</tbody>
</table>
</div>
{!canEdit && (
<div style={{ marginTop: 10, fontSize: 13, color: MUTED }}>You have view-only access to change orders.</div>
)}
<div style={{ marginTop: 28, paddingTop: 12, borderTop: `1px solid ${RULE}`, display: 'flex', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap', fontSize: 13, color: MUTED }}>
<div style={{ fontWeight: 700, letterSpacing: '0.26em', textTransform: 'uppercase', color: INK }}>Cornerstake HQ</div>
<div>{BRAND_NAME ? `Prepared for ${BRAND_NAME} · ` : ''}Internal · Operations</div>
</div>
</div>

{showNew && (
<NewCOModal
budgetLines={(selectedJob ? scopedBudgets : budgets).map((b: any) => ({ id: b.id, name: b.name }))}
typeOptions={typeOptions}
defaultJob={selectedJob}
onClose={() => setShowNew(false)}
onCreate={createCO}
/>
)}
</div>
);
}

initializeBlock({ interface: () => <ChangeOrderPage /> });
