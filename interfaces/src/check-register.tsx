import React, { useState, useMemo, useEffect, useRef } from 'react';
import {
initializeBlock,
useBase,
useRecords,
expandRecord,
} from '@airtable/blocks/interface/ui';

// ── Table / field IDs ─────────────────────────────────────────────────
const CR_TABLE_ID = 'tbluzVOV4rKdyiOuZ';

const CR_DATE = 'fldOQk1zGX6568DW4';
const CR_AMOUNT = 'fld45ZMQrojbbWUqP';
const CR_CHECK_N = 'fldhvDZSEX0uxxAOG';
const CR_PAY_TO = 'fldmzOr06NKLmE6fC';
const CR_INVOICE = 'fldTSwA3j5iOovnfl';
const CR_SUB_NAME = 'fldfB52ABzy33CkPo';
const CR_SUB_LINK = 'fldUUpXGxJTXjnwVu';
const CR_BUDGET = 'fldAn8FAS69tbVFOd';
const CR_JOB = 'fldj5kb7PzttOPzPm';
const CR_DRAW_NUM = 'fldXIzc0hadz4PeRf';
const CR_APPROVED = 'fldhsOFuFcmjFe6ze';
const CR_RECEIPT = 'fldLwybPf2OhgV3Xq';
const CR_DESC = 'fldBcdLXI9kZiX4Ok';
const CR_NEEDS_LIEN = 'fldFO0vk6GrVB7Ojj';
const CR_MISS_REC = 'fldLP9vEcsUMyi2w5';
const CR_MISS_LIEN = 'fldr6eyr3GaaqsHMP';
const CR_BANK_STAT = 'flda1ByBAYOMLaekd';
const CR_TRUEUP = 'fld3kdz4F5G5FiU9g';
const CR_CHECK_COPY = 'fldkziHtzfMktZpZt';
const CR_LIEN_FILES = 'fldioYLJa0QSrvHch';

// Budget line items table (target of the Budget link field)
const BUDGET_TABLE_ID = 'tbllh928KBntp8uFZ';
const BUDGET_PRIMARY = 'fld9Zdk3FQTxrM227';

// Subcontractors table (target of the Subcontractor / Vendor link field)
const SUB_TABLE_ID = 'tblOOJzo3PNG7XJvn';
const SUB_PRIMARY = 'fld8AijL59hsoKr7e';

const CR_NAME = 'fldGTxn76S8WHgZW9';

const FIELDS = [
CR_NAME, CR_DATE, CR_AMOUNT, CR_CHECK_N, CR_PAY_TO, CR_INVOICE, CR_SUB_NAME, CR_SUB_LINK, CR_BUDGET, CR_JOB, CR_DRAW_NUM,
CR_APPROVED, CR_RECEIPT, CR_DESC, CR_NEEDS_LIEN, CR_MISS_REC, CR_MISS_LIEN, CR_BANK_STAT, CR_TRUEUP,
CR_CHECK_COPY, CR_LIEN_FILES,
];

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
const SLATE = '#8A8A84';

const HEAD_FONT = "'Inter Tight', Inter, 'Segoe UI', system-ui, sans-serif";
const BODY_FONT = "'Inter Tight', Inter, 'Segoe UI', system-ui, sans-serif";

const EYEBROW: React.CSSProperties = {
fontSize: 12, fontWeight: 600, letterSpacing: '0.22em', textTransform: 'uppercase', color: MUTED,
};
const TH: React.CSSProperties = {
padding: '10px 10px', fontSize: 11, fontWeight: 700, letterSpacing: '0.16em',
textTransform: 'uppercase', color: MUTED, borderBottom: `1.5px solid ${RULE_STRONG}`, whiteSpace: 'nowrap', textAlign: 'left',
position: 'sticky', top: 0, background: '#fff', zIndex: 1,
};
const TD: React.CSSProperties = {
padding: '6px 10px', borderBottom: `1px solid ${RULE}`, fontSize: 14, color: INK, verticalAlign: 'middle',
};
const INPUT: React.CSSProperties = {
width: '100%', boxSizing: 'border-box', padding: '5px 7px', fontSize: 14, fontFamily: BODY_FONT, color: INK,
border: '1.5px solid transparent', borderBottom: `1.5px dashed ${RULE_STRONG}`, borderRadius: 4, background: 'transparent', outline: 'none',
};

// ── Status vocab ──────────────────────────────────────────────────────
const NOT_DRAWN = 'Not Drawn Yet';
type TabKey = 'new' | 'all' | 'nocheck' | 'attention' | 'notdrawn' | 'inprocess' | 'review' | 'submitted' | 'funded' | 'closed';
const TABS: { key: TabKey; label: string }[] = [
{ key: 'new', label: 'New' },
{ key: 'all', label: 'All' },
{ key: 'nocheck', label: 'Needs Check #' },
{ key: 'attention', label: 'Needs Attention' },
{ key: 'notdrawn', label: 'Not Drawn Yet' },
{ key: 'inprocess', label: 'In Process' },
{ key: 'review', label: 'Needs Approval' },
{ key: 'submitted', label: 'Submitted' },
{ key: 'funded', label: 'Funded' },
{ key: 'closed', label: 'Closed' },
];
const STAGE_LABEL: Record<string, string> = {
notdrawn: 'Not Drawn', inprocess: 'In Process', review: 'Needs Approval', submitted: 'Submitted', funded: 'Funded', closed: 'Closed', other: 'On Draw',
};
const STAGE_COLOR: Record<string, string> = {
notdrawn: SLATE, inprocess: SLATE, review: ORANGE, submitted: INK, funded: GOOD, closed: RULE_STRONG, other: SLATE,
};

