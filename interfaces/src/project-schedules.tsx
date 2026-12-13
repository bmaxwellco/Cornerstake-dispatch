import { useSyncExternalStore as useSyncExternalStoreMB } from 'react';
import React, { useState, useMemo, useEffect } from 'react';
import {
initializeBlock,
useBase,
useRecords,
expandRecord,
} from '@airtable/blocks/interface/ui';

/* ════════════════════════════════════════════════════════════════════════
SCHEDULE TASK LIST — TEMPLATE
To make another Schedule Management page, duplicate this element and edit
ONLY the CONFIG block below. Everything else is shared.
════════════════════════════════════════════════════════════════════════ */
const CONFIG = {
// Hero text
eyebrow: 'Project Schedules',
heading: 'All Projects', // shown when no project is picked
// Which tasks belong on this page
phases: [] as string[], // [] = every phase
jobStatuses: ['Under Construction', 'Bidding', 'Planning', 'Punch List - complete'], // project status; [] = any
// Starting filter state (all can be changed on the page)
windowDays: 90, // tasks starting within the next N days; 0 = all dates
includePast: true, // also show tasks whose start date has already passed
showCompleted: false, // include checked-off tasks
overdueOnly: false, // true for an "Overdue Tasks" page
// Optional owner tabs (matched against the project lead email lookup). [] = none.
tabs: [] as { label: string; emailContains: string }[],
// Optional columns
showStatus: true,
showDuration: true,
showRating: true,
emptyText: 'No tasks match these filters.',
};

// ── Table + fields (Schedules) ────────────────────────────────────────
const TABLE_ID = 'tblgujMDrwW0l1cKo';
const F_JOB = 'fldTEf5l02lMT2R0b';
const F_PHASE = 'fldcexhs2Crsbld7X';
const F_DESC = 'fldcoMMNX7OIjuNiB';
const F_STATUS = 'fldPbJaoGYvcFEXaR';
const F_START = 'fldyKYh18aR6XbIKj';
const F_DURATION = 'fld8CcGO8yLPqVtVp';
const F_DUE = 'fldT7x8MoPK1N9Vkq';
const F_DONE = 'fldqWvXa6GGvaCHHk';
const F_RATING = 'fldcrkSTp1Th5UY16';
const F_JOBSTAT = 'fldNJVPdtCwdoyysp';
const F_EMAIL = 'fldtWX6eAiKFlvwsc';
const F_PERSON = 'fld8TQ2banV1aH068'; // Responsible Person
const F_SUB = 'fldCCwXH3uZn1kF9m'; // Contracted Sub (lookup from Budget Link)
const F_BIDDOC = 'fldlHBDitJDRMzVEy'; // Bid Contracted (from Budget Link) - attachments

// The pop-ups write these three. Like every field this page edits, each one MUST be ticked as a
// visible field in this element's page settings, or Airtable rejects the whole save (date included).
const F_DELAY = 'fldG63JYX1AK04MjR'; // Delay Reason
const F_HOLD = 'fldWlvgLTMYeeyJSC'; // Don't Move Dependents
const F_INSPRES = 'fldFOWutARQ1iQ6hp'; // Inspection Result
const FIELD_LABELS: Record<string, string> = {
[F_START]: 'Start Date', [F_DURATION]: 'Duration', [F_STATUS]: 'Status', [F_DONE]: 'Done', [F_RATING]: 'Rating',
[F_DELAY]: 'Delay Reason', [F_HOLD]: "Don't Move Dependents", [F_INSPRES]: 'Inspection Result',
};
const DELAY_REASONS = ['Failed inspection', "Materials didn't arrive", 'Wrong materials delivered', 'Weather', 'Subcontractor no-show', 'Subcontractor not finished on time', 'Previous task ran late', 'Permit or city delay', 'Plan or engineering revision', 'Selection or design change', 'Owner change order', 'Utility company delay', 'Lender or draw delay', 'Other'];
const INSPECTION_RESULTS = ['Passed first time', 'Passed on re-inspect', 'Failed - re-inspect'];
type Pending = { kind: 'delay' | 'inspect'; id: string; fields: Record<string, unknown>; okText: string; desc: string; job: string } | null;

const STATUSES = ['To Do', 'In Progress', 'Waiting on City', 'Done', 'Other'];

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
const RED = '#C62828';
const RED_BG = '#FDECEC';

const HEAD_FONT = "'Inter Tight', Inter, 'Segoe UI', system-ui, sans-serif";
const BODY_FONT = "'Inter Tight', Inter, 'Segoe UI', system-ui, sans-serif";
const PAGE_X = 40;

const STATUS_COLOR: Record<string, string> = {
'To Do': SLATE, 'In Progress': ORANGE, 'Waiting on City': ATTN, 'Done': GOOD, 'Other': MUTED,
};

const EYEBROW: React.CSSProperties = {
fontSize: 12, fontWeight: 600, letterSpacing: '0.22em', textTransform: 'uppercase', color: MUTED,
};
const TH: React.CSSProperties = {
padding: '10px 12px', fontSize: 12, fontWeight: 700, letterSpacing: '0.18em',
textTransform: 'uppercase', color: MUTED, borderBottom: `1.5px solid ${RULE_STRONG}`, whiteSpace: 'nowrap', textAlign: 'left',
};
const TD: React.CSSProperties = {
padding: '10px 12px', borderBottom: `1px solid ${RULE}`, fontSize: 15, color: INK, verticalAlign: 'middle',
};
const BTN_GHOST: React.CSSProperties = {
padding: '7px 14px', borderRadius: 8, fontSize: 12, fontWeight: 700, fontFamily: BODY_FONT,
background: '#fff', color: INK, border: `1.5px solid ${INK}`, cursor: 'pointer',
letterSpacing: '0.18em', textTransform: 'uppercase', whiteSpace: 'nowrap',
};
const INPUT: React.CSSProperties = {
padding: '7px 10px', fontSize: 14, fontFamily: BODY_FONT, border: `1.5px solid ${RULE_STRONG}`, borderRadius: 8, background: '#fff', color: INK,
};

