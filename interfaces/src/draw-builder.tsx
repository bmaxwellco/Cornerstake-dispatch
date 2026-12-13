import { useSyncExternalStore as useSyncExternalStoreMB } from 'react';
import React, { useState, useMemo, useEffect } from 'react';
import {
initializeBlock,
useBase,
useRecords,
CellRenderer,
} from '@airtable/blocks/interface/ui';

// ── Tables ────────────────────────────────────────────────────────────
const CHECK_TABLE_ID = 'tbluzVOV4rKdyiOuZ'; // Check Register
const DRAW_TABLE_ID = 'tblQOVRvIFmycP2Si'; // Draws
const JOB_TABLE_ID = 'tblvUqxhBS6JYmRU1'; // Job Name

// ── Check Register fields ─────────────────────────────────────────────
const C_NAME = 'fldGTxn76S8WHgZW9';
const C_DATE = 'fldOQk1zGX6568DW4';
const C_INVOICE = 'fldTSwA3j5iOovnfl';
const C_AMOUNT = 'fld45ZMQrojbbWUqP'; // Draw Amount
const C_RECEIPT = 'fldLwybPf2OhgV3Xq'; // Reciept/Invoice
const C_LINE = 'fldAn8FAS69tbVFOd'; // Budget Line item
const C_DRAW = 'fldFjpgv2fhtTLQy4'; // Draws Tab
const C_JOB = 'fldj5kb7PzttOPzPm'; // Job Name (from Budget Line item)

// ── Draw fields ───────────────────────────────────────────────────────
const D_NAME = 'fldoUWfDuJDjVgLGg';
const D_NUM = 'fldwZxchpCQJyLQrt'; // Draw #
const D_JOB = 'fld1Shq1fol90YQlT';
const D_STATUS = 'fldW0z4Kgh7MGQsFV';
const D_DATE = 'fldrVyJEn57FXPMy0';

// ── Job fields ────────────────────────────────────────────────────────
const J_NAME = 'fldreXXwWHylHOUEA';

const NEW_DRAW = '__new__';

// ── Look & feel (same as Finish Selections) ───────────────────────────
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
const GREEN = '#2F7D4F';
const HEAD_FONT = "'Inter Tight', Inter, 'Segoe UI', system-ui, sans-serif";
const BODY_FONT = "'Inter Tight', Inter, 'Segoe UI', system-ui, sans-serif";

