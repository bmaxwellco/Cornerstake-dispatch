import { useSyncExternalStore as useSyncExternalStoreMB } from 'react';

import React, { useState, useMemo } from 'react';
import {
initializeBlock,
useBase,
useRecords,
useColorScheme,
} from '@airtable/blocks/interface/ui';
import {
PieChart,
Pie,
Cell,
Tooltip,
Legend,
ResponsiveContainer,
} from 'recharts';

// ── Table IDs ─────────────────────────────────────────────────────────
const JOB_TABLE_ID = 'tblvUqxhBS6JYmRU1';
const BUD_TABLE_ID = 'tbllh928KBntp8uFZ';
const SCHED_TABLE_ID = 'tblgujMDrwW0l1cKo';
const LOG_TABLE_ID = 'tblDF2wZ0F3H6zN4E';
const CO_TABLE_ID = 'tblFgmRAyNyMr2GaP';

// ── Job fields ────────────────────────────────────────────────────────
const J_NAME = 'fldreXXwWHylHOUEA';
const J_STATUS = 'fldQJB69iG4WhALOC';
const J_CONTRACT_TYPE = 'fld9CbJqseYlwg3eL'; // "Spec" | "Homeowner - Lump Sum" (matched on the 'Homeowner' prefix)
const J_CONTRACT_PRICE = 'fldtiGUuvN9hqvMoQ'; // Original Contract Price
const J_APPROVED_OWNER_COS = 'flda4Ox7IKBdqhVyt'; // Approved Owner COs
const J_REVISED_CONTRACT = 'fldbC7syWV0ACtzQV'; // Revised Contract Price
const J_TOTAL_EST = 'fldwr3aIfmxpCCqou';
const J_SPENT = 'fldjI66hj566VJEVM';
const J_EST_CMPL = 'fldZZGjmGGanMmlQ5';
const J_PCT = 'fld8ceHfkuyl50fzL';
const J_OVER_UNDER = 'fldzvRP8aybAtFAei';

// ── Budget fields ─────────────────────────────────────────────────────
const B_JOB = 'fld0mVf12vQmQqKUU';
const B_CATEGORY = 'flddhAjh7Vp8ovtXV';
const B_CONTRACT = 'fldQvaCNBhtHjNmug'; // Contract Value (line-level Original Contract Price)
const B_OWNER_CO = 'fldVzhVdqHdnzjFVi'; // Approved Owner CO $ (line-level Approved Owner COs)
const B_SPENT = 'fldolgTJ8geC4CSUJ';
const B_DRAWN = 'fld7EpygitmT7wvPZ'; // Check Register total with a draw assigned (excludes 'Not Drawn Yet'), includes BV true-ups

// ── Schedule fields ───────────────────────────────────────────────────
const S_PRIMARY = 'fldm8FjKAKgwxVogo';
const S_JOB = 'fldTEf5l02lMT2R0b';
const S_COMPLETED = 'fldqWvXa6GGvaCHHk';
const S_PHASE = 'fldcexhs2Crsbld7X';
const S_DESC = 'fldcoMMNX7OIjuNiB';
const S_STATUS = 'fldPbJaoGYvcFEXaR';
const S_START = 'fldyKYh18aR6XbIKj';
const S_DUE = 'fldT7x8MoPK1N9Vkq';

// ── Daily Log fields ──────────────────────────────────────────────────
const L_JOB = 'fldJpLJUNnes6Aiex';
const L_CREATED = 'fldb36Tjah0j4Kk1G';
const L_PHOTOS = 'fldDB2v9yZlWAEmNy';
const L_NOTES = 'fldJryHLYo5bajL59';

// ── Change Order fields ───────────────────────────────────────────────
const CO_JOB_NAME = 'fld56WRwkPkIFhdX1';
const CO_JOB_LOOKUP = 'fldTXlhSySBOlMmIU'; // lookup: CO → Budget → Job (record links)
const CO_AMOUNT = 'fldfMqPvVK7K4GM6F';
const CO_DATE = 'fldZxL4eajUEZSvCU';
const CO_NOTES = 'fldcjmIY7AJoGWYQb';
const CO_BILL = 'fldicV7vquMp97x6F';
const CO_TYPE = 'fldHeRR83C0sxLis8'; // CO Type
const CO_OWNER_PRICE = 'fldSxU5I0gJRAp6DR'; // Owner Price
const CO_STATUS = 'fldm36XhD92NGWDeM'; // Client Status

// ── Cornerstake master: converted 12/12/26 from Lux Builders' page. Builder name, logo and accent come from Settings > Live.
const SETTINGS_TABLE_ID = 'tbl0dq2LqgK5LPSG7';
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
const ATTN = '#B45309'; // "open / needs attention" brown-orange used for TBD-style callouts

const HEAD_FONT = "'Inter Tight', Inter, 'Segoe UI', system-ui, sans-serif";
const BODY_FONT = "'Inter Tight', Inter, 'Segoe UI', system-ui, sans-serif";

const EYEBROW: React.CSSProperties = {
fontSize: 12, fontWeight: 600, letterSpacing: '0.22em', textTransform: 'uppercase', color: MUTED,
};

const TH: React.CSSProperties = {
padding: '12px 12px', fontSize: 12, fontWeight: 700, letterSpacing: '0.2em',
textTransform: 'uppercase', color: MUTED, borderBottom: `1.5px solid ${RULE_STRONG}`,
whiteSpace: 'nowrap',
};

const TD: React.CSSProperties = {
padding: '14px 12px', borderBottom: `1px solid ${RULE}`, fontSize: 16, color: INK, verticalAlign: 'top',
};

// ── Formatters ────────────────────────────────────────────────────────
function fmt(val: number | null | undefined): string {
if (val == null || Number.isNaN(val as number)) return '$0';
return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(val as number);
}

function fmtC(val: number | null | undefined): string {
if (val == null || Number.isNaN(val as number)) return '$0.00';
return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(val as number);
}