// ── Helpers ───────────────────────────────────────────────────────────
function parseDate(s: unknown): Date | null {
if (typeof s !== 'string' || !s) return null;
const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(s);
if (!m) return null;
return new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
}
function ymd(s: unknown): string {
return typeof s === 'string' && /^\d{4}-\d{2}-\d{2}/.test(s) ? s.slice(0, 10) : '';
}
function fmtDate(d: Date | null): string {
return d ? d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '—';
}
function dayDiff(a: Date, b: Date): number {
return Math.round((a.getTime() - b.getTime()) / 86400000);
}
function splitPeople(val: unknown): string[] {
const out: string[] = [];
const add = (v: unknown) => {
if (v == null) return;
if (typeof v === 'string') { v.split(/\s*[,;]\s*/).forEach(x => { const t = x.trim(); if (t) out.push(t); }); return; }
if (Array.isArray(v)) { v.forEach(add); return; }
if (typeof v === 'object') { const o = v as { name?: unknown; value?: unknown }; if ('value' in o) add(o.value); else if (typeof o.name === 'string') add(o.name); }
};
add(val);
return Array.from(new Set(out));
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

type Attach = { url: string; name: string };
function collectAttachments(val: unknown): Attach[] {
const out: Attach[] = [];
const seen = new Set<string>();
const walk = (v: unknown) => {
if (v == null) return;
if (Array.isArray(v)) { v.forEach(walk); return; }
if (typeof v === 'object') {
const o = v as { url?: unknown; filename?: unknown; name?: unknown; value?: unknown };
if (typeof o.url === 'string' && o.url) {
if (!seen.has(o.url)) {
seen.add(o.url);
out.push({ url: o.url, name: typeof o.filename === 'string' ? o.filename : (typeof o.name === 'string' ? o.name : 'Bid Contracted') });
}
return;
}
if ('value' in o) walk(o.value);
}
};
walk(val);
return out;
}

function DocIcon({ size = 20 }: { size?: number }): React.ReactElement {
return (
<svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" />
<path d="M14 3v5h5" />
<path d="M9 13h6M9 17h6" />
</svg>
);
}

type Task = {
id: string; job: string; phase: string; desc: string; status: string;
start: Date | null; startStr: string; duration: number | null; due: Date | null;
done: boolean; rating: number; jobStatuses: string[]; emails: string; people: string[];
sub: string[]; bidDocs: Attach[];
};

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

function Chip({ children, variant = 'outline', color }: { children: React.ReactNode; variant?: 'outline' | 'solid' | 'open'; color?: string }): React.ReactElement {
const styles: Record<string, React.CSSProperties> = {
outline: { background: 'transparent', color: color ?? INK, border: `1.5px solid ${color ?? INK}` },
solid: { background: color ?? INK, color: '#fff', border: `1.5px solid ${color ?? INK}` },
open: { background: 'transparent', color: ATTN, border: `1.5px dashed ${ATTN}`, fontWeight: 600 },
};
return (
<span style={{ display: 'inline-block', padding: '2px 12px', borderRadius: 999, fontSize: 13, lineHeight: 1.5, whiteSpace: 'nowrap', fontFamily: BODY_FONT, ...styles[variant] }}>{children}</span>
);
}

function KpiCard({ label, value, note, tone = 'default', onClick, active }: { label: string; value: string; note?: string; tone?: 'default' | 'primary' | 'warn' | 'good' | 'danger'; onClick?: () => void; active?: boolean }): React.ReactElement {
const isMobile = useIsMobile();
const bar = tone === 'primary' ? ORANGE : tone === 'warn' ? ATTN : tone === 'good' ? GOOD : tone === 'danger' ? RED : INK;
return (
<div
onClick={onClick}
style={{
background: PANEL, padding: '16px 18px 18px', flex: isMobile ? '1 1 140px' : '1 1 190px', minWidth: isMobile ? 0 : 160, borderTop: `3px solid ${bar}`,
cursor: onClick ? 'pointer' : 'default', outline: active ? `2px solid ${INK}` : 'none', outlineOffset: -2,
}}
>
<div style={{ ...EYEBROW, fontSize: 11, marginBottom: 10 }}>{label}</div>
<div style={{ fontFamily: HEAD_FONT, fontWeight: 500, fontSize: 26, color: tone === 'warn' ? ATTN : tone === 'danger' ? RED : INK, lineHeight: 1.15, whiteSpace: 'nowrap' }}>{value}</div>
{note && <div style={{ fontSize: 13, color: MUTED, marginTop: 6 }}>{note}</div>}
</div>
);
}

function Pill({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }): React.ReactElement {
return (
<button
type="button"
onClick={onClick}
style={{
padding: '7px 16px', fontSize: 14, fontFamily: BODY_FONT, fontWeight: 600, borderRadius: 999, cursor: 'pointer',
background: active ? INK : '#fff', color: active ? '#fff' : INK, border: `1.5px solid ${active ? INK : RULE_STRONG}`,
}}
>
{children}
</button>
);
}

function Stars({ value, onChange, disabled }: { value: number; onChange: (n: number) => void; disabled: boolean }): React.ReactElement {
return (
<span style={{ display: 'inline-flex', gap: 2 }}>
{[1, 2, 3, 4, 5].map(n => (
<span
key={n}
onClick={e => { e.stopPropagation(); if (!disabled) onChange(n === value ? 0 : n); }}
style={{ cursor: disabled ? 'default' : 'pointer', fontSize: 18, lineHeight: 1, color: n <= value ? ORANGE : RULE_STRONG }}
>
★
</span>
))}
</span>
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

// ── Main component ────────────────────────────────────────────────────
function TaskList(): React.ReactElement {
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
const table = base.getTableByIdIfExists(TABLE_ID);
const records = useRecords(table, { fields: [F_JOB, F_PHASE, F_DESC, F_STATUS, F_START, F_DURATION, F_DUE, F_DONE, F_RATING, F_JOBSTAT, F_EMAIL, F_PERSON, F_SUB, F_BIDDOC] });

const [windowDays, setWindowDays] = useState<number>(CONFIG.windowDays);
const [includePast, setIncludePast] = useState<boolean>(CONFIG.includePast || CONFIG.overdueOnly);
const [showCompleted, setShowCompleted] = useState<boolean>(CONFIG.showCompleted);
const [overdueOnly, setOverdueOnly] = useState<boolean>(CONFIG.overdueOnly);
const [tab, setTab] = useState<number>(0);
const [jobFilter, setJobFilter] = useState<string>('');
const [search, setSearch] = useState<string>('');
const [personFilter, setPersonFilter] = useState<string>('');
const [statusOff, setStatusOff] = useState<Record<string, boolean>>({});
const [collapsed, setCollapsed] = useState<Record<string, boolean>>({});
const [openId, setOpenId] = useState<string>('');
const [pending, setPending] = useState<Pending>(null);
const [resetN, setResetN] = useState<number>(0);
const [pReason, setPReason] = useState<string>('');
const [pHold, setPHold] = useState<boolean>(false);
const [pResult, setPResult] = useState<string>('');
const [message, setMessage] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);

useEffect(() => {
const existing = document.getElementById('cs-schedule-styles');
if (existing) existing.remove();
const style = document.createElement('style');
style.id = 'cs-schedule-styles';
style.textContent = "@import url('https://fonts.googleapis.com/css2?family=Inter+Tight:wght@400;500;600;700&display=swap');";
document.head.appendChild(style);
return () => { const el = document.getElementById('cs-schedule-styles'); if (el) el.remove(); };
}, []);

const canEdit = !!table && table.hasPermissionToUpdateRecords();
const canComment = !!table && table.hasPermissionToExpandRecords();
const flash = (kind: 'ok' | 'err', text: string) => {
setMessage({ kind, text });
// Confirmations clear after 4s. Errors stay until dismissed so nobody walks away thinking a date saved.
if (kind === 'ok') window.setTimeout(() => setMessage(m => (m && m.text === text ? null : m)), 4000);
};
const doSave = async (id: string, fields: Record<string, unknown>, okText: string): Promise<boolean> => {
// On any failure the date / duration boxes are reset to what is really stored in Airtable.
const fail = (text: string): boolean => { flash('err', text); setResetN(n => n + 1); return false; };
if (!table) return fail('Not saved: the Schedules table is not available on this page.');
const tbl = table;
const rec = records?.find(r => r.id === id);
if (!rec) return fail('Not saved: that task is no longer on this page. Refresh and try again.');
if (!canEdit) return fail("Not saved: you don't have permission to edit tasks.");
const names = (ids: string[]) => ids.map(fid => FIELD_LABELS[fid] ?? tbl.getFieldIfExists(fid)?.name ?? fid).join(', ');
const missing = Object.keys(fields).filter(fid => !tbl.getFieldIfExists(fid));
if (missing.length > 0) {
return fail(`Not saved: this page isn't set up to edit ${names(missing)}. Add ${missing.length > 1 ? 'those fields' : 'that field'} to this element's visible fields in the interface editor.`);
}
if (!tbl.hasPermissionToUpdateRecords([{ id: rec.id, fields: fields as never }])) {
return fail(`Not saved: you don't have permission to edit ${names(Object.keys(fields))}.`);
}
try {
await tbl.updateRecordAsync(rec, fields as never);
flash('ok', okText);
return true;
} catch (e) {
const why = e instanceof Error && e.message ? ` (${e.message})` : '';
return fail(`Not saved${why}. Nothing was changed. Please try again.`);
}
};

// Pop-ups: a delay reason when a task moves later; a result when an inspection is checked done.
const save = async (id: string, fields: Record<string, unknown>, okText: string) => {
const t = tasks.find(x => x.id === id);
if (t && canEdit) {
let later = false;
if (Object.prototype.hasOwnProperty.call(fields, F_START)) {
const ns = parseDate(fields[F_START]);
if (ns && t.start && ns.getTime() > t.start.getTime()) later = true;
}
if (Object.prototype.hasOwnProperty.call(fields, F_DURATION)) {
const nd = fields[F_DURATION];
if (typeof nd === 'number' && typeof t.duration === 'number' && nd > t.duration) later = true;
}
if (later && !t.done) {
setPReason(''); setPHold(false);
setPending({ kind: 'delay', id, fields, okText, desc: t.desc, job: t.job });
return;
}
if (fields[F_DONE] === true && /inspect/i.test(t.desc)) {
setPResult('');
setPending({ kind: 'inspect', id, fields, okText, desc: t.desc, job: t.job });
return;
}
}
await doSave(id, fields, okText);
};
const cancelPending = () => { setPending(null); setResetN(n => n + 1); };
const confirmPending = async () => {
const p = pending;
if (!p) return;
if (p.kind === 'delay') {
if (!pReason) return;
setPending(null);
await doSave(p.id, { ...p.fields, [F_DELAY]: { name: pReason }, [F_HOLD]: pHold }, pHold ? 'Task moved. Dependents held in place.' : 'Task moved. Dependent tasks will follow.');
} else {
if (!pResult) return;
setPending(null);
if (pResult === 'Failed - re-inspect') {
await doSave(p.id, { [F_INSPRES]: { name: pResult } }, 'Inspection failed. Task left open: push its date and pick Failed inspection.');
setResetN(n => n + 1);
} else {
await doSave(p.id, { ...p.fields, [F_INSPRES]: { name: pResult } }, 'Inspection passed. Task marked done.');
}
}
};

const today = useMemo(() => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), d.getDate()); }, []);

