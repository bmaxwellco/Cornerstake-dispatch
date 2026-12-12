import { useSyncExternalStore as useSyncExternalStoreMB } from 'react';
import React, { useState, useMemo } from 'react';
import {
initializeBlock,
useBase,
useRecords,
} from '@airtable/blocks/interface/ui';

// ── Table IDs ─────────────────────────────────────────────────────────
const JOB_TABLE_ID = 'tblvUqxhBS6JYmRU1';
const EST_TABLE_ID = 'tblhBvgVQhQ1gLHLi';

// ── Job Name fields ───────────────────────────────────────────────────
const JOB_NAME = 'fldreXXwWHylHOUEA';
const JOB_STATUS = 'fldQJB69iG4WhALOC';

// ── Estimate fields ───────────────────────────────────────────────────
const EST_JOB_LINK = 'fldWGhtO8bjUH3X0d';
const EST_LINE_ITEM = 'fldIgxEeW9Q35zhFd'; // "Description"
const EST_BID_TYPE = 'fld2N9l0iwOV9Hfe1'; // Fixed Bid Type
const EST_UNIT_PRICE = 'fldA9swhxmm0788cR';
const EST_QTY = 'fld9RL22KpoS0Kg83';
const EST_TOTAL = 'fldF4XIWGPsBKqk0n'; // Estimate Budget (formula)
const EST_UNIT_TYPE = 'fldfS2ClFxuY12gsn';
const EST_CATEGORY = 'fld9BWx4dBSGf8G3e'; // Construction Catagory
const EST_NOTES = 'fldQPAVooNAzypvZe'; // Notes
const EST_SORT = 'fldcl2oXXfBcJFgFO'; // Sort Order (set by dragging)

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

const EYEBROW: React.CSSProperties = {
fontSize: 12, fontWeight: 600, letterSpacing: '0.22em', textTransform: 'uppercase', color: MUTED,
};

const COLS = 'minmax(220px, 2.6fr) minmax(130px, 1.1fr) minmax(110px, 1fr) minmax(80px, 0.7fr) minmax(130px, 1.1fr) minmax(100px, 0.9fr) minmax(200px, 1.8fr) 64px';
const PAGE_X = 40;

const FONT_CSS = `
@import url('https://fonts.googleapis.com/css2?family=Inter+Tight:wght@400;500;600;700&display=swap');
@media print {
body { background: white !important; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
* { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
.no-print { display: none !important; }
.se-root { zoom: 0.78; }
.se-grid { grid-template-columns: minmax(200px, 2.6fr) minmax(110px, 1.1fr) minmax(90px, 1fr) minmax(60px, 0.6fr) minmax(110px, 1.1fr) minmax(80px, 0.9fr) minmax(140px, 1.8fr) !important; position: static !important; }
.se-grid select, .se-grid input {
appearance: none !important; -webkit-appearance: none !important;
border: none !important; background: transparent !important;
color: #14171A !important; opacity: 1 !important; -webkit-text-fill-color: #14171A;
}
.se-grid select { padding-left: 0 !important; padding-right: 0 !important; }
.se-group { page-break-inside: avoid; }
.se-row { page-break-inside: avoid; }
}
@page { margin: 0.4in; size: letter landscape; }
`;
function injectStyles() {
if (document.getElementById('sales-est-styles')) return;
const s = document.createElement('style');
s.id = 'sales-est-styles';
s.textContent = FONT_CSS;
document.head.appendChild(s);
}

// ── Helpers ───────────────────────────────────────────────────────────
function fmt(val: number | null | undefined): string {
if (val == null || Number.isNaN(val as number)) return '$0.00';
return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 2 }).format(val as number);
}

function parseNum(val: unknown): number {
if (val == null) return 0;
if (typeof val === 'number') return val;
const n = parseFloat(String(val).replace(/[$,]/g, ''));
return Number.isNaN(n) ? 0 : n;
}

type Choice = { id: string; name: string };

