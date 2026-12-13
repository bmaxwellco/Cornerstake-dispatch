import { useSyncExternalStore as useSyncExternalStoreMB } from 'react';

import React, { useState, useMemo, useEffect, useDeferredValue } from 'react';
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

// Bid Variance is displayed with its sign reversed (positive shows as negative and vice versa)
const flip = (n: number) => (n === 0 ? 0 : -n);
const GREEN = '#16a34a';
const AMBER = '#E07B00';
// Green when the displayed amount is negative (good), orange when positive, neutral at zero
const signColor = (displayed: number, zero: string = INK) => (displayed < 0 ? GREEN : displayed > 0 ? AMBER : zero);

// ── Table IDs ─────────────────────────────────────────────────────────
const JOB_TABLE_ID = 'tblvUqxhBS6JYmRU1';
const BUD_TABLE_ID = 'tbllh928KBntp8uFZ';
const SCHED_TABLE_ID = 'tblgujMDrwW0l1cKo';
const LOG_TABLE_ID = 'tblDF2wZ0F3H6zN4E';
const CO_TABLE_ID = 'tblFgmRAyNyMr2GaP';

// ── Job fields ────────────────────────────────────────────────────────
const J_NAME = 'fldreXXwWHylHOUEA';
const J_STATUS = 'fldQJB69iG4WhALOC';
const J_BANK_BUD = 'fldUfu9qJfVqOu7gO'; // renamed → "Project Budget"
const J_TOTAL_EST = 'fldwr3aIfmxpCCqou';
const J_SPENT = 'fldjI66hj566VJEVM';
const J_EST_CMPL = 'fldZZGjmGGanMmlQ5';
const J_CO_TOTAL = 'fldeX00Ws0V3LWS45';
const J_PCT = 'fld8ceHfkuyl50fzL';
const J_OVER_UNDER = 'fldzvRP8aybAtFAei';
const J_ACTUAL_CO = 'fldLzhR0yFxygnd3x'; // Actual CO Date (lookup from Schedules) — scheduled CO date
const J_PROJ_CO = 'fldnu8uGUtFFWnZ38'; // Projected CO Date (formula)
const J_PERMIT_RCVD = 'fldwnvkLBA9rhWd2s'; // Actual Permit Received Date (no longer used for the timeline)
const J_START = 'fldiExiRE3oa1QoCc'; // Construction Start Date - Tied to Schedules (lookup)

// ── Budget fields ─────────────────────────────────────────────────────
const B_JOB = 'fld0mVf12vQmQqKUU';
const B_TAG = 'fld9Zdk3FQTxrM227';
const B_CATEGORY = 'flddhAjh7Vp8ovtXV';
const B_FORECAST = 'fld2jSTRmGYv6BFNv';
const B_TOTAL_CMPL = 'fld3hgFpkoO2H1seo';
const B_SPENT = 'fldolgTJ8geC4CSUJ';
const B_EST_CMPL = 'fld4tDQn6FoWhqZDA';
const B_CO = 'fldR510bVnJHa18ps';
const B_BID_VAR = 'fld9jeX1CcRMiBOxq'; // Bid Variance (currency, per budget line)
const B_DESC = 'fldMWbqrQtnveW4zU'; // Description (line item name)
const B_TASK_STATUS = 'fld16PZ16p0CKHDKT'; // Task Status
const B_BID_DOC = 'fld0dBPUnAOutVrWz'; // Bid Contracted (attachment from Bid Room)
const B_SUBS = 'fldOuqgSXRVHdV70Z'; // Contracted Subs
const B_PHASE = 'fldQX21J8BGqZZljo'; // Construction phase (incl. "Do Not Send Email")

// ── Schedule fields ───────────────────────────────────────────────────
const S_TAG = 'fldm8FjKAKgwxVogo'; // Tag (primary field)
const S_JOB = 'fldTEf5l02lMT2R0b';
const S_COMPLETED = 'fldqWvXa6GGvaCHHk';
const S_PHASE = 'fldcexhs2Crsbld7X';
const S_DESC = 'fldcoMMNX7OIjuNiB';
const S_STATUS = 'fldPbJaoGYvcFEXaR';
const S_START = 'fldyKYh18aR6XbIKj';
const S_DUE = 'fldT7x8MoPK1N9Vkq';
const S_BUDGET = 'fldoN4bMSXNhNV7sg'; // Budget Link
const S_BL_STATUS = 'fldB0eZJhePXSb9hl'; // Budget Line Status (lookup)
const S_BID_DOC = 'fldlHBDitJDRMzVEy'; // Bid Contracted (from Budget Link)
const S_SUB = 'fldCCwXH3uZn1kF9m'; // Contracted Sub (lookup)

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

function fmtDateLong(dateStr: string | null | undefined): string {
if (!dateStr) return '—';
const d = new Date(dateStr);
if (Number.isNaN(d.getTime())) return dateStr;
return d.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
}

// Latest valid date found in a lookup/date cell (handles nested arrays of strings)
function latestDate(v: unknown): Date | null {
const flat = (x: unknown): unknown[] => Array.isArray(x) ? x.flatMap(flat) : x == null ? [] : [x];
let best: Date | null = null;
flat(v).forEach(x => {
const raw = typeof x === 'string' ? x : x && typeof x === 'object' ? (x as { value?: unknown }).value : null;
if (typeof raw !== 'string') return;
const d = new Date(raw.length <= 10 ? raw + 'T00:00:00' : raw);
if (!Number.isNaN(d.getTime()) && (!best || d > best)) best = d;
});
return best;
}

// True when a cell (possibly a nested lookup array) holds any real value
function hasAny(v: unknown): boolean {
if (Array.isArray(v)) return v.some(hasAny);
if (v == null) return false;
if (typeof v === 'string') return v.trim() !== '';
return true;
}

// Flatten a select / lookup-of-select cell into a list of option names
function namesOf(v: unknown): string[] {
if (Array.isArray(v)) return v.flatMap(namesOf);
if (v == null) return [];
if (typeof v === 'string') return [v];
if (typeof v === 'object') {
const o = v as { name?: unknown; value?: unknown };
if (typeof o.name === 'string') return [o.name];
if (o.value != null) return namesOf(o.value);
}
return [];
}