// Normalise + apply the page's base scope (phase, project status, owner tab)
const tasks: Task[] = useMemo(() => {
if (!records) return [];
return records.map(r => {
const startStr = ymd(r.getCellValue(F_START));
return {
id: r.id,
job: flattenNames(r.getCellValue(F_JOB))[0] ?? 'No project',
phase: flattenNames(r.getCellValue(F_PHASE))[0] ?? '',
desc: flattenNames(r.getCellValue(F_DESC))[0] ?? '(untitled task)',
status: flattenNames(r.getCellValue(F_STATUS))[0] ?? '',
start: parseDate(startStr),
startStr,
duration: typeof r.getCellValue(F_DURATION) === 'number' ? (r.getCellValue(F_DURATION) as number) : null,
due: parseDate(r.getCellValue(F_DUE)),
done: !!r.getCellValue(F_DONE),
rating: typeof r.getCellValue(F_RATING) === 'number' ? (r.getCellValue(F_RATING) as number) : 0,
jobStatuses: flattenNames(r.getCellValue(F_JOBSTAT)),
emails: flattenNames(r.getCellValue(F_EMAIL)).join(' ').toLowerCase(),
people: splitPeople(r.getCellValue(F_PERSON)),
sub: Array.from(new Set(flattenNames(r.getCellValue(F_SUB)))),
bidDocs: collectAttachments(r.getCellValue(F_BIDDOC)),
};
});
}, [records]);

