import React, {useEffect, useMemo, useState} from 'react';
import {initializeBlock, useBase, useRecords, expandRecord} from '@airtable/blocks/interface/ui';
import {type Record as AtRecord} from '@airtable/blocks/interface/models';

// ---- Field IDs (Budgets) --------------------------------------------------
const F = {
tag: 'fld9Zdk3FQTxrM227',
desc: 'fldMWbqrQtnveW4zU',
job: 'fld0mVf12vQmQqKUU',
phase: 'fldQX21J8BGqZZljo',
taskStatus: 'fld16PZ16p0CKHDKT',
pct: 'fldekMfprXBmNtzBM',
bid: 'fldeFeKny6e4fWS8Z',
clientValue: 'fld4enhRTrInMJhbj',
overUnder: 'fldbycnRhDlwm6ifZ',
variance: 'fld9jeX1CcRMiBOxq',
spent: 'fldolgTJ8geC4CSUJ',
etc: 'fld4tDQn6FoWhqZDA',
totalComplete: 'fld3hgFpkoO2H1seo',
move: 'fldLItzYgSda9fB5n',
bill: 'fldHjkzXMoKZVrbj0',
overages: 'fldgptlQ5HrHyMFM8',
subs: 'fldOuqgSXRVHdV70Z',
contractType: 'fldyWPuVZ0g7sBXdq',
approve: 'fld4y4orWIsueWujW',
co: 'fldR510bVnJHa18ps',
forecast: 'fld2jSTRmGYv6BFNv',
jobStatus: 'fldj68aSscqbXOVvc',
category: 'flddhAjh7Vp8ovtXV',
moveCont: 'fldFUQTz5JYFNB68K', // Move BV to Contingency (11/23/26)
};
const BUDGETS_TABLE_ID = 'tbllh928KBntp8uFZ';
const JOBS_TABLE_ID = 'tblvUqxhBS6JYmRU1';
const JOB_OVER_UNDER_FIELD_ID = 'fldzvRP8aybAtFAei'; // Job Name > Over(under) Bank Budget
const JOB_TOTAL_COMPLETE_FIELD_ID = 'fldwr3aIfmxpCCqou'; // Job Name > Total Est @ Completion
const JOB_BANK_BUDGET_FIELD_ID = 'fldUfu9qJfVqOu7gO'; // Job Name > Original Bank Budget
const CHANGE_ORDERS_TABLE_ID = 'tblFgmRAyNyMr2GaP';
const C = {
line: 'fldkLD30rg3OlWqqC',
amount: 'fldfMqPvVK7K4GM6F',
date: 'fldZxL4eajUEZSvCU',
notes: 'fldcjmIY7AJoGWYQb',
job: 'fld56WRwkPkIFhdX1',
};
const isHomeownerContract = (n: string): boolean => /^homeowner/i.test(n); // 'Homeowner - Lump Sum' (renamed from Fixed Bid 11/9/26)
const ACTIVE_STATUSES = ['Under Construction', 'Punch List - complete'];
const NOT_APPLICABLE = 'Not Applicable';
const LARGE_RELEASE = 10000;
const AUTO_NOTE_PREFIX = 'Auto (Approve CO): line complete';
const OVER_NOTE_PREFIX = 'Auto (Approve CO): budget raised to actual spend';
// Line-side change order written by "Budgets – Move Bid Variance to Contingency" (the contingency side says "moved from")
const BV_NOTE_PREFIX = 'Auto (Move Bid Variance):';
const BV_LINE_MARK = 'moved to Contingencies';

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
const ORANGE_SOFT = '#BFE5E0';
const INK = '#14171A';
const MUTED = '#5B6168';
const RULE = '#DCDDD8';
const RULE_STRONG = '#B7BAB3';
const PANEL = '#F6F6F3';
const ATTN = '#B45309';
const GOOD = '#2F6B3A';
const GOOD_BG = '#EAF2EC';
const RED = '#C62828';
const HEAD_FONT = "'Inter Tight', Inter, 'Segoe UI', system-ui, sans-serif";
const BODY_FONT = "'Inter Tight', Inter, 'Segoe UI', system-ui, sans-serif";
const FONTS = 'https://fonts.googleapis.com/css2?family=Inter+Tight:wght@400;500;600;700&display=swap';
const PAGE_X = 40;