// ── Helpers ───────────────────────────────────────────────────────────
type Thumb = { url: string; width?: number; height?: number };
type Attachment = { id: string; url: string; filename: string; type?: string; thumbnails?: { small?: Thumb; large?: Thumb; full?: Thumb } };
function isImage(a: Attachment): boolean { return !!a.type && a.type.startsWith('image/'); }
function thumbUrl(a: Attachment): string { return a.thumbnails?.small?.url ?? a.thumbnails?.large?.url ?? (isImage(a) ? a.url : ''); }
function bigUrl(a: Attachment): string { return a.thumbnails?.full?.url ?? a.thumbnails?.large?.url ?? (isImage(a) ? a.url : ''); }
type Row = {
id: string; sub: string; job: string; budget: string; invoice: string; desc: string; payTo: string;
checkNum: string; amount: number | null; date: string; drawLabel: string; stage: string;
approved: boolean; needsLien: boolean; missReceipt: boolean; missLien: boolean; trueUp: boolean;
receipts: Attachment[];
budgetId: string;
subId: string;
};
type SortKey = 'date' | 'sub' | 'job' | 'amount' | 'check' | 'stage';

function fmtCents(val: number): string {
return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(val);
}
function fmt(val: number): string {
return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(val);
}
function parseNum(val: unknown): number {
if (val == null) return 0;
if (typeof val === 'number') return val;
if (typeof val === 'boolean') return val ? 1 : 0;
const n = parseFloat(String(val).replace(/[$,]/g, ''));
return Number.isNaN(n) ? 0 : n;
}
function flattenNames(val: unknown): string[] {
const out: string[] = [];
const walk = (v: unknown) => {
if (v == null) return;
if (typeof v === 'string') { if (v.trim()) out.push(v.trim()); return; }
if (Array.isArray(v)) { v.forEach(walk); return; }
if (typeof v === 'object') {
const o = v as { name?: unknown; value?: unknown };
if ('value' in o) { walk(o.value); return; }
if (typeof o.name === 'string') out.push(o.name);
}
};
walk(val);
return out;
}
function collectAttachments(val: unknown): Attachment[] {
const out: Attachment[] = [];
const walk = (v: unknown) => {
if (v == null) return;
if (Array.isArray(v)) { v.forEach(walk); return; }
if (typeof v === 'object') {
const o = v as { url?: unknown; value?: unknown };
if (typeof o.url === 'string') { out.push(v as Attachment); return; }
if ('value' in o) walk(o.value);
}
};
walk(val);
return out;
}
function dateStr(v: unknown): string {
if (typeof v !== 'string') return '';
return v.slice(0, 10);
}
function tabMatches(tab: TabKey, r: Row): boolean {
switch (tab) {
case 'new': return !r.budgetId;
case 'all': return true;
case 'nocheck': return !r.checkNum && !r.trueUp;
case 'attention': return r.missReceipt || r.missLien;
default: return r.stage === tab;
}
}

function useIsMobile(): boolean {
const [m, setM] = useState<boolean>(typeof window !== 'undefined' ? window.innerWidth < 720 : false);
useEffect(() => {
const on = () => setM(window.innerWidth < 720);
window.addEventListener('resize', on);
return () => window.removeEventListener('resize', on);
}, []);
return m;
}

// ── Small components ──────────────────────────────────────────────────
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

function ReceiptIcon(): React.ReactElement {
return (
<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
<path d="M6 2h12v20l-3-2-3 2-3-2-3 2z" />
<path d="M9 7h6M9 11h6M9 15h4" />
</svg>
);
}
function TrashIcon(): React.ReactElement {
return (
<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
<path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14M10 11v6M14 11v6" />
</svg>
);
}

function Chip({ children, color, solid }: { children: React.ReactNode; color: string; solid?: boolean }): React.ReactElement {
return (
<span style={{
display: 'inline-block', padding: '1px 10px', borderRadius: 999, fontSize: 12, lineHeight: 1.6, whiteSpace: 'nowrap', fontFamily: BODY_FONT, fontWeight: 600,
background: solid ? color : 'transparent', color: solid ? '#fff' : color, border: `1.5px solid ${color}`,
}}>{children}</span>
);
}

function KpiCard({ label, value, note, tone = 'default' }: { label: string; value: string; note?: string; tone?: 'default' | 'primary' | 'warn' | 'good' }): React.ReactElement {
const bar = tone === 'primary' ? ORANGE : tone === 'warn' ? ATTN : tone === 'good' ? GOOD : INK;
return (
<div style={{ background: PANEL, padding: '14px 16px 16px', flex: '1 1 160px', minWidth: 140, borderTop: `3px solid ${bar}` }}>
<div style={{ ...EYEBROW, fontSize: 11, marginBottom: 8 }}>{label}</div>
<div style={{ fontFamily: HEAD_FONT, fontWeight: 500, fontSize: 24, color: tone === 'warn' ? ATTN : INK, lineHeight: 1.15, whiteSpace: 'nowrap' }}>{value}</div>
{note && <div style={{ fontSize: 13, color: MUTED, marginTop: 5 }}>{note}</div>}
</div>
);
}

function Pill({ active, onClick, children, count, accent }: { active: boolean; onClick: () => void; children: React.ReactNode; count?: number; accent?: string }): React.ReactElement {
return (
<button
type="button"
onClick={onClick}
style={{
padding: '7px 14px', fontSize: 14, fontFamily: BODY_FONT, fontWeight: 600, borderRadius: 999, cursor: 'pointer', whiteSpace: 'nowrap',
background: active ? (accent ?? INK) : '#fff', color: active ? '#fff' : INK, border: `1.5px solid ${active ? (accent ?? INK) : (accent ?? RULE_STRONG)}`,
}}
>
{children}{count != null && <span style={{ marginLeft: 8, opacity: 0.7, fontWeight: 500 }}>{count}</span>}
</button>
);
}