const scoped = useMemo(() => tasks.filter(t => {
if (CONFIG.phases.length > 0 && !CONFIG.phases.includes(t.phase)) return false;
if (CONFIG.jobStatuses.length > 0 && !t.jobStatuses.some(s => CONFIG.jobStatuses.includes(s))) return false;
if (CONFIG.tabs.length > 0) {
const needle = CONFIG.tabs[tab]?.emailContains?.toLowerCase();
if (needle && !t.emails.includes(needle)) return false;
}
return true;
}), [tasks, tab]);

const UNASSIGNED = '__unassigned__';
const personOptions = useMemo(() => {
const set = new Set<string>();
scoped.forEach(t => t.people.forEach(p => set.add(p)));
return Array.from(set).sort((a, b) => a.localeCompare(b));
}, [scoped]);
const hasUnassigned = useMemo(() => scoped.some(t => t.people.length === 0), [scoped]);
useEffect(() => {
if (personFilter && personFilter !== UNASSIGNED && !personOptions.includes(personFilter)) setPersonFilter('');
}, [personOptions, personFilter]);

const afterPhaseStatus = useMemo(() => scoped.filter(t => {
if (statusOff[t.status || 'To Do']) return false;
if (personFilter === UNASSIGNED) return t.people.length === 0;
if (personFilter) return t.people.includes(personFilter);
return true;
}), [scoped, statusOff, personFilter]);

const jobOptions = useMemo(() => Array.from(new Set(afterPhaseStatus.map(t => t.job))).sort((a, b) => a.localeCompare(b)), [afterPhaseStatus]);
useEffect(() => { if (jobFilter && !jobOptions.includes(jobFilter)) setJobFilter(''); }, [jobOptions, jobFilter]);

const isOverdue = (t: Task) => !t.done && !!t.due && t.due.getTime() < today.getTime();

const inScope = useMemo(() => {
const q = search.trim().toLowerCase();
return afterPhaseStatus.filter(t => (!jobFilter || t.job === jobFilter) && (!q || t.desc.toLowerCase().includes(q) || t.job.toLowerCase().includes(q)));
}, [afterPhaseStatus, jobFilter, search]);

// KPIs reflect everything in scope that is still open (ignoring the date window)
const open = inScope.filter(t => !t.done);
const overdue = open.filter(isOverdue);
const dueWeek = open.filter(t => t.due && !isOverdue(t) && dayDiff(t.due, today) <= 7);
const waiting = open.filter(t => t.status === 'Waiting on City');
const doneCount = inScope.filter(t => t.done).length;
const pct = inScope.length > 0 ? Math.round((doneCount / inScope.length) * 100) : 0;

const visible = useMemo(() => inScope.filter(t => {
if (t.done && !showCompleted) return false;
if (overdueOnly) return isOverdue(t);
if (windowDays > 0 && t.start) {
const d = dayDiff(t.start, today);
if (d > windowDays) return false;
if (d < 0 && !includePast && !t.done && !isOverdue(t)) return false;
}
if (windowDays > 0 && !t.start) return false;
return true;
// eslint-disable-next-line react-hooks/exhaustive-deps
}), [inScope, showCompleted, overdueOnly, windowDays, includePast, today]);

const groups = useMemo(() => {
const m = new Map<string, Task[]>();
for (const t of visible) { const a = m.get(t.job) ?? []; a.push(t); m.set(t.job, a); }
const far = 8.64e15;
const key = (t: Task) => t.due?.getTime() ?? t.start?.getTime() ?? far;
return Array.from(m.entries())
.map(([job, items]) => ({ job, items: items.slice().sort((a, b) => key(a) - key(b)), first: Math.min(...items.map(key)) }))
.sort((a, b) => a.first - b.first || a.job.localeCompare(b.job));
}, [visible]);

const progressByJob = useMemo(() => {
const m = new Map<string, { done: number; total: number }>();
for (const t of inScope) {
const g = m.get(t.job) ?? { done: 0, total: 0 };
g.total += 1; if (t.done) g.done += 1;
m.set(t.job, g);
}
return m;
}, [inScope]);

const loading = !records;
const allCollapsed = groups.length > 0 && groups.every(g => collapsed[g.job]);
const colCount = 8 + (CONFIG.showStatus ? 1 : 0) + (CONFIG.showDuration ? 1 : 0) + (CONFIG.showRating ? 1 : 0);