const EYEBROW: React.CSSProperties = {fontSize: 12, fontWeight: 600, letterSpacing: '0.22em', textTransform: 'uppercase', color: MUTED};
const TH: React.CSSProperties = {padding: '10px 8px', fontSize: 11, fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase', color: MUTED, textAlign: 'left', borderBottom: `2px solid ${INK}`, whiteSpace: 'nowrap', background: '#fff', position: 'sticky', top: 0, zIndex: 2, boxShadow: `0 2px 0 ${INK}`};
const TD: React.CSSProperties = {padding: '8px 8px', borderBottom: `1px solid ${RULE}`, fontSize: 14, color: INK, verticalAlign: 'middle'};

// ---- Helpers --------------------------------------------------------------
function num(v: unknown): number {
if (typeof v === 'number') return isFinite(v) ? v : 0;
if (Array.isArray(v)) return v.reduce((a: number, x) => a + num(x), 0);
if (typeof v === 'string') {
const p = parseFloat(v.replace(/[$,%\s]/g, '').replace(/^\((.*)\)$/, '-$1'));
return isNaN(p) ? 0 : p;
}
return 0;
}

function names(v: unknown): string[] {
if (v == null) return [];
if (Array.isArray(v)) {
return v.map((x: any) => {
const item = x && typeof x === 'object' && 'value' in x ? x.value : x;
if (item && typeof item === 'object') return String(item.name ?? '');
return String(item ?? '');
});
}
if (typeof v === 'object') return [String((v as any).name ?? '')];
return [String(v)];
}

function money(n: number): string {
const r = Math.round(Math.abs(n));
const s = '$' + r.toLocaleString('en-US');
return n < 0 && r > 0 ? `(${s})` : s;
}

function cents(n: number): string {
return (Math.round(n * 100) / 100).toFixed(2);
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

function Kpi({label, value, note, tone, big}: {label: string; value: string; note?: string; tone?: 'good' | 'bad' | 'warn'; big?: boolean}): React.ReactElement {
const color = tone === 'bad' ? RED : tone === 'good' ? GOOD : tone === 'warn' ? ATTN : INK;
const border = tone === 'bad' ? RED : tone === 'good' ? GOOD : tone === 'warn' ? ATTN : INK;
return (
<div style={{border: `1px solid ${RULE}`, borderTop: `5px solid ${border}`, background: tone === 'bad' ? '#FDF3F3' : tone === 'good' ? '#F3F8F4' : '#fff', padding: big ? '18px 20px' : '14px 16px'}}>
<div style={{...EYEBROW, fontSize: 12, marginBottom: 8, color: INK}}>{label}</div>
<div style={{fontFamily: HEAD_FONT, fontWeight: 600, fontSize: big ? 38 : 28, color, lineHeight: 1.1, whiteSpace: 'nowrap'}}>{value}</div>
{note && <div style={{fontSize: 14, color: MUTED, marginTop: 6}}>{note}</div>}
</div>
);
}

function SectionLabel({children}: {children: React.ReactNode}): React.ReactElement {
return <div style={{fontFamily: HEAD_FONT, fontWeight: 600, fontSize: 18, color: INK, marginBottom: 12, paddingBottom: 6, borderBottom: `1px solid ${RULE}`}}>{children}</div>;
}

function Toggle({active, onClick, children}: {active: boolean; onClick: () => void; children: React.ReactNode}): React.ReactElement {
return (
<button type="button" onClick={onClick} style={{padding: '6px 14px', fontSize: 13, fontFamily: BODY_FONT, fontWeight: 600, borderRadius: 999, cursor: 'pointer', border: `1.5px solid ${active ? INK : RULE_STRONG}`, background: active ? INK : '#fff', color: active ? '#fff' : INK}}>
{children}
</button>
);
}

type Row = {
id: string;
rec: AtRecord;
jobId: string;
jobName: string;
phase: string;
category: string;
desc: string;
tag: string;
status: string;
pct: string;
bid: number;
clientValue: number;
overUnder: number;
variance: number;
spent: number;
etc: number;
totalComplete: number;
overages: number;
subs: string;
move: boolean;
bill: boolean;
approve: boolean;
moveCont: boolean;
co: number;
budget: number;
left: number;
jobStatuses: string[];
homeowner: boolean;
};

type Release = {id: string; jobName: string; line: string; date: string; amount: number; kind: 'release' | 'over' | 'bv'};

type LineStatus = 'completed' | 'started' | 'notStarted';
const lineStatusOf = (r: {status: string; spent: number}): LineStatus => (r.status === 'Complete' ? 'completed' : Math.abs(r.spent) >= 0.005 ? 'started' : 'notStarted');
type CloseOutView = 'all' | 'ready' | 'review' | 'over';

function VarianceInput({value, disabled, onCommit}: {value: number; disabled: boolean; onCommit: (n: number | null) => void}): React.ReactElement {
const [text, setText] = useState(cents(value));
const [focused, setFocused] = useState(false);
useEffect(() => {
if (!focused) setText(value === 0 ? '' : cents(value));
}, [value, focused]);
const commit = () => {
setFocused(false);
const trimmed = text.trim();
if (trimmed === '') {
if (value !== 0) onCommit(null);
return;
}
const n = parseFloat(trimmed.replace(/[$,]/g, ''));
if (isNaN(n)) {
setText(value === 0 ? '' : cents(value));
return;
}
if (Math.round(n * 100) !== Math.round(value * 100)) onCommit(Math.round(n * 100) / 100);
};
return (
<input
value={text}
disabled={disabled}
inputMode="decimal"
placeholder="0.00"
onFocus={() => setFocused(true)}
onChange={(e) => setText(e.target.value)}
onBlur={commit}
onKeyDown={(e) => {
if (e.key === 'Enter') (e.target as HTMLInputElement).blur();
if (e.key === 'Escape') {
setText(value === 0 ? '' : cents(value));
(e.target as HTMLInputElement).blur();
}
}}
style={{width: 104, textAlign: 'right', padding: '5px 8px', fontSize: 14, fontFamily: BODY_FONT, border: `1.5px solid ${focused ? ORANGE : RULE_STRONG}`, borderRadius: 4, background: disabled ? PANEL : '#fff', color: INK, outline: 'none'}}
/>
);
}

const ALL_JOBS = '__all__';

function App(): React.ReactElement {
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
useEffect(() => {
try {
if (!document.getElementById('cs-fonts')) { const l = document.createElement('link'); l.id = 'cs-fonts'; l.rel = 'stylesheet'; l.href = FONTS; document.head.appendChild(l); }
} catch (e) { return; }
}, []);
const budgets = base.getTableByIdIfExists(BUDGETS_TABLE_ID) ?? base.tables[0];
const budgetFieldIds = Object.values(F).filter((id) => !!budgets.getFieldIfExists(id));
const records = useRecords(budgets, {fields: budgetFieldIds});
const coTable = base.getTableByIdIfExists(CHANGE_ORDERS_TABLE_ID);
const coRecords = useRecords(coTable ?? budgets, {fields: coTable ? Object.values(C) : budgetFieldIds});
const jobsTable = base.getTableByIdIfExists(JOBS_TABLE_ID);
const jobRecords = useRecords(jobsTable ?? budgets, {fields: jobsTable ? [JOB_OVER_UNDER_FIELD_ID, JOB_TOTAL_COMPLETE_FIELD_ID, JOB_BANK_BUDGET_FIELD_ID] : budgetFieldIds});
const [message, setMessage] = useState<string | null>(null);

// Starts with no job selected so the page doesn't build every job's totals and rows on load.
// '' = nothing selected, ALL_JOBS = every job, otherwise a single job's record id.
const [jobFilter, setJobFilter] = useState('');
const [search, setSearch] = useState('');
// Typing in Search counts as a choice, so it still searches across every job.
const noSelection = jobFilter === '' && search.trim() === '';
const scopeJobId = jobFilter === ALL_JOBS ? '' : jobFilter;
const [statusSel, setStatusSel] = useState<Set<LineStatus>>(new Set());
const [closeOutView, setCloseOutView] = useState<CloseOutView>('all');
// Jobs start collapsed so the page only draws headers until someone opens a job.
const [expanded, setExpanded] = useState<Set<string>>(new Set());
const [busyIds, setBusyIds] = useState<Set<string>>(new Set());
const [pending, setPending] = useState<{[id: string]: {[fieldId: string]: unknown}}>({});
const [error, setError] = useState<string | null>(null);

const f = (id: string) => budgets.getFieldIfExists(id);
const canUpdate = budgets.hasPermissionToUpdateRecords();
const canExpand = budgets.hasPermissionToExpandRecords();
const hasMoveCont = !!f(F.moveCont);

const phaseOrder = useMemo(() => {
const m = new Map<string, number>();
try {
const pf: any = budgets.getFieldIfExists(F.phase);
const choices: Array<{name: string}> = pf?.config?.options?.choices ?? [];
choices.forEach((c, i) => m.set(c.name, i));
} catch (e) {
/* fall back to alphabetical */
}
return m;
}, [budgets]);

const statusChoices = useMemo(() => {
try {
const sf: any = budgets.getFieldIfExists(F.taskStatus);
const choices: Array<{id: string; name: string}> = sf?.config?.options?.choices ?? [];
return choices.map((c) => c.name);
} catch (e) {
return [] as string[];
}
}, [budgets]);

const allRows = useMemo(() => {
const out: Row[] = [];
const jobF = f(F.job);
if (!jobF) return out;
const str = (r: AtRecord, id: string) => {
const fld = f(id);
if (!fld) return '';
try {
return r.getCellValueAsString(fld);
} catch (e) {
return '';
}
};
const val = (r: AtRecord, id: string) => {
const fld = f(id);
return fld ? r.getCellValue(fld) : null;
};
for (const r of records) {
const pv = pending[r.id];
const jv = r.getCellValue(jobF) as Array<{id: string; name: string}> | null;
const job = jv && jv[0];
if (!job) continue;
out.push({
id: r.id,
rec: r,
jobId: job.id,
jobName: job.name,
phase: names(val(r, F.phase))[0] || 'No bid phase',
category: names(val(r, F.category))[0] || '',
desc: names(val(r, F.desc))[0] || str(r, F.desc) || 'Untitled line',
tag: str(r, F.tag),
status: pv && F.taskStatus in pv ? names(pv[F.taskStatus])[0] ?? '' : names(val(r, F.taskStatus))[0] ?? '',
pct: str(r, F.pct),
bid: num(val(r, F.bid)),
clientValue: num(val(r, F.clientValue)),
overUnder: num(val(r, F.overUnder)),
variance: pv && F.variance in pv ? num(pv[F.variance]) : num(val(r, F.variance)),
spent: num(val(r, F.spent)),
etc: num(val(r, F.etc)),
totalComplete: num(val(r, F.totalComplete)),
overages: num(val(r, F.overages)),
subs: str(r, F.subs),
move: pv && F.move in pv ? pv[F.move] === true : val(r, F.move) === true,
bill: pv && F.bill in pv ? pv[F.bill] === true : val(r, F.bill) === true,
approve: pv && F.approve in pv ? pv[F.approve] === true : val(r, F.approve) === true,
moveCont: pv && F.moveCont in pv ? pv[F.moveCont] === true : val(r, F.moveCont) === true,
co: num(val(r, F.co)),
budget: num(val(r, F.forecast)) + num(val(r, F.co)),
left: Math.round((num(val(r, F.forecast)) + num(val(r, F.co)) - num(val(r, F.spent))) * 100) / 100,
jobStatuses: names(val(r, F.jobStatus)),
homeowner: names(val(r, F.contractType)).some(isHomeownerContract),
});
}
return out;
// eslint-disable-next-line react-hooks/exhaustive-deps
}, [records, pending]);

// Every line item except Not Applicable
const rows = useMemo(() => allRows.filter((r) => r.status !== NOT_APPLICABLE), [allRows]);

// Close-out numbers (same rules as the Budget Close-Out Review page)
const closeOut = useMemo(() => {
const candidates: Row[] = [];
const overages: Row[] = [];
for (const r of allRows) {
if (!r.jobStatuses.some((s) => ACTIVE_STATUSES.includes(s))) continue;
if (r.homeowner) continue;
if (r.desc === 'Contingencies') continue;
if (r.status === 'Complete' && r.left >= 0.01) candidates.push(r);
if (r.left <= -0.01) overages.push(r);
}
return {candidates, overages};
}, [allRows]);

const releases: Release[] = useMemo(() => {
const out: Release[] = [];
if (!coTable) return out;
const notesF = coTable.getFieldIfExists(C.notes);
const amtF = coTable.getFieldIfExists(C.amount);
const dateF = coTable.getFieldIfExists(C.date);
const lineF = coTable.getFieldIfExists(C.line);
const jobF = coTable.getFieldIfExists(C.job);
if (!notesF || !amtF || !dateF) return out;
const cutoff = Date.now() - 7 * 86400000;
for (const r of coRecords) {
const notes = String(r.getCellValue(notesF) ?? '');
const isRelease = notes.startsWith(AUTO_NOTE_PREFIX) && !notes.includes('returned to contingency');
const isOver = notes.startsWith(OVER_NOTE_PREFIX);
const isBv = notes.startsWith(BV_NOTE_PREFIX) && notes.includes(BV_LINE_MARK);
if (!isRelease && !isOver && !isBv) continue;
const d = String(r.getCellValue(dateF) ?? '');
const t = new Date(d).getTime();
if (isNaN(t) || t < cutoff) continue;
const lineName = lineF ? names(r.getCellValue(lineF))[0] ?? '' : '';
const jobName = jobF ? r.getCellValueAsString(jobF) : '';
const amt = num(r.getCellValue(amtF));
// Bid variance moves keep their sign: the line change order is minus the variance moved.
out.push({id: r.id, jobName: jobName || 'Unknown job', line: lineName, date: d, amount: isBv ? -amt : Math.abs(amt), kind: isBv ? 'bv' : isOver ? 'over' : 'release'});
}
return out;
// eslint-disable-next-line react-hooks/exhaustive-deps
}, [coRecords, coTable]);

const jobOptions = useMemo(() => {
const m = new Map<string, string>();
rows.forEach((r) => m.set(r.jobId, r.jobName));
return Array.from(m.entries()).sort((a, b) => a[1].localeCompare(b[1]));
}, [rows]);

// Close-out cards follow the Job dropdown only
const jobNameSel = (jobOptions.find((j) => j[0] === scopeJobId)?.[1] ?? '').trim();
const ccCandidates = noSelection ? [] : closeOut.candidates.filter((r) => !scopeJobId || r.jobId === scopeJobId);
const ccOver = noSelection ? [] : closeOut.overages.filter((r) => !scopeJobId || r.jobId === scopeJobId);
const ccIsReady = (r: Row) => !(r.bid > 0 && r.spent < r.bid - 0.005) && !(Math.abs(r.spent) < 0.005) && !(r.left >= LARGE_RELEASE);
const ccReady = ccCandidates.filter(ccIsReady);
const ccReview = ccCandidates.filter((r) => !ccIsReady(r));
const ccReadyTotal = ccReady.reduce((a, r) => a + r.left, 0);
const ccReviewTotal = ccReview.reduce((a, r) => a + r.left, 0);
const ccOverTotal = ccOver.reduce((a, r) => a - r.left, 0);
const relScoped = noSelection ? [] : releases.filter((r) => !scopeJobId || r.jobName.trim() === jobNameSel);
const relDone = relScoped.filter((r) => r.kind === 'release');
const relRaised = relScoped.filter((r) => r.kind === 'over');
const relBv = relScoped.filter((r) => r.kind === 'bv');
const relDoneTotal = relDone.reduce((a, r) => a + r.amount, 0);
const relRaisedTotal = relRaised.reduce((a, r) => a + r.amount, 0);
const relBvTotal = relBv.reduce((a, r) => a + r.amount, 0);

const q = search.trim().toLowerCase();
const statusCounts = {completed: 0, started: 0, notStarted: 0};
if (!noSelection) rows.forEach((r) => {
if (scopeJobId && r.jobId !== scopeJobId) return;
statusCounts[lineStatusOf(r)]++;
});
const toggleStatus = (k: LineStatus) =>
setStatusSel((prev) => {
const next = new Set(prev);
if (next.has(k)) next.delete(k);
else next.add(k);
return next;
});
const closeOutIds = new Set<string>((closeOutView === 'ready' ? ccReady : closeOutView === 'review' ? ccReview : closeOutView === 'over' ? ccOver : []).map((r) => r.id));
const visible = noSelection ? [] : rows.filter((r) => {
if (scopeJobId && r.jobId !== scopeJobId) return false;
if (closeOutView !== 'all' && !closeOutIds.has(r.id)) return false;
if (statusSel.size > 0 && !statusSel.has(lineStatusOf(r))) return false;
if (q && !(r.jobName.toLowerCase().includes(q) || r.desc.toLowerCase().includes(q) || r.subs.toLowerCase().includes(q))) return false;
return true;
});

const sum = (list: Row[], k: 'variance' | 'etc' | 'spent' | 'totalComplete' | 'bid' | 'clientValue' | 'overUnder' | 'overages' | 'co') => list.reduce((a, r) => a + r[k], 0);
// Top-row totals follow the Job dropdown only (not search or toggles)
const jobScope = noSelection ? [] : rows.filter((r) => !scopeJobId || r.jobId === scopeJobId);
const contingencyLines = jobScope.filter((r) => r.desc === 'Contingencies');
const contingencyLeft = contingencyLines.reduce((a, r) => a + r.etc, 0);
const contingencyBudget = contingencyLines.reduce((a, r) => a + r.totalComplete, 0);
// Over/(under) budget comes from the Job Name record's "Over(under) Bank Budget" field (one value per job)
const jobOverUnderField = jobsTable ? jobsTable.getFieldByIdIfExists(JOB_OVER_UNDER_FIELD_ID) : null;
const jobIdsInScope = new Set(jobScope.map((r) => r.jobId));
const sumJobField = (fieldId: string) => {
const fld = jobsTable ? jobsTable.getFieldByIdIfExists(fieldId) : null;
if (!fld) return 0;
return jobRecords.reduce((a, jr) => {
if (!jobIdsInScope.has(jr.id)) return a;
const v = jr.getCellValue(fld);
return a + (typeof v === 'number' && isFinite(v) ? v : 0);
}, 0);
};
const jobOverUnder = jobOverUnderField ? sumJobField(JOB_OVER_UNDER_FIELD_ID) : 0;
const jobTotalComplete = sumJobField(JOB_TOTAL_COMPLETE_FIELD_ID);
const jobBankBudget = sumJobField(JOB_BANK_BUDGET_FIELD_ID);
const jobCount = jobIdsInScope.size;

const jobGroups = useMemo(() => {
const m = new Map<string, {jobId: string; jobName: string; rows: Row[]}>();
visible.forEach((r) => {
let g = m.get(r.jobId);
if (!g) {
g = {jobId: r.jobId, jobName: r.jobName, rows: []};
m.set(r.jobId, g);
}
g.rows.push(r);
});
const groups = Array.from(m.values()).sort((a, b) => a.jobName.localeCompare(b.jobName));
return groups.map((g) => {
const pm = new Map<string, Row[]>();
g.rows.forEach((r) => pm.set(r.phase, [...(pm.get(r.phase) ?? []), r]));
const phases = Array.from(pm.entries()).sort((a, b) => {
const ia = phaseOrder.get(a[0]) ?? 999;
const ib = phaseOrder.get(b[0]) ?? 999;
return ia !== ib ? ia - ib : a[0].localeCompare(b[0]);
});
// Standard layout order: bank cost code number (1-Soft Costs ... 30-G & A), then line name
const catNum = (c: string) => {
const m = /^\s*(\d+)/.exec(c);
if (m) return parseInt(m[1], 10);
return /demolition/i.test(c) ? 3 : 999;
};
phases.forEach(([, list]) => list.sort((a, b) => catNum(a.category) - catNum(b.category) || a.desc.localeCompare(b.desc)));
return {...g, phases};
});
// eslint-disable-next-line react-hooks/exhaustive-deps
}, [visible, phaseOrder]);

async function save(id: string, fields: {[fieldId: string]: unknown}): Promise<boolean> {
const rec = (records ?? []).find((r) => r.id === id);
if (!rec) {
setError("Couldn't find that budget line. Refresh the page and try again.");
return false;
}
const fieldLabel = Object.keys(fields)
.map((fid) => budgets.getFieldIfExists(fid)?.name ?? fid)
.join(', ');
// Ask Airtable whether this exact record + field can be edited, and show its reason if not.
try {
const t: any = budgets;
if (typeof t.checkPermissionsForUpdateRecord === 'function') {
const res = t.checkPermissionsForUpdateRecord(rec, fields);
if (res && res.hasPermission === false) {
setError(`Can't update ${fieldLabel} on ${rec.name || 'this line'}: ${res.reasonDisplayString || 'no edit permission for this field.'}`);
return false;
}
} else if (!budgets.hasPermissionToUpdateRecords([{id, fields: Object.keys(fields)}] as never)) {
setError(`Can't update ${fieldLabel}: you don't have permission to edit it in this interface.`);
return false;
}
} catch (e) {
/* fall through and let the save itself report any problem */
}
setError(null);
setBusyIds((prev) => new Set(prev).add(id));
// Show the new value right away; cleared shortly after the save finishes so the screen doesn't flicker back.
setPending((prev) => ({...prev, [id]: {...(prev[id] ?? {}), ...fields}}));
let ok = true;
try {
await budgets.updateRecordAsync(id, fields as never);
} catch (e: any) {
ok = false;
const reason = e instanceof Error ? e.message : typeof e === 'string' ? e : JSON.stringify(e);
setError(`Couldn't save ${fieldLabel}: ${reason || 'unknown error'}`);
}
setTimeout(
() => {
setPending((prev) => {
const next = {...prev};
delete next[id];
return next;
});
setBusyIds((prev) => {
const next = new Set(prev);
next.delete(id);
return next;
});
},
ok ? 1200 : 0,
);
return ok;
}

// Checking Approve CO is all it takes: the automation creates the change order and unchecks the box.
async function approveCo(r: Row) {
if (r.approve) return;
const ok = await save(r.id, {[F.approve]: true});
if (ok) setMessage(`Approve CO checked on ${r.desc} (${r.jobName.trim()}). The automation will create the change order and uncheck the box.`);
}

// Checking Move BV to Contingency: the automation creates the line + Contingencies change orders, resets Bid Variance and unchecks the box.
async function moveToContingency(r: Row) {
if (r.moveCont || Math.abs(r.variance) < 0.01) return;
const ok = await save(r.id, {[F.moveCont]: true});
if (ok) {
const what = r.variance > 0 ? `${money(r.variance)} goes to Contingencies` : `${money(-r.variance)} comes out of Contingencies to cover the over-bid`;
setMessage(`Moving Bid Variance on ${r.desc} (${r.jobName.trim()}): ${what}${r.homeowner ? ' as a client reallocation (only the part not already billed)' : ''}. The automation creates the change orders and unchecks the box.`);
}
}

async function changeStatus(r: Row, name: string) {
if (!name || name === r.status) return;
await save(r.id, {[F.taskStatus]: {name}});
}

const toggleCollapsed = (key: string) =>
setExpanded((prev) => {
const next = new Set(prev);
if (next.has(key)) next.delete(key);
else next.add(key);
return next;
});

const onJobChange = (value: string) => {
setJobFilter(value);
if (value && value !== ALL_JOBS) setExpanded((prev) => new Set(prev).add(value));
};

const today = new Date().toLocaleDateString('en-US', {month: 'long', day: 'numeric', year: 'numeric'});
const checkStyle: React.CSSProperties = {width: 18, height: 18, accentColor: ORANGE, cursor: canUpdate ? 'pointer' : 'not-allowed'};
const numTd: React.CSSProperties = {...TD, textAlign: 'right', fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap'};

return (
<div style={{background: '#fff', minHeight: '100%', fontFamily: BODY_FONT, color: INK, display: 'flex', flexDirection: 'column', paddingBottom: 40}}>
<div style={{padding: `36px ${PAGE_X}px 0`}}>
<div style={{display: 'flex', alignItems: 'center', gap: 28, flexWrap: 'wrap', paddingBottom: 26}}>
<LuxMark size={76} />
<div style={{flex: '1 1 320px', minWidth: 0}}>
<div style={{...EYEBROW, fontSize: 14, letterSpacing: '0.24em', marginBottom: 6}}>Operations{BRAND_NAME ? ` · ${BRAND_NAME}` : ''}</div>
<div style={{fontFamily: HEAD_FONT, fontWeight: 600, fontSize: 40, lineHeight: 1.1, letterSpacing: '-0.02em'}}>Bid Variance &amp; Close-Out</div>
<div style={{fontSize: 16, color: MUTED, marginTop: 6}}>As of {today}</div>
</div>
</div>
<div style={{height: 4, background: INK}} />
</div>

{!noSelection && <div style={{padding: `28px ${PAGE_X}px 0`}}>
<SectionLabel>Job summary</SectionLabel>
<div style={{display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(260px, 100%), 1fr))', gap: 16}}>
<Kpi big label="Total bid variance" value={money(sum(visible, 'variance'))} note={`${visible.length} line${visible.length === 1 ? '' : 's'} in view`} tone={sum(visible, 'variance') > 0 ? 'good' : 'bad'} />
<Kpi big label="Contingency remaining" value={money(contingencyLeft)} note={contingencyLines.length === 0 ? 'No contingency line in view' : `${money(contingencyBudget)} total contingency`} tone={contingencyLeft > 0 ? 'good' : 'bad'} />
<Kpi big label={scopeJobId ? 'Job Over/(Under) Bank Budget' : 'Over/(Under) Bank Budget, all jobs'} value={money(jobOverUnder)} note={Math.abs(jobOverUnder) < 0.5 ? 'On budget' : jobOverUnder > 0 ? 'Over budget' : 'Under budget'} tone={jobOverUnder > 0.5 ? 'bad' : jobOverUnder < -0.5 ? 'good' : undefined} />
</div>
<div style={{display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(200px, 100%), 1fr))', gap: 16, marginTop: 16}}>
<Kpi label="Est. to complete" value={money(sum(visible, 'etc'))} note="Money left on these lines" />
<Kpi label="Spent to date" value={money(sum(visible, 'spent'))} note={`${money(sum(visible, 'totalComplete'))} total at completion`} />
<Kpi label="Total @ Complete" value={money(jobTotalComplete)} note={`${jobCount} job${jobCount === 1 ? '' : 's'}`} />
<Kpi label="Bank Budget" value={money(jobBankBudget)} note={`${jobCount} job${jobCount === 1 ? '' : 's'}`} />
</div>
</div>}

{!noSelection && <div style={{padding: `22px ${PAGE_X}px 0`}}>
<SectionLabel>Budget close-out <span style={{fontFamily: BODY_FONT, fontWeight: 400, fontSize: 13, color: MUTED}}>· Under Construction and Punch List - complete · homeowner jobs excluded</span></SectionLabel>
<div style={{display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(190px, 100%), 1fr))', gap: 14}}>
<Kpi label="Close-out candidates" value={money(ccReadyTotal + ccReviewTotal)} note={`${ccCandidates.length} line${ccCandidates.length === 1 ? '' : 's'} could go back to contingency`} />
<Kpi label="Ready" value={money(ccReadyTotal)} note={`${ccReady.length} line${ccReady.length === 1 ? '' : 's'}`} tone="good" />
<Kpi label="Review" value={money(ccReviewTotal)} note={`${ccReview.length} line${ccReview.length === 1 ? '' : 's'} with flags`} tone="warn" />
<Kpi label="Over budget" value={money(ccOverTotal)} note={`${ccOver.length} line${ccOver.length === 1 ? '' : 's'} over`} tone={ccOver.length > 0 ? 'bad' : undefined} />
<Kpi label="Released, last 7 days" value={money(relDoneTotal)} note={`${relDone.length} release${relDone.length === 1 ? '' : 's'}`} />
<Kpi label="Raised for overages, 7 days" value={money(relRaisedTotal)} note={`${relRaised.length} budget raise${relRaised.length === 1 ? '' : 's'}`} />
<Kpi label="BV moved to contingency, 7 days" value={money(relBvTotal)} note={`${relBv.length} line${relBv.length === 1 ? '' : 's'} moved`} />
</div>
</div>}

{message && (
<div style={{margin: `16px ${PAGE_X}px 0`, borderLeft: `5px solid ${GOOD}`, background: GOOD_BG, padding: '10px 16px', fontSize: 15, display: 'flex', gap: 12}}>
<span style={{flex: 1}}>{message}</span>
<button type="button" onClick={() => setMessage(null)} style={{background: 'none', border: 'none', cursor: 'pointer', fontWeight: 700}}>×</button>
</div>
)}

<div style={{padding: `22px ${PAGE_X}px 0`, display: 'flex', gap: 18, alignItems: 'flex-end', flexWrap: 'wrap'}}>
<div>
<div style={{...EYEBROW, fontSize: 11, marginBottom: 6}}>Job</div>
<select value={jobFilter} onChange={(e) => onJobChange(e.target.value)} style={{minWidth: 240, padding: '9px 12px', fontSize: 15, fontFamily: BODY_FONT, fontWeight: 600, border: `1.5px solid ${INK}`, background: '#fff', color: INK, borderRadius: 8}}>
<option value="">Select a job…</option>
<option value={ALL_JOBS}>All jobs</option>
{jobOptions.map(([id, name]) => (
<option key={id} value={id}>{name.trim()}</option>
))}
</select>
</div>
<div>
<div style={{...EYEBROW, fontSize: 11, marginBottom: 6}}>Close-out view</div>
<div style={{display: 'flex', gap: 8, flexWrap: 'wrap'}}>
<Toggle active={closeOutView === 'all'} onClick={() => setCloseOutView('all')}>All lines</Toggle>
<Toggle active={closeOutView === 'ready'} onClick={() => setCloseOutView('ready')}>Ready to release ({ccReady.length})</Toggle>
<Toggle active={closeOutView === 'review'} onClick={() => setCloseOutView('review')}>Review before releasing ({ccReview.length})</Toggle>
<Toggle active={closeOutView === 'over'} onClick={() => setCloseOutView('over')}>Overages ({ccOver.length})</Toggle>
</div>
</div>
<div>
<div style={{...EYEBROW, fontSize: 11, marginBottom: 6}}>Line status · pick one or more</div>
<div style={{display: 'flex', gap: 8, flexWrap: 'wrap'}}>
<Toggle active={statusSel.size === 0} onClick={() => setStatusSel(new Set())}>All ({statusCounts.completed + statusCounts.started + statusCounts.notStarted})</Toggle>
<Toggle active={statusSel.has('completed')} onClick={() => toggleStatus('completed')}>Completed ({statusCounts.completed})</Toggle>
<Toggle active={statusSel.has('started')} onClick={() => toggleStatus('started')}>Started ({statusCounts.started})</Toggle>
<Toggle active={statusSel.has('notStarted')} onClick={() => toggleStatus('notStarted')}>Not started ({statusCounts.notStarted})</Toggle>
</div>
</div>
<div>
<div style={{...EYEBROW, fontSize: 11, marginBottom: 6}}>Search</div>
<input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Job, line, or sub…" style={{width: 240, boxSizing: 'border-box', padding: '9px 12px', fontSize: 15, fontFamily: BODY_FONT, border: `1.5px solid ${RULE_STRONG}`, borderRadius: 8}} />
</div>
<div style={{marginLeft: 'auto', fontSize: 14, color: MUTED}}>
{canUpdate ? 'Click a job to open it. Checkboxes, Status and Bid Variance save as you change them.' : 'View only: you don’t have edit access.'}
</div>
</div>

{error && (
<div style={{margin: `16px ${PAGE_X}px 0`, borderLeft: `5px solid ${RED}`, background: '#FDECEC', padding: '10px 16px', fontSize: 15, display: 'flex', gap: 12}}>
<span style={{flex: 1}}>{error}</span>
<button type="button" onClick={() => setError(null)} style={{background: 'none', border: 'none', cursor: 'pointer', fontWeight: 700}}>×</button>
</div>
)}

{noSelection && (
<div style={{padding: `60px ${PAGE_X}px`, color: MUTED, fontSize: 17}}>Select a job above to see its budget lines and close-out numbers, or choose All jobs.</div>
)}

{!noSelection && jobGroups.length === 0 && (
<div style={{padding: `60px ${PAGE_X}px`, color: MUTED, fontSize: 17}}>No budget lines match these filters.</div>
)}

{jobGroups.map((g) => {
const jobKey = g.jobId;
const isCollapsed = !expanded.has(jobKey);
return (
<div key={g.jobId} style={{padding: `30px ${PAGE_X}px 0`}}>
<div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap', marginBottom: 12}}>
<button type="button" onClick={() => toggleCollapsed(jobKey)} style={{display: 'flex', alignItems: 'center', gap: 12, background: 'none', border: 'none', padding: 0, cursor: 'pointer', textAlign: 'left'}}>
<div style={{width: 10, height: 34, background: ORANGE}} />
<div>
<h2 style={{margin: 0, fontFamily: HEAD_FONT, fontWeight: 600, fontSize: 26, letterSpacing: '-0.01em', color: INK}}>
{g.jobName.trim()} <span style={{color: ORANGE, fontSize: 16}}>{isCollapsed ? '▸' : '▾'}</span>
</h2>
<div style={{fontSize: 14, color: MUTED, marginTop: 2}}>{g.rows.length} line{g.rows.length === 1 ? '' : 's'}</div>
</div>
</button>
<div style={{display: 'flex', gap: 28, fontSize: 14, color: MUTED}}>
<span>Bid variance <b style={{fontFamily: HEAD_FONT, color: INK, fontSize: 17}}>{money(sum(g.rows, 'variance'))}</b></span>
<span>Est. to complete <b style={{fontFamily: HEAD_FONT, color: INK, fontSize: 17}}>{money(sum(g.rows, 'etc'))}</b></span>
</div>
</div>
{!isCollapsed && (
<div style={{overflow: 'auto', maxHeight: '70vh', border: `1px solid ${RULE}`}}>
<table style={{width: '100%', borderCollapse: 'collapse', minWidth: 1980}}>
<thead>
<tr>
<th style={{...TH, width: 70, textAlign: 'center'}}>Move to BV</th>
<th style={{...TH, width: 70, textAlign: 'center'}}>Approve CO</th>
<th style={TH}>Line</th>
<th style={TH}>Status</th>
<th style={{...TH, textAlign: 'right'}}>% Done</th>
<th style={{...TH, textAlign: 'right'}}>Bid</th>
<th style={{...TH, textAlign: 'right'}}>Total @ complete</th>
<th style={{...TH, textAlign: 'right'}}>Change orders</th>
<th style={{...TH, textAlign: 'right'}}>Spent to date</th>
<th style={{...TH, textAlign: 'right'}}>Est. to complete</th>
<th style={{...TH, textAlign: 'right'}}>Overages</th>
<th style={{...TH, textAlign: 'right'}}>Bid over/under</th>
<th style={{...TH, textAlign: 'right'}}>Bid variance</th>
<th style={{...TH, width: 90, textAlign: 'center'}} title="Moves the line's Bid Variance to Contingencies with a change order on each">BV to contingency</th>
<th style={{...TH, width: 70, textAlign: 'center'}}>Bill BV</th>
<th style={{...TH, textAlign: 'right'}}>Client value</th>
<th style={TH}>Contracted subs</th>
</tr>
</thead>
<tbody>
{g.phases.map(([phase, list]) => (
<React.Fragment key={phase}>
<tr>
<td colSpan={17} style={{padding: '8px 10px', background: PANEL, borderBottom: `1px solid ${RULE}`, borderTop: `1px solid ${RULE_STRONG}`}}>
<span style={{...EYEBROW, fontSize: 11, color: INK}}>{phase}</span>
<span style={{fontSize: 13, color: MUTED, marginLeft: 14}}>
{list.length} line{list.length === 1 ? '' : 's'} · variance {money(sum(list, 'variance'))} · est. to complete {money(sum(list, 'etc'))}
</span>
</td>
</tr>
{list.map((r) => {
const busy = busyIds.has(r.id);
const isCont = r.desc === 'Contingencies';
const noVar = Math.abs(r.variance) < 0.01;
const contTitle = isCont
? 'Contingencies line'
: r.moveCont
? 'Move pending: the automation will create the change orders and uncheck the box'
: noVar
? 'No Bid Variance on this line'
: r.variance > 0
? `Move ${money(r.variance)} Bid Variance to Contingencies (change order on this line and on Contingencies)${r.homeowner ? '. Homeowner job: client reallocation, only the part not already billed' : ''}`
: `Raise this line ${money(-r.variance)} to the bid, paid from Contingencies${r.homeowner ? '. Homeowner job: client reallocation' : ''}`;
return (
<tr key={r.id} style={{background: r.approve ? '#EAF2FB' : r.moveCont ? '#F3F8F4' : r.move ? '#E7F5F3' : '#fff', opacity: busy ? 0.6 : 1}}>
<td style={{...TD, textAlign: 'center'}}>
<input type="checkbox" checked={r.move} disabled={!canUpdate || busy} style={checkStyle} aria-label={`Move ${r.desc} to bid variance`} onChange={(e) => save(r.id, {[F.move]: e.target.checked})} />
</td>
<td style={{...TD, textAlign: 'center'}}>
<input type="checkbox" checked={r.approve} disabled={!canUpdate || busy || r.approve} style={checkStyle} title={r.approve ? 'Change order pending: the automation will create it and uncheck the box' : 'Check to create a change order for this line'} aria-label={`Approve CO for ${r.desc}`} onChange={() => approveCo(r)} />
</td>
<td style={{...TD, minWidth: 220}}>
<button type="button" onClick={() => canExpand && expandRecord(r.rec)} style={{background: 'none', border: 'none', padding: 0, cursor: canExpand ? 'pointer' : 'default', fontFamily: HEAD_FONT, fontWeight: 500, fontSize: 15, color: INK, textAlign: 'left'}}>{r.desc}</button>
{r.tag && r.tag !== r.desc && <div style={{fontSize: 12, color: MUTED}}>{r.tag}</div>}
</td>
<td style={{...TD, whiteSpace: 'nowrap'}}>
<select
value={r.status}
disabled={!canUpdate || busy}
onChange={(e) => changeStatus(r, e.target.value)}
aria-label={`Status for ${r.desc}`}
style={{padding: '4px 8px', fontSize: 13, fontWeight: 700, fontFamily: BODY_FONT, borderRadius: 999, cursor: canUpdate ? 'pointer' : 'not-allowed', maxWidth: 210, color: r.status === 'Complete' ? GOOD : ATTN, background: r.status === 'Complete' ? GOOD_BG : '#FBF1E4', border: `1.5px solid ${r.status === 'Complete' ? GOOD : ATTN}`}}
>
{r.status === '' && <option value="">No status</option>}
{statusChoices.map((n) => (
<option key={n} value={n}>{n}</option>
))}
</select>
</td>
<td style={numTd}>{r.pct}</td>
<td style={numTd}>{money(r.bid)}</td>
<td style={numTd}>{money(r.totalComplete)}</td>
<td style={{...numTd, color: r.co < 0 ? GOOD : INK}}>{money(r.co)}</td>
<td style={numTd}>{money(r.spent)}</td>
<td style={{...numTd, fontWeight: 700}}>{money(r.etc)}</td>
<td style={{...numTd, color: r.overages > 0 ? RED : INK}}>{money(r.overages)}</td>
<td style={{...numTd, color: r.overUnder > 0 ? RED : r.overUnder < 0 ? GOOD : INK}}>{money(r.overUnder)}</td>
<td style={{...TD, textAlign: 'right'}}>
<VarianceInput value={r.variance} disabled={!canUpdate || busy} onCommit={(n) => save(r.id, {[F.variance]: n})} />
</td>
<td style={{...TD, textAlign: 'center'}}>
{hasMoveCont && !isCont && (
<input type="checkbox" checked={r.moveCont} disabled={!canUpdate || busy || r.moveCont || noVar} style={{...checkStyle, cursor: !canUpdate || noVar ? 'not-allowed' : 'pointer', opacity: noVar && !r.moveCont ? 0.35 : 1}} title={contTitle} aria-label={`Move bid variance on ${r.desc} to contingency`} onChange={() => moveToContingency(r)} />
)}
</td>
<td style={{...TD, textAlign: 'center'}}>
<input type="checkbox" checked={r.bill} disabled={!canUpdate || busy} style={checkStyle} aria-label={`Bill bid variance for ${r.desc}`} onChange={(e) => save(r.id, {[F.bill]: e.target.checked})} />
</td>
<td style={numTd}>{money(r.clientValue)}</td>
<td style={{...TD, minWidth: 160, fontSize: 13}}>{r.subs}</td>
</tr>
);
})}
</React.Fragment>
))}
<tr style={{background: INK, color: '#fff'}}>
<td colSpan={5} style={{padding: '10px 10px', fontWeight: 700, fontFamily: HEAD_FONT}}>Job total</td>
<td style={{...numTd, color: '#fff', borderBottom: 'none'}}>{money(sum(g.rows, 'bid'))}</td>
<td style={{...numTd, color: '#fff', borderBottom: 'none'}}>{money(sum(g.rows, 'totalComplete'))}</td>
<td style={{...numTd, color: '#fff', borderBottom: 'none'}}>{money(sum(g.rows, 'co'))}</td>
<td style={{...numTd, color: '#fff', borderBottom: 'none'}}>{money(sum(g.rows, 'spent'))}</td>
<td style={{...numTd, color: '#fff', borderBottom: 'none', fontWeight: 700}}>{money(sum(g.rows, 'etc'))}</td>
<td style={{...numTd, color: '#fff', borderBottom: 'none'}}>{money(sum(g.rows, 'overages'))}</td>
<td style={{...numTd, color: '#fff', borderBottom: 'none'}}>{money(sum(g.rows, 'overUnder'))}</td>
<td style={{...numTd, color: '#fff', borderBottom: 'none', fontWeight: 700}}>{money(sum(g.rows, 'variance'))}</td>
<td />
<td />
<td style={{...numTd, color: '#fff', borderBottom: 'none'}}>{money(sum(g.rows, 'clientValue'))}</td>
<td colSpan={1} />
</tr>
</tbody>
</table>
</div>
)}
</div>
);
})}
<div style={{display: 'none', color: ORANGE_SOFT}} />
</div>
);
}

initializeBlock({interface: () => <App />});