const EYEBROW: React.CSSProperties = {
fontSize: 12, fontWeight: 600, letterSpacing: '0.22em', textTransform: 'uppercase', color: MUTED,
};
const TH: React.CSSProperties = {
padding: '12px 12px', fontSize: 12, fontWeight: 700, letterSpacing: '0.2em',
textTransform: 'uppercase', color: MUTED, borderBottom: `1.5px solid ${RULE_STRONG}`, whiteSpace: 'nowrap', textAlign: 'left',
};
const TD: React.CSSProperties = {
padding: '10px 12px', borderBottom: `1px solid ${RULE}`, fontSize: 15, color: INK, verticalAlign: 'middle',
};
const INPUT: React.CSSProperties = {
border: `1.5px solid ${RULE_STRONG}`, background: '#fff', padding: '7px 8px', fontSize: 15,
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
function fmtMoney(val: number): string {
return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(val);
}

function num(val: unknown): number {
if (val == null || val === '') return 0;
if (typeof val === 'number') return val;
const n = parseFloat(String(val).replace(/[$,]/g, ''));
return Number.isNaN(n) ? 0 : n;
}

const norm = (s: string) => s.trim();

function jobNameOf(rec: any): string {
let raw: any = null;
try { raw = rec.getCellValue(C_JOB); } catch { raw = null; }
if (Array.isArray(raw) && raw.length > 0) {
const first = raw[0];
if (typeof first === 'string') return norm(first);
const v = first?.value ?? first?.name ?? first;
if (typeof v === 'string') return norm(v);
if (v && typeof v.name === 'string') return norm(v.name);
}
const s = rec.getCellValueAsString(C_JOB) as string;
return s ? norm(s.split(',')[0]) : '';
}

function lineLabels(rec: any, jobName: string): string {
const links = rec.getCellValue(C_LINE) as { id: string; name: string }[] | null;
if (!links || links.length === 0) return '—';
return links.map(l => {
const suffix = ` - ${jobName}`;
return jobName && l.name.trim().endsWith(suffix.trim()) ? l.name.trim().slice(0, -suffix.trim().length).replace(/\s+-$/, '') : l.name;
}).join(', ');
}

function fmtDate(s: string): string {
if (!s) return '—';
const d = new Date(`${s}T12:00:00`);
return Number.isNaN(d.getTime()) ? s : d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

function SummaryCard({ label, value, sub, color }: { label: string; value: string; sub?: string; color: string }): React.ReactElement {
const isMobile = useIsMobile();
return (
<div style={{ flex: isMobile ? '1 1 100%' : '1 1 200px', padding: isMobile ? '12px 14px' : '16px 20px', background: PANEL, borderLeft: `${isMobile ? 4 : 6}px solid ${color}`, boxSizing: 'border-box' }}>
<div style={{ ...EYEBROW, marginBottom: 6 }}>{label}</div>
<div style={{ fontFamily: HEAD_FONT, fontWeight: 500, fontSize: isMobile ? 26 : 34, color: INK, lineHeight: 1.1 }}>{value}</div>
{sub && <div style={{ fontSize: 14, color: MUTED, marginTop: 4 }}>{sub}</div>}
</div>
);
}

type DrawOpt = { id: string; label: string; status: string; num: number; total: number };

// ── Main ──────────────────────────────────────────────────────────────
function DrawBuilder(): React.ReactElement {
const isMobile = useIsMobile();
useEffect(() => { injectFonts(); }, []);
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
const checkTable = base.getTableByIdIfExists(CHECK_TABLE_ID);
const drawTable = base.getTableByIdIfExists(DRAW_TABLE_ID);
const jobTable = base.getTableByIdIfExists(JOB_TABLE_ID);

const checks = useRecords(checkTable, { fields: [C_NAME, C_DATE, C_INVOICE, C_AMOUNT, C_RECEIPT, C_LINE, C_DRAW, C_JOB] });
const draws = useRecords(drawTable, { fields: [D_NAME, D_NUM, D_JOB, D_STATUS, D_DATE] });
const jobs = useRecords(jobTable, { fields: [J_NAME] });

const [jobKey, setJobKey] = useState<string>('');
const [selected, setSelected] = useState<Set<string>>(new Set());
const [targetDraw, setTargetDraw] = useState<string>('');
const [busy, setBusy] = useState(false);
const [msg, setMsg] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);

// Only checks not yet on a draw (the page also filters this, belt and braces)
const openChecks = useMemo(() => (checks ?? []).filter(r => {
const links = r.getCellValue(C_DRAW) as unknown[] | null;
return !links || links.length === 0;
}), [checks]);

const jobGroups = useMemo(() => {
const m = new Map<string, number>();
openChecks.forEach(r => { const k = jobNameOf(r); if (!k) return; m.set(k, (m.get(k) ?? 0) + 1); });
return Array.from(m.entries()).sort((a, b) => (a[0] || '￿').localeCompare(b[0] || '￿'));
}, [openChecks]);

const jobRows = useMemo(() => {
if (jobKey === '') return [] as typeof openChecks;
const key = jobKey === '__none__' ? '' : jobKey;
return openChecks
.filter(r => jobNameOf(r) === key)
.sort((a, b) => ((a.getCellValue(C_DATE) as string) ?? '').localeCompare((b.getCellValue(C_DATE) as string) ?? ''));
}, [openChecks, jobKey]);

const jobRecordId = useMemo(() => {
if (jobKey === '' || jobKey === '__none__') return null;
const j = (jobs ?? []).find(r => norm(r.getCellValueAsString(J_NAME) as string) === jobKey);
return j?.id ?? null;
}, [jobs, jobKey]);

const jobDraws: DrawOpt[] = useMemo(() => {
if (jobKey === '' || jobKey === '__none__') return [];
return (draws ?? [])
.filter(d => {
const links = d.getCellValue(D_JOB) as { id: string; name: string }[] | null;
return links?.some(l => (jobRecordId ? l.id === jobRecordId : norm(l.name) === jobKey));
})
.map(d => {
const status = ((d.getCellValue(D_STATUS) as { name?: string } | null)?.name) ?? '';
const n = parseInt(String(d.getCellValue(D_NUM) ?? ''), 10);
return { id: d.id, label: (d.getCellValueAsString(D_NAME) as string) || `Draw ${d.getCellValueAsString(D_NUM)}`, status, num: Number.isNaN(n) ? 0 : n, total: 0 };
})
.sort((a, b) => b.num - a.num);
}, [draws, jobKey, jobRecordId]);

const choiceDraws = jobDraws;
const nextNum = useMemo(() => jobDraws.reduce((mx, d) => Math.max(mx, d.num), 0) + 1, [jobDraws]);

// reset when the job changes
useEffect(() => { setSelected(new Set()); setTargetDraw(''); setMsg(null); }, [jobKey]);

const jobTotal = useMemo(() => jobRows.reduce((s, r) => s + num(r.getCellValue(C_AMOUNT)), 0), [jobRows]);
const selectedRows = useMemo(() => jobRows.filter(r => selected.has(r.id)), [jobRows, selected]);
const selectedTotal = useMemo(() => selectedRows.reduce((s, r) => s + num(r.getCellValue(C_AMOUNT)), 0), [selectedRows]);
const allChecked = jobRows.length > 0 && jobRows.every(r => selected.has(r.id));

function toggle(id: string) {
setSelected(prev => { const n = new Set(prev); if (n.has(id)) n.delete(id); else n.add(id); return n; });
}
function toggleAll() {
setSelected(allChecked ? new Set() : new Set(jobRows.map(r => r.id)));
}

async function linkChecks(ids: string[], drawId: string) {
if (!checkTable) return;
for (let i = 0; i < ids.length; i += 50) {
const chunk = ids.slice(i, i + 50);
await checkTable.updateRecordsAsync(chunk.map(id => ({ id, fields: { [C_DRAW]: [{ id: drawId }] } as any })));
}
}

async function addSelected() {
if (!checkTable || !drawTable || selectedRows.length === 0 || !targetDraw) return;
setBusy(true); setMsg(null);
try {
let drawId = targetDraw;
let drawLabel = jobDraws.find(d => d.id === targetDraw)?.label ?? 'the draw';
if (targetDraw === NEW_DRAW) {
if (!jobRecordId) throw new Error('Could not find the job record for this new draw.');
if (!drawTable.hasPermissionToCreateRecords()) throw new Error('You do not have permission to create draws.');
drawId = await drawTable.createRecordAsync({
[D_NUM]: String(nextNum),
[D_JOB]: [{ id: jobRecordId }],
[D_STATUS]: { name: 'In Process' },
} as any);
drawLabel = `Draw ${nextNum} - ${jobKey}`;
}
if (!checkTable.hasPermissionToUpdateRecords()) throw new Error('You do not have permission to edit checks.');
const ids = selectedRows.map(r => r.id);
const total = selectedTotal;
await linkChecks(ids, drawId);
setSelected(new Set());
setTargetDraw('');
setMsg({ kind: 'ok', text: `Added ${ids.length} check${ids.length === 1 ? '' : 's'} (${fmtMoney(total)}) to ${drawLabel}.` });
} catch (e: any) {
setMsg({ kind: 'err', text: `Could not add the checks: ${e?.message ?? 'something went wrong'}` });
} finally {
setBusy(false);
}
}

async function addOne(rec: any, drawId: string) {
if (!drawId) return;
setMsg(null);
try {
await linkChecks([rec.id], drawId);
const label = jobDraws.find(d => d.id === drawId)?.label ?? 'the draw';
setMsg({ kind: 'ok', text: `Added 1 check (${fmtMoney(num(rec.getCellValue(C_AMOUNT)))}) to ${label}.` });
setSelected(prev => { const n = new Set(prev); n.delete(rec.id); return n; });
} catch (e: any) {
setMsg({ kind: 'err', text: `Could not add the check: ${e?.message ?? 'something went wrong'}` });
}
}

const noJob = jobKey === '__none__';
const canAdd = !busy && selectedRows.length > 0 && !!targetDraw && !noJob;
const jobLabel = noJob ? 'No job' : jobKey;

return (
<div style={{ fontFamily: BODY_FONT, color: INK, background: '#fff', minHeight: '100vh', padding: isMobile ? '14px 12px' : '28px 32px', boxSizing: 'border-box' }}>
{/* Header */}
<div style={{ display: 'flex', alignItems: 'center', gap: 20, marginBottom: 24, flexWrap: 'wrap' }}>
<LuxMark size={isMobile ? 48 : 64} />
<div style={{ flex: 1, minWidth: isMobile ? 0 : 240 }}>
<div style={EYEBROW}>Accounting &amp; Draws{BRAND_NAME ? ` · ${BRAND_NAME}` : ''}</div>
<div style={{ fontFamily: HEAD_FONT, fontSize: isMobile ? 24 : 32, fontWeight: 500, lineHeight: 1.15 }}>Draw Builder</div>
</div>
<div style={{ width: isMobile ? '100%' : undefined }}>
<div style={{ ...EYEBROW, marginBottom: 4 }}>Job</div>
<select value={jobKey} onChange={e => setJobKey(e.target.value)} style={{ ...INPUT, minWidth: isMobile ? 0 : 300, width: isMobile ? '100%' : undefined, fontSize: 16 }}>
<option value="">Select a job…</option>
{jobGroups.map(([name]) => (
<option key={name} value={name}>{name}</option>
))}
</select>
</div>
</div>

{jobKey === '' && (
<div style={{ padding: isMobile ? '32px 14px' : '48px 24px', background: PANEL, textAlign: 'center', color: MUTED, fontSize: 17 }}>
Pick a job to see its checks that aren't on a draw yet.
{jobGroups.length > 0 && <div style={{ marginTop: 6, fontSize: 14 }}>{openChecks.length} checks across {jobGroups.length} jobs are waiting to be drawn.</div>}
</div>
)}

{jobKey !== '' && (
<>
{/* Totals */}
<div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', marginBottom: 16 }}>
<SummaryCard
label="Selected for draw"
value={fmtMoney(selectedTotal)}
sub={`${selectedRows.length} of ${jobRows.length} check${jobRows.length === 1 ? '' : 's'} selected`}
color={selectedRows.length > 0 ? ORANGE : RULE_STRONG}
/>
<SummaryCard
label="Not on a draw yet"
value={fmtMoney(jobTotal)}
sub={`${jobRows.length} check${jobRows.length === 1 ? '' : 's'} · ${jobLabel}`}
color={ATTN}
/>
</div>

{/* Action bar */}
<div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap', padding: isMobile ? '12px 12px' : '14px 16px', background: PANEL, marginBottom: 16 }}>
{isMobile && jobRows.length > 0 && (
<label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 15, fontWeight: 600, width: '100%' }}>
<input type="checkbox" checked={allChecked} onChange={toggleAll} style={{ width: 20, height: 20 }} />
Select all checks
</label>
)}
<span style={{ ...EYEBROW }}>Add selected to</span>
<select
value={targetDraw}
onChange={e => setTargetDraw(e.target.value)}
disabled={noJob || busy}
style={{ ...INPUT, minWidth: isMobile ? 0 : 280, width: isMobile ? '100%' : undefined }}
>
<option value="">Choose a draw…</option>
{jobRecordId && <option value={NEW_DRAW}>＋ Start new draw (Draw {nextNum})</option>}
{choiceDraws.map(d => (
<option key={d.id} value={d.id}>{d.label}{d.status ? ` · ${d.status}` : ''}</option>
))}
</select>
<button
onClick={addSelected}
disabled={!canAdd}
style={{
marginLeft: isMobile ? 0 : 'auto', width: isMobile ? '100%' : undefined, padding: '10px 22px', fontSize: 15, fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase',
fontFamily: BODY_FONT, border: 'none', borderRadius: 4, color: canAdd ? INK : '#fff',
background: canAdd ? ORANGE : RULE_STRONG, cursor: canAdd ? 'pointer' : 'not-allowed',
}}
>
{busy ? 'Adding…' : `Add ${selectedRows.length || ''} to draw`.replace(' ', ' ')}
</button>
</div>

{noJob && (
<div style={{ padding: '10px 14px', marginBottom: 12, background: '#FDF1E3', color: ATTN, fontSize: 14 }}>
These checks aren't linked to a budget line, so there's no job to build a draw for. Link a budget line to each check first.
</div>
)}
{msg && (
<div style={{ padding: '10px 14px', marginBottom: 12, fontSize: 14, fontWeight: 600, background: msg.kind === 'ok' ? '#E6F2EA' : '#FBE9E7', color: msg.kind === 'ok' ? GREEN : '#B3261E' }}>
{msg.text}
</div>
)}

{/* Table */}
<div style={{ overflowX: 'auto' }}>
<table data-mobile-cards style={{ width: '100%', borderCollapse: 'collapse' }}>
<thead>
<tr>
<th style={{ ...TH, width: 44 }}>
<input type="checkbox" checked={allChecked} onChange={toggleAll} disabled={jobRows.length === 0} style={{ width: 18, height: 18, cursor: 'pointer' }} />
</th>
<th style={TH}>Date</th>
<th style={TH}>Name</th>
<th style={TH}>Invoice #</th>
<th style={TH}>Budget line item</th>
<th style={{ ...TH, textAlign: 'right' }}>Draw amount</th>
<th style={TH}>Receipt</th>
<th style={TH}>Add to Draw</th>
</tr>
</thead>
<tbody>
{jobRows.length === 0 && (
<tr><td colSpan={8} style={{ ...TD, textAlign: 'center', color: MUTED, padding: 32 }}>Every check for this job is already on a draw.</td></tr>
)}
{jobRows.map(r => {
const isSel = selected.has(r.id);
const receiptField = checkTable?.getFieldIfExists(C_RECEIPT);
return (
<tr key={r.id} style={{ background: isSel ? PANEL : undefined }}>
<td style={TD}>
<input type="checkbox" checked={isSel} onChange={() => toggle(r.id)} style={{ width: 18, height: 18, cursor: 'pointer' }} />
</td>
<td style={{ ...TD, whiteSpace: 'nowrap' }}>{fmtDate(r.getCellValue(C_DATE) as string)}</td>
<td style={{ ...TD, fontWeight: 600 }}>{(r.getCellValueAsString(C_NAME) as string) || 'Untitled check'}</td>
<td style={{ ...TD, whiteSpace: 'nowrap' }}>{(r.getCellValueAsString(C_INVOICE) as string) || '—'}</td>
<td style={{ ...TD, maxWidth: 280 }}>{lineLabels(r, noJob ? '' : jobKey)}</td>
<td style={{ ...TD, textAlign: 'right', whiteSpace: 'nowrap', fontVariantNumeric: 'tabular-nums' }}>{fmtMoney(num(r.getCellValue(C_AMOUNT)))}</td>
<td style={{ ...TD, minWidth: 90 }}>
{receiptField && (r.getCellValue(C_RECEIPT) as unknown[] | null)?.length
? <CellRenderer record={r} field={receiptField} />
: <span style={{ color: ATTN, fontSize: 13, fontWeight: 600 }}>Missing</span>}
</td>
<td style={TD}>
<select
value=""
disabled={noJob || choiceDraws.length === 0}
onChange={e => addOne(r, e.target.value)}
style={{ ...INPUT, minWidth: 190 }}
>
<option value="">{choiceDraws.length === 0 ? 'No draws yet' : 'Pick a draw…'}</option>
{choiceDraws.map(d => <option key={d.id} value={d.id}>{d.label}</option>)}
</select>
</td>
</tr>
);
})}
</tbody>
</table>
</div>
</>
)}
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

initializeBlock({ interface: () => <DrawBuilder /> });