function fmtPct(val: unknown): string {
if (val == null) return '0%';
const str = String(val);
if (str.includes('%')) return str;
const num = parseFloat(str);
return Number.isNaN(num) ? '0%' : `${(num * 100).toFixed(1)}%`;
}

function parseNum(val: unknown): number {
if (val == null) return 0;
if (typeof val === 'number') return val;
const n = parseFloat(String(val).replace(/[$,]/g, ''));
return Number.isNaN(n) ? 0 : n;
}

function fmtDate(dateStr: string | null | undefined): string {
if (!dateStr) return '—';
const d = new Date(dateStr.length <= 10 ? dateStr + 'T00:00:00' : dateStr);
if (Number.isNaN(d.getTime())) return dateStr;
return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

// ── Brand mark: builder logo from Settings, else the Cornerstake mark ──
function LuxMark({ size = 72 }: { size?: number }): React.ReactElement {
if (BRAND_LOGO) {
return <img className="lux-mark" src={BRAND_LOGO} alt={BRAND_NAME || 'Logo'} style={{ height: size, maxWidth: size * 3, objectFit: 'contain', display: 'block', flexShrink: 0 }} />;
}
return (
<svg className="lux-mark" width={size} height={size} viewBox="0 0 40 40" aria-label="Cornerstake HQ" style={{ flexShrink: 0 }}>
<rect x="7" y="7" width="26" height="26" fill="none" stroke="#B7BAB3" strokeWidth="1.5" strokeDasharray="3 3" />
<rect x="3" y="3" width="8" height="8" fill="#14171A" /><rect x="29" y="3" width="8" height="8" fill="#14171A" /><rect x="29" y="29" width="8" height="8" fill="#14171A" />
<rect x="3" y="29" width="8" height="8" fill={DEFAULT_ACCENT} />
</svg>
);
}

function SectionTitle({ title, sub }: { title: string; sub?: string }): React.ReactElement {
return (
<div className="sec-title" style={{
display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap',
paddingBottom: 12, borderBottom: `3px solid ${INK}`,
}}>
<h2 className="sec-h" style={{ margin: 0, fontFamily: HEAD_FONT, fontWeight: 600, fontSize: 28, letterSpacing: '-0.01em', color: INK }}>{title}</h2>
{sub && <div className="sec-sub" style={{ fontSize: 15, color: MUTED }}>{sub}</div>}
</div>
);
}

function Empty({ children }: { children: React.ReactNode }): React.ReactElement {
return <div style={{ padding: '28px 0', color: MUTED, fontSize: 16, borderBottom: `1px solid ${RULE}` }}>{children}</div>;
}

function Chip({ children, variant = 'outline' }: { children: React.ReactNode; variant?: 'outline' | 'solid' | 'orange' }): React.ReactElement {
const styles: Record<string, React.CSSProperties> = {
outline: { background: 'transparent', color: INK, border: `1.5px solid ${INK}` },
solid: { background: INK, color: '#fff', border: `1.5px solid ${INK}` },
orange: { background: ORANGE, color: INK, border: `1.5px solid ${ORANGE}`, fontWeight: 700 },
};
return (
<span className="chip" style={{
display: 'inline-block', padding: '3px 14px', borderRadius: 999, fontSize: 14, lineHeight: 1.5,
whiteSpace: 'nowrap', ...styles[variant],
}}>{children}</span>
);
}

function Meta({ label, value }: { label: string; value: React.ReactNode }): React.ReactElement {
return (
<div>
<div style={{ ...EYEBROW, fontSize: 12, marginBottom: 8 }}>{label}</div>
<div className="meta-val" style={{ fontFamily: HEAD_FONT, fontWeight: 500, fontSize: 22, color: INK, whiteSpace: 'nowrap' }}>{value}</div>
</div>
);
}

function Swatch({ fill, dashed }: { fill?: string; dashed?: boolean }): React.ReactElement {
return (
<div className="swatch" style={{
width: 44, height: 44, borderRadius: '50%', flexShrink: 0, boxSizing: 'border-box',
background: dashed ? 'transparent' : fill,
border: dashed ? `1.5px dashed ${ATTN}` : fill === '#FFFFFF' ? `1.5px solid ${RULE}` : 'none',
}} />
);
}

function KeyFigure({ label, value, fill, dashed }: { label: string; value: string; fill?: string; dashed?: boolean }): React.ReactElement {
return (
<div style={{ display: 'flex', alignItems: 'center', gap: 16, minWidth: 0 }}>
<Swatch fill={fill} dashed={dashed} />
<div style={{ minWidth: 0 }}>
<div style={{ ...EYEBROW, fontSize: 12, letterSpacing: '0.14em', marginBottom: 2 }}>{label}</div>
<div className="kf-val" style={{ fontSize: 24, fontWeight: 600, color: INK, lineHeight: 1.2 }}>{value}</div>
</div>
</div>
);
}

function StatBlock({ label, value, note, valueColor = INK, children }: {
label: string; value: string; note?: React.ReactNode; valueColor?: string; children?: React.ReactNode;
}): React.ReactElement {
return (
<div className="stat" style={{ padding: '16px 0', borderBottom: `1px solid ${RULE}`, flex: 1 }}>
<div style={{ ...EYEBROW, fontSize: 12, marginBottom: 6 }}>{label}</div>
<div className="stat-val" style={{ fontFamily: HEAD_FONT, fontWeight: 500, fontSize: 30, color: valueColor, lineHeight: 1.15 }}>{value}</div>
{note && <div style={{ fontSize: 15, color: MUTED, marginTop: 4 }}>{note}</div>}
{children}
</div>
);
}

function PieTooltip({ active, payload, total }: { active?: boolean; payload?: { name: string; value: number }[]; total: number }): React.ReactElement | null {
if (!active || !payload || !payload.length) return null;
const item = payload[0];
const pct = total > 0 ? ((item.value / total) * 100).toFixed(1) : '0.0';
return (
<div style={{ background: '#fff', border: `1.5px solid ${INK}`, padding: '8px 12px', fontSize: 14, fontFamily: BODY_FONT }}>
<div style={{ fontWeight: 700, marginBottom: 2 }}>{item.name}</div>
<div>${item.value.toLocaleString()} ({pct}%)</div>
</div>
);
}

function HomeownerDashboard(): React.ReactElement {
const isMobile = useIsMobile();
const base = useBase();

const sTable = base.getTableByIdIfExists(SETTINGS_TABLE_ID);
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
const budTable = base.getTableByIdIfExists(BUD_TABLE_ID);
const schedTable = base.getTableByIdIfExists(SCHED_TABLE_ID);
const logTable = base.getTableByIdIfExists(LOG_TABLE_ID);
const coTable = base.getTableByIdIfExists(CO_TABLE_ID);

const jobRecords = useRecords(jobTable, { fields: [J_NAME, J_STATUS, J_CONTRACT_TYPE, J_CONTRACT_PRICE, J_APPROVED_OWNER_COS, J_REVISED_CONTRACT, J_TOTAL_EST, J_SPENT, J_EST_CMPL, J_PCT, J_OVER_UNDER] });
const budRecords = useRecords(budTable, { fields: [B_JOB, B_CATEGORY, B_CONTRACT, B_OWNER_CO, B_DRAWN] });
const schedRecords = useRecords(schedTable, { fields: [S_PRIMARY, S_JOB, S_COMPLETED, S_PHASE, S_DESC, S_STATUS, S_START, S_DUE] });
const logRecords = useRecords(logTable, { fields: [L_JOB, L_CREATED, L_PHOTOS, L_NOTES] });
const coRecords = useRecords(coTable, { fields: [CO_JOB_NAME, CO_JOB_LOOKUP, CO_AMOUNT, CO_DATE, CO_NOTES, CO_BILL, CO_TYPE, CO_OWNER_PRICE, CO_STATUS] });

const [selectedJobId, setSelectedJobId] = useState<string>('');

const projectOptions = useMemo(() => {
if (!jobRecords) return [];
return [...jobRecords]
.filter(r => {
const ct = r.getCellValue(J_CONTRACT_TYPE) as { name: string } | null;
return /^homeowner/i.test(ct?.name ?? '');
})
.filter(r => r.getCellValue(J_NAME))
.sort((a, b) => String(a.getCellValue(J_NAME) ?? '').localeCompare(String(b.getCellValue(J_NAME) ?? '')))
.map(r => ({ value: r.id, label: String(r.getCellValue(J_NAME) ?? '') }));
}, [jobRecords]);

const selectedJob = useMemo(() =>
jobRecords?.find(r => r.id === selectedJobId) ?? null,
[selectedJobId, jobRecords]);

const jobName = selectedJob ? String(selectedJob.getCellValue(J_NAME) ?? '') : '';

// KPI values
const contractPrice = parseNum(selectedJob?.getCellValue(J_CONTRACT_PRICE));
const approvedOwnerCOs = parseNum(selectedJob?.getCellValue(J_APPROVED_OWNER_COS));
const revisedContract = parseNum(selectedJob?.getCellValue(J_REVISED_CONTRACT));
const totalEst = parseNum(selectedJob?.getCellValue(J_TOTAL_EST));
// Homeowner-facing budget variance: revised contract price vs. original contract price
const hasRevisedContract = selectedJob?.getCellValue(J_REVISED_CONTRACT) != null && contractPrice !== 0;
const overUnder = hasRevisedContract ? revisedContract - contractPrice : 0;
const pctComplete = selectedJob?.getCellValue(J_PCT) ?? null;
const pctNum = parseFloat(fmtPct(pctComplete)) || 0;

const jobStatusName = (selectedJob?.getCellValue(J_STATUS) as { name: string } | null)?.name ?? '';
const overUnderColor = overUnder <= 0 ? '#16a34a' : '#dc2626';

// Schedule: next 3 weeks, plus anything already started and still in flight
const upcomingTasks = useMemo(() => {
if (!selectedJobId || !schedRecords) return [];
const today = new Date(); today.setHours(0, 0, 0, 0);
const limit = new Date(today); limit.setDate(today.getDate() + 21);

return schedRecords
.filter(r => {
const links = r.getCellValue(S_JOB) as Array<{ id: string }> | null;
if (!Array.isArray(links) || !links.some(l => l.id === selectedJobId)) return false;
if (r.getCellValue(S_COMPLETED)) return false;
const startStr = r.getCellValue(S_START) as string | null;
const dueStr = r.getCellValue(S_DUE) as string | null;
const ref = startStr || dueStr;
if (!ref) return false;
const d = new Date(ref + 'T00:00:00');
if (d >= today && d <= limit) return true;
// Already started (start date has passed) and not finished
if (startStr && d < today) {
const statusName = (r.getCellValue(S_STATUS) as { name: string } | null)?.name ?? '';
if (statusName === 'Done') return false;
const inFlight = statusName === 'In Progress' || statusName === 'Waiting on City';
const due = dueStr ? new Date(dueStr + 'T00:00:00') : null;
const stillRunning = due != null && due >= today;
return inFlight || stillRunning;
}
return false;
})
.map(r => ({
id: r.id,
phase: (r.getCellValue(S_PHASE) as { name: string } | null)?.name ?? '',
desc: (r.getCellValue(S_DESC) as { name: string } | null)?.name ?? '',
status: r.getCellValue(S_STATUS) as { name: string; color?: string } | null,
start: r.getCellValue(S_START) as string | null,
due: r.getCellValue(S_DUE) as string | null,
}))
.sort((a, b) => {
const da = a.start ? new Date(a.start + 'T00:00:00').getTime() : Infinity;
const db = b.start ? new Date(b.start + 'T00:00:00').getTime() : Infinity;
return da - db; // already-started tasks come first, then upcoming
});
}, [selectedJobId, schedRecords]);

// Daily logs: last 7 days
const recentLogs = useMemo(() => {
if (!selectedJobId || !logRecords) return [];
const cutoff = new Date(); cutoff.setDate(cutoff.getDate() - 7); cutoff.setHours(0, 0, 0, 0);

return logRecords
.filter(r => {
const links = r.getCellValue(L_JOB) as Array<{ id: string }> | null;
if (!Array.isArray(links) || !links.some(l => l.id === selectedJobId)) return false;
const created = r.getCellValue(L_CREATED) as string | null;
return created != null && new Date(created) >= cutoff;
})
.sort((a, b) =>
new Date(b.getCellValue(L_CREATED) as string || '').getTime() -
new Date(a.getCellValue(L_CREATED) as string || '').getTime()
)
.map(r => ({
id: r.id,
created: r.getCellValue(L_CREATED) as string | null,
photos: r.getCellValue(L_PHOTOS) as Array<{ url: string; filename: string; type?: string; thumbnails?: { large?: { url: string }; full?: { url: string } } }> | null,
notes: r.getCellValue(L_NOTES) as string | null,
}));
}, [selectedJobId, logRecords]);

// Condensed summary of the recent logs: one short line per day, plus totals
const logSummary = useMemo(() => {
const clip = (t: string, n: number) => {
const clean = t.replace(/\s+/g, ' ').trim();
if (clean.length <= n) return clean;
const cut = clean.slice(0, n);
const sp = cut.lastIndexOf(' ');
return (sp > n * 0.6 ? cut.slice(0, sp) : cut).replace(/[ ,;:.-]+$/, '') + '...';
};
const groups = new Map<string, { key: string; date: string | null; notes: string[]; photos: number; pics: Array<{ url: string; full: string; name: string }> }>();
recentLogs.forEach(l => {
const key = l.created ? new Date(l.created).toDateString() : l.id;
const g = groups.get(key) ?? { key, date: l.created, notes: [], photos: 0, pics: [] };
if (l.notes && l.notes.trim()) g.notes.push(l.notes);
g.photos += Array.isArray(l.photos) ? l.photos.length : 0;
// First 3 photos from each daily log
if (Array.isArray(l.photos)) {
l.photos.slice(0, 3).forEach(ph => {
g.pics.push({ url: ph.thumbnails?.large?.url ?? ph.url, full: ph.thumbnails?.full?.url ?? ph.url, name: ph.filename });
});
}
groups.set(key, g);
});
const byDay = Array.from(groups.values()).map(g => ({
key: g.key,
date: g.date,
photos: g.photos,
pics: g.pics,
// Lead with the most recent note of the day, trimmed; note when more were logged
summary: g.notes.length === 0 ? '' : clip(g.notes[0], 220) + (g.notes.length > 1 ? ` (+${g.notes.length - 1} more entr${g.notes.length - 1 === 1 ? 'y' : 'ies'})` : ''),
}));
return {
entries: recentLogs.length,
days: byDay.length,
photos: recentLogs.reduce((n, l) => n + (Array.isArray(l.photos) ? l.photos.length : 0), 0),
latest: recentLogs[0]?.created ?? null,
byDay,
};
}, [recentLogs]);

// Change orders for this job — all
const jobCOs = useMemo(() => {
if (!selectedJobId || !coRecords) return [];
return coRecords
.filter(r => {
// Primary match: lookup field traces CO → Budget → Job record
// Lookup values can be nested (linkedRecordId + value), so search the whole value for the job's record id
const safeJson = (v: unknown): string => { try { return JSON.stringify(v) ?? ''; } catch { return ''; } };
if (safeJson(r.getCellValue(CO_JOB_LOOKUP)).includes(selectedJobId)) return true;
if (safeJson(r.getCellValue(CO_JOB_NAME)).includes(selectedJobId)) return true;
// Fallback: plain text job name field (older records)
const rJob = r.getCellValueAsString(CO_JOB_NAME);
return !!(jobName && rJob && rJob.trim() === jobName.trim());
})
.map(r => ({
id: r.id,
amount: parseNum(r.getCellValue(CO_AMOUNT)),
date: r.getCellValue(CO_DATE) as string | null,
notes: r.getCellValue(CO_NOTES) as string | null,
billCust: r.getCellValue(CO_BILL) as boolean | null,
coType: (r.getCellValue(CO_TYPE) as { name: string } | null)?.name ?? '',
status: (r.getCellValue(CO_STATUS) as { name: string } | null)?.name ?? '',
ownerPrice: parseNum(r.getCellValue(CO_OWNER_PRICE)),
}))
.map(co => ({ ...co, clientAmt: co.ownerPrice !== 0 ? co.ownerPrice : co.amount }))
.sort((a, b) => new Date(b.date || '').getTime() - new Date(a.date || '').getTime());
}, [selectedJobId, coRecords, jobName]);

// Only change orders billed to the client — shown in the full-width list
const billedCOs = useMemo(() => jobCOs.filter(co => co.billCust === true && co.status === 'Approved'), [jobCOs]);

// Pending change orders: billed to customer, not yet approved (rejected / void excluded)
const pendingCOs = useMemo(() => jobCOs.filter(co =>
co.billCust === true &&
co.status !== 'Approved' && co.status !== 'Rejected' && co.status !== 'Void'
), [jobCOs]);
const pendingOwnerCOs = pendingCOs.reduce((s, c) => s + c.clientAmt, 0);
// Net client-facing change orders (approved + billed to customer): owner COs, contingency draws and reallocations
const changeOrders = billedCOs.reduce((s, c) => s + c.clientAmt, 0);

// Grouped budget
const groupedBudget = useMemo(() => {
if (!selectedJobId || !budRecords) return [];
type G = { contract: number; ownerCO: number; revised: number; spent: number; estCmpl: number };
const groups: Record<string, G> = {};
budRecords
.filter(r => {
const links = r.getCellValue(B_JOB) as Array<{ id: string }> | null;
return Array.isArray(links) && links.some(l => l.id === selectedJobId);
})
.forEach(r => {
const cat = (r.getCellValue(B_CATEGORY) as { name: string } | null)?.name ?? 'Uncategorized';
if (!groups[cat]) groups[cat] = { contract: 0, ownerCO: 0, revised: 0, spent: 0, estCmpl: 0 };
const contract = parseNum(r.getCellValue(B_CONTRACT));
const ownerCO = parseNum(r.getCellValue(B_OWNER_CO));
groups[cat].contract += contract;
groups[cat].ownerCO += ownerCO;
groups[cat].revised += contract + ownerCO; // Revised Contract Price = Contract + approved owner COs
groups[cat].spent += parseNum(r.getCellValue(B_DRAWN)); // billed = drawn only
groups[cat].estCmpl = groups[cat].revised - groups[cat].spent; // balance = revised contract - billed
});

return Object.entries(groups)
.sort(([a], [b]) => {
const na = parseInt(a, 10), nb = parseInt(b, 10);
if (!Number.isNaN(na) && !Number.isNaN(nb)) return na - nb;
return a.localeCompare(b, undefined, { numeric: true, sensitivity: 'base' });
})
.map(([cat, v]) => ({ cat, ...v }));
}, [selectedJobId, budRecords]);

// Billed to Date = drawn Check Register amounts across the job's budget lines (nothing 'Not Drawn Yet')
const spentToDate = groupedBudget.reduce((a, r) => a + r.spent, 0);
// Balance to Finish = Revised Contract Price - Billed to Date
const estComplete = revisedContract - spentToDate;

// Pie chart data
const pieData = useMemo(() => {
if (!selectedJob || revisedContract === 0) return [];
const remaining = Math.max(0, revisedContract - spentToDate);
return [
{ name: 'Billed to Date', value: spentToDate, fill: ORANGE },
{ name: 'Remaining', value: remaining, fill: INK },
];
}, [selectedJob, revisedContract, spentToDate, ORANGE]);
const pieTotal = pieData.reduce((s, d) => s + d.value, 0);

// Contingency balance: contingency budget (contract + approved owner COs) less what's been spent against it
const contingencyRow = groupedBudget.find(g => /contingenc/i.test(g.cat)) ?? null;
const contingencyBudget = contingencyRow ? contingencyRow.revised : 0;
const contingencySpent = contingencyRow ? contingencyRow.spent : 0;
const contingencyBalance = contingencyBudget - contingencySpent;

// TOTALS row uses the same job-level fields as the KPI strip at the top
const budTotals = {
contract: contractPrice,
ownerCO: approvedOwnerCOs,
revised: revisedContract,
spent: spentToDate,
estCmpl: estComplete,
};

const todayLabel = new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });

const printStyles = `
@import url('https://fonts.googleapis.com/css2?family=Inter+Tight:wght@400;500;600;700&display=swap');
@media print {
html, body { background: #fff !important; }
body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
* { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
.no-print { display: none !important; }
body { padding: 0.4in !important; margin: 0 !important; }

/* Overall scale: roughly 40% smaller than screen */
.lux-print { zoom: 0.56; min-height: 0 !important; }
.lux-px { padding: 8px 4px !important; }
.lux-stack { gap: 20px !important; }

/* Header */
.lux-mark { width: 52px !important; height: 52px !important; }
.rpt-title { font-size: 34px !important; }
.rpt-eyebrow { font-size: 12px !important; margin-bottom: 2px !important; }
.meta-val { font-size: 18px !important; }
.rpt-head { padding-bottom: 12px !important; gap: 20px !important; }

/* Section titles */
.sec-title { padding-bottom: 6px !important; break-after: avoid; page-break-after: avoid; }
.sec-h { font-size: 21px !important; }
.sec-sub { font-size: 13px !important; }

/* Key figures: one tidy row of five */
.kf-grid { grid-template-columns: repeat(5, 1fr) !important; gap: 10px 18px !important; }
.kf-head { margin-bottom: 10px !important; }
.swatch { width: 24px !important; height: 24px !important; }
.kf-val { font-size: 20px !important; }

/* Overview + status */
.ov-row { gap: 28px !important; }
.pie-wrapper, .pie-wrapper .recharts-responsive-container { width: 340px !important; min-width: 340px !important; }
.pie-wrapper .recharts-responsive-container { height: 190px !important; }
.pie-wrapper { padding-top: 4px !important; }
.stat { padding: 8px 0 !important; }
.stat-val { font-size: 24px !important; }
.stat div { font-size: 13px; }

/* Tables */
.tbl-wrap { margin: 0 !important; overflow: visible !important; }
.lux-print table { width: 100% !important; }
.lux-print thead { display: table-header-group; }
.lux-print tfoot { display: table-row-group; }
.lux-print tr { break-inside: avoid; page-break-inside: avoid; }
.lux-print th { padding: 5px 8px !important; font-size: 11px !important; letter-spacing: 0.14em !important; }
.lux-print td { padding: 4px 8px !important; font-size: 15px !important; }
.lux-print tfoot td { padding: 8px 8px !important; font-size: 16px !important; }
.lux-print td.est-note { padding: 0 8px 6px 26px !important; font-size: 13px !important; }
.lux-print tr.cat-row { break-after: avoid; page-break-after: avoid; }
.lux-print tr.cat-row td { padding: 5px 8px !important; font-size: 12px !important; }
.lux-print tr.cat-row td:last-child { font-size: 14px !important; }
.chip { padding: 0 10px !important; font-size: 12.5px !important; }

/* Daily logs */
.log-entry { padding: 10px 0 !important; break-inside: avoid; page-break-inside: avoid; }
.log-notes { font-size: 15px !important; line-height: 1.45 !important; max-width: none !important; margin-bottom: 8px !important; }
.log-photos { gap: 6px !important; }
.log-photo { width: 120px !important; height: 90px !important; }

/* Footer */
.rpt-foot { padding-top: 10px !important; padding-bottom: 10px !important; }
.rpt-foot div { font-size: 12px !important; }

.avoid-break { break-inside: avoid; page-break-inside: avoid; }
.print-break { page-break-before: auto !important; }
img { display: block !important; max-width: 100% !important; }
}
@page { margin: 0; size: letter; }
`;