// Text / number / date cell editor: commits on blur or Enter.
function EditCell({ value, onCommit, type = 'text', disabled, align = 'left', width, placeholder }: {
value: string; onCommit: (v: string) => void; type?: 'text' | 'number' | 'date'; disabled?: boolean; align?: 'left' | 'right'; width?: number; placeholder?: string;
}): React.ReactElement {
const [draft, setDraft] = useState(value);
const focused = useRef(false);
useEffect(() => { if (!focused.current) setDraft(value); }, [value]);
const commit = () => {
focused.current = false;
if (draft !== value) onCommit(draft);
};
return (
<input
type={type}
step={type === 'number' ? '0.01' : undefined}
value={draft}
placeholder={placeholder}
disabled={disabled}
onFocus={() => { focused.current = true; }}
onChange={e => setDraft(e.target.value)}
onBlur={commit}
onKeyDown={e => {
if (e.key === 'Enter') (e.target as HTMLInputElement).blur();
if (e.key === 'Escape') { setDraft(value); (e.target as HTMLInputElement).blur(); }
}}
style={{ ...INPUT, textAlign: align, width: width ?? '100%', cursor: disabled ? 'default' : 'text' }}
onMouseEnter={e => { if (!disabled) (e.target as HTMLInputElement).style.background = PANEL; }}
onMouseLeave={e => { (e.target as HTMLInputElement).style.background = 'transparent'; }}
/>
);
}

function SelectCell({ value, options, onCommit, disabled, width }: {
value: string; options: string[]; onCommit: (v: string) => void; disabled?: boolean; width?: number;
}): React.ReactElement {
const opts = value && !options.includes(value) ? [value, ...options] : options;
return (
<select
value={value}
disabled={disabled}
onChange={e => onCommit(e.target.value)}
style={{ ...INPUT, width: width ?? '100%', cursor: disabled ? 'default' : 'pointer' }}
>
<option value="">—</option>
{opts.map(o => <option key={o} value={o}>{o}</option>)}
</select>
);
}

// Lazy-loaded picker: the Budget table is only read once someone opens it.
function BudgetPickerModal({ initialSearch, currentId, onPick, onClose, tableId = BUDGET_TABLE_ID, primaryFieldId = BUDGET_PRIMARY, noun = 'budget line', nounPlural = 'budget lines', searchPlaceholder = 'Search budget lines or project…' }: {
initialSearch: string; currentId: string; onPick: (id: string | null) => void; onClose: () => void;
tableId?: string; primaryFieldId?: string; noun?: string; nounPlural?: string; searchPlaceholder?: string;
}): React.ReactElement {
const base = useBase();
const bTable = base.getTableByIdIfExists(tableId);
const bRecords = useRecords(bTable, { fields: [primaryFieldId] });
const [q, setQ] = useState(initialSearch);
const options = useMemo(() => {
if (!bRecords) return [];
const needle = q.trim().toLowerCase();
const out: { id: string; name: string }[] = [];
for (const r of bRecords) {
const name = r.name || '';
if (!name) continue;
if (needle && !name.toLowerCase().includes(needle)) continue;
out.push({ id: r.id, name });
}
out.sort((a, b) => a.name.localeCompare(b.name));
return out;
}, [bRecords, q]);
const MAX = 60;
return (
<div
onClick={onClose}
style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.35)', zIndex: 50, display: 'flex', alignItems: 'flex-start', justifyContent: 'center', paddingTop: 80 }}
>
<div
onClick={e => e.stopPropagation()}
style={{ background: '#fff', width: 'min(560px, 92vw)', maxHeight: '70vh', display: 'flex', flexDirection: 'column', borderTop: `4px solid ${ORANGE}`, boxShadow: '0 12px 40px rgba(0,0,0,0.25)', fontFamily: BODY_FONT }}
>
<div style={{ padding: '14px 16px', borderBottom: `1px solid ${RULE}`, display: 'flex', gap: 10, alignItems: 'center' }}>
<div style={{ ...EYEBROW, fontSize: 11 }}>{noun.charAt(0).toUpperCase() + noun.slice(1)}</div>
<input
autoFocus
type="search"
value={q}
onChange={e => setQ(e.target.value)}
onKeyDown={e => { if (e.key === 'Escape') onClose(); }}
placeholder={searchPlaceholder}
style={{ flex: 1, padding: '7px 12px', fontSize: 14, fontFamily: BODY_FONT, border: `1.5px solid ${RULE_STRONG}`, borderRadius: 8, color: INK }}
/>
<button type="button" onClick={onClose} style={{ border: 'none', background: 'transparent', fontSize: 20, cursor: 'pointer', color: MUTED }}>×</button>
</div>
<div style={{ overflowY: 'auto', flex: 1 }}>
{!bRecords ? (
<div style={{ padding: 20, color: MUTED }}>Loading {nounPlural}…</div>
) : (
<>
{currentId && (
<div
onClick={() => onPick(null)}
style={{ padding: '9px 16px', cursor: 'pointer', borderBottom: `1px solid ${RULE}`, color: ATTN, fontWeight: 600, fontSize: 14 }}
>
Clear {noun}
</div>
)}
{options.length === 0 && <div style={{ padding: 20, color: MUTED }}>No {nounPlural} match.</div>}
{options.slice(0, MAX).map(o => (
<div
key={o.id}
onClick={() => onPick(o.id)}
onMouseEnter={e => { (e.currentTarget as HTMLDivElement).style.background = PANEL; }}
onMouseLeave={e => { (e.currentTarget as HTMLDivElement).style.background = o.id === currentId ? '#E9EAE6' : 'transparent'; }}
style={{ padding: '9px 16px', cursor: 'pointer', borderBottom: `1px solid ${RULE}`, fontSize: 14, background: o.id === currentId ? '#E9EAE6' : 'transparent', fontWeight: o.id === currentId ? 700 : 400 }}
>
{o.name}
</div>
))}
{options.length > MAX && (
<div style={{ padding: '10px 16px', color: MUTED, fontSize: 13 }}>Showing first {MAX} of {options.length}. Type to narrow the list.</div>
)}
</>
)}
</div>
</div>
</div>
);
}