return (
<div style={{ background: '#fff', minHeight: '100%', fontFamily: BODY_FONT, color: INK, display: 'flex', flexDirection: 'column' }}>

{/* POP-UP: delay reason / inspection result */}
{pending && (
<div onClick={cancelPending} style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, background: 'rgba(27,27,27,0.45)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }}>
<div onClick={e => e.stopPropagation()} style={{ background: '#fff', width: '100%', maxWidth: 460, borderTop: '4px solid ' + ORANGE, padding: 24, fontFamily: BODY_FONT, color: INK, boxShadow: '0 12px 40px rgba(0,0,0,0.25)' }}>
<div style={EYEBROW}>{pending.kind === 'delay' ? 'Schedule change' : 'Inspection result'}</div>
<div style={{ fontFamily: HEAD_FONT, fontSize: 22, fontWeight: 500, margin: '6px 0 2px' }}>{pending.desc}</div>
<div style={{ fontSize: 13, color: MUTED, marginBottom: 18 }}>{pending.job}</div>
{pending.kind === 'delay' ? (
<div>
<div style={{ fontSize: 13, fontWeight: 600, marginBottom: 6 }}>Why is this task moving later?</div>
<select value={pReason} onChange={e => setPReason(e.target.value)} style={{ ...INPUT, width: '100%', padding: '8px 10px', fontSize: 14 }}>
<option value="">Choose a reason...</option>
{DELAY_REASONS.map(r => <option key={r} value={r}>{r}</option>)}
</select>
<label style={{ display: 'flex', gap: 10, alignItems: 'flex-start', marginTop: 16, fontSize: 14, cursor: 'pointer' }}>
<input type="checkbox" checked={pHold} onChange={e => setPHold(e.target.checked)} style={{ marginTop: 3, accentColor: ORANGE }} />
<span><span style={{ fontWeight: 600 }}>Don't move dependents</span><br /><span style={{ color: MUTED, fontSize: 12 }}>Only this task moves. Use it when a small item slips but the rest of the job can keep going.</span></span>
</label>
</div>
) : (
<div>
<div style={{ fontSize: 13, fontWeight: 600, marginBottom: 8 }}>How did the inspection go?</div>
<div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
{INSPECTION_RESULTS.map(r => (
<label key={r} style={{ display: 'flex', gap: 10, alignItems: 'center', fontSize: 14, cursor: 'pointer', padding: '9px 12px', border: '1px solid ' + (pResult === r ? ORANGE : RULE), background: pResult === r ? PANEL : '#fff' }}>
<input type="radio" name="cs-insp" checked={pResult === r} onChange={() => setPResult(r)} style={{ accentColor: ORANGE }} />{r}
</label>
))}
</div>
{pResult === 'Failed - re-inspect' && <div style={{ fontSize: 12, color: ATTN, marginTop: 10 }}>The task stays open. Push its start date to the re-inspection day and pick Failed inspection as the reason.</div>}
</div>
)}
<div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 22 }}>
<button onClick={cancelPending} style={{ fontFamily: HEAD_FONT, fontWeight: 600, fontSize: 12, letterSpacing: '0.12em', textTransform: 'uppercase', padding: '9px 16px', background: '#fff', color: INK, border: '1px solid ' + RULE_STRONG, cursor: 'pointer' }}>Cancel</button>
<button onClick={confirmPending} disabled={pending.kind === 'delay' ? !pReason : !pResult} style={{ fontFamily: HEAD_FONT, fontWeight: 600, fontSize: 12, letterSpacing: '0.12em', textTransform: 'uppercase', padding: '9px 16px', background: (pending.kind === 'delay' ? pReason : pResult) ? INK : '#9A9A95', color: '#fff', border: 'none', cursor: (pending.kind === 'delay' ? pReason : pResult) ? 'pointer' : 'not-allowed' }}>Save</button>
</div>
</div>
</div>
)}

{/* HERO */}
<div style={{ padding: isMobile ? '16px 12px 0' : `36px ${PAGE_X}px 0` }}>
<div style={{ display: 'flex', alignItems: 'center', gap: isMobile ? 14 : 28, flexWrap: 'wrap', paddingBottom: isMobile ? 16 : 26 }}>
<LuxMark size={isMobile ? 52 : 76} />
<div style={{ flex: isMobile ? '1 1 0' : '1 1 320px', minWidth: 0 }}>
<div style={{ ...EYEBROW, fontSize: isMobile ? 11 : 14, letterSpacing: isMobile ? '0.14em' : '0.24em', marginBottom: 6 }}>{CONFIG.eyebrow}{BRAND_NAME ? ` · ${BRAND_NAME}` : ''}</div>
<div style={{ fontFamily: HEAD_FONT, fontWeight: 600, fontSize: isMobile ? 26 : 40, lineHeight: 1.1, letterSpacing: '-0.02em', overflowWrap: 'anywhere' }}>
{jobFilter || CONFIG.heading}
</div>
</div>
<div style={{ display: 'flex', gap: isMobile ? 20 : 32, alignItems: 'center', flexWrap: 'wrap', width: isMobile ? '100%' : undefined }}>
<div>
<div style={{ ...EYEBROW, marginBottom: 8 }}>Open Tasks</div>
<div style={{ fontFamily: HEAD_FONT, fontWeight: 500, fontSize: 22 }}>{open.length}</div>
</div>
<div style={{ minWidth: isMobile ? 0 : 140, flex: isMobile ? '1 1 120px' : undefined }}>
<div style={{ ...EYEBROW, marginBottom: 8 }}>Complete · {pct}%</div>
<div style={{ height: 14, background: PANEL }}>
<div style={{ height: '100%', width: `${pct}%`, background: GOOD }} />
</div>
</div>
</div>
</div>
<div style={{ height: 4, background: INK }} />
</div>