// Read a cell without letting formula errors break the page
function safeCell(r: { getCellValue: (f: string) => unknown } | null | undefined, f: string): unknown {
try { return r ? r.getCellValue(f) : null; } catch { return null; }
}

// Group records by the job(s) they link to in ONE pass, so switching jobs is a map lookup
// instead of re-scanning every record in the table.
function groupByLinkedJob<T extends { getCellValue: (f: string) => unknown }>(
records: readonly T[] | null | undefined,
linkField: string,
keep?: (r: T) => boolean,
): Map<string, T[]> {
const m = new Map<string, T[]>();
if (!records) return m;
for (const r of records) {
if (keep && !keep(r)) continue;
const links = r.getCellValue(linkField) as Array<{ id: string }> | null;
if (!Array.isArray(links)) continue;
for (const l of links) {
const arr = m.get(l.id);
if (arr) arr.push(r); else m.set(l.id, [r]);
}
}
return m;
}

// Smaller thumbnail when Airtable provides one (full-size phone photos are several MB each)
function photoSrc(p: { url: string; thumbnails?: { large?: { url?: string }; small?: { url?: string } } }): string {
return p.thumbnails?.large?.url ?? p.thumbnails?.small?.url ?? p.url;
}

// Earliest valid date in a lookup/date cell
function earliestDate(v: unknown): Date | null {
const flat = (x: unknown): unknown[] => Array.isArray(x) ? x.flatMap(flat) : x == null ? [] : [x];
let best: Date | null = null;
flat(v).forEach(x => {
const raw = typeof x === 'string' ? x : x && typeof x === 'object' ? (x as { value?: unknown }).value : null;
if (typeof raw !== 'string') return;
const d = new Date(raw.length <= 10 ? raw + 'T00:00:00' : raw);
if (!Number.isNaN(d.getTime()) && (!best || d < best)) best = d;
});
return best;
}

const NO_BID_PHASES = ['Investors', 'Lending', 'Sale', 'Interior Design'];
const NO_BID_LINE_STATUSES = ['Ongoing Job Cost', 'Not Applicable'];
const RED = '#C62828';
const RED_BG = '#FDECEA';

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

function SectionTitle({ title, sub }: { title: string; sub?: string }): React.ReactElement {
return (
<div style={{
display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap',
paddingBottom: 12, borderBottom: `3px solid ${INK}`,
}}>
<h2 style={{ margin: 0, fontFamily: HEAD_FONT, fontWeight: 600, fontSize: 28, letterSpacing: '-0.01em', color: INK }}>{title}</h2>
{sub && <div style={{ fontSize: 15, color: MUTED }}>{sub}</div>}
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
<span style={{
display: 'inline-block', padding: '3px 14px', borderRadius: 999, fontSize: 14, lineHeight: 1.5,
whiteSpace: 'nowrap', ...styles[variant],
}}>{children}</span>
);
}

function Meta({ label, value }: { label: string; value: React.ReactNode }): React.ReactElement {
return (
<div>
<div style={{ ...EYEBROW, fontSize: 12, marginBottom: 8 }}>{label}</div>
<div style={{ fontFamily: HEAD_FONT, fontWeight: 500, fontSize: 22, color: INK, whiteSpace: 'nowrap' }}>{value}</div>
</div>
);
}

function Swatch({ fill, dashed }: { fill?: string; dashed?: boolean }): React.ReactElement {
return (
<div style={{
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
<div style={{ fontSize: 24, fontWeight: 600, color: INK, lineHeight: 1.2 }}>{value}</div>
</div>
</div>
);
}

function StatBlock({ label, value, note, valueColor = INK, children }: {
label: string; value: string; note?: React.ReactNode; valueColor?: string; children?: React.ReactNode;
}): React.ReactElement {
return (
<div style={{ padding: '16px 0', borderBottom: `1px solid ${RULE}`, flex: 1 }}>
<div style={{ ...EYEBROW, fontSize: 12, marginBottom: 6 }}>{label}</div>
<div style={{ fontFamily: HEAD_FONT, fontWeight: 500, fontSize: 30, color: valueColor, lineHeight: 1.15 }}>{value}</div>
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

const fmtD = (d: Date): string => d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });

function daysBetween(a: Date, b: Date): number {
return Math.round((b.getTime() - a.getTime()) / 86400000);
}

function ScheduleTimeline({ tl }: {
tl: { start: Date | null; schedCO: Date | null; projCO: Date | null; tasksTotal: number; tasksDone: number };
}): React.ReactElement {
const today = new Date(); today.setHours(0, 0, 0, 0);
const { start, schedCO, projCO, tasksTotal, tasksDone } = tl;
const ends = [schedCO, projCO].filter((d): d is Date => d != null);
if (!start || ends.length === 0) {
return <Empty>Not enough dates to draw a timeline (needs a construction start date and a scheduled or projected CO date)</Empty>;
}
const lastCO = ends.reduce((a, b) => (b > a ? b : a));
const end = lastCO > today ? lastCO : today;
const span = Math.max(1, end.getTime() - start.getTime());
const pos = (d: Date) => Math.min(100, Math.max(0, ((d.getTime() - start.getTime()) / span) * 100));
const todayPos = pos(today);
const pctElapsed = Math.round(todayPos);
// Scheduled CO is the actual date; Projected CO is the formula's estimate. Positive = actual lands after the projection.
const variance = schedCO && projCO ? daysBetween(projCO, schedCO) : null;
// Scheduled (actual) vs projected CO: green if on/before the projection, orange if up to 10 days after, red if more than 10 days after
const varColor = variance == null ? INK : variance <= 0 ? GREEN : variance <= 10 ? AMBER : RED;

const Marker = ({ d, color, label }: { d: Date; color: string; label: string }) => (
<div title={`${label}: ${fmtD(d)}`} style={{
position: 'absolute', left: `${pos(d)}%`, top: -8, bottom: -8, width: 0, borderLeft: `3px solid ${color}`,
}} />
);

const Legend = ({ color, label, d, dashed }: { color: string; label: string; d: Date | null; dashed?: boolean }) => (
<div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
<span style={{ width: 14, height: 14, background: dashed ? 'transparent' : color, border: dashed ? `2px dashed ${color}` : 'none', display: 'inline-block', boxSizing: 'border-box' }} />
<div>
<div style={{ ...EYEBROW, fontSize: 11, letterSpacing: '0.14em' }}>{label}</div>
<div style={{ fontSize: 17, fontWeight: 600, color: INK }}>{d ? fmtD(d) : '—'}</div>
</div>
</div>
);

return (
<div className="avoid-break" style={{ padding: '22px 0 8px' }}>
<div style={{ position: 'relative', height: 22, background: PANEL, margin: '12px 0 22px', border: `1px solid ${RULE}` }}>
<div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: `${todayPos}%`, background: ORANGE }} />
{schedCO && <Marker d={schedCO} color={varColor} label="Scheduled CO" />}
{projCO && <Marker d={projCO} color={ATTN} label="Projected CO" />}
<div title="Today" style={{ position: 'absolute', left: `${todayPos}%`, top: -8, bottom: -8, width: 0, borderLeft: `3px dotted ${INK}` }} />
</div>
<div style={{ display: 'flex', gap: '16px 36px', flexWrap: 'wrap', alignItems: 'flex-start' }}>
<Legend color={MUTED} label="Construction start" d={start} />
<Legend color={ORANGE} label={`Today · ${pctElapsed}% of timeline`} d={today} />
<Legend color={varColor} label="Scheduled CO" d={schedCO} />
<Legend color={ATTN} label="Projected CO (Job Name)" d={projCO} />
</div>
<div style={{ fontSize: 15, color: MUTED, marginTop: 14 }}>
{tasksTotal > 0 && <span>{tasksDone} of {tasksTotal} schedule tasks complete</span>}
{variance != null && (
<span>{tasksTotal > 0 ? ' · ' : ''}Scheduled CO is{' '}
<span style={{ color: varColor, fontWeight: 600 }}>
{variance === 0 ? 'on the projected date' : `${Math.abs(variance)} day${Math.abs(variance) !== 1 ? 's' : ''} ${variance > 0 ? 'after' : 'before'} the projected CO`}
</span>
</span>
)}
</div>
</div>
);
}