function VendorCell({ label, vendorId, disabled, onCommit }: {
label: string; vendorId: string; disabled?: boolean; onCommit: (id: string | null) => void;
}): React.ReactElement {
const [open, setOpen] = useState(false);
return (
<>
<button
type="button"
disabled={disabled}
onClick={() => setOpen(true)}
title={disabled ? undefined : 'Click to change vendor'}
aria-label={label ? `Vendor: ${label}. Change vendor` : 'Select vendor'}
style={{
...INPUT, textAlign: 'left', cursor: disabled ? 'default' : 'pointer', color: label ? INK : MUTED,
fontWeight: 600, whiteSpace: 'normal', minHeight: 30,
}}
onMouseEnter={e => { if (!disabled) (e.currentTarget as HTMLButtonElement).style.background = PANEL; }}
onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.background = 'transparent'; }}
>
{label || 'Select vendor'}
</button>
{open && (
<BudgetPickerModal
initialSearch=""
currentId={vendorId}
tableId={SUB_TABLE_ID}
primaryFieldId={SUB_PRIMARY}
noun="vendor"
nounPlural="vendors"
searchPlaceholder="Search vendors…"
onClose={() => setOpen(false)}
onPick={id => { setOpen(false); if (id !== vendorId) onCommit(id); }}
/>
)}
</>
);
}

function BudgetCell({ label, budgetId, job, disabled, onCommit }: {
label: string; budgetId: string; job: string; disabled?: boolean; onCommit: (id: string | null) => void;
}): React.ReactElement {
const [open, setOpen] = useState(false);
return (
<>
<button
type="button"
disabled={disabled}
onClick={() => setOpen(true)}
title={disabled ? undefined : 'Click to change budget line'}
style={{
...INPUT, textAlign: 'left', cursor: disabled ? 'default' : 'pointer', color: label ? INK : MUTED,
whiteSpace: 'normal', minHeight: 30,
}}
onMouseEnter={e => { if (!disabled) (e.currentTarget as HTMLButtonElement).style.background = PANEL; }}
onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.background = 'transparent'; }}
>
{label || 'Select budget line'}
</button>
{open && (
<BudgetPickerModal
initialSearch={job && job !== 'Unassigned' ? job : ''}
currentId={budgetId}
onClose={() => setOpen(false)}
onPick={id => { setOpen(false); if (id !== budgetId) onCommit(id); }}
/>
)}
</>
);
}