function getChoice(val: unknown): Choice | null {
if (!val || typeof val !== 'object') return null;
const v = val as { id?: string; name?: string };
return v.id ? { id: v.id, name: v.name ?? '' } : null;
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

function Meta({ label, value, color = INK }: { label: string; value: React.ReactNode; color?: string }): React.ReactElement {
return (
<div>
<div style={{ ...EYEBROW, marginBottom: 6 }}>{label}</div>
<div style={{ fontFamily: HEAD_FONT, fontWeight: 500, fontSize: 22, color, whiteSpace: 'nowrap' }}>{value}</div>
</div>
);
}

const CONTROL: React.CSSProperties = {
width: '100%', boxSizing: 'border-box', padding: '7px 8px', fontSize: 15, fontFamily: BODY_FONT,
color: INK, background: '#fff', border: `1px solid ${RULE}`, borderRadius: 6, outline: 'none',
};

// ── Inline editors ────────────────────────────────────────────────────
function SelectCell({
value, choices, disabled, placeholder, onChange, trim = false,
}: {
value: Choice | null;
choices: Choice[];
disabled: boolean;
placeholder: string;
onChange: (choiceId: string | null) => void;
trim?: boolean;
}): React.ReactElement {
const label = (c: Choice) => (trim ? c.name.trim() : c.name);
const options = useMemo(() => {
const list = choices.slice();
if (value && !list.some(c => c.id === value.id)) list.push(value);
return list;
}, [choices, value]);
return (
<select
value={value?.id ?? ''}
disabled={disabled}
onChange={e => onChange(e.target.value || null)}
style={{ ...CONTROL, cursor: disabled ? 'default' : 'pointer', color: value ? INK : MUTED }}
>
<option value="">{placeholder}</option>
{options.map(c => <option key={c.id} value={c.id}>{label(c)}</option>)}
</select>
);
}

function NumCell({
value, disabled, money, integer, onCommit,
}: {
value: number | null;
disabled: boolean;
money?: boolean;
integer?: boolean;
onCommit: (n: number | null) => void;
}): React.ReactElement {
const [draft, setDraft] = useState<string | null>(null);
const shown = draft ?? (value == null ? '' : String(value));

const commit = () => {
if (draft === null) return;
const text = draft.trim().replace(/[$,]/g, '');
setDraft(null);
if (text === '') {
if (value != null) onCommit(null);
return;
}
const n = parseFloat(text);
if (Number.isNaN(n)) return;
const next = integer ? Math.round(n) : n;
if (next !== value) onCommit(next);
};

return (
<div style={{ position: 'relative' }}>
{money && (
<span style={{ position: 'absolute', left: 9, top: '50%', transform: 'translateY(-50%)', color: MUTED, fontSize: 15, pointerEvents: 'none' }}>$</span>
)}
<input
type="text"
inputMode="decimal"
value={shown}
disabled={disabled}
placeholder={money ? '0.00' : '0'}
onChange={e => setDraft(e.target.value)}
onBlur={commit}
onKeyDown={e => { if (e.key === 'Enter') (e.target as HTMLInputElement).blur(); }}
style={{
...CONTROL, textAlign: 'right', fontVariantNumeric: 'tabular-nums',
paddingLeft: money ? 20 : 8,
}}
/>
</div>
);
}

function TextCell({
value, disabled, onCommit,
}: {
value: string;
disabled: boolean;
onCommit: (t: string) => void;
}): React.ReactElement {
const [draft, setDraft] = useState<string | null>(null);
const shown = draft ?? value;
const commit = () => {
if (draft === null) return;
const t = draft;
setDraft(null);
if (t !== value) onCommit(t);
};
return (
<textarea
value={shown}
disabled={disabled}
rows={1}
placeholder="Add note"
onChange={e => setDraft(e.target.value)}
onBlur={commit}
style={{ ...CONTROL, resize: 'vertical', minHeight: 36, lineHeight: 1.35 }}
/>
);
}

// ── Main component ────────────────────────────────────────────────────
function MCell({ label, span, isMobile, children }: { label: string; span?: boolean; isMobile: boolean; children: React.ReactNode }): React.ReactElement {
if (!isMobile) return <>{children}</>;
return (
<div style={{ gridColumn: span ? '1 / -1' : undefined, minWidth: 0 }}>
<div style={{ ...EYEBROW, fontSize: 10, letterSpacing: '0.14em', marginBottom: 3 }}>{label}</div>
{children}
</div>
);
}

function SalesEstimateBuilder() {
const isMobile = useIsMobile();
const PAGE_X = isMobile ? 12 : 40;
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
const jobTable = base.getTableById(JOB_TABLE_ID);
const estTable = base.getTableById(EST_TABLE_ID);

const allJobs = useRecords(jobTable, { fields: [JOB_NAME, JOB_STATUS] });
const allEsts = useRecords(estTable, {
fields: [EST_JOB_LINK, EST_LINE_ITEM, EST_BID_TYPE, EST_UNIT_PRICE, EST_QTY, EST_TOTAL, EST_UNIT_TYPE, EST_CATEGORY, EST_NOTES, EST_SORT],
});

injectStyles();

const [selectedJobId, setSelectedJobId] = useState<string>('');
const [error, setError] = useState<string>('');
const [confirmDeleteId, setConfirmDeleteId] = useState<string>('');
const [busy, setBusy] = useState(false);

// Choice lists straight from the field config
const choicesOf = (fieldId: string): Choice[] => {
const f = estTable.getFieldIfExists(fieldId);
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const cfg = f?.config as any;
const list = cfg?.options?.choices as Array<{ id: string; name: string }> | undefined;
return (list ?? []).map(c => ({ id: c.id, name: c.name }));
};
const lineItemChoices = useMemo(
() => choicesOf(EST_LINE_ITEM).sort((a, b) => a.name.trim().localeCompare(b.name.trim(), undefined, { sensitivity: 'base' })),
// eslint-disable-next-line react-hooks/exhaustive-deps
[estTable],
);
const bidTypeChoices = useMemo(() => choicesOf(EST_BID_TYPE), [estTable]); // eslint-disable-line react-hooks/exhaustive-deps
const unitTypeChoices = useMemo(
() => choicesOf(EST_UNIT_TYPE).filter(c => !c.name.trim().startsWith('$')),
[estTable], // eslint-disable-line react-hooks/exhaustive-deps
);
const categoryChoices = useMemo(() => choicesOf(EST_CATEGORY), [estTable]); // eslint-disable-line react-hooks/exhaustive-deps

// Jobs in Estimating, Planning, Bidding, or Under Construction
const jobs = useMemo(() => {
const list: { id: string; name: string; status: string }[] = [];
allJobs.forEach(j => {
const status = getChoice(j.getCellValue(JOB_STATUS))?.name ?? '';
if (status === 'Estimating' || status === 'Planning' || status === 'Bidding' || status === 'Under Construction') {
const name = j.getCellValueAsString(JOB_NAME);
if (name) list.push({ id: j.id, name, status });
}
});
return list.sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }));
}, [allJobs]);

