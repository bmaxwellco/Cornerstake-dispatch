import { useSyncExternalStore as useSyncExternalStoreMB } from 'react';
import React, {useMemo, useState} from 'react';
import {initializeBlock, useBase, useRecords} from '@airtable/blocks/interface/ui';
import type {Field} from '@airtable/blocks/interface/models';

const T = {
jobs: 'tblvUqxhBS6JYmRU1',
budgets: 'tbllh928KBntp8uFZ',
schedules: 'tblgujMDrwW0l1cKo',
logs: 'tblDF2wZ0F3H6zN4E',
cos: 'tblFgmRAyNyMr2GaP',
checks: 'tbluzVOV4rKdyiOuZ',
};

const F = {
jobs: {
name: 'fldreXXwWHylHOUEA',
status: 'fldQJB69iG4WhALOC',
bank: 'fldUfu9qJfVqOu7gO',
over: 'fldzvRP8aybAtFAei',
pct: 'fld8ceHfkuyl50fzL',
market: 'fldhHrGQKeEEKk0Zv',
},
budgets: {
job: 'fld0mVf12vQmQqKUU',
desc: 'fldMWbqrQtnveW4zU',
taskStatus: 'fld16PZ16p0CKHDKT',
forecast: 'fld2jSTRmGYv6BFNv',
co: 'fldR510bVnJHa18ps',
totalAtComplete: 'fld3hgFpkoO2H1seo',
overages: 'fldgptlQ5HrHyMFM8',
estToComplete: 'fld4tDQn6FoWhqZDA',
},
schedules: {
job: 'fldTEf5l02lMT2R0b',
done: 'fldqWvXa6GGvaCHHk',
desc: 'fldcoMMNX7OIjuNiB',
status: 'fldPbJaoGYvcFEXaR',
start: 'fldyKYh18aR6XbIKj',
due: 'fldT7x8MoPK1N9Vkq',
sub: 'fldCCwXH3uZn1kF9m',
},
logs: {
created: 'fldb36Tjah0j4Kk1G',
job: 'fldJpLJUNnes6Aiex',
notes: 'fldJryHLYo5bajL59',
status: 'fld75fRPGq6KTqSMy',
by: 'fldWjRpOSVSnTriZV',
},
cos: {
budget: 'fldkLD30rg3OlWqqC',
amount: 'fldfMqPvVK7K4GM6F',
created: 'fldZxL4eajUEZSvCU',
type: 'fldHeRR83C0sxLis8',
},
checks: {
date: 'fldOQk1zGX6568DW4',
amount: 'fld45ZMQrojbbWUqP',
budget: 'fldAn8FAS69tbVFOd',
},
};

const ACTIVE_STATUSES = ['Under Construction', 'Punch List - complete'];
const LOOKBACK_DAYS = 7;
const SCHEDULE_AHEAD_DAYS = 14;
const DONE_STATUS = 'Complete';
const MARKET = 'All'; // Lux started on Denver
const OVERRUN_WATCH = 10000;
const NOTE_CLIP = 260;

const INK = '#14171A';
const MUTED = '#5B6168';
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
const RED = '#d64545';
const AMBER = '#e0a526';
const GREEN = '#4f8a5b';
const RUST = '#b5541b';
const RULE = '#DCDDD8';
const PANEL = '#F6F6F3';
const FONT = "'Inter Tight', Inter, 'Segoe UI', system-ui, sans-serif";

type Rec = {id: string; getCellValue: (f: Field) => unknown};
type TableLike = {getFieldIfExists: (id: string) => Field | null};

function resolve<K extends string>(table: TableLike | null, ids: Record<K, string>): Record<K, Field | null> {
const out = {} as Record<K, Field | null>;
(Object.keys(ids) as K[]).forEach((k) => {
out[k] = table ? table.getFieldIfExists(ids[k]) : null;
});
return out;
}

function val(rec: Rec, f: Field | null): unknown {
return f ? rec.getCellValue(f) : null;
}

const isNum = (v: unknown): v is number => typeof v === 'number' && isFinite(v);
const num = (v: unknown): number => (isNum(v) ? v : 0);

function textOf(v: unknown): string {
if (v === null || v === undefined) return '';
if (typeof v === 'string') return v;
if (typeof v === 'number') return String(v);
if (Array.isArray(v)) {
return v.map(textOf).filter(Boolean).join(', ');
}
if (typeof v === 'object') {
const o = v as Record<string, unknown>;
if ('name' in o) return textOf(o.name);
if ('value' in o) return textOf(o.value);
}
return '';
}

function linkIds(v: unknown): string[] {
if (!Array.isArray(v)) return [];
const out: string[] = [];
v.forEach((x) => {
if (x && typeof x === 'object' && 'id' in x) out.push(String((x as {id: unknown}).id));
});
return out;
}

function dayFromDateField(v: unknown): number | null {
if (typeof v !== 'string' || v.length < 10) return null;
const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(v);
if (!m) return null;
return new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3])).getTime();
}