function InvoiceLightbox({ files, startIndex, onClose }: { files: Attachment[]; startIndex: number; onClose: () => void }): React.ReactElement {
const [i, setI] = useState(startIndex);
const f = files[i] ?? files[0];
const src = bigUrl(f);
useEffect(() => {
const on = (e: KeyboardEvent) => {
if (e.key === 'Escape') onClose();
if (e.key === 'ArrowRight') setI(n => Math.min(files.length - 1, n + 1));
if (e.key === 'ArrowLeft') setI(n => Math.max(0, n - 1));
};
window.addEventListener('keydown', on);
return () => window.removeEventListener('keydown', on);
}, [files.length, onClose]);
const navBtn: React.CSSProperties = { padding: '6px 14px', borderRadius: 8, border: `1.5px solid ${INK}`, background: '#fff', color: INK, fontWeight: 700, fontSize: 12, cursor: 'pointer', fontFamily: BODY_FONT };
return (
<div onClick={onClose} style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', zIndex: 60, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
<div onClick={e => e.stopPropagation()} style={{ background: '#fff', maxWidth: '96vw', maxHeight: '94vh', display: 'flex', flexDirection: 'column', borderTop: `4px solid ${ORANGE}`, fontFamily: BODY_FONT }}>
<div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 14px', borderBottom: `1px solid ${RULE}` }}>
<div style={{ flex: 1, fontSize: 14, fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{f.filename}</div>
{files.length > 1 && (
<>
<button type="button" style={navBtn} disabled={i === 0} onClick={() => setI(n => n - 1)}>Prev</button>
<span style={{ fontSize: 13, color: MUTED }}>{i + 1} / {files.length}</span>
<button type="button" style={navBtn} disabled={i === files.length - 1} onClick={() => setI(n => n + 1)}>Next</button>
</>
)}
<a href={f.url} target="_blank" rel="noopener noreferrer" style={{ ...navBtn, textDecoration: 'none' }}>Open original</a>
<button type="button" onClick={onClose} style={{ border: 'none', background: 'transparent', fontSize: 24, cursor: 'pointer', color: MUTED, lineHeight: 1 }}>×</button>
</div>
<div style={{ overflow: 'auto', padding: 12, display: 'flex', justifyContent: 'center', background: PANEL }}>
{src ? (
<img src={src} alt={f.filename} style={{ maxWidth: '100%', height: 'auto', display: 'block', background: '#fff' }} />
) : (
<div style={{ padding: 40, color: MUTED }}>No preview available. Use Open original.</div>
)}
</div>
</div>
</div>
);
}

function ConfirmDelete({ label, onConfirm, onClose }: { label: string; onConfirm: () => void; onClose: () => void }): React.ReactElement {
return (
<div onClick={onClose} style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)', zIndex: 70, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
<div onClick={e => e.stopPropagation()} style={{ background: '#fff', width: 'min(420px, 92vw)', padding: 20, borderTop: `4px solid ${ATTN}`, fontFamily: BODY_FONT, boxShadow: '0 12px 40px rgba(0,0,0,0.25)' }}>
<div style={{ fontFamily: HEAD_FONT, fontWeight: 600, fontSize: 20, marginBottom: 8 }}>Delete this line?</div>
<div style={{ fontSize: 14, color: MUTED, marginBottom: 18, overflowWrap: 'anywhere' }}>{label}</div>
<div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
<button type="button" onClick={onClose} style={{ padding: '8px 16px', borderRadius: 8, border: `1.5px solid ${INK}`, background: '#fff', color: INK, fontWeight: 700, fontSize: 12, letterSpacing: '0.16em', textTransform: 'uppercase', cursor: 'pointer' }}>Cancel</button>
<button type="button" onClick={onConfirm} style={{ padding: '8px 16px', borderRadius: 8, border: `1.5px solid ${ATTN}`, background: ATTN, color: '#fff', fontWeight: 700, fontSize: 12, letterSpacing: '0.16em', textTransform: 'uppercase', cursor: 'pointer' }}>Delete</button>
</div>
</div>
</div>
);
}

// ── Main ──────────────────────────────────────────────────────────────
const PAGE_SIZE = 100;

function CheckRegister(): React.ReactElement {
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
const table = base.getTableByIdIfExists(CR_TABLE_ID);
const availableFields = useMemo(
() => (table ? FIELDS.filter(id => !!table.getFieldByIdIfExists(id)) : []),
[table],
);
const records = useRecords(table, { fields: availableFields });
const availableSet = useMemo(() => new Set(availableFields), [availableFields]);

const [tab, setTab] = useState<TabKey>('new');
const [search, setSearch] = useState('');
const [jobFilter, setJobFilter] = useState('');
const [payFilter, setPayFilter] = useState('');
const [sortKey, setSortKey] = useState<SortKey>('date');
const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');
const [limit, setLimit] = useState(PAGE_SIZE);
const [saving, setSaving] = useState(0);
const [error, setError] = useState('');
const [pendingOpenId, setPendingOpenId] = useState('');
const [zoom, setZoom] = useState<{ files: Attachment[]; index: number } | null>(null);
const [toDelete, setToDelete] = useState<Row | null>(null);

useEffect(() => {
const existing = document.getElementById('check-register-styles');
if (existing) existing.remove();
const style = document.createElement('style');
style.id = 'check-register-styles';
style.textContent = "@import url('https://fonts.googleapis.com/css2?family=Inter+Tight:wght@400;500;600;700&display=swap');";
document.head.appendChild(style);
return () => { const el = document.getElementById('check-register-styles'); if (el) el.remove(); };
}, []);

const drawChoices: string[] = useMemo(() => {
const f = table?.getFieldByIdIfExists(CR_DRAW_NUM);
const choices = (f?.config as unknown as { options?: { choices?: { name: string }[] } } | undefined)?.options?.choices ?? [];
return choices.map(c => c.name);
}, [table]);
const payChoices: string[] = useMemo(() => {
const f = table?.getFieldByIdIfExists(CR_PAY_TO);
const choices = (f?.config as unknown as { options?: { choices?: { name: string }[] } } | undefined)?.options?.choices ?? [];
return choices.map(c => c.name);
}, [table]);

const canEdit = !!table && table.hasPermissionToUpdateRecords();

const rows: Row[] = useMemo(() => {
if (!records) return [];
return records.map(r => {
const bank = flattenNames((availableSet.has(CR_BANK_STAT) ? r.getCellValue(CR_BANK_STAT) : null))[0] ?? '';
const drawLabel = ((availableSet.has(CR_DRAW_NUM) ? r.getCellValue(CR_DRAW_NUM) : null) as { name: string } | null)?.name ?? '';
let stage = 'other';
if (bank === 'In Process') stage = 'inprocess';
else if (bank === 'Ready for Review') stage = 'review';
else if (bank === 'Submitted') stage = 'submitted';
else if (bank === 'Funded') stage = 'funded';
else if (bank === 'Closed') stage = 'closed';
else if (!drawLabel || drawLabel === NOT_DRAWN) stage = 'notdrawn';
const inv = (availableSet.has(CR_INVOICE) ? r.getCellValue(CR_INVOICE) : null) as { value?: string | null } | string | null;
const amt = (availableSet.has(CR_AMOUNT) ? r.getCellValue(CR_AMOUNT) : null);
return {
id: r.id,
sub: flattenNames((availableSet.has(CR_SUB_NAME) ? r.getCellValue(CR_SUB_NAME) : null))[0] ?? '',
subId: (((availableSet.has(CR_SUB_LINK) ? r.getCellValue(CR_SUB_LINK) : null) as { id: string }[] | null) ?? [])[0]?.id ?? '',
job: flattenNames((availableSet.has(CR_JOB) ? r.getCellValue(CR_JOB) : null))[0] ?? 'Unassigned',
budget: flattenNames((availableSet.has(CR_BUDGET) ? r.getCellValue(CR_BUDGET) : null))[0] ?? '',
budgetId: (((availableSet.has(CR_BUDGET) ? r.getCellValue(CR_BUDGET) : null) as { id: string }[] | null) ?? [])[0]?.id ?? '',
invoice: typeof inv === 'string' ? inv : (inv?.value ?? '') || '',
desc: String((availableSet.has(CR_DESC) ? r.getCellValue(CR_DESC) : null) ?? ''),
payTo: ((availableSet.has(CR_PAY_TO) ? r.getCellValue(CR_PAY_TO) : null) as { name: string } | null)?.name ?? '',
checkNum: String((availableSet.has(CR_CHECK_N) ? r.getCellValue(CR_CHECK_N) : null) ?? ''),
amount: typeof amt === 'number' ? amt : null,
date: dateStr((availableSet.has(CR_DATE) ? r.getCellValue(CR_DATE) : null)),
drawLabel,
stage,
approved: !!(availableSet.has(CR_APPROVED) ? r.getCellValue(CR_APPROVED) : null),
needsLien: !!(availableSet.has(CR_NEEDS_LIEN) ? r.getCellValue(CR_NEEDS_LIEN) : null),
missReceipt: parseNum((availableSet.has(CR_MISS_REC) ? r.getCellValue(CR_MISS_REC) : null)) > 0,
missLien: parseNum((availableSet.has(CR_MISS_LIEN) ? r.getCellValue(CR_MISS_LIEN) : null)) > 0,
trueUp: !!(availableSet.has(CR_TRUEUP) ? r.getCellValue(CR_TRUEUP) : null),
receipts: collectAttachments((availableSet.has(CR_RECEIPT) ? r.getCellValue(CR_RECEIPT) : null)),
};
});
}, [records, availableSet]);

const recordById = useMemo(() => new Map((records ?? []).map(r => [r.id, r])), [records]);

const jobOptions = useMemo(() => Array.from(new Set(rows.map(r => r.job))).sort((a, b) => a.localeCompare(b)), [rows]);

// Everything except the tab (so tab counts react to search + dropdown filters)
const base2 = useMemo(() => {
const q = search.trim().toLowerCase();
return rows.filter(r => {
if (jobFilter && r.job !== jobFilter) return false;
if (payFilter && r.payTo !== payFilter) return false;
if (q) {
const hay = `${r.sub} ${r.job} ${r.budget} ${r.invoice} ${r.desc} ${r.checkNum} ${r.drawLabel}`.toLowerCase();
if (!hay.includes(q)) return false;
}
return true;
});
}, [rows, search, jobFilter, payFilter]);

const tabStats = useMemo(() => {
const m = {} as Record<TabKey, { count: number; total: number }>;
for (const t of TABS) m[t.key] = { count: 0, total: 0 };
for (const r of base2) for (const t of TABS) if (tabMatches(t.key, r)) { m[t.key].count += 1; m[t.key].total += r.amount ?? 0; }
return m;
}, [base2]);

const visible = useMemo(() => {
const dir = sortDir === 'asc' ? 1 : -1;
const stageOrder = ['notdrawn', 'inprocess', 'review', 'submitted', 'funded', 'closed', 'other'];
return base2.filter(r => tabMatches(tab, r)).sort((a, b) => {
let c = 0;
switch (sortKey) {
case 'date': c = a.date.localeCompare(b.date); break;
case 'sub': c = a.sub.localeCompare(b.sub); break;
case 'job': c = a.job.localeCompare(b.job); break;
case 'amount': c = (a.amount ?? 0) - (b.amount ?? 0); break;
case 'check': c = a.checkNum.localeCompare(b.checkNum, undefined, { numeric: true }); break;
case 'stage': c = stageOrder.indexOf(a.stage) - stageOrder.indexOf(b.stage); break;
}
return c * dir;
});
}, [base2, tab, sortKey, sortDir]);

useEffect(() => { setLimit(PAGE_SIZE); }, [tab, search, jobFilter, payFilter, sortKey, sortDir]);

const shown = visible.slice(0, limit);
const visibleTotal = visible.reduce((s, r) => s + (r.amount ?? 0), 0);

// KPIs over the filtered set
const kNew = tabStats.new;
const kNotDrawn = tabStats.notdrawn;
const kReview = tabStats.review;
const kSubmitted = tabStats.submitted;
const kAttention = tabStats.attention;
const kNoCheck = tabStats.nocheck;

useEffect(() => {
if (!pendingOpenId) return;
const rec = recordById.get(pendingOpenId);
if (rec) { setPendingOpenId(''); expandRecord(rec); }
}, [pendingOpenId, recordById]);

const canDelete = !!table && table.hasPermissionToDeleteRecords();

const deleteLine = async (id: string) => {
const rec = recordById.get(id);
setToDelete(null);
if (!table || !rec) return;
setError('');
setSaving(n => n + 1);
try {
await table.deleteRecordAsync(rec);
} catch (e) {
setError(e instanceof Error ? e.message : 'The line could not be deleted.');
} finally {
setSaving(n => n - 1);
}
};

const canCreate = !!table && table.hasPermissionToCreateRecords();

const addInvoice = async () => {
if (!table) return;
setError('');
setSaving(n => n + 1);
try {
const d = new Date();
const today = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const id = await table.createRecordAsync({ [CR_DATE]: today } as never);
setTab('new');
setPendingOpenId(id);
} catch (e) {
setError(e instanceof Error ? e.message : 'The invoice line could not be created.');
} finally {
setSaving(n => n - 1);
}
};

const save = async (id: string, fields: Record<string, unknown>, fallbackFields?: Record<string, unknown>) => {
const rec = recordById.get(id);
if (!table || !rec) { setError('That line is no longer available. Refresh the page and try again.'); return; }
setError('');
setSaving(n => n + 1);
try {
try {
await table.updateRecordAsync(rec, fields as never);
} catch (first) {
if (!fallbackFields) throw first;
await table.updateRecordAsync(rec, fallbackFields as never);
}
} catch (e) {
setError(e instanceof Error && e.message ? e.message : 'That change could not be saved.');
} finally {
setSaving(n => n - 1);
}
};

const setSort = (k: SortKey) => {
if (k === sortKey) setSortDir(d => (d === 'asc' ? 'desc' : 'asc'));
else { setSortKey(k); setSortDir(k === 'date' || k === 'amount' ? 'desc' : 'asc'); }
};
const sortHead = (k: SortKey, label: string, align: 'left' | 'right' = 'left') => (
<th key={k} onClick={() => setSort(k)} style={{ ...TH, textAlign: align, cursor: 'pointer', userSelect: 'none', color: sortKey === k ? INK : MUTED }}>
{label}{sortKey === k ? (sortDir === 'asc' ? ' ▲' : ' ▼') : ''}
</th>
);

const selectStyle: React.CSSProperties = {
padding: '7px 12px', fontSize: 14, fontFamily: BODY_FONT, border: `1.5px solid ${RULE_STRONG}`, borderRadius: 8, background: '#fff', color: INK,
};
const padX = isMobile ? 12 : 40;
const loading = !records;

return (
<div style={{ background: '#fff', minHeight: '100%', fontFamily: BODY_FONT, color: INK, display: 'flex', flexDirection: 'column' }}>

{/* HERO */}
<div style={{ padding: isMobile ? '16px 12px 0' : `32px ${padX}px 0` }}>
<div style={{ display: 'flex', alignItems: 'center', gap: isMobile ? 14 : 28, flexWrap: 'wrap', paddingBottom: isMobile ? 16 : 24 }}>
<LuxMark size={isMobile ? 52 : 72} />
<div style={{ flex: '1 1 300px', minWidth: 0 }}>
<div style={{ ...EYEBROW, fontSize: isMobile ? 11 : 13, letterSpacing: isMobile ? '0.14em' : '0.24em', marginBottom: 6 }}>Check Register{BRAND_NAME ? ` · ${BRAND_NAME}` : ''}</div>
<div style={{ fontFamily: HEAD_FONT, fontWeight: 600, fontSize: isMobile ? 26 : 38, lineHeight: 1.1, letterSpacing: '-0.02em', overflowWrap: 'anywhere' }}>
{jobFilter || 'All Projects'}
</div>
</div>
<div style={{ display: 'flex', gap: 24, alignItems: 'center', flexWrap: 'wrap' }}>
<div>
<div style={{ ...EYEBROW, marginBottom: 6 }}>Showing</div>
<div style={{ fontFamily: HEAD_FONT, fontWeight: 500, fontSize: 22 }}>{visible.length} lines</div>
</div>
<div>
<div style={{ ...EYEBROW, marginBottom: 6 }}>Total</div>
<div style={{ fontFamily: HEAD_FONT, fontWeight: 500, fontSize: 22 }}>{fmtCents(visibleTotal)}</div>
</div>
</div>
</div>
<div style={{ height: 4, background: INK }} />
</div>

<div style={{ padding: isMobile ? '16px 12px 0' : `24px ${padX}px 0` }}>
{/* KPIs */}
<div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginBottom: 20 }}>
<KpiCard label="New checks" value={fmt(kNew.total)} note={`${kNew.count} lines, no budget line yet`} tone="primary" />
<KpiCard label="Not drawn yet" value={fmt(kNotDrawn.total)} note={`${kNotDrawn.count} lines`} tone="primary" />
<KpiCard label="Needs approval" value={fmt(kReview.total)} note={`${kReview.count} lines`} />
<KpiCard label="Submitted" value={fmt(kSubmitted.total)} note={`${kSubmitted.count} lines awaiting funding`} />
<KpiCard label="Needs attention" value={String(kAttention.count)} note="missing receipt or lien release" tone={kAttention.count ? 'warn' : 'good'} />
<KpiCard label="No check # yet" value={String(kNoCheck.count)} note={fmt(kNoCheck.total)} tone={kNoCheck.count ? 'warn' : 'good'} />
</div>

{/* STATUS TABS */}
<div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 14 }}>
{TABS.map(t => (
<Pill key={t.key} active={tab === t.key} onClick={() => setTab(t.key)} count={tabStats[t.key].count} accent={t.key === 'new' || t.key === 'notdrawn' ? ORANGE : undefined}>{t.label}</Pill>
))}
</div>