const selectedJob = jobs.find(j => j.id === selectedJobId) ?? null;

// Estimates for selected job
const jobEsts = useMemo(() => {
if (!selectedJobId) return [];
return allEsts.filter(r => {
const links = r.getCellValue(EST_JOB_LINK) as Array<{ id: string }> | null;
return !!links && links.some(l => l.id === selectedJobId);
});
}, [allEsts, selectedJobId]);

// Group by construction category. Order comes from the dragged Sort Order;
// anything not yet ordered falls back to the category field's own choice order.
const sortOf = (r: { getCellValue: (f: string) => unknown }) => {
const v = r.getCellValue(EST_SORT);
return typeof v === 'number' ? v : Number.POSITIVE_INFINITY;
};
const groups = useMemo(() => {
const byName: Record<string, typeof jobEsts> = {};
jobEsts.forEach(r => {
const cat = getChoice(r.getCellValue(EST_CATEGORY))?.name ?? '';
if (!byName[cat]) byName[cat] = [];
byName[cat].push(r);
});
const ordered: { name: string; id: string | null; rows: typeof jobEsts; min: number; idx: number }[] = [];
categoryChoices.forEach((c, idx) => {
if (byName[c.name]) {
const rows = [...byName[c.name]].sort((a, b) => sortOf(a) - sortOf(b));
ordered.push({ name: c.name, id: c.id, rows, min: Math.min(...rows.map(sortOf)), idx });
}
});
if (byName['']) {
const rows = [...byName['']].sort((a, b) => sortOf(a) - sortOf(b));
ordered.push({ name: 'Uncategorized', id: null, rows, min: Math.min(...rows.map(sortOf)), idx: 9999 });
}
return ordered.sort((a, b) => (a.min === b.min ? a.idx - b.idx : a.min < b.min ? -1 : 1));
}, [jobEsts, categoryChoices]); // eslint-disable-line react-hooks/exhaustive-deps