function dayFromTimestamp(v: unknown): number | null {
if (typeof v !== 'string' || !v) return null;
const d = new Date(v);
if (isNaN(d.getTime())) return null;
return new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
}

const fmtMD = (ts: number): string => {
const d = new Date(ts);
return `${d.getMonth() + 1}/${d.getDate()}`;
};

const fmtLong = (ts: number): string =>
new Date(ts).toLocaleDateString('en-US', {month: 'short', day: 'numeric', year: 'numeric'});

const fmtShort = (ts: number): string =>
new Date(ts).toLocaleDateString('en-US', {month: 'short', day: 'numeric'});

const usd = (n: number): string => `$${Math.round(Math.abs(n)).toLocaleString('en-US')}`;
const overUnder = (n: number): string => (Math.round(n) < 0 ? `(${usd(n)})` : usd(n));
const pctText = (p: number | null): string => (p === null ? '–' : `${Math.round(p * 100)}%`);
const clip = (s: string, n: number): string => (s.length > n ? `${s.slice(0, n).trimEnd()}…` : s);
const plural = (n: number, one: string, many?: string): string => (n === 1 ? one : many ?? `${one}s`);

type Line = {desc: string; budget: number; projected: number; uncovered: number};
type Housekeeping = {desc: string; amount: number};
type SchedItem = {id: string; desc: string; sub: string; start: number; due: number; done: boolean; status: string};
type NoteItem = {id: string; day: number; ts: number; text: string; status: string; by: string};
type CoItem = {amount: number; desc: string; type: string};

type JobModel = {
id: string;
name: string;
status: string;
bank: number;
over: number;
pct: number | null;
uncovered: number;
lines: Line[];
housekeeping: Housekeeping[];
schedule: SchedItem[];
pastDue: SchedItem[];
notes: NoteItem[];
cos: CoItem[];
coNet: number;
spendTotal: number;
spendCount: number;
};

type Model = {
jobs: JobModel[];
startTs: number;
endTs: number;
bankTotal: number;
netOver: number;
uncoveredTotal: number;
overJobs: JobModel[];
spendTotal: number;
spendOutside: number;
coNet: number;
coCount: number;
noteCount: number;
schedCount: number;
schedJobs: number;
pastDueCount: number;
topLines: {job: string; line: Line}[];
};

function statusColor(j: JobModel): string {
if (Math.round(j.over) > 0) return RED;
if (j.uncovered > OVERRUN_WATCH) return AMBER;
return GREEN;
}

function LuxMark({ size = 52 }: { size?: number }): React.ReactElement {
if (BRAND_LOGO) return <img src={BRAND_LOGO} alt={BRAND_NAME || 'Logo'} style={{ height: size, maxWidth: size * 3, objectFit: 'contain', display: 'block', flexShrink: 0 }} />;
return (
<svg width={size} height={size} viewBox="0 0 40 40" aria-label="Cornerstake HQ" style={{ flexShrink: 0 }}>
<rect x="7" y="7" width="26" height="26" fill="none" stroke="#B7BAB3" strokeWidth="1.5" strokeDasharray="3 3" />
<rect x="3" y="3" width="8" height="8" fill="#14171A" /><rect x="29" y="3" width="8" height="8" fill="#14171A" /><rect x="29" y="29" width="8" height="8" fill="#14171A" />
<rect x="3" y="29" width="8" height="8" fill={DEFAULT_ACCENT} />
</svg>
);
}