{/* FILTERS */}
<div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', alignItems: 'center', padding: '12px 14px', background: PANEL, borderBottom: `1px solid ${RULE}` }}>
<input
type="search"
value={search}
onChange={e => setSearch(e.target.value)}
placeholder="Search vendor, invoice, check #, description…"
style={{ ...selectStyle, flex: '1 1 260px', minWidth: 200 }}
/>
<div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
<span style={EYEBROW}>Project</span>
<select value={jobFilter} onChange={e => setJobFilter(e.target.value)} style={selectStyle}>
<option value="">All projects</option>
{jobOptions.map(j => <option key={j} value={j}>{j}</option>)}
</select>
</div>
<div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
<span style={EYEBROW}>Payment to</span>
<select value={payFilter} onChange={e => setPayFilter(e.target.value)} style={selectStyle}>
<option value="">All</option>
{payChoices.map(p => <option key={p} value={p}>{p}</option>)}
</select>
</div>
<button
type="button"
disabled={!canCreate || saving > 0}
onClick={addInvoice}
title={canCreate ? 'Add a blank line, then drop the invoice into its detail page' : 'You do not have permission to add records'}
style={{
padding: '8px 16px', borderRadius: 8, fontSize: 12, fontWeight: 700, fontFamily: BODY_FONT, background: ORANGE, color: INK,
border: `1.5px solid ${ORANGE}`, cursor: canCreate && saving === 0 ? 'pointer' : 'default', letterSpacing: '0.16em', textTransform: 'uppercase',
whiteSpace: 'nowrap', opacity: canCreate ? 1 : 0.5,
}}
>
+ Add invoice
</button>
<div style={{ marginLeft: 'auto', fontSize: 13, color: error ? ATTN : MUTED, fontWeight: 600 }}>
{saving > 0 ? 'Saving…' : canEdit ? 'Click any underlined cell to edit' : 'View only'}
</div>
</div>
</div>