function HomeownerDashboard(): React.ReactElement {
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
const budTable = base.getTableByIdIfExists(BUD_TABLE_ID);
const schedTable = base.getTableByIdIfExists(SCHED_TABLE_ID);
const logTable = base.getTableByIdIfExists(LOG_TABLE_ID);
const coTable = base.getTableByIdIfExists(CO_TABLE_ID);

const jobRecords = useRecords(jobTable, { fields: [J_NAME, J_STATUS, J_BANK_BUD, J_TOTAL_EST, J_SPENT, J_EST_CMPL, J_CO_TOTAL, J_PCT, J_OVER_UNDER, J_ACTUAL_CO, J_START, J_PERMIT_RCVD, J_PROJ_CO] });
const budRecords = useRecords(budTable, { fields: [B_TAG, B_JOB, B_CATEGORY, B_FORECAST, B_TOTAL_CMPL, B_SPENT, B_EST_CMPL, B_CO, B_BID_VAR, B_DESC, B_TASK_STATUS, B_BID_DOC, B_SUBS] });
const schedRecords = useRecords(schedTable, { fields: [S_TAG, S_JOB, S_COMPLETED, S_PHASE, S_DESC, S_STATUS, S_START, S_DUE, S_BUDGET, S_BL_STATUS, S_BID_DOC, S_SUB] });
const logRecords = useRecords(logTable, { fields: [L_JOB, L_CREATED, L_PHOTOS, L_NOTES] });
const coRecords = useRecords(coTable, { fields: [CO_JOB_NAME, CO_JOB_LOOKUP, CO_AMOUNT, CO_DATE, CO_NOTES, CO_BILL] });

// The dropdown updates instantly; the heavy report below follows a beat later (deferred)
const [pickedJobId, setPickedJobId] = useState<string>('');
// Jump straight to a job when another page (House Plans & Specs - Schedule View) hands one over
useEffect(() => {
if (!jobRecords || pickedJobId) return;
try {
const want = window.localStorage.getItem('luxOpenJobId');
if (!want) return;
if (jobRecords.some(r => r.id === want)) setPickedJobId(want);
window.localStorage.removeItem('luxOpenJobId');
} catch { /* storage unavailable */ }
}, [jobRecords, pickedJobId]);
const selectedJobId = useDeferredValue(pickedJobId);
const isSwitching = pickedJobId !== selectedJobId;

// One-time (per data change) indexes by job — switching jobs becomes a lookup, not a table scan
const schedByJob = useMemo(() => groupByLinkedJob(schedRecords, S_JOB), [schedRecords]);
const budByJob = useMemo(() => groupByLinkedJob(budRecords, B_JOB), [budRecords]);
const logByJob = useMemo(() => {
const cutoff = new Date(); cutoff.setDate(cutoff.getDate() - 7); cutoff.setHours(0, 0, 0, 0);
return groupByLinkedJob(logRecords, L_JOB, r => {
const created = r.getCellValue(L_CREATED) as string | null;
return created != null && new Date(created) >= cutoff;
});
}, [logRecords]);
const coIndex = useMemo(() => {
const flatten = (v: unknown): unknown[] =>
Array.isArray(v) ? v.flatMap(flatten) : v == null ? [] : [v];
const toText = (x: unknown): string =>
typeof x === 'string' ? x
: x && typeof x === 'object' ? String((x as { name?: unknown; value?: unknown }).name ?? (x as { value?: unknown }).value ?? '')
: x == null ? '' : String(x);
const byJobId = new Map<string, Array<{ r: NonNullable<typeof coRecords>[number]; i: number }>>();
const byName = new Map<string, Array<{ r: NonNullable<typeof coRecords>[number]; i: number }>>();
(coRecords ?? []).forEach((r, i) => {
flatten(r.getCellValue(CO_JOB_LOOKUP)).forEach(j => {
const id = j && typeof j === 'object' ? (j as { id?: string }).id : undefined;
if (!id) return;
const arr = byJobId.get(id);
if (arr) { if (arr[arr.length - 1].i !== i) arr.push({ r, i }); } else byJobId.set(id, [{ r, i }]);
});
flatten(r.getCellValue(CO_JOB_NAME)).forEach(x => {
const t = toText(x).trim();
if (!t) return;
const arr = byName.get(t);
if (arr) { if (arr[arr.length - 1].i !== i) arr.push({ r, i }); } else byName.set(t, [{ r, i }]);
});
});
return { byJobId, byName };
}, [coRecords]);

// Collapse expanded budget categories when switching jobs (keeps the table small)
useEffect(() => { setExpandedCats({}); }, [selectedJobId]);

const projectOptions = useMemo(() => {
if (!jobRecords) return [];
const cutoff = new Date(); cutoff.setHours(0, 0, 0, 0); cutoff.setDate(cutoff.getDate() - 90);
return [...jobRecords]
.filter(r => r.getCellValue(J_NAME))
.filter(r => {
const status = (r.getCellValue(J_STATUS) as { name: string } | null)?.name ?? '';
if (status === 'On Hold') return false;
if (status === 'Complete') {
const done = latestDate(r.getCellValue(J_ACTUAL_CO));
if (done && done < cutoff) return false;
}
return true;
})
.sort((a, b) => String(a.getCellValue(J_NAME) ?? '').localeCompare(String(b.getCellValue(J_NAME) ?? '')))
.map(r => ({ value: r.id, label: String(r.getCellValue(J_NAME) ?? '') }));
}, [jobRecords]);

const selectedJob = useMemo(() =>
jobRecords?.find(r => r.id === selectedJobId) ?? null,
[selectedJobId, jobRecords]);

const jobName = selectedJob ? String(selectedJob.getCellValue(J_NAME) ?? '') : '';

// KPI values
const projectBudget = parseNum(selectedJob?.getCellValue(J_BANK_BUD));
const spentToDate = parseNum(selectedJob?.getCellValue(J_SPENT));
const totalEst = parseNum(selectedJob?.getCellValue(J_TOTAL_EST));
const estComplete = parseNum(selectedJob?.getCellValue(J_EST_CMPL));
const changeOrders = parseNum(selectedJob?.getCellValue(J_CO_TOTAL));
const overUnder = parseNum(selectedJob?.getCellValue(J_OVER_UNDER));
const pctComplete = selectedJob?.getCellValue(J_PCT) ?? null;
const pctNum = parseFloat(fmtPct(pctComplete)) || 0;

const jobStatusName = (selectedJob?.getCellValue(J_STATUS) as { name: string } | null)?.name ?? '';
const overUnderColor = overUnder <= 0 ? '#16a34a' : '#dc2626';

// Pie chart data
const pieData = useMemo(() => {
if (!selectedJob || projectBudget === 0) return [];
const remaining = Math.max(0, projectBudget - spentToDate);
return [
{ name: 'Spent to Date', value: spentToDate, fill: ORANGE },
{ name: 'Remaining', value: remaining, fill: INK },
];
}, [selectedJob, projectBudget, spentToDate]);
const pieTotal = pieData.reduce((s, d) => s + d.value, 0);

// Schedule: next 3 weeks (not completed, start date within 21 days)
const upcomingTasks = useMemo(() => {
if (!selectedJobId || !schedRecords) return [];
const today = new Date(); today.setHours(0, 0, 0, 0);
const limit = new Date(today); limit.setDate(today.getDate() + 21);

return (schedByJob.get(selectedJobId) ?? [])
.filter(r => {
if (r.getCellValue(S_COMPLETED)) return false;
const startStr = r.getCellValue(S_START) as string | null;
const dueStr = r.getCellValue(S_DUE) as string | null;
const ref = startStr || dueStr;
if (!ref) return false;
const d = new Date(ref + 'T00:00:00');
return d >= today && d <= limit;
})
.map(r => ({
id: r.id,
phase: (r.getCellValue(S_PHASE) as { name: string } | null)?.name ?? '',
desc: (r.getCellValue(S_DESC) as { name: string } | null)?.name ?? '',
status: r.getCellValue(S_STATUS) as { name: string; color?: string } | null,
start: r.getCellValue(S_START) as string | null,
due: r.getCellValue(S_DUE) as string | null,
needsBid: (() => {
const phase = (r.getCellValue(S_PHASE) as { name: string } | null)?.name ?? '';
if (NO_BID_PHASES.includes(phase)) return false;
if (!hasAny(r.getCellValue(S_BUDGET))) return false; // no budget line = nothing to bid
if (namesOf(r.getCellValue(S_BL_STATUS)).some(n => NO_BID_LINE_STATUSES.includes(n))) return false;
return !(hasAny(r.getCellValue(S_BID_DOC)) || hasAny(r.getCellValue(S_SUB)));
})(),
}))
.sort((a, b) => {
const da = a.start ? new Date(a.start + 'T00:00:00').getTime() : Infinity;
const db = b.start ? new Date(b.start + 'T00:00:00').getTime() : Infinity;
return da - db;
});
}, [selectedJobId, schedRecords, schedByJob]);

// Timeline: construction start → CO dates, with today's position
const timeline = useMemo(() => {
if (!selectedJobId || !selectedJob) return null;
// Construction start = Construction Start Date (lookup on Job Name)
const start = earliestDate(safeCell(selectedJob, J_START));
// Scheduled CO = Actual CO Date (lookup on Job Name)
const schedCO: Date | null = latestDate(safeCell(selectedJob, J_ACTUAL_CO));
let tasksTotal = 0, tasksDone = 0;
(schedByJob.get(selectedJobId) ?? []).forEach(r => {
tasksTotal += 1;
if (r.getCellValue(S_COMPLETED)) tasksDone += 1;
});
const projCO = latestDate(safeCell(selectedJob, J_PROJ_CO));
return { start, schedCO, projCO, tasksTotal, tasksDone };
}, [selectedJobId, selectedJob, schedByJob]);

// Daily logs: last 7 days
const recentLogs = useMemo(() => {
if (!selectedJobId) return [];

return [...(logByJob.get(selectedJobId) ?? [])]
.sort((a, b) =>
new Date(b.getCellValue(L_CREATED) as string || '').getTime() -
new Date(a.getCellValue(L_CREATED) as string || '').getTime()
)
.map(r => ({
id: r.id,
created: r.getCellValue(L_CREATED) as string | null,
photos: r.getCellValue(L_PHOTOS) as Array<{ url: string; filename: string }> | null,
notes: r.getCellValue(L_NOTES) as string | null,
}));
}, [selectedJobId, logByJob]);

// Change orders for this job — all
const jobCOs = useMemo(() => {
if (!selectedJobId || !coRecords) return [];
// Primary match: lookup field traces CO → Budget → Job record. Fallback: job name (older records).
const seen = new Map<string, { r: (typeof coRecords)[number]; i: number }>();
(coIndex.byJobId.get(selectedJobId) ?? []).forEach(e => seen.set(e.r.id, e));
const target = (jobName || '').trim();
if (target) (coIndex.byName.get(target) ?? []).forEach(e => { if (!seen.has(e.r.id)) seen.set(e.r.id, e); });
return [...seen.values()]
.sort((a, b) => a.i - b.i)
.map(e => e.r)
.map(r => ({
id: r.id,
amount: parseNum(r.getCellValue(CO_AMOUNT)),
date: r.getCellValue(CO_DATE) as string | null,
notes: r.getCellValue(CO_NOTES) as string | null,
billCust: r.getCellValue(CO_BILL) as boolean | null,
}))
.sort((a, b) => new Date(b.date || '').getTime() - new Date(a.date || '').getTime());
}, [selectedJobId, coRecords, coIndex, jobName]);

// Only change orders billed to the client — shown in the full-width list
const billedCOs = useMemo(() => jobCOs.filter(co => co.billCust === true), [jobCOs]);

// Grouped budget
const groupedBudget = useMemo(() => {
if (!selectedJobId || !budRecords) return [];
type Line = { id: string; name: string; forecast: number; totalCmpl: number; spent: number; estCmpl: number; co: number; bidVar: number };
type G = { forecast: number; totalCmpl: number; spent: number; estCmpl: number; co: number; bidVar: number; lines: Line[] };
const groups: Record<string, G> = {};
(budByJob.get(selectedJobId) ?? [])
.forEach(r => {
const cat = (r.getCellValue(B_CATEGORY) as { name: string } | null)?.name ?? 'Uncategorized';
if (!groups[cat]) groups[cat] = { forecast: 0, totalCmpl: 0, spent: 0, estCmpl: 0, co: 0, bidVar: 0, lines: [] };
groups[cat].forecast += parseNum(r.getCellValue(B_FORECAST));
groups[cat].totalCmpl += parseNum(r.getCellValue(B_TOTAL_CMPL));
groups[cat].spent += parseNum(r.getCellValue(B_SPENT));
groups[cat].estCmpl += parseNum(r.getCellValue(B_EST_CMPL));
groups[cat].co += parseNum(r.getCellValue(B_CO));
groups[cat].bidVar += parseNum(r.getCellValue(B_BID_VAR));
const lineName = namesOf(r.getCellValue(B_DESC))[0] || String(r.getCellValue(B_TAG) ?? '') || 'Line item';
groups[cat].lines.push({
id: r.id, name: lineName,
forecast: parseNum(r.getCellValue(B_FORECAST)),
totalCmpl: parseNum(r.getCellValue(B_TOTAL_CMPL)),
spent: parseNum(r.getCellValue(B_SPENT)),
estCmpl: parseNum(r.getCellValue(B_EST_CMPL)),
co: parseNum(r.getCellValue(B_CO)),
bidVar: parseNum(r.getCellValue(B_BID_VAR)),
});
});

return Object.entries(groups)
.sort(([a], [b]) => {
const na = parseInt(a, 10), nb = parseInt(b, 10);
if (!Number.isNaN(na) && !Number.isNaN(nb)) return na - nb;
return a.localeCompare(b, undefined, { numeric: true, sensitivity: 'base' });
})
.map(([cat, v]) => ({ cat, ...v }));
}, [selectedJobId, budRecords, budByJob]);

// Contingency: Est to Complete summed across this job's contingency budget lines
const contingencyEstCmpl = useMemo(() =>
groupedBudget
.filter(g => /contingenc/i.test(g.cat))
.reduce((sum, g) => sum + g.estCmpl, 0),
[groupedBudget]);

const budTotals = useMemo(() =>
groupedBudget.reduce((acc, r) => ({
forecast: acc.forecast + r.forecast,
totalCmpl: acc.totalCmpl + r.totalCmpl,
spent: acc.spent + r.spent,
estCmpl: acc.estCmpl + r.estCmpl,
co: acc.co + r.co,
bidVar: acc.bidVar + r.bidVar,
}), { forecast: 0, totalCmpl: 0, spent: 0, estCmpl: 0, co: 0, bidVar: 0 }),
[groupedBudget]);

// Bid status: budget lines for this job, excluding ongoing job costs
const bidLines = useMemo(() => {
if (!selectedJobId || !budRecords) return [];
return (budByJob.get(selectedJobId) ?? [])
.map(r => {
const status = namesOf(r.getCellValue(B_TASK_STATUS))[0] ?? '';
return {
id: r.id,
name: namesOf(r.getCellValue(B_DESC))[0] || String(r.getCellValue(B_TAG) ?? '') || 'Line item',
cat: (r.getCellValue(B_CATEGORY) as { name: string } | null)?.name ?? 'Uncategorized',
status,
phase: namesOf(r.getCellValue(B_PHASE))[0] ?? '',
forecast: parseNum(r.getCellValue(B_FORECAST)),
accepted: hasAny(r.getCellValue(B_BID_DOC)) || hasAny(r.getCellValue(B_SUBS)),
};
})
.filter(l => l.status !== 'Ongoing Job Cost' && l.status !== 'Not Applicable' &&
l.status !== 'Complete' && l.status !== 'Out for Bid' && l.status !== 'Bids in Review' &&
l.phase !== 'Do Not Send Email')
.sort((a, b) => {
// Outstanding first, then by the category's leading number (1-30); un-numbered categories last
const catNum = (c: string) => { const m = /^\s*(\d+)/.exec(c); return m ? parseInt(m[1], 10) : Number.MAX_SAFE_INTEGER; };
return Number(a.accepted) - Number(b.accepted) ||
catNum(a.cat) - catNum(b.cat) ||
a.cat.localeCompare(b.cat, undefined, { numeric: true, sensitivity: 'base' }) ||
a.name.localeCompare(b.name);
});
}, [selectedJobId, budRecords, budByJob]);
const bidAccepted = bidLines.filter(l => l.accepted).length;
const bidOutstanding = bidLines.length - bidAccepted;

const [expandedCats, setExpandedCats] = useState<Record<string, boolean>>({});
const allExpanded = groupedBudget.length > 0 && groupedBudget.every(g => expandedCats[g.cat]);

const todayLabel = new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });

const printStyles = `
@import url('https://fonts.googleapis.com/css2?family=Inter+Tight:wght@400;500;600;700&display=swap');
@media print {
body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
* { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
.no-print { display: none !important; }
.print-break { page-break-before: always; }
.avoid-break { page-break-inside: avoid; }
.lux-print { zoom: 0.62; }
.lux-px { padding-left: 6px !important; padding-right: 6px !important; padding-top: 10px !important; padding-bottom: 10px !important; }
.lux-stack { gap: 18px !important; }
.lux-print td, .lux-print th { padding-top: 5px !important; padding-bottom: 5px !important; }
.print-break { page-break-before: auto !important; }
.pie-wrapper, .pie-wrapper .recharts-responsive-container { width: 380px !important; min-width: 380px !important; }
img { display: block !important; max-width: 100% !important; }
}
@page { margin: 0.4in; size: letter; }
`;

const PAGE_X = isMobile ? 12 : 56;

return (
<div className="lux-print" style={{ background: '#fff', minHeight: '100%', fontFamily: BODY_FONT, color: INK, display: 'flex', flexDirection: 'column' }}>
<style>{printStyles}</style>

<div style={{ flex: 1 }}>
{/* ══ HEADER ═══════════════════════════════════════════════════ */}
<div className="lux-px" style={{ padding: `40px ${PAGE_X}px 0` }}>
<div style={{ display: 'flex', alignItems: 'center', gap: isMobile ? 14 : 28, flexWrap: 'wrap', paddingBottom: isMobile ? 16 : 26 }}>
<LuxMark size={isMobile ? 52 : 76} />
<div style={{ flex: isMobile ? '1 1 0' : '1 1 320px', minWidth: 0 }}>
<div style={{ ...EYEBROW, fontSize: isMobile ? 11 : 14, letterSpacing: isMobile ? '0.14em' : '0.24em', marginBottom: 6 }}>
Internal Job Update{BRAND_NAME ? ` · ${BRAND_NAME}` : ''}
</div>
<div style={{ fontFamily: HEAD_FONT, fontWeight: 600, fontSize: isMobile ? 28 : 40, lineHeight: 1.1, letterSpacing: '-0.02em', color: INK }}>
{selectedJob ? jobName : 'Internal Job Update'}
</div>
</div>
<div style={{ display: 'flex', gap: 40, alignItems: 'center', flexWrap: 'wrap' }}>
<Meta label="Report Date" value={todayLabel} />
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
value={pickedJobId}
onChange={e => setPickedJobId(e.target.value)}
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
<div style={{ fontFamily: HEAD_FONT, fontSize: 30, fontWeight: 600, color: INK }}>Select a project above</div>
<div style={{ fontSize: 17, color: MUTED }}>The internal job update will load here.</div>
</div>
) : (
<div className="lux-px lux-stack" style={{ padding: `32px ${PAGE_X}px 40px`, display: 'flex', flexDirection: 'column', gap: 44, opacity: isSwitching ? 0.5 : 1, transition: 'opacity 0.15s' }}>

{/* ══ KEY FIGURES ════════════════════════════════════════ */}
<div>
<div style={{ ...EYEBROW, color: INK, fontWeight: 700, letterSpacing: '0.24em', marginBottom: 22, display: 'flex', alignItems: 'center', gap: 10 }}>
<span style={{ width: 12, height: 12, background: ORANGE, display: 'inline-block' }} />
Key Figures
</div>
<div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(230px, 100%), 1fr))', gap: '24px 32px' }}>
<KeyFigure label="Project Budget" value={fmt(projectBudget)} fill={INK} />
<KeyFigure label="Spent to Date" value={fmt(spentToDate)} fill={ORANGE} />
<KeyFigure label="Total Est @ Completion" value={fmt(totalEst)} fill="#3A3A3A" />
<KeyFigure label="Est to Complete" value={fmt(estComplete)} dashed />
</div>
</div>