function App(): React.ReactElement {
const isMobile = useIsMobile();
const SX = isMobile ? 14 : 32;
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
const jobsT = base.getTableByIdIfExists(T.jobs) ?? base.tables[0];
const budgetsT = base.getTableByIdIfExists(T.budgets) ?? jobsT;
const schedulesT = base.getTableByIdIfExists(T.schedules) ?? jobsT;
const logsT = base.getTableByIdIfExists(T.logs) ?? jobsT;
const cosT = base.getTableByIdIfExists(T.cos) ?? jobsT;
const checksT = base.getTableByIdIfExists(T.checks) ?? jobsT;

const jobRecs = useRecords(jobsT) as unknown as Rec[];
const budgetRecs = useRecords(budgetsT) as unknown as Rec[];
const scheduleRecs = useRecords(schedulesT) as unknown as Rec[];
const logRecs = useRecords(logsT) as unknown as Rec[];
const coRecs = useRecords(cosT) as unknown as Rec[];
const checkRecs = useRecords(checksT) as unknown as Rec[];

const [expanded, setExpanded] = useState<Record<string, boolean>>({});
const [expandAll, setExpandAll] = useState(false);
const [market, setMarket] = useState<string>(MARKET);
const marketOptions = useMemo(() => {
const fj = resolve(jobsT, F.jobs);
const counts = new Map<string, number>();
jobRecs.forEach((r) => {
if (!ACTIVE_STATUSES.includes(textOf(val(r, fj.status)))) return;
const v = val(r, fj.market);
if (Array.isArray(v)) v.forEach((m) => { const n = textOf(m).trim(); if (n) counts.set(n, (counts.get(n) ?? 0) + 1); });
});
return Array.from(counts.keys()).sort().map((n) => ({name: n, count: counts.get(n) ?? 0}));
}, [jobRecs, jobsT]);

const model = useMemo<Model>(() => {
const now = new Date();
const endTs = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
const startTs = new Date(now.getFullYear(), now.getMonth(), now.getDate() - LOOKBACK_DAYS).getTime();
const aheadTs = new Date(now.getFullYear(), now.getMonth(), now.getDate() + SCHEDULE_AHEAD_DAYS).getTime();

const fj = resolve(jobsT, F.jobs);
const fb = resolve(budgetsT, F.budgets);
const fs = resolve(schedulesT, F.schedules);
const fl = resolve(logsT, F.logs);
const fc = resolve(cosT, F.cos);
const fk = resolve(checksT, F.checks);

const byId = new Map<string, JobModel>();
jobRecs.forEach((r) => {
const status = textOf(val(r, fj.status));
if (!ACTIVE_STATUSES.includes(status)) return;
const markets = Array.isArray(val(r, fj.market)) ? (val(r, fj.market) as unknown[]).map((m) => textOf(m).trim()) : [];
if (market !== 'All' && !markets.includes(market)) return;
const rawPct = val(r, fj.pct);
byId.set(r.id, {
id: r.id,
name: textOf(val(r, fj.name)).trim() || 'Untitled job',
status,
bank: num(val(r, fj.bank)),
over: num(val(r, fj.over)),
pct: isNum(rawPct) ? rawPct : null,
uncovered: 0,
lines: [],
housekeeping: [],
schedule: [],
pastDue: [],
notes: [],
cos: [],
coNet: 0,
spendTotal: 0,
spendCount: 0,
});
});

const budgetJob = new Map<string, {jobId: string; desc: string}>();
budgetRecs.forEach((r) => {
const jobId = linkIds(val(r, fb.job))[0];
if (!jobId) return;
const desc = textOf(val(r, fb.desc)).trim() || 'Budget line';
budgetJob.set(r.id, {jobId, desc});
const job = byId.get(jobId);
if (!job) return;
const overages = num(val(r, fb.overages));
const uncovered = overages < -0.5 ? -overages : 0;
if (uncovered > 0) {
job.uncovered += uncovered;
job.lines.push({
desc,
budget: num(val(r, fb.forecast)) + num(val(r, fb.co)),
projected: num(val(r, fb.totalAtComplete)),
uncovered,
});
}
const est = num(val(r, fb.estToComplete));
if (textOf(val(r, fb.taskStatus)) === DONE_STATUS && est > 0.5) {
job.housekeeping.push({desc, amount: est});
}
});

scheduleRecs.forEach((r) => {
const job = byId.get(linkIds(val(r, fs.job))[0] ?? '');
if (!job) return;
const start = dayFromDateField(val(r, fs.start));
if (start === null || start > aheadTs) return;
const due = dayFromDateField(val(r, fs.due)) ?? start;
const done = val(r, fs.done) === true;
const item: SchedItem = {
id: r.id,
desc: textOf(val(r, fs.desc)).trim() || 'Task',
sub: textOf(val(r, fs.sub)).trim(),
start,
due,
done,
status: textOf(val(r, fs.status)),
};
if (due >= endTs) job.schedule.push(item);
if (!done && due < endTs && start <= endTs) job.pastDue.push(item);
});

let noteCount = 0;
logRecs.forEach((r) => {
const job = byId.get(linkIds(val(r, fl.job))[0] ?? '');
if (!job) return;
const created = val(r, fl.created);
const day = dayFromTimestamp(created);
if (day === null || day < startTs || day > endTs) return;
const text = textOf(val(r, fl.notes)).replace(/\s*\n\s*/g, ' ').trim();
if (!text) return;
noteCount += 1;
job.notes.push({
id: r.id,
day,
ts: new Date(String(created)).getTime(),
text,
status: textOf(val(r, fl.status)),
by: textOf(val(r, fl.by)),
});
});

let coNet = 0;
let coCount = 0;
coRecs.forEach((r) => {
const day = dayFromTimestamp(val(r, fc.created));
if (day === null || day < startTs || day > endTs) return;
const b = budgetJob.get(linkIds(val(r, fc.budget))[0] ?? '');
const job = b ? byId.get(b.jobId) : undefined;
if (!job || !b) return;
const amount = num(val(r, fc.amount));
job.cos.push({amount, desc: b.desc, type: textOf(val(r, fc.type))});
job.coNet += amount;
coNet += amount;
coCount += 1;
});

let spendTotal = 0;
let spendOutside = 0;
checkRecs.forEach((r) => {
const day = dayFromDateField(val(r, fk.date));
if (day === null || day < startTs || day > endTs) return;
const amount = num(val(r, fk.amount));
const b = budgetJob.get(linkIds(val(r, fk.budget))[0] ?? '');
const job = b ? byId.get(b.jobId) : undefined;
if (!job) {
spendOutside += amount;
return;
}
job.spendTotal += amount;
job.spendCount += 1;
spendTotal += amount;
});

const jobs = Array.from(byId.values());
jobs.forEach((j) => {
j.lines.sort((a, b) => b.uncovered - a.uncovered);
j.housekeeping.sort((a, b) => b.amount - a.amount);
j.schedule.sort((a, b) => a.start - b.start || a.due - b.due);
j.pastDue.sort((a, b) => b.due - a.due);
j.notes.sort((a, b) => b.ts - a.ts);
j.cos.sort((a, b) => Math.abs(b.amount) - Math.abs(a.amount));
});
jobs.sort((a, b) => (b.pct ?? -1) - (a.pct ?? -1));

const topLines: {job: string; line: Line}[] = [];
jobs.forEach((j) => j.lines.forEach((line) => topLines.push({job: j.name, line})));
topLines.sort((a, b) => b.line.uncovered - a.line.uncovered);

return {
jobs,
startTs,
endTs,
bankTotal: jobs.reduce((s, j) => s + j.bank, 0),
netOver: jobs.reduce((s, j) => s + j.over, 0),
uncoveredTotal: jobs.reduce((s, j) => s + j.uncovered, 0),
overJobs: jobs.filter((j) => Math.round(j.over) > 0),
spendTotal,
spendOutside,
coNet,
coCount,
noteCount,
schedCount: jobs.reduce((s, j) => s + j.schedule.length, 0),
schedJobs: jobs.filter((j) => j.schedule.length > 0).length,
pastDueCount: jobs.reduce((s, j) => s + j.pastDue.length, 0),
topLines,
};
}, [jobRecs, budgetRecs, scheduleRecs, logRecs, coRecs, checkRecs, jobsT, budgetsT, schedulesT, logsT, cosT, checksT, market]);

const handlePrint = () => {
try {
window.print();
} catch (e) {
return;
}
};

const maxAbs = Math.max(1, ...model.jobs.map((j) => Math.abs(j.over)));
const pctSum = model.jobs.reduce((s, j) => s + j.bank * (j.pct ?? 0), 0);
const pctPortfolio = model.bankTotal > 0 ? pctSum / model.bankTotal : null;

const overCombined = model.overJobs.reduce((s, j) => s + j.over, 0);
const concern = [...model.overJobs].sort((a, b) => (a.pct ?? 1) - (b.pct ?? 1))[0];
const topThree = model.topLines.slice(0, 3);

return (
<div style={{background: '#E9EAE6', fontFamily: FONT, color: INK, minHeight: '100%'}} className="print-wrap">
<style>{`
@import url('https://fonts.googleapis.com/css2?family=Inter+Tight:wght@400;500;600;700&display=swap');
@page { size: letter; margin: 0.35in; }
@media print {
.sheet { zoom: 0.72; }
.page-break-after { break-after: page; page-break-after: always; }
.keep-with-next { break-after: avoid; page-break-after: avoid; }
html, body, .print-wrap { background: #ffffff !important; }
.no-print { display: none !important; }
.sheet { box-shadow: none !important; max-width: none !important; margin: 0 !important; }
.avoid-break { break-inside: avoid; page-break-inside: avoid; }
.job-card { break-inside: avoid; page-break-inside: avoid; }
* { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
}
`}</style>

<div className="no-print" style={{maxWidth: 900, margin: '0 auto', padding: '16px 12px 0 12px'}}>
<div style={{display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 12}}>
<span style={{fontSize: 11, letterSpacing: 2, textTransform: 'uppercase', color: MUTED, marginRight: 4}}>Market</span>
{[...marketOptions.map((m) => ({key: m.name, label: `${m.name} · ${m.count}`})), {key: 'All', label: 'All markets'}].map((o) => (
<button
key={o.key}
onClick={() => setMarket(o.key)}
className="px-3 py-1.5 rounded-md shadow-xs hover:shadow-sm hover:cursor-pointer"
style={{background: market === o.key ? INK : '#ffffff', color: market === o.key ? '#ffffff' : INK, fontSize: 12, fontFamily: FONT}}
>
{o.label}
</button>
))}
</div>
<div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap'}}>
<div style={{fontSize: 12, color: MUTED}}>
Live view · last {LOOKBACK_DAYS} days ({fmtShort(model.startTs)} – {fmtShort(model.endTs)}) · updates as Airtable data changes
</div>
<div style={{display: 'flex', gap: 8}}>
<button
onClick={() => setExpandAll(!expandAll)}
className="px-3 py-1.5 rounded-md shadow-xs hover:shadow-sm hover:cursor-pointer"
style={{background: '#ffffff', fontSize: 12, fontFamily: FONT}}
>
{expandAll ? 'Condense site notes' : 'Show full site notes'}
</button>
<button
onClick={handlePrint}
className="px-3 py-1.5 rounded-md shadow-xs hover:shadow-sm hover:cursor-pointer"
style={{background: INK, color: '#ffffff', fontSize: 12, fontFamily: FONT}}
>
Print / Save as PDF
</button>
</div>
</div>
</div>

<div className="sheet" style={{maxWidth: 900, margin: '12px auto 24px auto', background: '#ffffff', boxShadow: '0 1px 6px rgba(0,0,0,0.12)'}}>
<div style={{padding: `28px ${SX}px 18px ${SX}px`, borderBottom: `2px solid ${INK}`, display: 'flex', alignItems: 'center', gap: 12, flexWrap: isMobile ? 'wrap' : undefined}}>
<LuxMark size={52} />
<div style={{flex: isMobile ? '1 1 140px' : 1, minWidth: 0}}>
<div style={{fontSize: 10, letterSpacing: 3, textTransform: 'uppercase'}}>{BRAND_NAME ? BRAND_NAME + ' · ' : ''}{market === 'All' ? 'All Markets' : `${market} Market`}</div>
<div style={{fontSize: isMobile ? 22 : 26, fontWeight: 500, lineHeight: 1.2}}>Weekly Budget Review</div>
</div>
<div style={{textAlign: isMobile ? 'left' : 'right', width: isMobile ? '100%' : undefined, fontSize: 10, letterSpacing: 2, textTransform: 'uppercase', color: MUTED}}>
Week ending
<div style={{fontSize: 16, letterSpacing: 0, textTransform: 'none', color: INK, fontWeight: 500}}>
{fmtLong(model.endTs)}
</div>
</div>
</div>

<div style={{padding: `18px ${SX}px 6px ${SX}px`}}>
<SectionLabel>Key figures</SectionLabel>
</div>
<div style={{padding: `8px ${SX}px 20px ${SX}px`, display: 'grid', gridTemplateColumns: isMobile ? 'repeat(2, minmax(0, 1fr))' : 'repeat(6, 1fr)', gap: isMobile ? 14 : 8}}>
<Figure label="Active jobs" value={String(model.jobs.length)} />
<Figure label="Bank budget" value={usd(model.bankTotal)} />
<Figure
label="Net over / (under)"
value={overUnder(model.netOver)}
color={Math.round(model.netOver) > 0 ? RUST : GREEN}
/>
<Figure label="Uncovered overrun" value={usd(model.uncoveredTotal)} />
<Figure label={`Spend posted (${LOOKBACK_DAYS}d)`} value={usd(model.spendTotal)} />
<Figure
label={`Change orders (${LOOKBACK_DAYS}d)`}
value={`${model.coCount} · ${model.coNet < 0 ? '−' : '+'}${usd(model.coNet)}`}
/>
</div>

<div style={{padding: `0 ${SX}px 20px ${SX}px`}}>
<div className="avoid-break" style={{background: PANEL, padding: '16px 20px', fontSize: 14, lineHeight: 1.55}}>
<div style={{fontSize: 16, fontWeight: 500, marginBottom: 6}}>Headline</div>
<div>
• {model.overJobs.length === 0 ? (
<b>No jobs over bank budget</b>
) : (
<>
<b>
{model.overJobs.length} {plural(model.overJobs.length, 'job')} over bank budget
</b>{' '}
by a combined {usd(overCombined)}
</>
)}
; portfolio net is {usd(model.netOver)} {Math.round(model.netOver) > 0 ? 'over' : 'under'}.
</div>
{concern && (
<div>
• Biggest concern: <b>{concern.name}</b> is {usd(concern.over)} over at {pctText(concern.pct)} complete.
</div>
)}
<div>
• {usd(model.uncoveredTotal)} uncovered overrun
{topThree.length > 0 && (
<>
; top lines:{' '}
{topThree.map((t) => `${t.line.desc} (${t.job}) ${usd(t.line.uncovered)}`).join(', ')}
</>
)}
.
</div>
<div>
• {model.schedCount} schedule {plural(model.schedCount, 'item')} started or starting in the next 2 weeks across {model.schedJobs}{' '}
{plural(model.schedJobs, 'job')}; {model.pastDueCount} past due and not checked complete.
</div>
<div>
• Last {LOOKBACK_DAYS} days: {usd(model.spendTotal)} spend posted, {model.coCount} change{' '}
{plural(model.coCount, 'order')} (net {model.coNet < 0 ? '−' : '+'}
{usd(model.coNet)}), {model.noteCount} site {plural(model.noteCount, 'note')} logged.
</div>
</div>
</div>

<div style={{padding: `0 ${SX}px 6px ${SX}px`, borderTop: '1px solid #d8d6d0'}}>
<div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', paddingTop: 16}}>
<div style={{fontSize: 18, fontWeight: 500}}>Portfolio at a glance</div>
<div style={{fontSize: 11, color: MUTED}}>Sorted by % complete</div>
</div>
</div>
<div className="avoid-break page-break-after" style={{padding: `6px ${SX}px 8px ${SX}px`}}>
<table data-mobile-cards style={{width: '100%', borderCollapse: 'collapse', fontSize: 12}}>
<thead>
<tr style={{fontSize: 9, letterSpacing: 1.5, textTransform: 'uppercase', color: MUTED}}>
<Th>Job</Th>
<Th>Over / (under)</Th>
<Th align="right">$</Th>
<Th>% complete</Th>
<Th align="right">Uncovered</Th>
<Th align="right">Spend {LOOKBACK_DAYS}d</Th>
<Th align="right">COs {LOOKBACK_DAYS}d</Th>
</tr>
</thead>
<tbody>
{model.jobs.map((j) => {
const half = 55;
const w = Math.max(2, Math.round((Math.abs(j.over) / maxAbs) * half));
const isOver = Math.round(j.over) > 0;
return (
<tr key={j.id}>
<Td>
<span style={{color: statusColor(j)}}>●</span> <b>{j.name}</b>
</Td>
<Td>
<div style={{display: 'flex', width: half * 2, height: 10}}>
<div style={{width: half, display: 'flex', justifyContent: 'flex-end'}}>
{!isOver && <div style={{width: w, background: GREEN}} />}
</div>
<div style={{width: half}}>
{isOver && <div style={{width: w, background: RED}} />}
</div>
</div>
</Td>
<Td align="right" color={isOver ? RUST : undefined} bold={isOver}>
{overUnder(j.over)}
</Td>
<Td>
<div style={{display: 'flex', alignItems: 'center', gap: 6}}>
<div style={{width: 70, background: RULE, height: 6}}>
<div style={{width: `${Math.min(100, Math.max(0, (j.pct ?? 0) * 100))}%`, background: ORANGE, height: 6}} />
</div>
<span>{pctText(j.pct)}</span>
</div>
</Td>
<Td align="right">{usd(j.uncovered)}</Td>
<Td align="right">{j.spendTotal ? usd(j.spendTotal) : '–'}</Td>
<Td align="right" color={j.coNet > 0 ? RUST : undefined}>
{j.cos.length ? `${j.coNet < 0 ? '−' : '+'}${usd(j.coNet)}` : '–'}
</Td>
</tr>
);
})}
<tr style={{fontWeight: 600}}>
<td style={{padding: '10px 4px', borderTop: `2px solid ${INK}`}}>Portfolio</td>
<td style={{padding: '10px 4px', borderTop: `2px solid ${INK}`}} />
<td
style={{
padding: '10px 4px',
borderTop: `2px solid ${INK}`,
textAlign: 'right',
color: Math.round(model.netOver) > 0 ? RUST : undefined,
}}
>
{overUnder(model.netOver)}
</td>
<td style={{padding: '10px 4px', borderTop: `2px solid ${INK}`}}>{pctText(pctPortfolio)}</td>
<td style={{padding: '10px 4px', borderTop: `2px solid ${INK}`, textAlign: 'right'}}>
{usd(model.uncoveredTotal)}
</td>
<td style={{padding: '10px 4px', borderTop: `2px solid ${INK}`, textAlign: 'right'}}>
{usd(model.spendTotal)}
</td>
<td style={{padding: '10px 4px', borderTop: `2px solid ${INK}`, textAlign: 'right'}}>
{model.coNet < 0 ? '−' : '+'}
{usd(model.coNet)}
</td>
</tr>
</tbody>
</table>
<div style={{fontSize: 10, color: MUTED, paddingTop: 8}}>
<span style={{color: RED}}>●</span> over bank budget &nbsp; <span style={{color: AMBER}}>●</span> under, but
&gt;{usd(OVERRUN_WATCH)} uncovered overrun &nbsp; <span style={{color: GREEN}}>●</span> on track &nbsp;·&nbsp;
Bars scaled to the largest over/(under)
</div>
</div>

<div className="keep-with-next" style={{padding: `24px ${SX}px 4px ${SX}px`}}>
<SectionLabel rule>Jobs · closest to completion first</SectionLabel>
</div>

{model.jobs.map((j) => {
const isOver = Math.round(j.over) > 0;
const pctOfBank = j.bank > 0 ? (Math.abs(j.over) / j.bank) * 100 : null;
const pastDueShown = j.pastDue.slice(0, 5);
return (
<div key={j.id} className="job-card" style={{padding: `14px ${SX}px 10px ${SX}px`, borderBottom: `1px solid ${RULE}`}}>
<div className="avoid-break" style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap'}}>
<div style={{fontSize: 20, fontWeight: 500}}>
<span style={{color: statusColor(j)}}>●</span> {j.name}
</div>
<span
style={{
background: ORANGE,
color: INK,
fontSize: 10,
fontWeight: 500,
padding: '4px 10px',
borderRadius: 10,
}}
>
{j.status}
</span>
</div>
<div style={{fontSize: 13, padding: '4px 0 10px 0'}}>
<b style={{color: isOver ? RUST : INK}}>
{usd(j.over)} {isOver ? 'over' : 'under'}
{pctOfBank !== null && ` (${isOver ? '+' : '−'}${pctOfBank.toFixed(1)}%)`}
</b>{' '}
&nbsp;·&nbsp; {pctText(j.pct)} complete &nbsp;·&nbsp; {usd(j.uncovered)} uncovered overrun
</div>

<Row icon="📝">
<b>Site notes · last {LOOKBACK_DAYS} days</b>
{j.notes.length === 0 && (
<div>
<Muted>No daily log entries in this window.</Muted>
</div>
)}
{j.notes.length > 0 && (
<table data-mobile-cards style={{width: '100%', marginTop: 4, fontSize: 12, borderCollapse: 'collapse'}}>
<tbody>
{j.notes.map((n) => {
const open = expandAll || expanded[n.id];
const long = n.text.length > NOTE_CLIP;
return (
<tr key={n.id}>
<td
style={{padding: '5px 6px', borderBottom: `1px solid ${RULE}`, color: MUTED, width: 44, verticalAlign: 'top'}}
>
{fmtMD(n.day)}
</td>
<td style={{padding: '5px 6px', borderBottom: `1px solid ${RULE}`, verticalAlign: 'top'}}>
{n.status === 'Major Issue' && <b style={{color: RED}}>Major issue · </b>}
{open ? n.text : clip(n.text, NOTE_CLIP)}
{long && !expandAll && (
<button
className="no-print"
onClick={() => setExpanded({...expanded, [n.id]: !expanded[n.id]})}
style={{marginLeft: 6, color: RUST, fontSize: 11, cursor: 'pointer', fontFamily: FONT}}
>
{open ? 'less' : 'more'}
</button>
)}
{n.by && n.by !== 'Anonymous' && <span style={{color: MUTED}}> — {n.by}</span>}
</td>
</tr>
);
})}
</tbody>
</table>
)}
</Row>

<Row icon="📅">
<b>Schedule · next {SCHEDULE_AHEAD_DAYS / 7} weeks (incl. started)</b>
{j.schedule.length === 0 && (
<div>
<Muted>No schedule items started or starting in the next 2 weeks.</Muted>
</div>
)}
{j.schedule.length > 0 && (
<table data-mobile-cards style={{width: '100%', marginTop: 4, fontSize: 12, borderCollapse: 'collapse'}}>
<tbody>
{j.schedule.slice(0, 8).map((s) => {
const overdue = !s.done && s.due < model.endTs;
return (
<tr key={s.id}>
<td style={{padding: '5px 6px', borderBottom: `1px solid ${RULE}`, color: MUTED, width: 90, whiteSpace: 'nowrap'}}>
{fmtMD(s.start)}–{fmtMD(s.due)}
</td>
<td style={{padding: '5px 6px', borderBottom: `1px solid ${RULE}`, color: overdue ? RUST : INK}}>
<b>{s.desc}</b>
{s.done && <span style={{color: GREEN}}> ✓</span>}
{overdue && <span> · past due</span>}
</td>
<td style={{padding: '5px 6px', borderBottom: `1px solid ${RULE}`, color: MUTED, textAlign: 'right'}}>
{s.sub}
</td>
</tr>
);
})}
{j.schedule.length > 8 && (
<tr>
<td colSpan={3} style={{padding: '5px 6px', color: MUTED}}>
+{j.schedule.length - 8} more schedule items
</td>
</tr>
)}
</tbody>
</table>
)}
{pastDueShown.length > 0 && (
<div style={{background: '#fdf1e5', padding: '5px 6px', marginTop: 4, fontSize: 12}}>
⚠️ Past due, not checked complete ({j.pastDue.length}):{' '}
{pastDueShown.map((s) => `${s.desc} (due ${fmtMD(s.due)})`).join('; ')}
{j.pastDue.length > pastDueShown.length && `; +${j.pastDue.length - pastDueShown.length} more`}
</div>
)}
</Row>

<Row icon="💰">
<b>{j.lines.length ? 'Needs a change order:' : 'Budget lines:'}</b>{' '}
{j.lines.length === 0 && <Muted>no lines are running past their budget.</Muted>}
{j.lines.slice(0, 3).map((l, i) => (
<div key={i} style={{marginLeft: 0}}>
{l.desc} — budget {usd(l.budget)}, projected {usd(l.projected)} ({usd(l.uncovered)} uncovered).
</div>
))}
{j.lines.length > 3 && <Muted>+{j.lines.length - 3} more lines with uncovered overrun.</Muted>}
</Row>

<Row icon="🔄">
<b>Change orders / spending:</b>{' '}
{j.cos.length === 0 ? (
<>no change orders</>
) : (
<>
{j.cos.length} {plural(j.cos.length, 'CO')}, net {j.coNet < 0 ? '−' : '+'}
{usd(j.coNet)} (largest: {j.cos[0].desc} {j.cos[0].amount < 0 ? '−' : '+'}
{usd(j.cos[0].amount)})
</>
)}
. {usd(j.spendTotal)} posted{j.spendCount > 0 && ` across ${j.spendCount} ${plural(j.spendCount, 'entry', 'entries')}`}.
</Row>

{j.housekeeping.length > 0 && (
<Row icon="🧹">
<b>Housekeeping:</b> {j.housekeeping.length} Complete {plural(j.housekeeping.length, 'line')} still{' '}
{j.housekeeping.length === 1 ? 'carries' : 'carry'} {usd(j.housekeeping.reduce((s, h) => s + h.amount, 0))} Est to
Complete (
{j.housekeeping
.slice(0, 4)
.map((h) => `${h.desc} ${usd(h.amount)}`)
.join(', ')}
{j.housekeeping.length > 4 && `, +${j.housekeeping.length - 4} more`}).
</Row>
)}
</div>
);
})}

{model.jobs.length === 0 && (
<div style={{padding: `24px ${SX}px`, color: MUTED, fontSize: 13}}>
No active {market === 'All' ? '' : market + ' '}jobs found. Active means Job Status of {ACTIVE_STATUSES.join(' or ')}.
</div>
)}

<div style={{padding: `28px ${SX}px 28px ${SX}px`}}>
<div
style={{
borderTop: '1px solid #d8d6d0',
paddingTop: 12,
fontSize: 11,
lineHeight: 1.5,
color: MUTED,
fontStyle: 'italic',
}}
>
Window: {fmtMD(model.startTs)}–{fmtMD(model.endTs)} (last {LOOKBACK_DAYS} days, rolling). Schedule items: in progress or starting within the next {SCHEDULE_AHEAD_DAYS} days (not yet past their due date); past-due items are any not checked complete with a
due date before today. Change orders, spending and site notes: entries dated {fmtMD(model.startTs)}–{fmtMD(model.endTs)}.
Active jobs: {ACTIVE_STATUSES.join(', ')}; {market === 'All' ? 'all markets' : `${market} market only`}.{' '}
{model.spendOutside > 0
? `${usd(model.spendOutside)} of spending was posted to jobs outside this report.`
: 'No spending posted to jobs outside this report.'}
</div>
<div style={{paddingTop: 10, fontSize: 9, letterSpacing: 2, textTransform: 'uppercase', color: '#b9b7b0'}}>
Live from Airtable · Cornerstake HQ{BRAND_NAME ? ` · Prepared for ${BRAND_NAME}` : ''}
</div>
</div>
</div>
</div>
);
}