{/* OWNER TABS (optional) */}
{CONFIG.tabs.length > 0 && (
<div style={{ padding: isMobile ? '14px 12px 0' : `14px ${PAGE_X}px 0`, display: 'flex', gap: 10, flexWrap: 'wrap' }}>
{CONFIG.tabs.map((t, i) => <Pill key={t.label} active={tab === i} onClick={() => setTab(i)}>{t.label}</Pill>)}
</div>
)}

{/* FILTER BAR */}
<div style={{ marginTop: CONFIG.tabs.length > 0 ? 14 : 0, padding: isMobile ? '12px' : `16px ${PAGE_X}px`, background: PANEL, borderBottom: `1px solid ${RULE}`, display: 'flex', flexDirection: 'column', gap: 14 }}>
<div style={{ display: 'flex', gap: 22, flexWrap: 'wrap', alignItems: 'center' }}>
{!CONFIG.overdueOnly && (
<div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
<span style={EYEBROW}>Starts</span>
{[{ d: 30, l: 'Next 30 days' }, { d: 60, l: 'Next 60 days' }, { d: 90, l: 'Next 90 days' }, { d: 0, l: 'All dates' }].map(o => (
<Pill key={o.d} active={!overdueOnly && windowDays === o.d} onClick={() => { setOverdueOnly(false); setWindowDays(o.d); }}>{o.l}</Pill>
))}
</div>
)}
<div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
<span style={EYEBROW}>Project</span>
<select value={jobFilter} onChange={e => setJobFilter(e.target.value)} style={INPUT}>
<option value="">All projects</option>
{jobOptions.map(j => <option key={j} value={j}>{j}</option>)}
</select>
</div>
<input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search tasks…" style={{ ...INPUT, minWidth: isMobile ? 0 : 180, width: isMobile ? '100%' : undefined }} />
{!CONFIG.overdueOnly && (
<>
<label style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: 14, cursor: 'pointer' }}>
<input type="checkbox" checked={includePast} onChange={() => setIncludePast(v => !v)} style={{ width: 16, height: 16, accentColor: ATTN }} />
Include already-started
</label>
<label style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: 14, cursor: 'pointer' }}>
<input type="checkbox" checked={showCompleted} onChange={() => setShowCompleted(v => !v)} style={{ width: 16, height: 16, accentColor: INK }} />
Show completed
</label>
</>
)}
</div>
<div style={{ display: 'flex', gap: 22, flexWrap: 'wrap', alignItems: 'center' }}>
{(personOptions.length > 0 || hasUnassigned) && (
<div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
<span style={EYEBROW}>Responsible</span>
<Pill active={personFilter === ''} onClick={() => setPersonFilter('')}>All</Pill>
{personOptions.map(p => <Pill key={p} active={personFilter === p} onClick={() => setPersonFilter(personFilter === p ? '' : p)}>{p}</Pill>)}
{hasUnassigned && <Pill active={personFilter === UNASSIGNED} onClick={() => setPersonFilter(personFilter === UNASSIGNED ? '' : UNASSIGNED)}>Unassigned</Pill>}
</div>
)}
{CONFIG.showStatus && (
<div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
<span style={EYEBROW}>Status</span>
{STATUSES.map(s => <Pill key={s} active={!statusOff[s]} onClick={() => setStatusOff(prev => ({ ...prev, [s]: !prev[s] }))}>{s}</Pill>)}
</div>
)}
</div>
</div>