const usedCategoryIds = new Set(groups.map(g => g.id).filter(Boolean) as string[]);
const availableCategories = categoryChoices.filter(c => !usedCategoryIds.has(c.id));

const grandTotal = useMemo(
() => jobEsts.reduce((sum, r) => sum + parseNum(r.getCellValue(EST_TOTAL)), 0),
[jobEsts],
);

const canUpdate = estTable.hasPermissionToUpdateRecords();
const canCreate = estTable.hasPermissionToCreateRecords();
const canDelete = estTable.hasPermissionToDeleteRecords();

// ── Writes ──────────────────────────────────────────────────────────
const run = async (fn: () => Promise<unknown>) => {
setError('');
setBusy(true);
try {
await fn();
} catch (e) {
setError(e instanceof Error ? e.message : 'Something went wrong saving that change.');
} finally {
setBusy(false);
}
};

const updateField = (recordId: string, fieldId: string, value: unknown) =>
run(() => estTable.updateRecordAsync(recordId, { [fieldId]: value } as never));

const selectValue = (choiceId: string | null) => (choiceId ? { id: choiceId } : null);

const addLine = (categoryId: string | null) => {
if (!selectedJobId) return;
const fields: Record<string, unknown> = { [EST_JOB_LINK]: [{ id: selectedJobId }] };
if (categoryId) fields[EST_CATEGORY] = { id: categoryId };
return run(() => estTable.createRecordAsync(fields as never));
};

const deleteLine = (recordId: string) => {
setConfirmDeleteId('');
return run(() => estTable.deleteRecordAsync(recordId));
};

// ── Drag to reorder ─────────────────────────────────────────────────
const [drag, setDrag] = useState<{ kind: 'group' | 'row'; id: string; group: string } | null>(null);
const [overKey, setOverKey] = useState<string>('');

const saveOrder = (orderedGroups: { rows: { id: string }[] }[]) => {
const updates: { id: string; fields: Record<string, unknown> }[] = [];
let n = 1;
orderedGroups.forEach(g => g.rows.forEach(r => { updates.push({ id: r.id, fields: { [EST_SORT]: n++ } }); }));
return run(async () => {
for (let i = 0; i < updates.length; i += 50) {
await estTable.updateRecordsAsync(updates.slice(i, i + 50) as never);
}
});
};

const moveItem = <T,>(list: T[], from: number, to: number): T[] => {
const copy = [...list];
const [item] = copy.splice(from, 1);
copy.splice(to, 0, item);
return copy;
};

const dropGroup = (targetName: string) => {
if (!drag || drag.kind !== 'group' || drag.group === targetName) return;
const from = groups.findIndex(g => g.name === drag.group);
const to = groups.findIndex(g => g.name === targetName);
if (from < 0 || to < 0) return;
saveOrder(moveItem(groups, from, to));
};