function SectionLabel(props: {children: React.ReactNode; rule?: boolean}): React.ReactElement {
return (
<div
style={{
fontSize: 10,
letterSpacing: 3,
textTransform: 'uppercase',
fontWeight: 600,
borderBottom: props.rule ? `1px solid ${INK}` : undefined,
paddingBottom: props.rule ? 6 : 0,
}}
>
<span style={{color: ORANGE}}>■</span>&nbsp; {props.children}
</div>
);
}

function Figure(props: {label: string; value: string; color?: string}): React.ReactElement {
return (
<div>
<div style={{fontSize: 9, letterSpacing: 2, color: MUTED, textTransform: 'uppercase'}}>{props.label}</div>
<div style={{fontSize: 18, fontWeight: 500, color: props.color ?? INK}}>{props.value}</div>
</div>
);
}

function Th(props: {children: React.ReactNode; align?: 'left' | 'right'}): React.ReactElement {
return (
<th
style={{
padding: '6px 4px',
borderBottom: `1px solid ${INK}`,
textAlign: props.align ?? 'left',
fontWeight: 400,
}}
>
{props.children}
</th>
);
}

function Td(props: {children: React.ReactNode; align?: 'left' | 'right'; color?: string; bold?: boolean}): React.ReactElement {
return (
<td
style={{
padding: '9px 4px',
borderBottom: `1px solid ${RULE}`,
textAlign: props.align ?? 'left',
color: props.color,
fontWeight: props.bold ? 600 : undefined,
}}
>
{props.children}
</td>
);
}

function Row(props: {icon: string; children: React.ReactNode}): React.ReactElement {
return (
<div className="avoid-break" style={{display: 'flex', gap: 8, fontSize: 13, lineHeight: 1.5, paddingBottom: 8}}>
<div style={{width: 22, flexShrink: 0}}>{props.icon}</div>
<div style={{flex: 1, minWidth: 0}}>{props.children}</div>
</div>
);
}

function Muted(props: {children: React.ReactNode}): React.ReactElement {
return <span style={{color: MUTED}}>{props.children}</span>;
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

initializeBlock({interface: () => <App />});