const PAGE_X = isMobile ? 12 : 56;

return (
<div className="lux-print" style={{ background: '#fff', minHeight: '100%', fontFamily: BODY_FONT, color: INK, display: 'flex', flexDirection: 'column' }}>
<style>{printStyles}</style>

<div style={{ flex: 1 }}>
{/* ══ HEADER ═══════════════════════════════════════════════════ */}
<div className="lux-px" style={{ padding: `40px ${PAGE_X}px 0` }}>
<div className="rpt-head" style={{ display: 'flex', alignItems: 'center', gap: isMobile ? 14 : 28, flexWrap: 'wrap', paddingBottom: isMobile ? 16 : 26 }}>
<LuxMark size={isMobile ? 52 : 76} />
<div style={{ flex: isMobile ? '1 1 0' : '1 1 320px', minWidth: 0 }}>
<div className="rpt-eyebrow" style={{ ...EYEBROW, fontSize: isMobile ? 11 : 14, letterSpacing: isMobile ? '0.14em' : '0.24em', marginBottom: 6 }}>
{selectedJob ? `${jobName} · ` : ''}Client Project Report{BRAND_NAME ? ` · ${BRAND_NAME}` : ''}
</div>
<div className="rpt-title" style={{ fontFamily: HEAD_FONT, fontWeight: 600, fontSize: isMobile ? 30 : 48, lineHeight: 1.1, letterSpacing: '-0.02em', color: INK }}>
Weekly Update
</div>
</div>
<div style={{ display: 'flex', gap: 40, alignItems: 'center', flexWrap: 'wrap' }}>
<Meta label="Report Date" value={todayLabel} />
{selectedJob && <Meta label="Complete" value={fmtPct(pctComplete)} />}
{jobStatusName && (
<div>
<div style={{ ...EYEBROW, marginBottom: 8 }}>Status</div>
<Chip variant="orange">{jobStatusName}</Chip>
</div>
)}
</div>
</div>
<div style={{ height: 4, background: INK }} />
</div>

{/* ══ CONTROLS ═════════════════════════════════════════════════ */}
<div className="no-print" style={{ padding: `20px ${PAGE_X}px 0`, display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap' }}>
<label style={{ ...EYEBROW }}>Project</label>
<select
value={selectedJobId}
onChange={e => setSelectedJobId(e.target.value)}
style={{
minWidth: isMobile ? 0 : 280, width: isMobile ? '100%' : undefined, padding: '9px 14px', borderRadius: 8, fontSize: 16, fontFamily: BODY_FONT,
background: '#fff', color: INK, border: `1.5px solid ${INK}`, cursor: 'pointer', outline: 'none',
}}
>
<option value="">Choose a project</option>
{projectOptions.map(o => (
<option key={o.value} value={o.value}>{o.label}</option>
))}
</select>
{selectedJob && (
<button
onClick={() => window.print()}
style={{
padding: '10px 18px', borderRadius: 8, fontSize: 13, fontWeight: 700, fontFamily: BODY_FONT,
background: INK, color: '#fff', border: `1.5px solid ${INK}`, cursor: 'pointer',
letterSpacing: '0.18em', textTransform: 'uppercase',
}}
>
Print / Save as PDF
</button>
)}
</div>

{/* ══ EMPTY STATE ══════════════════════════════════════════════ */}
{!selectedJobId ? (
<div style={{ padding: `80px ${PAGE_X}px`, display: 'flex', flexDirection: 'column', gap: 10 }}>
<div style={{ ...EYEBROW }}>No project selected</div>
<div style={{ fontFamily: HEAD_FONT, fontSize: 30, fontWeight: 600, color: INK }}>Select your project above</div>
<div style={{ fontSize: 17, color: MUTED }}>Your project report will load here.</div>
</div>
) : (
<div className="lux-px lux-stack" style={{ padding: `32px ${PAGE_X}px 40px`, display: 'flex', flexDirection: 'column', gap: 44 }}>

{/* ══ KEY FIGURES ════════════════════════════════════════ */}
<div>
<div className="kf-head" style={{ ...EYEBROW, color: INK, fontWeight: 700, letterSpacing: '0.24em', marginBottom: 22, display: 'flex', alignItems: 'center', gap: 10 }}>
<span style={{ width: 12, height: 12, background: ORANGE, display: 'inline-block' }} />
Key Figures
</div>
<div className="kf-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(230px, 100%), 1fr))', gap: '24px 32px' }}>
<KeyFigure label="Contract Price" value={fmt(contractPrice)} fill={INK} />
<KeyFigure label="Approved Owner COs" value={fmt(approvedOwnerCOs)} fill={ORANGE} />
<KeyFigure label="Pending Owner COs" value={fmt(pendingOwnerCOs)} fill="#B7BAB3" />
<KeyFigure label="Revised Contract Price" value={fmt(revisedContract)} fill="#3A3A3A" />
<KeyFigure label="Billed to Date" value={fmt(spentToDate)} fill="#FFFFFF" />
<KeyFigure label="Balance to Finish" value={fmt(estComplete)} dashed />
</div>
</div>

{/* ══ BUDGET OVERVIEW + STATS ════════════════════════════ */}
<div className="avoid-break ov-row" style={{ display: 'flex', gap: isMobile ? 24 : 48, flexWrap: 'wrap', alignItems: 'stretch' }}>
<div style={{ flex: '1 1 340px', minWidth: isMobile ? 0 : 300 }}>
<SectionTitle title="Budget overview" sub="Billed vs. remaining of revised contract" />
{pieData.length > 0 ? (
<div className="pie-wrapper" style={{ width: '100%', minWidth: isMobile ? 0 : 280, paddingTop: 12 }}>
<ResponsiveContainer width="100%" height={250}>
<PieChart>
<Pie data={pieData} cx="50%" cy="50%" innerRadius={70} outerRadius={100} dataKey="value" paddingAngle={2} stroke="#fff" strokeWidth={2}>
{pieData.map((d, i) => <Cell key={i} fill={d.fill} />)}
</Pie>
<Tooltip content={<PieTooltip total={pieTotal} />} />
<Legend formatter={v => <span style={{ fontSize: 15, color: INK, fontFamily: BODY_FONT }}>{v}</span>} />
</PieChart>
</ResponsiveContainer>
</div>
) : (
<Empty>No budget data</Empty>
)}
</div>

<div style={{ flex: '1 1 300px', minWidth: isMobile ? 0 : 260, display: 'flex', flexDirection: 'column' }}>
<SectionTitle title="Status" />
<StatBlock label="Change Orders" value={fmt(changeOrders)} note={`${billedCOs.length} approved order${billedCOs.length !== 1 ? 's' : ''}`} />
{contingencyRow && (
<StatBlock
label="Contingency Balance"
value={fmt(contingencyBalance)}
valueColor={contingencyBalance < 0 ? ATTN : INK}
note={`Original contingency - ${fmt(contingencyRow.contract)}`}
/>
)}
<StatBlock
label="Over / (Under) Budget"
value={hasRevisedContract ? fmt(overUnder) : '—'}
valueColor={hasRevisedContract && overUnder > 0 ? ATTN : INK}
note={!hasRevisedContract ? 'No contract price on file' : overUnder > 0 ? <span style={{ color: ATTN, fontWeight: 600 }}>Revised contract is above original contract</span> : overUnder < 0 ? 'Revised contract is below original contract' : 'On original contract price'}
/>
<StatBlock label="% Complete" value={fmtPct(pctComplete)}>
<div style={{ marginTop: 12, height: 6, background: RULE, overflow: 'hidden' }}>
<div style={{ width: `${Math.min(100, pctNum)}%`, height: '100%', background: ORANGE }} />
</div>
</StatBlock>
</div>
</div>

{/* ══ SCHEDULE SNAPSHOT ══════════════════════════════════ */}
<div>
<SectionTitle
title="Schedule snapshot — in progress & next 3 weeks"
sub={`${upcomingTasks.length} task${upcomingTasks.length !== 1 ? 's' : ''}`}
/>
{upcomingTasks.length === 0 ? (
<Empty>No tasks in progress or scheduled in the next 3 weeks</Empty>
) : (
<div className="tbl-wrap" style={{ overflowX: 'auto', margin: '0 -12px' }}>
<table data-mobile-cards style={{ width: '100%', borderCollapse: 'collapse' }}>
<thead>
<tr>
{['Phase', 'Activity', 'Start', 'Due'].map(col => (
<th key={col} style={{ ...TH, textAlign: 'left' }}>{col}</th>
))}
</tr>
</thead>
<tbody>
{upcomingTasks.map(task => {
const isToday = task.start === new Date().toISOString().slice(0, 10);
return (
<tr key={task.id} style={{ background: isToday ? PANEL : 'transparent' }}>
<td style={{ ...TD, color: MUTED }}>{task.phase || '—'}</td>
<td style={{ ...TD, fontWeight: 600 }}>
{isToday && <span style={{ display: 'inline-block', width: 9, height: 9, background: ORANGE, marginRight: 10 }} />}
{task.desc || '—'}
</td>
<td style={{ ...TD, color: MUTED, whiteSpace: 'nowrap' }}>{fmtDate(task.start)}</td>
<td style={{ ...TD, color: MUTED, whiteSpace: 'nowrap' }}>{fmtDate(task.due)}</td>
</tr>
);
})}
</tbody>
</table>
</div>
)}
</div>

{/* ══ LAST WEEK ON SITE (summary) ════════════════════════ */}
<div>
<SectionTitle
title="Last week on site"
sub="Summary of daily logs from the past 7 days"
/>
{recentLogs.length === 0 ? (
<Empty>No daily logs in the past 7 days</Empty>
) : (
<div>
<div style={{ display: 'flex', gap: 40, flexWrap: 'wrap', padding: '4px 0 18px' }}>
{[
{ label: 'Log entries', value: String(logSummary.entries) },
{ label: 'Photos', value: String(logSummary.photos) },
{ label: 'Latest update', value: fmtDate(logSummary.latest) },
].map(k => (
<div key={k.label}>
<div style={{ ...EYEBROW, marginBottom: 4 }}>{k.label}</div>
<div style={{ fontSize: 26, fontWeight: 700, color: INK, fontVariantNumeric: 'tabular-nums' }}>{k.value}</div>
</div>
))}
</div>
<div>
{logSummary.byDay.map(day => (
<div key={day.key} className="avoid-break log-entry" style={{ display: 'flex', gap: 20, padding: '12px 0', borderTop: `1px solid ${RULE}`, flexWrap: 'wrap' }}>
<div style={{ ...EYEBROW, color: INK, fontWeight: 700, flex: '0 0 150px', display: 'flex', alignItems: 'center', gap: 10 }}>
<span style={{ width: 10, height: 10, background: ORANGE, display: 'inline-block' }} />
{fmtDate(day.date)}
</div>
<div className="log-notes" style={{ flex: '1 1 300px', fontSize: 16, lineHeight: 1.5, color: INK }}>
{day.summary || <span style={{ color: MUTED }}>No notes</span>}
</div>
{day.pics.length > 0 && (
<div className="log-photos" style={{ flex: '1 1 100%', display: 'flex', gap: 10, flexWrap: 'wrap', paddingLeft: 0 }}>
{day.pics.map((ph, i) => (
<a key={i} href={ph.full} target="_blank" rel="noreferrer" style={{ display: 'block' }}>
<img
className="log-photo"
src={ph.url}
alt={ph.name}
loading="lazy"
style={{ width: 200, height: 150, objectFit: 'cover', display: 'block', background: PANEL }}
/>
</a>
))}
</div>
)}
</div>
))}
</div>
</div>
)}
</div>

{/* ══ APPROVED CHANGE ORDERS (billed to customer only) ═══ */}
{billedCOs.length > 0 && (
<div className="avoid-break">
<SectionTitle
title="Approved Change Orders and Budget Reallocations"
sub={`${billedCOs.length} item${billedCOs.length !== 1 ? 's' : ''} · Total ${fmt(changeOrders)}`}
/>
<div className="tbl-wrap" style={{ margin: '0 -12px' }}>
<table data-mobile-cards style={{ width: '100%', borderCollapse: 'collapse' }}>
<thead>
<tr>
{['Description', 'Date', 'Amount'].map((col, i) => (
<th key={col} style={{ ...TH, textAlign: i === 2 ? 'right' : 'left' }}>{col}</th>
))}
</tr>
</thead>
<tbody>
{billedCOs.map((co, idx) => (
<tr key={co.id}>
<td style={{ ...TD, fontWeight: 600 }}>{co.notes || `Change Order #${idx + 1}`}</td>
<td style={{ ...TD, color: MUTED, whiteSpace: 'nowrap' }}>{fmtDate(co.date)}</td>
<td style={{ ...TD, color: co.clientAmt >= 0 ? ATTN : INK, fontWeight: 700, textAlign: 'right', whiteSpace: 'nowrap' }}>
{co.clientAmt >= 0 ? '+' : ''}{fmt(co.clientAmt)}
</td>
</tr>
))}
</tbody>
</table>
</div>
</div>
)}

{/* ══ BUDGET SUMMARY ═════════════════════════════════════ */}
<div className="print-break">
<SectionTitle title="Project budget summary" sub="Grouped by construction category" />
<div className="tbl-wrap" style={{ overflowX: 'auto', margin: '0 -12px' }}>
<table data-mobile-cards style={{ width: '100%', borderCollapse: 'collapse' }}>
<thead>
<tr>
{['Category', 'Contract Price', 'Approved Owner COs', 'Revised Contract', 'Billed to Date', 'Balance'].map((col, i) => (
<th key={col} style={{ ...TH, textAlign: i === 0 ? 'left' : 'right' }}>{col}</th>
))}
</tr>
</thead>
<tbody>
{groupedBudget.length === 0 ? (
<tr>
<td colSpan={6} style={{ ...TD, textAlign: 'center', color: MUTED, padding: '28px 12px' }}>
No budget data for this project
</td>
</tr>
) : groupedBudget.map(row => (
<tr key={row.cat}>
<td style={{ ...TD, fontWeight: 600 }}>{row.cat}</td>
<td style={{ ...TD, textAlign: 'right', fontVariantNumeric: 'tabular-nums' }}>{fmt(row.contract)}</td>
<td style={{ ...TD, textAlign: 'right', fontVariantNumeric: 'tabular-nums', color: row.ownerCO !== 0 ? ATTN : MUTED, fontWeight: row.ownerCO !== 0 ? 600 : 400 }}>{fmt(row.ownerCO)}</td>
<td style={{ ...TD, textAlign: 'right', fontVariantNumeric: 'tabular-nums' }}>{fmt(row.revised)}</td>
<td style={{ ...TD, textAlign: 'right', fontVariantNumeric: 'tabular-nums' }}>{fmt(row.spent)}</td>
<td style={{ ...TD, textAlign: 'right', fontVariantNumeric: 'tabular-nums', color: MUTED }}>{fmt(row.estCmpl)}</td>
</tr>
))}
</tbody>
{groupedBudget.length > 0 && (
<tfoot>
<tr>
{[
'TOTALS', fmt(budTotals.contract), fmt(budTotals.ownerCO), fmt(budTotals.revised), fmt(budTotals.spent), fmt(budTotals.estCmpl),
].map((v, i) => (
<td key={i} style={{
padding: '16px 12px', borderTop: `3px solid ${INK}`, fontWeight: 700, fontSize: i === 0 ? 13 : 17,
letterSpacing: i === 0 ? '0.2em' : undefined, textAlign: i === 0 ? 'left' : 'right',
fontVariantNumeric: 'tabular-nums', color: INK,
}}>{v}</td>
))}
</tr>
</tfoot>
)}
</table>
</div>
</div>

</div>
)}
</div>

{/* ══ FOOTER ═══════════════════════════════════════════════════ */}
<div className="lux-px rpt-foot" style={{
padding: `20px ${PAGE_X}px 22px`, display: 'flex', alignItems: 'center', justifyContent: 'space-between',
gap: 24, flexWrap: 'wrap',
}}>
<div style={{ fontWeight: 700, fontSize: 14, letterSpacing: '0.26em', textTransform: 'uppercase', color: INK }}>{BRAND_NAME || 'Cornerstake HQ'}</div>
<div style={{ fontSize: 14, color: MUTED, flex: '1 1 300px', textAlign: 'center' }}>
Confidential client report. Figures reflect the current project budget and schedule.
</div>
<div style={{ fontSize: 14, color: MUTED }}>{todayLabel}</div>
</div>
<div style={{ height: 14, background: ORANGE, flexShrink: 0 }} />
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

initializeBlock({ interface: () => <HomeownerDashboard /> });