const dropRow = (groupName: string, targetRowId: string) => {
if (!drag || drag.kind !== 'row' || drag.group !== groupName || drag.id === targetRowId) return;
const g = groups.find(x => x.name === groupName);
if (!g) return;
const from = g.rows.findIndex(r => r.id === drag.id);
const to = g.rows.findIndex(r => r.id === targetRowId);
if (from < 0 || to < 0) return;
const newGroups = groups.map(x => (x.name === groupName ? { ...x, rows: moveItem(x.rows, from, to) } : x));
saveOrder(newGroups);
};

const endDrag = () => { setDrag(null); setOverKey(''); };
const canDrag = canUpdate && !busy;
const gripStyle: React.CSSProperties = {
cursor: canDrag ? 'grab' : 'default', color: MUTED, fontSize: 18, lineHeight: 1, padding: '4px 6px',
userSelect: 'none', display: 'inline-block',
};

// ── Render ──────────────────────────────────────────────────────────
const th: React.CSSProperties = {
...EYEBROW, fontSize: 11, fontWeight: 700, letterSpacing: '0.18em', padding: '10px 6px',
};

return (
<div className="se-root" style={{ background: '#fff', minHeight: '100%', fontFamily: BODY_FONT, color: INK, display: 'flex', flexDirection: 'column' }}>

{/* Header */}
<div style={{ padding: `32px ${PAGE_X}px 0` }}>
<div style={{ display: 'flex', alignItems: 'center', gap: isMobile ? 14 : 24, flexWrap: 'wrap', paddingBottom: isMobile ? 16 : 22 }}>
<LuxMark size={isMobile ? 48 : 64} />
<div style={{ flex: isMobile ? '1 1 0' : '1 1 300px', minWidth: 0 }}>
<div style={{ ...EYEBROW, fontSize: isMobile ? 11 : 13, letterSpacing: isMobile ? '0.14em' : '0.24em', marginBottom: 4 }}>
{selectedJob ? `${selectedJob.name} · ${selectedJob.status}` : (BRAND_NAME ? `Sales team · ${BRAND_NAME}` : 'Sales team')}
</div>
<div style={{ fontFamily: HEAD_FONT, fontWeight: 600, fontSize: isMobile ? 26 : 38, lineHeight: 1.1, letterSpacing: '-0.02em' }}>
Estimate Builder
</div>
</div>
{selectedJob && (
<div style={{ display: 'flex', gap: isMobile ? 20 : 36, alignItems: 'center', flexWrap: 'wrap' }}>
<Meta label="Line Items" value={jobEsts.length} />
<Meta label="Total Estimate" value={fmt(grandTotal)} color={ATTN} />
</div>
)}
</div>
<div style={{ height: 4, background: INK }} />
</div>

{/* Job selector toolbar */}
<div className="no-print" style={{
padding: `16px ${PAGE_X}px`, display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap',
background: PANEL, borderBottom: `1px solid ${RULE}`,
}}>
<label style={EYEBROW}>Select job</label>
<select
value={selectedJobId}
onChange={e => { setSelectedJobId(e.target.value); setError(''); setConfirmDeleteId(''); }}
style={{
minWidth: isMobile ? 0 : 300, width: isMobile ? '100%' : undefined, padding: '9px 14px', borderRadius: 8, fontSize: 16, fontFamily: BODY_FONT,
background: '#fff', color: INK, border: `1.5px solid ${INK}`, cursor: 'pointer', outline: 'none',
}}
>
<option value="">Choose a job in Estimating, Planning, Bidding, or Under Construction</option>
{['Estimating', 'Planning', 'Bidding', 'Under Construction'].map(st => {
const group = jobs.filter(j => j.status === st);
if (group.length === 0) return null;
return (
<optgroup key={st} label={st}>
{group.map(j => <option key={j.id} value={j.id}>{j.name} · {j.status}</option>)}
</optgroup>
);
})}
</select>
<div style={{ flex: 1, display: isMobile ? 'none' : undefined }} />
{busy && <span style={{ color: MUTED, fontSize: 14 }}>Saving…</span>}
<button
onClick={() => window.print()}
disabled={!selectedJob}
style={{
padding: '10px 18px', borderRadius: 8, fontSize: 13, fontWeight: 700, fontFamily: BODY_FONT,
background: selectedJob ? INK : RULE, color: selectedJob ? '#fff' : MUTED,
border: `1.5px solid ${selectedJob ? INK : RULE}`, cursor: selectedJob ? 'pointer' : 'default',
letterSpacing: '0.18em', textTransform: 'uppercase',
}}
>
Print / Save as PDF
</button>
</div>

{error && (
<div className="no-print" style={{ margin: `16px ${PAGE_X}px 0`, padding: '10px 14px', background: '#FDECEA', border: '1px solid #E5A29B', color: '#8A1F11', fontSize: 15, borderRadius: 6 }}>
{error}
</div>
)}

<div style={{ flex: 1, padding: `8px ${PAGE_X}px 40px` }}>
{!selectedJob ? (
<div style={{ padding: '70px 0', display: 'flex', flexDirection: 'column', gap: 10 }}>
<div style={EYEBROW}>No job selected</div>
<div style={{ fontFamily: HEAD_FONT, fontSize: 28, fontWeight: 600 }}>Select a job to build its estimate</div>
<div style={{ fontSize: 16, color: MUTED }}>
{jobs.length === 0
? 'No jobs are currently in Estimating, Planning, Bidding, or Under Construction.'
: 'Only jobs in Estimating, Planning, Bidding, or Under Construction are listed above.'}
</div>
</div>
) : (
<div>
{/* Column headings */}
<div className="se-grid" style={{
display: isMobile ? 'none' : 'grid', gridTemplateColumns: COLS, gap: 8, alignItems: 'end',
borderBottom: `1.5px solid ${RULE_STRONG}`, position: 'sticky', top: 0, background: '#fff', zIndex: 2,
}}>
<div style={th}>Estimate Line Item</div>
<div style={th}>Fixed Bid Type</div>
<div style={{ ...th, textAlign: 'right' }}>Unit Price</div>
<div style={{ ...th, textAlign: 'right' }}>Quantity</div>
<div style={{ ...th, textAlign: 'right' }}>Estimated Budget</div>
<div style={th}>Unit Type</div>
<div style={th}>Notes</div>
<div className="no-print" />
</div>

{groups.length === 0 && (
<div style={{ padding: '28px 0', color: MUTED, fontSize: 16, borderBottom: `1px solid ${RULE}` }}>
No estimate lines yet for this job. Add a category below to start.
</div>
)}

{groups.map(g => {
const subtotal = g.rows.reduce((s, r) => s + parseNum(r.getCellValue(EST_TOTAL)), 0);
return (
<div
key={g.name}
className="se-group"
onDragOver={e => { if (drag?.kind === 'group') { e.preventDefault(); setOverKey('g:' + g.name); } }}
onDrop={e => { if (drag?.kind === 'group') { e.preventDefault(); dropGroup(g.name); endDrag(); } }}
style={{
marginTop: 22,
opacity: drag?.kind === 'group' && drag.group === g.name ? 0.4 : 1,
outline: drag?.kind === 'group' && overKey === 'g:' + g.name && drag.group !== g.name ? `2px dashed ${ORANGE}` : 'none',
}}
>
{/* Category header */}
<div style={{
display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 16,
padding: '10px 6px', background: PANEL, borderLeft: `6px solid ${ORANGE}`,
}}>
<div style={{ fontFamily: HEAD_FONT, fontWeight: 500, fontSize: 19 }}>
{canUpdate && (
<span
className="no-print"
draggable={canDrag}
title="Drag to reorder this category"
onDragStart={e => {
setDrag({ kind: 'group', id: g.name, group: g.name });
e.dataTransfer.effectAllowed = 'move';
e.dataTransfer.setData('text/plain', g.name);
const el = (e.currentTarget as HTMLElement).closest('.se-group');
if (el) e.dataTransfer.setDragImage(el as HTMLElement, 10, 10);
}}
onDragEnd={endDrag}
style={{ ...gripStyle, marginRight: 6 }}
>⋮⋮</span>
)}
{g.name}
<span style={{ marginLeft: 12, fontFamily: BODY_FONT, fontSize: 14, color: MUTED, fontWeight: 400 }}>
{g.rows.length} {g.rows.length === 1 ? 'item' : 'items'}
</span>
</div>
<div style={{ fontFamily: HEAD_FONT, fontWeight: 600, fontSize: 18, fontVariantNumeric: 'tabular-nums' }}>{fmt(subtotal)}</div>
</div>

{g.rows.map(r => {
const price = r.getCellValue(EST_UNIT_PRICE);
const qty = r.getCellValue(EST_QTY);
const lineEditable = canUpdate && !busy;
return (
<div key={r.id} className="se-grid se-row"
onDragOver={e => { if (drag?.kind === 'row' && drag.group === g.name) { e.preventDefault(); e.stopPropagation(); setOverKey('r:' + r.id); } }}
onDrop={e => { if (drag?.kind === 'row' && drag.group === g.name) { e.preventDefault(); e.stopPropagation(); dropRow(g.name, r.id); endDrag(); } }}
style={{
opacity: drag?.kind === 'row' && drag.id === r.id ? 0.4 : 1,
boxShadow: drag?.kind === 'row' && drag.group === g.name && overKey === 'r:' + r.id && drag.id !== r.id ? `inset 0 3px 0 ${ORANGE}` : 'none',
display: 'grid', gridTemplateColumns: isMobile ? 'repeat(2, minmax(0, 1fr))' : COLS, gap: isMobile ? 10 : 8, alignItems: isMobile ? 'start' : 'center',
padding: isMobile ? '14px 0' : '8px 0', borderBottom: `1px solid ${RULE}`,
}}>
<MCell label="Line item" span isMobile={isMobile}>
<SelectCell
value={getChoice(r.getCellValue(EST_LINE_ITEM))}
choices={lineItemChoices}
disabled={!lineEditable}
placeholder="Choose line item"
trim
onChange={id => updateField(r.id, EST_LINE_ITEM, selectValue(id))}
/>
</MCell>
<MCell label="Bid type" isMobile={isMobile}>
<SelectCell
value={getChoice(r.getCellValue(EST_BID_TYPE))}
choices={bidTypeChoices}
disabled={!lineEditable}
placeholder="Bid type"
onChange={id => updateField(r.id, EST_BID_TYPE, selectValue(id))}
/>
</MCell>
<MCell label="Unit price" isMobile={isMobile}>
<NumCell
value={typeof price === 'number' ? price : null}
disabled={!lineEditable}
money
onCommit={n => updateField(r.id, EST_UNIT_PRICE, n)}
/>
</MCell>
<MCell label="Quantity" isMobile={isMobile}>
<NumCell
value={typeof qty === 'number' ? qty : null}
disabled={!lineEditable}
integer
onCommit={n => updateField(r.id, EST_QTY, n)}
/>
</MCell>
<MCell label="Estimated budget" isMobile={isMobile}>
<div style={{ textAlign: 'right', fontWeight: 700, fontSize: 16, padding: '0 6px', fontVariantNumeric: 'tabular-nums' }}>
{fmt(parseNum(r.getCellValue(EST_TOTAL)))}
</div>
</MCell>
<MCell label="Unit type" isMobile={isMobile}>
<SelectCell
value={getChoice(r.getCellValue(EST_UNIT_TYPE))}
choices={unitTypeChoices}
disabled={!lineEditable}
placeholder="Unit"
trim
onChange={id => updateField(r.id, EST_UNIT_TYPE, selectValue(id))}
/>
</MCell>
<MCell label="Notes" span isMobile={isMobile}>
<TextCell
value={r.getCellValueAsString(EST_NOTES)}
disabled={!lineEditable}
onCommit={t => updateField(r.id, EST_NOTES, t === '' ? null : t)}
/>
</MCell>
<div className="no-print" style={{ textAlign: isMobile ? 'right' : 'center', gridColumn: isMobile ? '1 / -1' : undefined, whiteSpace: 'nowrap' }}>
{canUpdate && (
<span
draggable={canDrag}
title="Drag to reorder this line"
onDragStart={e => {
setDrag({ kind: 'row', id: r.id, group: g.name });
e.dataTransfer.effectAllowed = 'move';
e.dataTransfer.setData('text/plain', r.id);
const el = (e.currentTarget as HTMLElement).closest('.se-row');
if (el) e.dataTransfer.setDragImage(el as HTMLElement, 10, 10);
}}
onDragEnd={endDrag}
style={gripStyle}
>⋮⋮</span>
)}
{canDelete && (
confirmDeleteId === r.id ? (
<button
onClick={() => deleteLine(r.id)}
onBlur={() => setConfirmDeleteId('')}
autoFocus
title="Click again to delete this line"
style={{ padding: isMobile ? '8px 12px' : '4px 6px', fontSize: 11, fontWeight: 700, color: '#fff', background: '#B3261E', border: 'none', borderRadius: 4, cursor: 'pointer' }}
>
Delete?
</button>
) : (
<button
onClick={() => setConfirmDeleteId(r.id)}
disabled={busy}
title="Delete line"
style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: MUTED, fontSize: 18, lineHeight: 1, padding: isMobile ? '8px 12px' : 4 }}
>
×
</button>
)
)}
</div>
</div>
);
})}

{canCreate && (
<button
className="no-print"
onClick={() => addLine(g.id)}
disabled={busy}
style={{
marginTop: 8, padding: '6px 10px', background: 'transparent', border: 'none',
color: ATTN, fontSize: 14, fontWeight: 600, cursor: 'pointer', fontFamily: BODY_FONT,
}}
>
+ Add line item
</button>
)}
</div>
);
})}

{/* Add category */}
{canCreate && availableCategories.length > 0 && (
<div className="no-print" style={{ marginTop: 28, display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
<span style={EYEBROW}>Add category</span>
<select
value=""
disabled={busy}
onChange={e => { if (e.target.value) addLine(e.target.value); }}
style={{ ...CONTROL, width: isMobile ? '100%' : 280, cursor: 'pointer', border: `1.5px solid ${INK}` }}
>
<option value="">Choose a construction category</option>
{availableCategories.map(c => <option key={c.id} value={c.id}>{c.name.trim()}</option>)}
</select>
</div>
)}

{/* Grand total */}
<div style={{
marginTop: 32, borderTop: `3px solid ${INK}`, padding: '16px 6px',
display: 'flex', justifyContent: 'space-between', alignItems: 'center',
}}>
<div style={{ ...EYEBROW, color: INK, fontWeight: 700 }}>Total estimate</div>
<div style={{ fontFamily: HEAD_FONT, fontWeight: 500, fontSize: 26, color: ATTN, fontVariantNumeric: 'tabular-nums' }}>{fmt(grandTotal)}</div>
</div>
</div>
)}
</div>
<div className="no-print" style={{ padding: `14px ${PAGE_X}px`, display: 'flex', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap', fontSize: 13, color: MUTED }}>
<div style={{ fontWeight: 700, letterSpacing: '0.26em', textTransform: 'uppercase', color: INK }}>Cornerstake HQ</div>
<div>{BRAND_NAME ? `Prepared for ${BRAND_NAME} · ` : ''}Internal · Sales</div>
</div>
<div style={{ height: 14, background: ORANGE }} />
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

initializeBlock({ interface: () => <SalesEstimateBuilder /> });