<div style={{ flex: 1 }}>
{loading ? (
<div style={{ padding: isMobile ? '40px 12px' : `60px ${PAGE_X}px`, color: MUTED, fontSize: 17 }}>Loading tasks…</div>
) : (
<div style={{ padding: isMobile ? '16px 12px 16px' : `32px ${PAGE_X}px 24px` }}>

{/* Save result: pinned to the bottom of the screen so it shows wherever you are scrolled. */}
{message && (
<div role={message.kind === 'err' ? 'alert' : 'status'} style={{
position: 'fixed', left: 16, right: 16, bottom: 24, margin: '0 auto', maxWidth: 560, zIndex: 900,
display: 'flex', gap: 12, alignItems: 'flex-start', justifyContent: 'space-between',
padding: '12px 16px', fontSize: 14, fontWeight: 600, boxShadow: '0 8px 28px rgba(0,0,0,0.18)',
background: message.kind === 'ok' ? '#EAF2EC' : '#F8E9DB', color: message.kind === 'ok' ? GOOD : ATTN,
borderLeft: `5px solid ${message.kind === 'ok' ? GOOD : ATTN}`,
}}>
<span>{message.text}</span>
<button type="button" onClick={() => setMessage(null)} aria-label="Dismiss" style={{ background: 'transparent', border: 'none', color: 'inherit', fontSize: 18, lineHeight: 1, cursor: 'pointer', padding: 0, fontFamily: BODY_FONT }}>×</button>
</div>
)}

{/* KPIs */}
<div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', marginBottom: 44 }}>
<KpiCard label="Open Tasks" value={String(open.length)} note={`${inScope.length} total in scope`} />
<KpiCard
label="Overdue" value={String(overdue.length)} tone={overdue.length > 0 ? 'danger' : 'good'}
note={overdue.length > 0 ? 'Click to show only overdue' : 'Nothing past due'}
active={overdueOnly}
onClick={CONFIG.overdueOnly ? undefined : () => setOverdueOnly(v => !v)}
/>
<KpiCard label="Due in 7 Days" value={String(dueWeek.length)} tone="primary" note="Open tasks finishing this week" />
<KpiCard label="Waiting on City" value={String(waiting.length)} tone={waiting.length > 0 ? 'warn' : 'default'} note="Permits and inspections" />
<KpiCard label="Completed" value={String(doneCount)} tone="good" note={`${pct}% of tasks in scope`} />
</div>

{/* TASKS BY PROJECT */}
<div style={{ marginBottom: isMobile ? 28 : 44 }}>
<div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap', paddingBottom: 12, borderBottom: `3px solid ${INK}` }}>
<div style={{ display: 'flex', alignItems: 'baseline', gap: 14, flexWrap: 'wrap' }}>
<span style={{ width: 10, height: 10, background: ORANGE, display: 'inline-block', alignSelf: 'center' }} />
<h2 style={{ margin: 0, fontFamily: HEAD_FONT, fontWeight: 600, fontSize: 24, letterSpacing: '-0.01em' }}>Tasks by Project</h2>
<span style={{ fontSize: 15, color: MUTED }}>{visible.length} task{visible.length !== 1 ? 's' : ''} · {groups.length} project{groups.length !== 1 ? 's' : ''}</span>
</div>
<div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
{!canEdit && <span style={{ fontSize: 13, color: MUTED }}>View only</span>}
<button type="button" style={BTN_GHOST} onClick={() => setCollapsed(allCollapsed ? {} : Object.fromEntries(groups.map(g => [g.job, true])))}>
{allCollapsed ? 'Expand all' : 'Collapse all'}
</button>
</div>
</div>

{groups.length === 0 ? (
<div style={{ padding: '24px 0', color: MUTED, fontSize: 15 }}>{CONFIG.emptyText}</div>
) : groups.map(g => {
const isCollapsed = !!collapsed[g.job];
const prog = progressByJob.get(g.job) ?? { done: 0, total: 0 };
const late = g.items.filter(isOverdue).length;
return (
<div key={g.job} style={{ borderBottom: `1px solid ${RULE_STRONG}` }}>
<div
onClick={() => setCollapsed(prev => ({ ...prev, [g.job]: !prev[g.job] }))}
style={{ display: 'grid', gridTemplateColumns: isMobile ? '24px minmax(0, 1fr) auto' : '24px minmax(180px, 1fr) 220px 150px', gap: isMobile ? 10 : 18, alignItems: 'center', padding: '14px 0', cursor: 'pointer' }}
>
<span style={{ color: ORANGE, fontSize: 22, fontWeight: 700, lineHeight: 1, userSelect: 'none' }}>{isCollapsed ? '▸' : '▾'}</span>
<div style={{ fontFamily: HEAD_FONT, fontSize: 19, fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={g.job}>{g.job}</div>
<div style={{ display: 'flex', alignItems: 'center', gap: 10, gridColumn: isMobile ? '2 / 4' : undefined }}>
<div style={{ flex: 1, height: 12, background: PANEL }}>
<div style={{ height: '100%', width: `${prog.total ? (prog.done / prog.total) * 100 : 0}%`, background: GOOD }} />
</div>
<span style={{ fontSize: 13, color: MUTED, whiteSpace: 'nowrap' }}>{prog.done}/{prog.total}</span>
</div>
<div style={{ gridColumn: isMobile ? '2 / 4' : undefined, textAlign: isMobile ? 'left' : 'right', fontSize: 13, color: late > 0 ? RED : MUTED, fontWeight: late > 0 ? 700 : 400 }}>
{g.items.length} task{g.items.length !== 1 ? 's' : ''}{late > 0 ? ` · ${late} overdue` : ''}
</div>
</div>

{!isCollapsed && (
<div style={{ overflowX: 'auto', paddingBottom: 18 }}>
<table data-mobile-cards style={{ width: '100%', borderCollapse: 'collapse' }}>
<thead>
<tr>
<th style={{ ...TH, width: 44, textAlign: 'center' }}>Done</th>
<th style={TH}>Task</th>
<th style={TH}>Responsible</th>
<th style={TH}>Contracted Subcontractor</th>
<th style={{ ...TH, textAlign: 'center' }}>Bid Contracted</th>
{CONFIG.showStatus && <th style={TH}>Status</th>}
<th style={TH}>Start</th>
{CONFIG.showDuration && <th style={{ ...TH, textAlign: 'right' }}>Days</th>}
<th style={TH}>Due</th>
{CONFIG.showRating && <th style={TH}>Rating</th>}
<th style={{ ...TH, width: 28 }} />
</tr>
</thead>
<tbody>
{g.items.map(t => {
const late = isOverdue(t);
const lateBy = late && t.due ? dayDiff(today, t.due) : 0;
const soon = !t.done && !late && t.due && dayDiff(t.due, today) <= 7;
const isOpen = openId === t.id;
const sColor = STATUS_COLOR[t.status] ?? MUTED;
return (
<React.Fragment key={t.id}>
<tr
onClick={() => setOpenId(isOpen ? '' : t.id)}
style={{ cursor: 'pointer', background: late ? RED_BG : (isOpen ? PANEL : undefined), opacity: t.done ? 0.6 : 1 }}
>
<td style={{ ...TD, textAlign: 'center', borderLeft: `4px solid ${late ? RED : 'transparent'}` }} onClick={e => e.stopPropagation()}>
<input
type="checkbox" checked={t.done} disabled={!canEdit}
onChange={e => save(t.id, { [F_DONE]: e.target.checked }, e.target.checked ? 'Task marked complete.' : 'Task reopened.')}
style={{ width: 18, height: 18, accentColor: GOOD, cursor: canEdit ? 'pointer' : 'default' }}
/>
</td>
<td style={{ ...TD, fontWeight: 600, color: late ? RED : INK, textDecoration: t.done ? 'line-through' : 'none' }}>{t.desc}</td>
<td style={TD}>{t.people.length > 0 ? <span style={{ display: 'inline-flex', gap: 6, flexWrap: 'wrap' }}>{t.people.map(p => <Chip key={p}>{p}</Chip>)}</span> : <span style={{ color: MUTED }}>—</span>}</td>
<td style={TD}>{t.sub.length > 0 ? <span style={{ display: 'inline-flex', gap: 6, flexWrap: 'wrap' }}>{t.sub.map(n => <Chip key={n} color={GOOD}>{n}</Chip>)}</span> : <span style={{ color: MUTED }}>—</span>}</td>
<td style={{ ...TD, textAlign: 'center' }} onClick={e => e.stopPropagation()}>
{t.bidDocs.length > 0 && (
<span style={{ display: 'inline-flex', gap: 8, alignItems: 'center', justifyContent: 'center' }}>
{t.bidDocs.map(a => (
<a key={a.url} href={a.url} target="_blank" rel="noopener noreferrer" title={`Open contracted bid: ${a.name}`} aria-label={`Open contracted bid: ${a.name}`} style={{ color: ORANGE, display: 'inline-flex' }}>
<DocIcon />
</a>
))}
</span>
)}
</td>
{CONFIG.showStatus && (
<td style={TD} onClick={e => e.stopPropagation()}>
<select
value={t.status} disabled={!canEdit}
onChange={e => save(t.id, { [F_STATUS]: e.target.value ? { name: e.target.value } : null }, `Status set to ${e.target.value || 'none'}.`)}
style={{ ...INPUT, padding: '4px 8px', fontSize: 13, fontWeight: 600, color: sColor, borderColor: sColor }}
>
<option value="">—</option>
{STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
</select>
</td>
)}
<td style={{ ...TD, whiteSpace: 'nowrap' }} onClick={e => e.stopPropagation()}>
<input
key={resetN + 's' + t.id + t.startStr} type="date" defaultValue={t.startStr} disabled={!canEdit}
style={{ ...INPUT, padding: '4px 8px', fontSize: 13 }}
onBlur={e => { if (e.target.value !== t.startStr) save(t.id, { [F_START]: e.target.value || null }, 'Start date updated.'); }}
onKeyDown={e => { if (e.key === 'Enter') e.currentTarget.blur(); }}
/>
</td>
{CONFIG.showDuration && (
<td style={{ ...TD, textAlign: 'right' }} onClick={e => e.stopPropagation()}>
<input
key={resetN + 'd' + t.id + String(t.duration)} type="number" min={0} defaultValue={t.duration ?? ''} disabled={!canEdit} onKeyDown={e => { if (e.key === 'Enter') e.currentTarget.blur(); }}
style={{ ...INPUT, padding: '4px 8px', fontSize: 13, width: 70, textAlign: 'right', fontVariantNumeric: 'tabular-nums' }}
onBlur={e => {
const v = e.target.value === '' ? null : Number(e.target.value);
if (v !== t.duration) save(t.id, { [F_DURATION]: v }, 'Duration updated.');
}}
/>
</td>
)}
<td style={{ ...TD, whiteSpace: 'nowrap', color: late ? RED : INK, fontWeight: late ? 700 : 400 }}>
{fmtDate(t.due)}
{late && <span style={{ marginLeft: 8 }}><Chip variant="solid" color={RED}>{lateBy}d late</Chip></span>}
{soon && <span style={{ marginLeft: 8 }}><Chip color={ORANGE}>Due soon</Chip></span>}
</td>
{CONFIG.showRating && (
<td style={TD}><Stars value={t.rating} disabled={!canEdit} onChange={n => save(t.id, { [F_RATING]: n === 0 ? null : n }, 'Rating updated.')} /></td>
)}
<td style={{ ...TD, color: MUTED, textAlign: 'center' }}>{isOpen ? '▾' : '▸'}</td>
</tr>
{isOpen && (
<tr>
<td colSpan={colCount} style={{ padding: 0, borderBottom: `3px solid ${INK}` }}>
<div style={{ background: PANEL, borderLeft: `6px solid ${ORANGE}`, padding: '18px 24px', display: 'flex', gap: 36, flexWrap: 'wrap', alignItems: 'flex-end' }}>
<div>
<div style={{ ...EYEBROW, fontSize: 11, marginBottom: 6 }}>Start Date</div>
<input
key={resetN + t.id + t.startStr} type="date" defaultValue={t.startStr} disabled={!canEdit} style={INPUT}
onBlur={e => { if (e.target.value !== t.startStr) save(t.id, { [F_START]: e.target.value || null }, 'Start date updated.'); }}
onKeyDown={e => { if (e.key === 'Enter') e.currentTarget.blur(); }}
/>
</div>
<div>
<div style={{ ...EYEBROW, fontSize: 11, marginBottom: 6 }}>Duration (work days)</div>
<input
key={resetN + t.id + String(t.duration)} type="number" min={0} defaultValue={t.duration ?? ''} disabled={!canEdit} onKeyDown={e => { if (e.key === 'Enter') e.currentTarget.blur(); }} style={{ ...INPUT, width: 110 }}
onBlur={e => {
const v = e.target.value === '' ? null : Number(e.target.value);
if (v !== t.duration) save(t.id, { [F_DURATION]: v }, 'Duration updated.');
}}
/>
</div>
<div>
<div style={{ ...EYEBROW, fontSize: 11, marginBottom: 6 }}>Due Date (calculated)</div>
<div style={{ fontFamily: HEAD_FONT, fontWeight: 500, fontSize: 18 }}>{fmtDate(t.due)}</div>
</div>
<div>
<div style={{ ...EYEBROW, fontSize: 11, marginBottom: 6 }}>Project Status</div>
<div style={{ fontFamily: HEAD_FONT, fontWeight: 500, fontSize: 18 }}>{t.jobStatuses.join(', ') || '—'}</div>
</div>
{canComment && (
<div style={{ marginLeft: 'auto' }}>
<CommentsButton onClick={() => { const rec = records?.find(x => x.id === t.id); if (rec) expandRecord(rec); }} />
</div>
)}
</div>
</td>
</tr>
)}
</React.Fragment>
);
})}
</tbody>
</table>
</div>
)}
</div>
);
})}
</div>
</div>
)}
</div>

{/* Footer */}
<div>
<div style={{ padding: isMobile ? '16px 12px 18px' : `20px ${PAGE_X}px 22px`, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: isMobile ? 10 : 24, flexWrap: 'wrap' }}>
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

initializeBlock({ interface: () => <TaskList /> });