{error && (
<div style={{ margin: isMobile ? '12px 12px 0' : `12px ${padX}px 0`, padding: '10px 14px', background: PANEL, borderLeft: `4px solid ${ATTN}`, color: ATTN, fontWeight: 600, fontSize: 14, display: 'flex', gap: 12, alignItems: 'center' }}>
<span style={{ flex: 1 }}>Not saved: {error}</span>
<button type="button" onClick={() => setError('')} style={{ border: 'none', background: 'transparent', color: ATTN, fontSize: 18, cursor: 'pointer' }}>×</button>
</div>
)}
{/* TABLE */}
<div style={{ flex: 1, padding: isMobile ? '0 12px 24px' : `0 ${padX}px 32px` }}>
{loading ? (
<div style={{ padding: '48px 0', color: MUTED, fontSize: 17 }}>Loading check register…</div>
) : visible.length === 0 ? (
<div style={{ padding: '48px 0', color: MUTED, fontSize: 17 }}>No lines match these filters.</div>
) : (
<>
<div style={{ overflowX: 'auto' }}>
<table style={{ width: '100%', minWidth: 1180, borderCollapse: 'collapse', tableLayout: 'auto' }}>
<thead>
<tr>
{sortHead('date', 'Date')}
{sortHead('sub', 'Vendor')}
{sortHead('job', 'Project')}
<th style={TH}>Budget line</th>
<th style={TH}>Invoice #</th>
<th style={TH}>Description</th>
<th style={TH}>Payment to</th>
{sortHead('check', 'Check #')}
{sortHead('amount', 'Amount', 'right')}
<th style={TH}>Draw</th>
{sortHead('stage', 'Status')}
<th style={TH}>Files</th>
<th style={TH} />
</tr>
</thead>
<tbody>
{shown.map(r => (
<tr key={r.id}>
<td style={{ ...TD, minWidth: 130 }}>
<EditCell type="date" value={r.date} disabled={!canEdit} onCommit={v => save(r.id, { [CR_DATE]: v || null })} />
</td>
<td style={{ ...TD, fontWeight: 600, minWidth: 150 }}>
<VendorCell
label={r.sub}
vendorId={r.subId}
disabled={!canEdit}
onCommit={id => save(r.id, { [CR_SUB_LINK]: id ? [{ id }] : [] }, id ? undefined : { [CR_SUB_LINK]: null })}
/>
</td>
<td style={{ ...TD, minWidth: 130 }}>{r.job}</td>
<td style={{ ...TD, minWidth: 200 }}>
<BudgetCell
label={r.budget}
budgetId={r.budgetId}
job={r.job}
disabled={!canEdit}
onCommit={id => save(r.id, { [CR_BUDGET]: id ? [{ id }] : [] }, id ? undefined : { [CR_BUDGET]: null })}
/>
</td>
<td style={{ ...TD, minWidth: 90, color: MUTED }}>{r.invoice || '—'}</td>
<td style={{ ...TD, minWidth: 180 }}>
<EditCell value={r.desc} disabled={!canEdit} placeholder="Add description" onCommit={v => save(r.id, { [CR_DESC]: v })} />
</td>
<td style={{ ...TD, minWidth: 130 }}>
<SelectCell value={r.payTo} options={payChoices} disabled={!canEdit} onCommit={v => save(r.id, { [CR_PAY_TO]: v ? { name: v } : null })} />
</td>
<td style={{ ...TD, minWidth: 100 }}>
<EditCell value={r.checkNum} disabled={!canEdit} placeholder="—" onCommit={v => save(r.id, { [CR_CHECK_N]: v })} />
</td>
<td style={{ ...TD, minWidth: 120, textAlign: 'right' }}>
<EditCell
type="number"
align="right"
value={r.amount == null ? '' : String(r.amount)}
disabled={!canEdit}
onCommit={v => {
const n = v.trim() === '' ? null : parseFloat(v);
if (n != null && Number.isNaN(n)) { setError('Amount must be a number.'); return; }
save(r.id, { [CR_AMOUNT]: n });
}}
/>
</td>
<td style={{ ...TD, minWidth: 130 }}>
<SelectCell value={r.drawLabel} options={drawChoices} disabled={!canEdit} onCommit={v => save(r.id, { [CR_DRAW_NUM]: v ? { name: v } : null })} />
</td>
<td style={TD}>
<Chip color={STAGE_COLOR[r.stage]} solid={r.stage === 'review' || r.stage === 'funded' || r.stage === 'submitted'}>{STAGE_LABEL[r.stage]}</Chip>
</td>
<td style={{ ...TD, whiteSpace: 'nowrap' }}>
{r.receipts.length > 0 ? (
<div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, verticalAlign: 'middle' }}>
<button
type="button"
title={`View ${r.receipts[0].filename}`}
aria-label="View receipt / invoice"
onClick={() => setZoom({ files: r.receipts, index: 0 })}
style={{ width: 34, height: 34, padding: 0, border: `1.5px solid ${INK}`, borderRadius: 8, background: '#fff', color: INK, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}
>
<ReceiptIcon />
</button>
{r.receipts.length > 1 && <span style={{ fontSize: 12, color: MUTED, fontWeight: 600 }}>+{r.receipts.length - 1}</span>}
</div>
) : r.missReceipt ? (
<Chip color={ATTN}>No receipt</Chip>
) : (
<span style={{ color: MUTED }}>—</span>
)}
{r.missLien && <span style={{ marginLeft: 6 }}><Chip color={ATTN}>No lien rel.</Chip></span>}
</td>
<td style={TD}>
<button
type="button"
onClick={() => { const rec = recordById.get(r.id); if (rec) expandRecord(rec); }}
style={{
padding: '5px 12px', borderRadius: 8, fontSize: 11, fontWeight: 700, fontFamily: BODY_FONT, background: '#fff', color: INK,
border: `1.5px solid ${INK}`, cursor: 'pointer', letterSpacing: '0.16em', textTransform: 'uppercase', whiteSpace: 'nowrap',
}}
>
Open
</button>
<button
type="button"
disabled={!canDelete}
onClick={() => setToDelete(r)}
title={canDelete ? 'Delete this line' : 'You do not have permission to delete records'}
aria-label="Delete line"
style={{
marginLeft: 8, width: 34, height: 34, padding: 0, borderRadius: 8, background: '#fff', color: ATTN,
border: `1.5px solid ${ATTN}`, cursor: canDelete ? 'pointer' : 'default', opacity: canDelete ? 1 : 0.4,
display: 'inline-flex', alignItems: 'center', justifyContent: 'center', verticalAlign: 'middle',
}}
>
<TrashIcon />
</button>
</td>
</tr>
))}
</tbody>
<tfoot>
<tr>
<td colSpan={8} style={{ ...TD, fontWeight: 700, borderTop: `3px solid ${INK}`, borderBottom: 'none' }}>
Total · {visible.length} lines
</td>
<td style={{ ...TD, fontWeight: 700, textAlign: 'right', borderTop: `3px solid ${INK}`, borderBottom: 'none' }}>{fmtCents(visibleTotal)}</td>
<td colSpan={4} style={{ ...TD, borderTop: `3px solid ${INK}`, borderBottom: 'none' }} />
</tr>
</tfoot>
</table>
</div>
{visible.length > shown.length && (
<div style={{ display: 'flex', justifyContent: 'center', padding: '18px 0' }}>
<button
type="button"
onClick={() => setLimit(l => l + PAGE_SIZE)}
style={{ padding: '9px 20px', borderRadius: 8, fontSize: 12, fontWeight: 700, fontFamily: BODY_FONT, background: INK, color: '#fff', border: `1.5px solid ${INK}`, cursor: 'pointer', letterSpacing: '0.18em', textTransform: 'uppercase' }}
>
Show more ({visible.length - shown.length} remaining)
</button>
</div>
)}
</>
)}
</div>
{zoom && <InvoiceLightbox files={zoom.files} startIndex={zoom.index} onClose={() => setZoom(null)} />}
{toDelete && (
<ConfirmDelete
label={[toDelete.sub, toDelete.invoice, toDelete.amount != null ? fmtCents(toDelete.amount) : ''].filter(Boolean).join(' · ') || 'Blank line'}
onConfirm={() => deleteLine(toDelete.id)}
onClose={() => setToDelete(null)}
/>
)}
</div>
);
}

initializeBlock({ interface: () => <CheckRegister /> });