{/* ══ BUDGET OVERVIEW + STATS ════════════════════════════ */}
<div className="avoid-break" style={{ display: 'flex', gap: isMobile ? 24 : 48, flexWrap: 'wrap', alignItems: 'stretch' }}>
<div style={{ flex: '1 1 340px', minWidth: isMobile ? 0 : 300, display: 'flex', flexDirection: 'column' }}>
<SectionTitle title="Budget overview" sub="Spent vs. remaining of project budget" />
{pieData.length > 0 ? (
<div className="pie-wrapper" style={{ width: '100%', minWidth: isMobile ? 0 : 280, paddingTop: 12 }}>
<ResponsiveContainer width="100%" height={250}>
<PieChart>
<Pie data={pieData} cx="50%" cy="50%" innerRadius={70} outerRadius={100} dataKey="value" isAnimationActive={false} paddingAngle={2} stroke="#fff" strokeWidth={2}>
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
<div style={{ marginTop: 'auto' }}>
<StatBlock label="Contingency Est to Complete" value={fmt(contingencyEstCmpl)} />
</div>
</div>

<div style={{ flex: '1 1 300px', minWidth: isMobile ? 0 : 260, display: 'flex', flexDirection: 'column' }}>
<SectionTitle title="Status" />
<StatBlock label="Change Orders" value={fmt(changeOrders)} note={`${jobCOs.length} order${jobCOs.length !== 1 ? 's' : ''}`} />
<StatBlock
label="Over/(Under) Bank Budget"
value={fmt(overUnder)}
valueColor={signColor(overUnder)}
note={overUnder < 0 ? <span style={{ color: GREEN, fontWeight: 600 }}>Under budget</span> : overUnder > 0 ? <span style={{ color: AMBER, fontWeight: 600 }}>Over budget</span> : 'On budget'}
/>
<StatBlock
label="Bid Variance"
value={fmt(flip(budTotals.bidVar))}
valueColor={signColor(flip(budTotals.bidVar))}
note={budTotals.bidVar > 0 ? 'Bought out under budget' : budTotals.bidVar < 0 ? 'Bought out over budget' : 'No bid variance to date'}
/>
<StatBlock label="% Complete" value={fmtPct(pctComplete)}>
<div style={{ marginTop: 12, height: 6, background: RULE, overflow: 'hidden' }}>
<div style={{ width: `${Math.min(100, pctNum)}%`, height: '100%', background: ORANGE }} />
</div>
</StatBlock>
</div>
</div>

{/* ══ SCHEDULE TIMELINE ══════════════════════════════════ */}
<div>
<SectionTitle title="Schedule timeline" sub="Construction start to certificate of occupancy" />
{timeline && <ScheduleTimeline tl={timeline} />}
</div>

{/* ══ SCHEDULE SNAPSHOT ══════════════════════════════════ */}
<div>
<SectionTitle
title="Schedule snapshot — next 3 weeks"
sub={`${upcomingTasks.length} upcoming task${upcomingTasks.length !== 1 ? 's' : ''}${upcomingTasks.some(t => t.needsBid) ? ' · red = no contracted bid yet' : ''}`}
/>
{upcomingTasks.length === 0 ? (
<Empty>No tasks scheduled in the next 3 weeks</Empty>
) : (
<div style={{ overflowX: 'auto', margin: '0 -12px' }}>
<table data-mobile-cards style={{ width: '100%', borderCollapse: 'collapse' }}>
<thead>
<tr>
{['Phase', 'Activity', 'Start', 'Due', 'Status'].map(col => (
<th key={col} style={{ ...TH, textAlign: 'left' }}>{col}</th>
))}
</tr>
</thead>
<tbody>
{upcomingTasks.map(task => {
const isToday = task.start === new Date().toISOString().slice(0, 10);
return (
<tr key={task.id} style={{ background: task.needsBid ? RED_BG : isToday ? PANEL : 'transparent' }}>
<td style={{ ...TD, color: task.needsBid ? RED : MUTED }}>{task.phase || '—'}</td>
<td style={{ ...TD, fontWeight: 600, color: task.needsBid ? RED : INK }}>
{isToday && <span style={{ display: 'inline-block', width: 9, height: 9, background: ORANGE, marginRight: 10 }} />}
{task.desc || '—'}
</td>
<td style={{ ...TD, color: task.needsBid ? RED : MUTED, whiteSpace: 'nowrap' }}>{fmtDate(task.start)}</td>
<td style={{ ...TD, color: task.needsBid ? RED : MUTED, whiteSpace: 'nowrap' }}>{fmtDate(task.due)}</td>
<td style={TD}>
{task.status?.name ? <Chip>{task.status.name}</Chip> : <span style={{ color: MUTED }}>—</span>}
</td>
</tr>
);
})}
</tbody>
</table>
</div>
)}
</div>

{/* ══ LAST WEEK ON SITE ══════════════════════════════════ */}
<div>
<SectionTitle
title="Last week on site"
sub={`${recentLogs.length} log entr${recentLogs.length !== 1 ? 'ies' : 'y'}`}
/>
{recentLogs.length === 0 ? (
<Empty>No daily logs in the past 7 days</Empty>
) : (
<div>
{recentLogs.map(log => {
const photos = Array.isArray(log.photos) ? log.photos.slice(0, 6) : [];
return (
<div key={log.id} className="avoid-break" style={{ padding: '22px 0', borderBottom: `1px solid ${RULE}` }}>
<div style={{ ...EYEBROW, color: INK, fontWeight: 700, marginBottom: 10, display: 'flex', alignItems: 'center', gap: 10 }}>
<span style={{ width: 10, height: 10, background: ORANGE, display: 'inline-block' }} />
{fmtDateLong(log.created)}
</div>
{log.notes && (
<div style={{ fontSize: 17, color: INK, marginBottom: photos.length > 0 ? 16 : 0, lineHeight: 1.6, maxWidth: 760, whiteSpace: 'pre-wrap' }}>
{log.notes}
</div>
)}
{photos.length > 0 && (
<div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
{photos.map((photo, pi) => (
<div key={pi} style={{ width: 160, height: 120, overflow: 'hidden', background: PANEL, flexShrink: 0 }}>
<img src={photoSrc(photo)} alt={photo.filename} decoding="async" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
</div>
))}
</div>
)}
</div>
);
})}
</div>
)}
</div>

{/* ══ APPROVED CHANGE ORDERS (billed to customer only) ═══ */}
{billedCOs.length > 0 && (
<div className="avoid-break">
<SectionTitle
title="Approved change orders"
sub={`${billedCOs.length} item${billedCOs.length !== 1 ? 's' : ''} · Total ${fmt(billedCOs.reduce((s, c) => s + c.amount, 0))}`}
/>
<div style={{ margin: '0 -12px' }}>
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
<td style={{ ...TD, color: co.amount >= 0 ? ATTN : INK, fontWeight: 700, textAlign: 'right', whiteSpace: 'nowrap' }}>
{co.amount >= 0 ? '+' : ''}{fmt(co.amount)}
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
<SectionTitle title="Project budget summary" sub="Grouped by construction category — click a category to show its line items" />
{groupedBudget.length > 0 && (
<div className="no-print" style={{ padding: '10px 0 0' }}>
<button
onClick={() => setExpandedCats(allExpanded ? {} : Object.fromEntries(groupedBudget.map(g => [g.cat, true])))}
style={{ padding: '6px 14px', fontSize: 12, fontWeight: 700, letterSpacing: '0.16em', textTransform: 'uppercase', fontFamily: BODY_FONT, background: '#fff', color: INK, border: `1.5px solid ${INK}`, borderRadius: 8, cursor: 'pointer' }}
>
{allExpanded ? 'Collapse all' : 'Expand all'}
</button>
</div>
)}
<div style={{ overflowX: 'auto', margin: '0 -12px' }}>
<table data-mobile-cards style={{ width: '100%', borderCollapse: 'collapse' }}>
<thead>
<tr>
{['Category', 'Project Budget', 'Change Orders', 'Spent to Date', 'Total @ Complete', 'Est to Complete', 'Bid Variance'].map((col, i) => (
<th key={col} style={{ ...TH, textAlign: i === 0 ? 'left' : 'right' }}>{col}</th>
))}
</tr>
</thead>
<tbody>
{groupedBudget.length === 0 ? (
<tr>
<td colSpan={7} style={{ ...TD, textAlign: 'center', color: MUTED, padding: '28px 12px' }}>
No budget data for this project
</td>
</tr>
) : groupedBudget.map(row => (
<React.Fragment key={row.cat}>
<tr onClick={() => setExpandedCats(prev => ({ ...prev, [row.cat]: !prev[row.cat] }))} style={{ cursor: 'pointer' }}>
<td style={{ ...TD, fontWeight: 600 }}>
<span style={{ display: 'inline-block', width: 18, color: ORANGE, fontSize: 13 }}>{expandedCats[row.cat] ? '▼' : '▶'}</span>
{row.cat}
<span style={{ color: MUTED, fontWeight: 400, fontSize: 14, marginLeft: 10 }}>{row.lines.length} line{row.lines.length !== 1 ? 's' : ''}</span>
</td>
<td style={{ ...TD, textAlign: 'right', fontVariantNumeric: 'tabular-nums' }}>{fmt(row.forecast)}</td>
<td style={{ ...TD, textAlign: 'right', fontVariantNumeric: 'tabular-nums', color: row.co !== 0 ? ATTN : MUTED, fontWeight: row.co !== 0 ? 600 : 400 }}>{fmt(row.co)}</td>
<td style={{ ...TD, textAlign: 'right', fontVariantNumeric: 'tabular-nums' }}>{fmt(row.spent)}</td>
<td style={{ ...TD, textAlign: 'right', fontVariantNumeric: 'tabular-nums' }}>{fmt(row.totalCmpl)}</td>
<td style={{ ...TD, textAlign: 'right', fontVariantNumeric: 'tabular-nums', color: MUTED }}>{fmt(row.estCmpl)}</td>
<td style={{ ...TD, textAlign: 'right', fontVariantNumeric: 'tabular-nums', color: signColor(flip(row.bidVar), MUTED), fontWeight: row.bidVar !== 0 ? 600 : 400 }}>{fmt(flip(row.bidVar))}</td>
</tr>
{expandedCats[row.cat] && [...row.lines].sort((a, b) => a.name.localeCompare(b.name)).map(line => (
<tr key={line.id} style={{ background: PANEL }}>
<td style={{ ...TD, padding: '9px 12px 9px 42px', fontSize: 15, color: INK }}>{line.name}</td>
<td style={{ ...TD, padding: '9px 12px', fontSize: 15, textAlign: 'right', fontVariantNumeric: 'tabular-nums' }}>{fmt(line.forecast)}</td>
<td style={{ ...TD, padding: '9px 12px', fontSize: 15, textAlign: 'right', fontVariantNumeric: 'tabular-nums', color: line.co !== 0 ? ATTN : MUTED }}>{fmt(line.co)}</td>
<td style={{ ...TD, padding: '9px 12px', fontSize: 15, textAlign: 'right', fontVariantNumeric: 'tabular-nums' }}>{fmt(line.spent)}</td>
<td style={{ ...TD, padding: '9px 12px', fontSize: 15, textAlign: 'right', fontVariantNumeric: 'tabular-nums' }}>{fmt(line.totalCmpl)}</td>
<td style={{ ...TD, padding: '9px 12px', fontSize: 15, textAlign: 'right', fontVariantNumeric: 'tabular-nums', color: MUTED }}>{fmt(line.estCmpl)}</td>
<td style={{ ...TD, padding: '9px 12px', fontSize: 15, textAlign: 'right', fontVariantNumeric: 'tabular-nums', color: signColor(flip(line.bidVar), MUTED) }}>{fmt(flip(line.bidVar))}</td>
</tr>
))}
</React.Fragment>
))}
</tbody>
{groupedBudget.length > 0 && (
<tfoot>
<tr>
{[
'TOTALS', fmt(budTotals.forecast), fmt(budTotals.co), fmt(budTotals.spent), fmt(budTotals.totalCmpl), fmt(budTotals.estCmpl), fmt(flip(budTotals.bidVar)),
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

{/* ══ BID STATUS ═════════════════════════════════════════ */}
<div>
<SectionTitle title="Budget line items — bid status" sub="Excludes ongoing job costs, not-applicable, complete, in-bid, and do-not-email lines" />
{bidLines.length === 0 ? (
<Empty>No bid-tracked budget lines for this project</Empty>
) : (
<>
<div style={{ display: 'flex', gap: 48, flexWrap: 'wrap', padding: '18px 0' }}>
<KeyFigure label="Accepted bids" value={String(bidAccepted)} fill={INK} />
<KeyFigure label="Outstanding" value={String(bidOutstanding)} fill={ORANGE} />
<KeyFigure label="Total line items" value={String(bidLines.length)} dashed />
</div>
<div style={{ height: 6, background: RULE, overflow: 'hidden', marginBottom: 12 }}>
<div style={{ width: `${(bidAccepted / bidLines.length) * 100}%`, height: '100%', background: ORANGE }} />
</div>
<div style={{ overflowX: 'auto', margin: '0 -12px' }}>
<table data-mobile-cards style={{ width: '100%', borderCollapse: 'collapse' }}>
<thead>
<tr>
{['Line item', 'Category', 'Budget status', 'Project Budget', 'Bid'].map((col, i) => (
<th key={col} style={{ ...TH, textAlign: i === 3 ? 'right' : 'left' }}>{col}</th>
))}
</tr>
</thead>
<tbody>
{bidLines.map(l => (
<tr key={l.id}>
<td style={{ ...TD, fontWeight: 600 }}>{l.name}</td>
<td style={{ ...TD, color: MUTED }}>{l.cat}</td>
<td style={{ ...TD, color: MUTED }}>{l.status || '—'}</td>
<td style={{ ...TD, textAlign: 'right', fontVariantNumeric: 'tabular-nums' }}>{fmt(l.forecast)}</td>
<td style={TD}>{l.accepted ? <Chip variant="solid">Accepted</Chip> : <Chip variant="orange">Outstanding</Chip>}</td>
</tr>
))}
</tbody>
</table>
</div>
</>
)}
</div>

</div>
)}
</div>

{/* ══ FOOTER ═══════════════════════════════════════════════════ */}
<div className="lux-px" style={{
padding: `20px ${PAGE_X}px 22px`, display: 'flex', alignItems: 'center', justifyContent: 'space-between',
gap: 24, flexWrap: 'wrap',
}}>
<div style={{ fontWeight: 700, fontSize: 14, letterSpacing: '0.26em', textTransform: 'uppercase', color: INK }}>Cornerstake HQ</div>
<div style={{ fontSize: 14, color: MUTED, flex: '1 1 300px', textAlign: 'center' }}>
{BRAND_NAME ? `Prepared for ${BRAND_NAME} · ` : ''}Confidential Internal Job Update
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
