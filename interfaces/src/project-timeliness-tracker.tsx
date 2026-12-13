import { useSyncExternalStore as useSyncExternalStoreMB } from 'react';
import React, { useState, useMemo, useEffect, useRef } from 'react';
import { initializeBlock, useBase, useRecords } from '@airtable/blocks/interface/ui';

const JOBS_T = 'tblvUqxhBS6JYmRU1';
const J = {
market: 'fldhHrGQKeEEKk0Zv',
name: 'fldreXXwWHylHOUEA', status: 'fldQJB69iG4WhALOC', phase: 'fld0L4jnSVBy9NH8f', closing: 'fldQLQCZ6DhZvj6kq',
estPermit: 'fld4XKhHuX8I2QP12', estBuild: 'fldnUqrabQSYFBsLq', permitIssued: 'fldiExiRE3oa1QoCc', actualCO: 'fldLzhR0yFxygnd3x',
bank: 'fldUfu9qJfVqOu7gO', forecast: 'fldiAIE871VuHJ7oh', eac: 'fldwr3aIfmxpCCqou', etc: 'fldZZGjmGGanMmlQ5',
spent: 'fldjI66hj566VJEVM', co: 'fldeX00Ws0V3LWS45',
goalPermit: 'fldCeLihcGmKFXlYv', goalCO: 'fldnu8uGUtFFWnZ38', ownerHold: 'fldXzyNO9j7YehV8e',
};
const BUDGETS_T = 'tbllh928KBntp8uFZ';
const B = {
primary: 'fld9Zdk3FQTxrM227', job: 'fld0mVf12vQmQqKUU', desc: 'fldMWbqrQtnveW4zU', cat: 'flddhAjh7Vp8ovtXV',
forecast: 'fld2jSTRmGYv6BFNv', co: 'fldR510bVnJHa18ps', total: 'fld3hgFpkoO2H1seo', spent: 'fldolgTJ8geC4CSUJ',
};
const SCHED_T = 'tblgujMDrwW0l1cKo';
const S = { job: 'fldTEf5l02lMT2R0b', done: 'fldqWvXa6GGvaCHHk', due: 'fldT7x8MoPK1N9Vkq' };
const CO_T = 'tblFgmRAyNyMr2GaP';
const C = {
name: 'fldRAYqMAeWvA0RCZ', line: 'fldkLD30rg3OlWqqC', job: 'fld56WRwkPkIFhdX1', amount: 'fldfMqPvVK7K4GM6F',
notes: 'fldcjmIY7AJoGWYQb', type: 'fldHeRR83C0sxLis8', lux: 'fld16Uh4Zs6DE1V1p',
};

const SCOPE_STATUSES = ['Punch List - complete', 'Under Construction', 'Bidding', 'Planning'];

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
const SLATE = '#8A8A84';
const RED = '#C62828';
const RED_BG = '#FDECEC';
const HEAD_FONT = "'Inter Tight', Inter, 'Segoe UI', system-ui, sans-serif";
const BODY_FONT = "'Inter Tight', Inter, 'Segoe UI', system-ui, sans-serif";
const PAGE_X = 40;
const DAY = 86400000;

const EYEBROW: React.CSSProperties = { fontSize: 12, fontWeight: 600, letterSpacing: '0.22em', textTransform: 'uppercase', color: MUTED };
const TH: React.CSSProperties = { padding: '10px 10px', fontSize: 11, fontWeight: 700, letterSpacing: '0.16em', textTransform: 'uppercase', color: MUTED, textAlign: 'left', borderBottom: `2px solid ${INK}`, whiteSpace: 'nowrap', background: '#fff' };
const TD: React.CSSProperties = { padding: '10px 10px', borderBottom: `1px solid ${RULE}`, fontSize: 14, color: INK, verticalAlign: 'top' };

function parseDate(s: unknown): Date | null {
if (typeof s !== 'string') return null;
const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(s);
return m ? new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3])) : null;
}
function addDays(d: Date, n: number): Date { return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n); }
function diff(a: Date, b: Date): number { return Math.round((a.getTime() - b.getTime()) / DAY); }
function clamp(n: number, lo: number, hi: number): number { return Math.max(lo, Math.min(hi, n)); }
function fmtDate(d: Date | null): string { return d ? d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '—'; }
function fmtShort(d: Date | null): string { return d ? d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: '2-digit' }) : '—'; }
function num(v: unknown): number | null { return typeof v === 'number' && isFinite(v) ? v : null; }
function money(n: number | null, compact = false): string {
if (n == null) return '—';
const a = Math.abs(n);
const sign = n < 0 ? '-' : '';
if (compact) {
if (a >= 1e6) return `${sign}$${(a / 1e6).toFixed(2)}M`;
if (a >= 1e3) return `${sign}$${(a / 1e3).toFixed(a >= 1e5 ? 0 : 1)}K`;
return `${sign}$${Math.round(a)}`;
}
return `${sign}$${Math.round(a).toLocaleString('en-US')}`;
}
function signed(n: number | null, unit = ''): string {
if (n == null) return '—';
return `${n > 0 ? '+' : n < 0 ? '−' : ''}${Math.abs(Math.round(n)).toLocaleString('en-US')}${unit}`;
}
function signedMoney(n: number | null, compact = false): string {
if (n == null) return '—';
return `${n > 0 ? '+' : n < 0 ? '−' : ''}${money(Math.abs(n), compact)}`;
}
function flatten(val: unknown): string[] {
const out: string[] = [];
const walk = (v: unknown) => {
if (v == null) return;
if (typeof v === 'string') { if (v.trim()) out.push(v); return; }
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
function dates(val: unknown): Date[] {
return flatten(val).map(parseDate).filter((d): d is Date => d != null);
}
function firstName(val: unknown): string { return flatten(val)[0] ?? ''; }

type Timing = 'early' | 'ontime' | 'late' | 'none';
type PermitState = 'issued' | 'scheduled' | 'overdue' | 'pending' | 'none';
type Job = {
markets: string[];
id: string; name: string; status: string; phase: string; closing: Date;
estPermit: number | null; estBuild: number | null; ownerHold: number; goalPermitDays: number | null;
goalPermit: Date | null; goalCO: Date | null; fcPermit: Date | null; fcCO: Date | null; permitDate: Date | null;
permitState: PermitState; permitSlip: number | null; buildSlip: number | null; totalSlip: number | null; timing: Timing;
permitDaysUsed: number; buildDaysUsed: number; buildDaysFc: number | null; buildTimePct: number | null;
bank: number | null; forecast: number; eac: number; etc: number; spent: number; co: number;
over: number | null; gap: number | null; overrun: number; spendPct: number;
tasksTotal: number; tasksDone: number; tasksOverdue: number; taskPct: number | null; paceGap: number | null;
reasons: string[];
};
type Line = { job: string; label: string; cat: string; over: number; co: number; forecast: number; total: number };
type CO = { id: string; job: string; line: string; amount: number; notes: string; type: string; lux: boolean };

function timingOf(slip: number | null): Timing {
if (slip == null) return 'none';
if (slip <= -7) return 'early';
if (slip <= 7) return 'ontime';
return 'late';
}
const TIMING_LABEL: Record<Timing, string> = { early: 'Ahead', ontime: 'On time', late: 'Behind', none: 'No goal' };
const TIMING_COLOR: Record<Timing, string> = { early: GOOD, ontime: GOOD, late: RED, none: SLATE };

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

function Pill({ children, color, bg, outline }: { children: React.ReactNode; color: string; bg?: string; outline?: boolean }): React.ReactElement {
return (
<span style={{ display: 'inline-block', padding: '2px 10px', borderRadius: 999, fontSize: 12, fontWeight: 700, lineHeight: 1.5, whiteSpace: 'nowrap', color, background: outline ? 'transparent' : (bg ?? '#fff'), border: `1.5px solid ${color}` }}>{children}</span>
);
}

function Toggle({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }): React.ReactElement {
return (
<button type="button" onClick={onClick} style={{ padding: '6px 14px', fontSize: 13, fontFamily: BODY_FONT, fontWeight: 600, borderRadius: 999, cursor: 'pointer', border: `1.5px solid ${active ? INK : RULE_STRONG}`, background: active ? INK : '#fff', color: active ? '#fff' : INK }}>{children}</button>
);
}

function Section({ title, sub, right, children }: { title: string; sub?: string; right?: React.ReactNode; children: React.ReactNode }): React.ReactElement {
const isMobile = useIsMobile();
return (
<div style={{ padding: isMobile ? '24px 12px 0' : `34px ${PAGE_X}px 0` }}>
<div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap', marginBottom: 16 }}>
<div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
<div style={{ width: 10, height: 34, background: ORANGE }} />
<div>
<h2 style={{ margin: 0, fontFamily: HEAD_FONT, fontWeight: 600, fontSize: isMobile ? 22 : 26, letterSpacing: '-0.01em' }}>{title}</h2>
{sub && <div style={{ fontSize: 14, color: MUTED, marginTop: 2 }}>{sub}</div>}
</div>
</div>
{right}
</div>
{children}
</div>
);
}

function Card({ children, style }: { children: React.ReactNode; style?: React.CSSProperties }): React.ReactElement {
const isMobile = useIsMobile();
return <div style={{ border: `1px solid ${RULE}`, background: '#fff', padding: isMobile ? 12 : 18, ...style }}>{children}</div>;
}

function Kpi({ label, value, note, tone }: { label: string; value: string; note?: string; tone?: 'good' | 'bad' | 'warn' }): React.ReactElement {
const color = tone === 'bad' ? RED : tone === 'good' ? GOOD : tone === 'warn' ? ATTN : INK;
return (
<div style={{ border: `1px solid ${RULE}`, borderTop: `4px solid ${tone === 'bad' ? RED : tone === 'good' ? GOOD : ORANGE}`, padding: '14px 16px', background: '#fff' }}>
<div style={{ ...EYEBROW, fontSize: 11, marginBottom: 8 }}>{label}</div>
<div style={{ fontFamily: HEAD_FONT, fontWeight: 500, fontSize: 28, color, lineHeight: 1.1, whiteSpace: 'nowrap' }}>{value}</div>
{note && <div style={{ fontSize: 13, color: MUTED, marginTop: 6 }}>{note}</div>}
</div>
);
}

function Legend({ items }: { items: { label: string; color: string; kind?: 'box' | 'diamond' | 'line' | 'hollow' }[] }): React.ReactElement {
return (
<div style={{ display: 'flex', gap: 18, flexWrap: 'wrap', fontSize: 13, color: MUTED, marginBottom: 12 }}>
{items.map(i => (
<span key={i.label} style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
{i.kind === 'diamond' ? <span style={{ width: 9, height: 9, background: '#fff', border: `2px solid ${i.color}`, transform: 'rotate(45deg)' }} />
: i.kind === 'line' ? <span style={{ width: 0, height: 14, borderLeft: `2px dashed ${i.color}` }} />
: i.kind === 'hollow' ? <span style={{ width: 14, height: 4, background: i.color }} />
: <span style={{ width: 14, height: 10, background: i.color }} />}
{i.label}
</span>
))}
</div>
);
}

function Donut({ slices, size = 150, centerTop, centerBottom }: { slices: { label: string; value: number; color: string }[]; size?: number; centerTop: string; centerBottom: string }): React.ReactElement {
const total = slices.reduce((s, x) => s + x.value, 0);
const r = size / 2 - 14;
const circ = 2 * Math.PI * r;
let acc = 0;
return (
<div style={{ position: 'relative', width: size, height: size, flexShrink: 0 }}>
<svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
<circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={PANEL} strokeWidth={22} />
{total > 0 && slices.filter(s => s.value > 0).map(s => {
const len = (s.value / total) * circ;
const el = (
<circle key={s.label} cx={size / 2} cy={size / 2} r={r} fill="none" stroke={s.color} strokeWidth={22}
strokeDasharray={`${len} ${circ - len}`} strokeDashoffset={-acc} transform={`rotate(-90 ${size / 2} ${size / 2})`} />
);
acc += len;
return el;
})}
</svg>
<div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
<div style={{ fontFamily: HEAD_FONT, fontSize: 30, fontWeight: 500, lineHeight: 1 }}>{centerTop}</div>
<div style={{ ...EYEBROW, fontSize: 10, letterSpacing: '0.16em', marginTop: 4 }}>{centerBottom}</div>
</div>
</div>
);
}

function DonutCard({ title, slices, centerTop, centerBottom }: { title: string; slices: { label: string; value: number; color: string }[]; centerTop: string; centerBottom: string }): React.ReactElement {
return (
<Card>
<div style={{ ...EYEBROW, fontSize: 11, marginBottom: 12 }}>{title}</div>
<div style={{ display: 'flex', alignItems: 'center', gap: 20, flexWrap: 'wrap' }}>
<Donut slices={slices} centerTop={centerTop} centerBottom={centerBottom} />
<div style={{ display: 'flex', flexDirection: 'column', gap: 8, fontSize: 14 }}>
{slices.map(s => (
<div key={s.label} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
<span style={{ width: 12, height: 12, background: s.color }} />
<span style={{ minWidth: 0, flex: 1 }}>{s.label}</span>
<b style={{ fontFamily: HEAD_FONT, fontWeight: 600 }}>{s.value}</b>
</div>
))}
</div>
</div>
</Card>
);
}

const LABEL_W = 210;

function useLabelW(): number {
return useIsMobile() ? 100 : LABEL_W;
}

function JobLabel({ j }: { j: Job }): React.ReactElement {
const labelW = useLabelW();
return (
<div style={{ width: labelW, flexShrink: 0, paddingRight: 12, minWidth: 0 }}>
<div style={{ fontFamily: HEAD_FONT, fontWeight: 500, fontSize: 15, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={j.name}>{j.name.trim()}</div>
<div style={{ fontSize: 12, color: MUTED, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{j.status === 'Punch List - complete' ? 'Punch List' : j.status}</div>
</div>
);
}

function Gantt({ jobs, today, range }: { jobs: Job[]; today: Date; range: 'focus' | 'all' }): React.ReactElement {
const labelW = useLabelW();
const isMobile = useIsMobile();
const [lo, hi] = useMemo(() => {
if (range === 'focus') return [addDays(today, -300), addDays(today, 600)];
const ds: Date[] = [today];
jobs.forEach(j => { [j.closing, j.goalPermit, j.goalCO, j.fcPermit, j.fcCO].forEach(d => { if (d) ds.push(d); }); });
const mn = new Date(Math.min(...ds.map(d => d.getTime())));
const mx = new Date(Math.max(...ds.map(d => d.getTime())));
return [addDays(mn, -20), addDays(mx, 20)];
}, [jobs, today, range]);
const span = Math.max(1, hi.getTime() - lo.getTime());
const pct = (d: Date) => clamp(((d.getTime() - lo.getTime()) / span) * 100, 0, 100);
const outLeft = (d: Date) => d.getTime() < lo.getTime();
const outRight = (d: Date) => d.getTime() > hi.getTime();

const ticks = useMemo(() => {
const out: { d: Date; label: string }[] = [];
const spanDays = span / DAY;
const step = spanDays > 1800 ? 12 : spanDays > 900 ? 6 : 3;
let y = lo.getFullYear();
let m = Math.floor(lo.getMonth() / step) * step;
for (let i = 0; i < 80; i++) {
const d = new Date(y, m, 1);
if (d.getTime() > hi.getTime()) break;
if (d.getTime() >= lo.getTime()) out.push({ d, label: d.toLocaleDateString('en-US', step === 12 ? { year: 'numeric' } : { month: 'short', year: '2-digit' }) });
m += step;
if (m >= 12) { y += Math.floor(m / 12); m = m % 12; }
}
return out;
}, [lo, hi, span]);

const seg = (a: Date | null, b: Date | null, style: React.CSSProperties, key: string) => {
if (!a || !b || b.getTime() < a.getTime()) return null;
if (outLeft(b) || a.getTime() > hi.getTime()) return null;
const l = pct(a);
const w = Math.max(0.35, pct(b) - l);
return <div key={key} style={{ position: 'absolute', left: `${l}%`, width: `${w}%`, ...style }} />;
};
const mark = (d: Date | null, color: string, top: number, key: string) => {
if (!d || outLeft(d) || outRight(d)) return null;
return <div key={key} style={{ position: 'absolute', left: `calc(${pct(d)}% - 5px)`, top, width: 10, height: 10, background: '#fff', border: `2px solid ${color}`, transform: 'rotate(45deg)' }} />;
};

return (
<Card style={{ padding: '14px 18px 18px' }}>
<Legend items={[
{ label: 'Permit window (forecast)', color: ORANGE },
{ label: 'Construction (forecast)', color: INK },
{ label: 'Beyond CO goal', color: RED },
{ label: 'Original plan', color: RULE_STRONG, kind: 'hollow' },
{ label: 'Permit goal', color: ORANGE, kind: 'diamond' },
{ label: 'CO goal', color: INK, kind: 'diamond' },
{ label: 'Today', color: RED, kind: 'line' },
]} />
<div style={{ overflowX: 'auto' }}>
<div style={{ minWidth: isMobile ? 640 : undefined }}>
<div style={{ display: 'flex', borderBottom: `1px solid ${RULE_STRONG}`, marginBottom: 4 }}>
<div style={{ width: labelW, flexShrink: 0 }} />
<div style={{ position: 'relative', flex: 1, height: 22 }}>
{ticks.map(t => (
<div key={t.d.getTime()} style={{ position: 'absolute', left: `${pct(t.d)}%`, top: 0, fontSize: 11, color: MUTED, whiteSpace: 'nowrap', paddingLeft: 4, borderLeft: `1px solid ${RULE}` , height: 22 }}>{t.label}</div>
))}
</div>
</div>
{jobs.map(j => {
const lateEnd = j.fcCO && j.goalCO && j.fcCO.getTime() > j.goalCO.getTime();
const buildEnd = j.fcCO ? (lateEnd && j.goalCO ? j.goalCO : j.fcCO) : null;
return (
<div key={j.id} style={{ display: 'flex', alignItems: 'center', height: 42, borderBottom: `1px solid ${PANEL}` }}>
<JobLabel j={j} />
<div style={{ position: 'relative', flex: 1, height: 42 }}>
{ticks.map(t => <div key={t.d.getTime()} style={{ position: 'absolute', left: `${pct(t.d)}%`, top: 0, bottom: 0, borderLeft: `1px solid ${PANEL}` }} />)}
{seg(j.closing, j.goalPermit, { top: 7, height: 4, background: ORANGE_SOFT }, 'p1')}
{seg(j.goalPermit, j.goalCO, { top: 7, height: 4, background: RULE_STRONG }, 'p2')}
{mark(j.goalPermit, ORANGE, 4, 'gp')}
{mark(j.goalCO, INK, 4, 'gc')}
{seg(j.closing, j.fcPermit, { top: 20, height: 13, background: ORANGE, opacity: j.permitState === 'issued' ? 1 : 0.55 }, 'f1')}
{seg(j.fcPermit, buildEnd, { top: 20, height: 13, background: INK, opacity: j.permitState === 'issued' ? 1 : 0.75 }, 'f2')}
{lateEnd ? seg(j.goalCO, j.fcCO, { top: 20, height: 13, background: RED }, 'f3') : null}
{outRight(j.fcCO ?? lo) && j.fcCO ? <div style={{ position: 'absolute', right: 0, top: 18, fontSize: 12, color: RED, fontWeight: 700 }}>▸ {fmtShort(j.fcCO)}</div> : null}
{outLeft(j.closing) ? <div style={{ position: 'absolute', left: 0, top: 18, fontSize: 12, color: MUTED }}>◂</div> : null}
<div style={{ position: 'absolute', left: `${pct(today)}%`, top: 0, bottom: 0, borderLeft: `2px dashed ${RED}`, opacity: 0.8 }} />
</div>
</div>
);
})}
</div>
</div>
</Card>
);
}

function SlipChart({ jobs }: { jobs: Job[] }): React.ReactElement {
const labelW = useLabelW();
const CAP = 180;
const rows = jobs.filter(j => j.totalSlip != null || j.permitSlip != null);
const pos = (v: number) => (clamp(v, -CAP, CAP) / CAP) * 50;
return (
<Card style={{ padding: '14px 18px 18px' }}>
<Legend items={[{ label: 'Days lost in permitting', color: ORANGE }, { label: 'Days lost (or gained) in construction', color: INK }, { label: `Axis capped at ±${CAP} days`, color: RULE_STRONG }]} />
{rows.length === 0 && <div style={{ color: MUTED, fontSize: 14 }}>No jobs in view have schedule goals set.</div>}
{rows.map(j => {
const p = j.permitSlip ?? 0;
const b = j.buildSlip ?? 0;
const total = j.totalSlip ?? p;
const posP = Math.max(0, p), negP = Math.min(0, p), posB = Math.max(0, b), negB = Math.min(0, b);
const rightEdge = posP + posB;
const leftEdge = negP + negB;
const over = Math.abs(total) > CAP;
return (
<div key={j.id} style={{ display: 'flex', alignItems: 'center', height: 36, borderBottom: `1px solid ${PANEL}` }}>
<JobLabel j={j} />
<div style={{ position: 'relative', flex: 1, height: 36 }}>
<div style={{ position: 'absolute', left: '50%', top: 0, bottom: 0, borderLeft: `2px solid ${INK}` }} />
{[-90, 90].map(t => <div key={t} style={{ position: 'absolute', left: `${50 + pos(t)}%`, top: 4, bottom: 4, borderLeft: `1px dashed ${RULE}` }} />)}
<div style={{ position: 'absolute', left: '50%', width: `${pos(posP)}%`, top: 9, height: 18, background: ORANGE }} />
<div style={{ position: 'absolute', left: `${50 + pos(posP)}%`, width: `${Math.max(0, pos(rightEdge) - pos(posP))}%`, top: 9, height: 18, background: INK }} />
<div style={{ position: 'absolute', left: `${50 + pos(negP)}%`, width: `${-pos(negP)}%`, top: 9, height: 18, background: ORANGE, opacity: 0.6 }} />
<div style={{ position: 'absolute', left: `${50 + pos(leftEdge)}%`, width: `${Math.max(0, pos(negP) - pos(leftEdge))}%`, top: 9, height: 18, background: INK, opacity: 0.6 }} />
<div style={{ position: 'absolute', top: 8, fontSize: 13, fontWeight: 700, color: total > 7 ? RED : total < -7 ? GOOD : MUTED, left: total >= 0 ? `calc(${50 + pos(rightEdge)}% + 6px)` : undefined, right: total < 0 ? `calc(${50 - pos(leftEdge)}% + 6px)` : undefined, whiteSpace: 'nowrap' }}>
{signed(total, ' d')}{over ? ' ▸' : ''}
</div>
</div>
</div>
);
})}
<div style={{ display: 'flex', marginTop: 6 }}>
<div style={{ width: labelW, flexShrink: 0 }} />
<div style={{ flex: 1, display: 'flex', justifyContent: 'space-between', fontSize: 12, color: MUTED }}>
<span>◂ Ahead of goal</span><span>On goal</span><span>Behind goal ▸</span>
</div>
</div>
</Card>
);
}

function BudgetBars({ jobs }: { jobs: Job[] }): React.ReactElement {
const max = Math.max(1, ...jobs.map(j => Math.max(j.eac, j.bank ?? 0)));
const w = (n: number) => `${(Math.max(0, n) / max) * 100}%`;
return (
<Card style={{ padding: '14px 18px 18px' }}>
<Legend items={[{ label: 'Spent to date', color: INK }, { label: 'Estimate to complete', color: ORANGE_SOFT }, { label: 'Over the bank budget', color: RED }, { label: 'Original bank budget', color: INK, kind: 'line' }]} />
{jobs.map(j => {
const overAmt = j.over;
return (
<div key={j.id} style={{ display: 'flex', alignItems: 'center', height: 42, borderBottom: `1px solid ${PANEL}` }}>
<JobLabel j={j} />
<div style={{ position: 'relative', flex: 1, height: 42 }}>
<div style={{ position: 'absolute', left: 0, width: w(j.spent), top: 11, height: 20, background: INK }} />
<div style={{ position: 'absolute', left: w(j.spent), width: w(j.eac - j.spent), top: 11, height: 20, background: ORANGE_SOFT }} />
{j.bank != null && j.eac > j.bank && <div style={{ position: 'absolute', left: w(j.bank), width: w(j.eac - j.bank), top: 11, height: 20, background: RED, opacity: 0.9 }} />}
{j.bank != null && <div style={{ position: 'absolute', left: w(j.bank), top: 3, height: 36, borderLeft: `2px dashed ${INK}` }} />}
<div style={{ position: 'absolute', left: `calc(${w(Math.max(j.eac, j.bank ?? 0))} + 8px)`, top: 11, fontSize: 13, fontWeight: 700, whiteSpace: 'nowrap', color: overAmt == null ? MUTED : overAmt > 0 ? RED : GOOD }}>
{overAmt == null ? `${money(j.eac, true)} (no bank budget)` : `${overAmt > 0 ? 'Over' : 'Under'} ${money(Math.abs(overAmt), true)}`}
</div>
</div>
</div>
);
})}
</Card>
);
}

function WhyChart({ jobs }: { jobs: Job[] }): React.ReactElement {
const rows = jobs.filter(j => j.bank != null);
const maxAbs = Math.max(1, ...rows.map(j => Math.max(Math.max(0, j.gap ?? 0) + j.co + j.overrun, Math.abs(Math.min(0, j.gap ?? 0)) + Math.abs(Math.min(0, j.co)))));
const p = (n: number) => (n / maxAbs) * 46;
return (
<Card style={{ padding: '14px 18px 18px' }}>
<Legend items={[{ label: 'Re-forecast vs bank budget', color: SLATE }, { label: 'Change orders', color: ORANGE }, { label: 'Costs above line budgets', color: RED }]} />
{rows.map(j => {
const gap = j.gap ?? 0;
const co = j.co;
const ov = j.overrun;
let right = 0, left = 0;
const segs: { color: string; from: number; to: number }[] = [];
const add = (v: number, color: string) => {
if (Math.abs(v) < 1) return;
if (v > 0) { segs.push({ color, from: right, to: right + v }); right += v; }
else { segs.push({ color, from: left + v, to: left }); left += v; }
};
add(gap, SLATE); add(co, ORANGE); add(ov, RED);
const net = j.over ?? 0;
return (
<div key={j.id} style={{ display: 'flex', alignItems: 'center', height: 36, borderBottom: `1px solid ${PANEL}` }}>
<JobLabel j={j} />
<div style={{ position: 'relative', flex: 1, height: 36 }}>
<div style={{ position: 'absolute', left: '50%', top: 0, bottom: 0, borderLeft: `2px solid ${INK}` }} />
{segs.map((s, i) => <div key={i} style={{ position: 'absolute', left: `${50 + p(s.from)}%`, width: `${p(s.to - s.from)}%`, top: 9, height: 18, background: s.color }} />)}
<div style={{ position: 'absolute', top: 8, fontSize: 13, fontWeight: 700, color: net > 0 ? RED : GOOD, whiteSpace: 'nowrap', left: right > 0 ? `calc(${50 + p(right)}% + 8px)` : undefined, right: right <= 0 ? `calc(${50 - p(left)}% + 8px)` : undefined }}>
Net {signedMoney(net, true)}
</div>
</div>
</div>
);
})}
{rows.length === 0 && <div style={{ color: MUTED, fontSize: 14 }}>No jobs in view have an original bank budget.</div>}
</Card>
);
}

function Waterfall({ jobs }: { jobs: Job[] }): React.ReactElement {
const rows = jobs.filter(j => j.bank != null);
const bank = rows.reduce((s, j) => s + (j.bank ?? 0), 0);
const gap = rows.reduce((s, j) => s + (j.gap ?? 0), 0);
const co = rows.reduce((s, j) => s + j.co, 0);
const ov = rows.reduce((s, j) => s + j.overrun, 0);
const eac = rows.reduce((s, j) => s + j.eac, 0);
const steps = [
{ label: 'Original bank budget', from: 0, to: bank, color: INK, v: bank, total: true },
{ label: 'Re-forecast', from: bank, to: bank + gap, color: SLATE, v: gap, total: false },
{ label: 'Change orders', from: bank + gap, to: bank + gap + co, color: ORANGE, v: co, total: false },
{ label: 'Above line budgets', from: bank + gap + co, to: bank + gap + co + ov, color: RED, v: ov, total: false },
{ label: 'Est. at completion', from: 0, to: eac, color: INK, v: eac, total: true },
];
const lo = Math.min(0, ...steps.map(s => Math.min(s.from, s.to)));
const hi = Math.max(1, ...steps.map(s => Math.max(s.from, s.to)));
const floor = Math.max(lo, Math.min(bank, eac) * 0.8);
const H = 220, W = 560, padL = 10, padT = 28, padB = 44;
const bw = 70, gapX = (W - padL * 2 - bw * steps.length) / (steps.length - 1);
const y = (v: number) => padT + (1 - (clamp(v, floor, hi) - floor) / Math.max(1, hi - floor)) * (H - padT - padB);
return (
<Card>
<div style={{ ...EYEBROW, fontSize: 11, marginBottom: 4 }}>From the bank budget to where we land</div>
<div style={{ fontSize: 13, color: MUTED, marginBottom: 8 }}>{rows.length} job{rows.length !== 1 ? 's' : ''} with a bank budget · axis starts at {money(floor, true)}</div>
<svg viewBox={`0 0 ${W} ${H}`} width="100%" style={{ maxHeight: 280 }}>
{steps.map((s, i) => {
const x = padL + i * (bw + gapX);
const top = y(Math.max(s.from, s.to));
const bottom = y(Math.min(s.from, s.to));
return (
<g key={s.label}>
<rect x={x} y={top} width={bw} height={Math.max(2, bottom - top)} fill={s.color} opacity={s.total ? 1 : 0.95} />
{i < steps.length - 1 && <line x1={x + bw} x2={x + bw + gapX} y1={y(s.to)} y2={y(s.to)} stroke={RULE_STRONG} strokeDasharray="3 3" />}
<text x={x + bw / 2} y={top - 7} textAnchor="middle" fontSize="13" fontWeight="700" fill={s.total ? INK : s.v > 0 ? RED : GOOD}>{s.total ? money(s.v, true) : signedMoney(s.v, true)}</text>
<text x={x + bw / 2} y={H - 22} textAnchor="middle" fontSize="11" fill={MUTED}>{s.label.split(' ').slice(0, 2).join(' ')}</text>
<text x={x + bw / 2} y={H - 8} textAnchor="middle" fontSize="11" fill={MUTED}>{s.label.split(' ').slice(2).join(' ')}</text>
</g>
);
})}
</svg>
</Card>
);
}

function PaceChart({ jobs }: { jobs: Job[] }): React.ReactElement {
const isMobile = useIsMobile();
const bar = (v: number | null, color: string) => (
<div style={{ position: 'relative', height: 9, background: PANEL, marginBottom: 3 }}>
{v != null && <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: `${clamp(v, 0, 100)}%`, background: color }} />}
<div style={{ position: 'absolute', left: 'calc(100% + 8px)', top: -3, fontSize: 11, color: MUTED, whiteSpace: 'nowrap' }}>{v == null ? 'n/a' : `${Math.round(v)}%`}</div>
</div>
);
return (
<Card style={{ padding: '14px 18px 18px' }}>
<Legend items={[{ label: 'Construction time used', color: SLATE }, { label: 'Schedule tasks done', color: GOOD }, { label: 'Budget spent', color: ORANGE }]} />
<div style={{ fontSize: 13, color: MUTED, marginBottom: 10 }}>If the budget-spent bar runs ahead of the tasks-done bar, cash is going out faster than the schedule is being completed.</div>
{jobs.map(j => (
<div key={j.id} style={{ display: 'flex', alignItems: 'center', padding: '8px 0', borderBottom: `1px solid ${PANEL}` }}>
<JobLabel j={j} />
<div style={{ flex: 1, minWidth: 0, paddingRight: 56 }}>
{bar(j.buildTimePct, SLATE)}
{bar(j.taskPct, GOOD)}
{bar(j.spendPct, ORANGE)}
</div>
<div style={{ width: isMobile ? 76 : 120, flexShrink: 0, textAlign: 'right', fontSize: isMobile ? 11 : 13, fontWeight: 700, color: j.paceGap != null && j.paceGap > 15 ? RED : j.paceGap != null && j.paceGap < -15 ? GOOD : MUTED }}>
{j.paceGap == null ? '' : j.paceGap > 15 ? `Cash ${Math.round(j.paceGap)} pts ahead` : j.paceGap < -15 ? `Cash ${Math.round(-j.paceGap)} pts behind` : 'In step'}
</div>
</div>
))}
</Card>
);
}

function JobPicker({ options, selected, onChange }: { options: { id: string; name: string; status: string }[]; selected: string[]; onChange: (ids: string[]) => void }): React.ReactElement {
const isMobile = useIsMobile();
const [open, setOpen] = useState(false);
const [q, setQ] = useState('');
const ref = useRef<HTMLDivElement>(null);
useEffect(() => {
const h = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false); };
document.addEventListener('mousedown', h);
return () => document.removeEventListener('mousedown', h);
}, []);
const label = selected.length === 0 ? `All jobs (${options.length})` : selected.length === 1 ? (options.find(o => o.id === selected[0])?.name.trim() ?? '1 job') : `${selected.length} jobs selected`;
const shown = options.filter(o => o.name.toLowerCase().includes(q.toLowerCase()));
const toggle = (id: string) => onChange(selected.includes(id) ? selected.filter(x => x !== id) : [...selected, id]);
return (
<div ref={ref} style={{ position: 'relative' }}>
<button type="button" onClick={() => setOpen(o => !o)} style={{ minWidth: isMobile ? 0 : 260, width: isMobile ? '100%' : undefined, padding: '9px 14px', fontSize: 15, fontFamily: BODY_FONT, fontWeight: 600, border: `1.5px solid ${INK}`, background: '#fff', color: INK, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, borderRadius: 8 }}>
<span>{label}</span><span style={{ color: ORANGE, fontSize: 14 }}>{open ? '▴' : '▾'}</span>
</button>
{open && (
<div style={{ position: 'absolute', top: 'calc(100% + 6px)', left: 0, width: isMobile ? 'min(340px, calc(100vw - 24px))' : 340, zIndex: 60, background: '#fff', border: `1.5px solid ${INK}`, boxShadow: '0 10px 28px rgba(0,0,0,0.18)', borderRadius: 8 }}>
<div style={{ padding: 10, borderBottom: `1px solid ${RULE}` }}>
<input autoFocus value={q} onChange={e => setQ(e.target.value)} placeholder="Search jobs…" style={{ width: '100%', boxSizing: 'border-box', padding: '7px 10px', fontSize: 14, fontFamily: BODY_FONT, border: `1.5px solid ${RULE_STRONG}`, borderRadius: 6 }} />
<div style={{ display: 'flex', gap: 14, marginTop: 8, fontSize: 13 }}>
<button type="button" onClick={() => onChange(options.map(o => o.id))} style={{ background: 'none', border: 'none', color: ATTN, fontWeight: 700, cursor: 'pointer', padding: 0, fontFamily: BODY_FONT }}>Select all</button>
<button type="button" onClick={() => onChange([])} style={{ background: 'none', border: 'none', color: ATTN, fontWeight: 700, cursor: 'pointer', padding: 0, fontFamily: BODY_FONT }}>Clear (show all)</button>
</div>
</div>
<div style={{ maxHeight: 320, overflowY: 'auto' }}>
{shown.map(o => (
<label key={o.id} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '8px 12px', cursor: 'pointer', fontSize: 14, borderBottom: `1px solid ${PANEL}`, background: selected.includes(o.id) ? '#E7F5F3' : '#fff' }}>
<input type="checkbox" checked={selected.includes(o.id)} onChange={() => toggle(o.id)} style={{ accentColor: ORANGE, width: 16, height: 16 }} />
<span style={{ flex: 1, fontWeight: 600 }}>{o.name.trim()}</span>
<span style={{ fontSize: 11, color: MUTED }}>{o.status === 'Punch List - complete' ? 'Punch List' : o.status}</span>
</label>
))}
{shown.length === 0 && <div style={{ padding: 14, color: MUTED, fontSize: 14 }}>No jobs match.</div>}
</div>
</div>
)}
</div>
);
}

function DayBar({ used, goal, label }: { used: number | null; goal: number | null; label: string }): React.ReactElement {
if (used == null && goal == null) return <span style={{ color: MUTED }}>—</span>;
const scale = Math.max(goal ?? 0, used ?? 0, 1) * 1.05;
const over = goal != null && used != null && used > goal;
return (
<div style={{ minWidth: 130 }}>
<div style={{ fontSize: 13, whiteSpace: 'nowrap' }}><b style={{ color: over ? RED : INK }}>{used == null ? '—' : used}</b> <span style={{ color: MUTED }}>of {goal ?? '—'} d {label}</span></div>
<div style={{ position: 'relative', height: 8, background: PANEL, marginTop: 4 }}>
{used != null && <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: `${(Math.min(used, scale) / scale) * 100}%`, background: over ? RED : GOOD }} />}
{goal != null && <div style={{ position: 'absolute', left: `${(goal / scale) * 100}%`, top: -3, bottom: -3, borderLeft: `2px solid ${INK}` }} />}
</div>
</div>
);
}

function TimelinessTracker(): React.ReactElement {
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
const jobsT = base.getTableByIdIfExists(JOBS_T);
const budgetsT = base.getTableByIdIfExists(BUDGETS_T);
const schedT = base.getTableByIdIfExists(SCHED_T);
const coT = base.getTableByIdIfExists(CO_T);
const jobRecs = useRecords(jobsT, { fields: Object.values(J) });
const budgetRecs = useRecords(budgetsT, { fields: Object.values(B) });
const schedRecs = useRecords(schedT, { fields: Object.values(S) });
const coRecs = useRecords(coT, { fields: Object.values(C) });

const [selected, setSelected] = useState<string[]>([]);
const [statusOn, setStatusOn] = useState<Record<string, boolean>>({ 'Punch List - complete': true, 'Under Construction': true, Bidding: true, Planning: true });
const [market, setMarket] = useState<string>('All');
const [range, setRange] = useState<'focus' | 'all'>('focus');
const [sortKey, setSortKey] = useState<'slip' | 'over' | 'name' | 'start'>('slip');

useEffect(() => {
const existing = document.getElementById('cs-ops-styles');
if (existing) existing.remove();
const style = document.createElement('style');
style.id = 'cs-ops-styles';
style.textContent = "@import url('https://fonts.googleapis.com/css2?family=Inter+Tight:wght@400;500;600;700&display=swap');";
document.head.appendChild(style);
return () => { const el = document.getElementById('cs-ops-styles'); if (el) el.remove(); };
}, []);

const today = useMemo(() => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), d.getDate()); }, []);

const taskStats = useMemo(() => {
const m = new Map<string, { total: number; done: number; overdue: number }>();
(schedRecs ?? []).forEach(r => {
const name = firstName(r.getCellValue(S.job));
if (!name) return;
const s = m.get(name) ?? { total: 0, done: 0, overdue: 0 };
const done = !!r.getCellValue(S.done);
const due = parseDate(r.getCellValue(S.due));
s.total += 1;
if (done) s.done += 1;
else if (due && due.getTime() < today.getTime()) s.overdue += 1;
m.set(name, s);
});
return m;
}, [schedRecs, today]);

const lines = useMemo(() => {
const out: Line[] = [];
(budgetRecs ?? []).forEach(r => {
const job = firstName(r.getCellValue(B.job));
if (!job) return;
const forecast = num(r.getCellValue(B.forecast)) ?? 0;
const co = num(r.getCellValue(B.co)) ?? 0;
const total = num(r.getCellValue(B.total)) ?? 0;
const desc = firstName(r.getCellValue(B.desc));
if (desc === 'Buyout Variance') return;
const over = total - forecast - co;
if (Math.abs(over) < 1 && Math.abs(co) < 1) return;
out.push({ job, label: desc || firstName(r.getCellValue(B.primary)) || 'Budget line', cat: firstName(r.getCellValue(B.cat)).replace(/^\d+-/, '').trim(), over: Math.max(0, over), co, forecast, total });
});
return out;
}, [budgetRecs]);

const changeOrders = useMemo(() => {
const out: CO[] = [];
(coRecs ?? []).forEach(r => {
const amount = num(r.getCellValue(C.amount));
if (amount == null || amount === 0) return;
out.push({ id: r.id, job: firstName(r.getCellValue(C.job)), line: firstName(r.getCellValue(C.line)) || 'Budget line', amount, notes: (r.getCellValue(C.notes) as string) ?? '', type: firstName(r.getCellValue(C.type)), lux: !!r.getCellValue(C.lux) });
});
return out;
}, [coRecs]);

const allJobs: Job[] = useMemo(() => {
const out: Job[] = [];
(jobRecs ?? []).forEach(r => {
const status = firstName(r.getCellValue(J.status));
if (!SCOPE_STATUSES.includes(status)) return;
const closing = parseDate(r.getCellValue(J.closing));
if (!closing) return;
const name = (r.getCellValue(J.name) as string) ?? 'Untitled';
const estPermit = num(r.getCellValue(J.estPermit));
const estBuild = num(r.getCellValue(J.estBuild));
const pDates = dates(r.getCellValue(J.permitIssued)).sort((a, b) => a.getTime() - b.getTime());
const cDates = dates(r.getCellValue(J.actualCO)).sort((a, b) => a.getTime() - b.getTime());
const permitDate = pDates[0] ?? null;
const coDate = cDates.length ? cDates[cDates.length - 1] : null;
// Goals come straight from the Permit Target Date (closing + Owner Holding Days + Est days to permit)
// and Projected CO Date fields. Formula cells can hold an error, so read them defensively.
const safeDate = (f: string): Date | null => { try { return dates(r.getCellValue(f)).sort((a, b) => a.getTime() - b.getTime())[0] ?? null; } catch { return null; } };
const ownerHold = num(r.getCellValue(J.ownerHold)) ?? 0;
const goalPermit = safeDate(J.goalPermit);
const goalCO = safeDate(J.goalCO);
const goalPermitDays = goalPermit ? diff(goalPermit, closing) : null;
let permitState: PermitState = 'none';
if (permitDate) permitState = permitDate.getTime() <= today.getTime() ? 'issued' : 'scheduled';
else if (goalPermit) permitState = goalPermit.getTime() < today.getTime() ? 'overdue' : 'pending';
const fcPermit = permitDate ?? (goalPermit ? (goalPermit.getTime() < today.getTime() ? today : goalPermit) : null);
let fcCO: Date | null = null;
if (coDate && permitDate && coDate.getTime() > permitDate.getTime()) fcCO = coDate;
else if (fcPermit && estBuild != null) fcCO = addDays(fcPermit, estBuild);
const permitSlip = fcPermit && goalPermit ? diff(fcPermit, goalPermit) : null;
const buildDaysFc = fcCO && fcPermit ? diff(fcCO, fcPermit) : null;
const buildSlip = buildDaysFc != null && estBuild != null ? buildDaysFc - estBuild : null;
let totalSlip: number | null = null;
if (fcCO && goalCO) totalSlip = diff(fcCO, goalCO);
else if (permitSlip != null) totalSlip = permitSlip;
const permitDaysUsed = Math.max(0, diff(permitState === 'issued' && permitDate ? permitDate : today, closing));
const buildDaysUsed = permitState === 'issued' && permitDate ? Math.max(0, diff(today, permitDate)) : 0;
const buildTimePct = estBuild != null && estBuild > 0 ? (permitState === 'issued' ? Math.min(150, (buildDaysUsed / estBuild) * 100) : 0) : null;
const bank = num(r.getCellValue(J.bank));
const forecast = num(r.getCellValue(J.forecast)) ?? 0;
const eac = num(r.getCellValue(J.eac)) ?? 0;
const etc = num(r.getCellValue(J.etc)) ?? 0;
const spent = num(r.getCellValue(J.spent)) ?? 0;
const co = num(r.getCellValue(J.co)) ?? 0;
const over = bank != null ? eac - bank : null;
const gap = bank != null ? forecast - bank : null;
const overrun = Math.max(0, eac - forecast - co);
const spendPct = eac > 0 ? Math.min(150, (spent / eac) * 100) : 0;
const ts = taskStats.get(name) ?? { total: 0, done: 0, overdue: 0 };
const taskPct = ts.total > 0 ? (ts.done / ts.total) * 100 : null;
const paceBase = taskPct != null ? taskPct : buildTimePct;
const paceGap = paceBase != null && (spent > 0 || taskPct != null) ? spendPct - paceBase : null;
out.push({
id: r.id, markets: ((): string[] => { const v = r.getCellValue(J.market) as any; return Array.isArray(v) ? v.map((x: any) => String(x?.name ?? '')).filter(Boolean) : []; })(), name, status, phase: firstName(r.getCellValue(J.phase)), closing, estPermit, estBuild, ownerHold, goalPermitDays, goalPermit, goalCO, fcPermit, fcCO, permitDate,
permitState, permitSlip, buildSlip, totalSlip, timing: timingOf(totalSlip), permitDaysUsed, buildDaysUsed, buildDaysFc, buildTimePct,
bank, forecast, eac, etc, spent, co, over, gap, overrun, spendPct, tasksTotal: ts.total, tasksDone: ts.done, tasksOverdue: ts.overdue, taskPct, paceGap, reasons: [],
});
});
return out;
}, [jobRecs, taskStats, today]);

const marketOptions = useMemo(() => {
const counts = new Map<string, number>();
allJobs.forEach(j => j.markets.forEach(n => counts.set(n, (counts.get(n) ?? 0) + 1)));
return Array.from(counts.keys()).sort().map(n => ({ name: n, count: counts.get(n) ?? 0 }));
}, [allJobs]);
const inMarket = (j: Job) => market === 'All' || j.markets.includes(market);
const statusScoped = useMemo(() => allJobs.filter(j => statusOn[j.status] && inMarket(j)), [allJobs, statusOn, market]);
const effectiveSelected = useMemo(() => selected.filter(id => statusScoped.some(j => j.id === id)), [selected, statusScoped]);

const jobs: Job[] = useMemo(() => {
const base2 = effectiveSelected.length ? statusScoped.filter(j => effectiveSelected.includes(j.id)) : statusScoped;
const withReasons = base2.map(j => {
const rs: string[] = [];
if (j.permitState === 'overdue') rs.push(`Permit not issued: ${Math.abs(j.permitSlip ?? 0)} days past the ${fmtShort(j.goalPermit)} goal`);
else if (j.permitState === 'issued' && j.permitSlip != null) rs.push(j.permitSlip > 7 ? `Permit came ${j.permitSlip} days after goal` : j.permitSlip < -7 ? `Permit came ${-j.permitSlip} days ahead of goal` : 'Permit on goal');
else if (j.permitState === 'scheduled' && j.permitSlip != null && j.permitSlip > 7) rs.push(`Permit is scheduled ${j.permitSlip} days after goal`);
if (j.ownerHold > 0) rs.push(`Permit goal includes ${j.ownerHold} owner-hold days`);
if (j.buildSlip != null && Math.abs(j.buildSlip) > 7) rs.push(j.buildSlip > 0 ? `Construction scheduled ${j.buildSlip} days longer than the ${j.estBuild}-day plan` : `Construction scheduled ${-j.buildSlip} days shorter than plan`);
if (j.over != null && Math.abs(j.over) >= 1) {
const parts: string[] = [];
if ((j.gap ?? 0) > 500) parts.push(`${money(j.gap, true)} re-forecast above bank`);
if (j.co > 500) parts.push(`${money(j.co, true)} change orders`);
if (j.overrun > 500) parts.push(`${money(j.overrun, true)} above line budgets`);
const worst = lines.filter(l => l.job === j.name && l.over > 500).sort((a, b) => b.over - a.over)[0];
if (j.over > 0) rs.push(`${money(j.over, true)} over bank budget${parts.length ? ': ' + parts.join(', ') : ''}${worst ? `; biggest overrun is ${worst.label} (${money(worst.over, true)})` : ''}`);
else rs.push(`${money(-j.over, true)} under bank budget`);
} else if (j.bank == null) rs.push('No original bank budget on file');
if (j.paceGap != null && j.paceGap > 15 && j.spent > 0) rs.push(`Spending is ${Math.round(j.paceGap)} pts ahead of schedule progress`);
if (j.tasksOverdue > 0) rs.push(`${j.tasksOverdue} schedule task${j.tasksOverdue > 1 ? 's' : ''} past due`);
return { ...j, reasons: rs };
});
const sorted = [...withReasons];
if (sortKey === 'name') sorted.sort((a, b) => a.name.localeCompare(b.name));
else if (sortKey === 'start') sorted.sort((a, b) => a.closing.getTime() - b.closing.getTime());
else if (sortKey === 'over') sorted.sort((a, b) => (b.over ?? -1e12) - (a.over ?? -1e12));
else sorted.sort((a, b) => (b.totalSlip ?? -1e9) - (a.totalSlip ?? -1e9));
return sorted;
}, [statusScoped, effectiveSelected, sortKey, lines]);

const names = useMemo(() => new Set(jobs.map(j => j.name)), [jobs]);
const topLines = useMemo(() => lines.filter(l => names.has(l.job) && l.over > 500).sort((a, b) => b.over - a.over).slice(0, 8), [lines, names]);
const topCOs = useMemo(() => changeOrders.filter(c => names.has(c.job)).sort((a, b) => Math.abs(b.amount) - Math.abs(a.amount)).slice(0, 8), [changeOrders, names]);

const loading = !jobRecs;
const withGoals = jobs.filter(j => j.timing !== 'none');
const counts = { early: 0, ontime: 0, late: 0, none: 0 } as Record<Timing, number>;
jobs.forEach(j => { counts[j.timing] += 1; });
const permitCounts = { issuedOn: 0, issuedLate: 0, scheduledLate: 0, overdue: 0, pending: 0, none: 0 };
jobs.forEach(j => {
if (j.permitState === 'issued') { if ((j.permitSlip ?? 0) > 7) permitCounts.issuedLate += 1; else permitCounts.issuedOn += 1; }
else if (j.permitState === 'scheduled') { if ((j.permitSlip ?? 0) > 7) permitCounts.scheduledLate += 1; else permitCounts.issuedOn += 1; }
else if (j.permitState === 'overdue') permitCounts.overdue += 1;
else if (j.permitState === 'pending') permitCounts.pending += 1;
else permitCounts.none += 1;
});
const avgSlip = withGoals.length ? withGoals.reduce((s, j) => s + (j.totalSlip ?? 0), 0) / withGoals.length : null;
const permitJobs = jobs.filter(j => j.permitSlip != null);
const avgPermit = permitJobs.length ? permitJobs.reduce((s, j) => s + (j.permitSlip ?? 0), 0) / permitJobs.length : null;

const watch: { title: string; body: string; tone: 'bad' | 'warn' }[] = [];
const worstSlip = [...withGoals].sort((a, b) => (b.totalSlip ?? 0) - (a.totalSlip ?? 0))[0];
if (worstSlip && (worstSlip.totalSlip ?? 0) > 7) watch.push({ title: 'Furthest behind schedule', body: `${worstSlip.name.trim()} is forecast ${worstSlip.totalSlip} days past its CO goal (${fmtShort(worstSlip.goalCO)} → ${fmtShort(worstSlip.fcCO)}).`, tone: 'bad' });
const worstTasks = [...jobs].sort((a, b) => b.tasksOverdue - a.tasksOverdue)[0];
if (worstTasks && worstTasks.tasksOverdue > 0) watch.push({ title: 'Most past-due tasks', body: `${worstTasks.name.trim()} has ${worstTasks.tasksOverdue} schedule tasks past due and not marked complete.`, tone: 'warn' });

const statusOptions = statusScoped.map(j => ({ id: j.id, name: j.name, status: j.status })).sort((a, b) => a.name.localeCompare(b.name));
const pickerOptions = allJobs.filter(j => statusOn[j.status] && inMarket(j)).map(j => ({ id: j.id, name: j.name, status: j.status })).sort((a, b) => a.name.localeCompare(b.name));
void statusOptions;

const heading = effectiveSelected.length === 1 ? (jobs[0]?.name.trim() ?? 'Project') : effectiveSelected.length > 1 ? `${effectiveSelected.length} Selected Jobs` : 'All Active Jobs';

return (
<div style={{ background: '#fff', minHeight: '100%', fontFamily: BODY_FONT, color: INK, display: 'flex', flexDirection: 'column' }}>
<div style={{ padding: `36px ${PAGE_X}px 0` }}>
<div style={{ display: 'flex', alignItems: 'center', gap: isMobile ? 14 : 28, flexWrap: 'wrap', paddingBottom: isMobile ? 16 : 26 }}>
<LuxMark size={isMobile ? 52 : 76} />
<div style={{ flex: isMobile ? '1 1 0' : '1 1 320px', minWidth: 0 }}>
<div style={{ ...EYEBROW, fontSize: isMobile ? 11 : 14, letterSpacing: isMobile ? '0.14em' : '0.24em', marginBottom: 6 }}>Operations{BRAND_NAME ? ` · ${BRAND_NAME}` : ''}</div>
<div style={{ fontFamily: HEAD_FONT, fontWeight: 600, fontSize: isMobile ? 26 : 40, lineHeight: 1.1, letterSpacing: '-0.02em' }}>Project Timeliness Tracker</div>
<div style={{ fontSize: 16, color: MUTED, marginTop: 6 }}>{heading} · as of {fmtDate(today)}</div>
</div>
</div>
<div style={{ height: 4, background: INK }} />
</div>

<div style={{ padding: `16px ${PAGE_X}px 0`, display: 'flex', gap: 18, alignItems: 'center', flexWrap: 'wrap' }}>
<div>
<div style={{ ...EYEBROW, fontSize: 11, marginBottom: 6 }}>Jobs</div>
<JobPicker options={pickerOptions} selected={effectiveSelected} onChange={setSelected} />
</div>
<div>
<div style={{ ...EYEBROW, fontSize: 11, marginBottom: 6 }}>Market</div>
<div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
{marketOptions.map(m => (
<Toggle key={m.name} active={market === m.name} onClick={() => setMarket(m.name)}>{m.name} · {m.count}</Toggle>
))}
<Toggle active={market === 'All'} onClick={() => setMarket('All')}>All markets</Toggle>
</div>
</div>
<div>
<div style={{ ...EYEBROW, fontSize: 11, marginBottom: 6 }}>Phase</div>
<div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
{SCOPE_STATUSES.map(s => (
<Toggle key={s} active={!!statusOn[s]} onClick={() => setStatusOn(o => ({ ...o, [s]: !o[s] }))}>{s === 'Punch List - complete' ? 'Punch List' : s}</Toggle>
))}
</div>
</div>
<div style={{ marginLeft: isMobile ? 0 : 'auto', fontSize: 14, color: MUTED }}>
{jobs.length} job{jobs.length !== 1 ? 's' : ''} in view · jobs need a start (closing) date to appear
</div>
</div>

{loading && <div style={{ padding: `60px ${PAGE_X}px`, color: MUTED, fontSize: 17 }}>Loading projects…</div>}

{!loading && jobs.length === 0 && <div style={{ padding: `60px ${PAGE_X}px`, color: MUTED, fontSize: 17 }}>No jobs match these filters.</div>}

{!loading && jobs.length > 0 && (
<>
<div style={{ padding: `24px ${PAGE_X}px 0`, display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(190px, 100%), 1fr))', gap: 14 }}>
<Kpi label="Jobs behind goal" value={`${counts.late} of ${withGoals.length}`} note={`${counts.early + counts.ontime} on time or ahead`} tone={counts.late > 0 ? 'bad' : 'good'} />
<Kpi label="Avg schedule slip" value={avgSlip == null ? '—' : `${signed(avgSlip, ' d')}`} note="Forecast CO vs original goal" tone={avgSlip != null && avgSlip > 7 ? 'bad' : 'good'} />
<Kpi label="Avg permit slip" value={avgPermit == null ? '—' : `${signed(avgPermit, ' d')}`} note="Permit date vs permit goal" tone={avgPermit != null && avgPermit > 7 ? 'bad' : 'good'} />
</div>

{watch.length > 0 && (
<div style={{ padding: `20px ${PAGE_X}px 0`, display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(260px, 100%), 1fr))', gap: 14 }}>
{watch.map(w => (
<div key={w.title} style={{ borderLeft: `5px solid ${w.tone === 'bad' ? RED : ATTN}`, background: w.tone === 'bad' ? RED_BG : '#FBF1E4', padding: '12px 16px' }}>
<div style={{ ...EYEBROW, fontSize: 11, color: w.tone === 'bad' ? RED : ATTN, marginBottom: 4 }}>{w.title}</div>
<div style={{ fontSize: 15 }}>{w.body}</div>
</div>
))}
</div>
)}

<Section title="Are we on time?" sub="Where each job stands against its permit and construction goals">
<div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(380px, 100%), 1fr))', gap: 16 }}>
<DonutCard title="Overall schedule status" centerTop={`${counts.late}`} centerBottom="Behind" slices={[
{ label: 'Ahead of goal', value: counts.early, color: GOOD },
{ label: 'On time (±7 days)', value: counts.ontime, color: '#7DB38A' },
{ label: 'Behind goal', value: counts.late, color: RED },
{ label: 'No goals set', value: counts.none, color: RULE_STRONG },
]} />
<DonutCard title="Permit status" centerTop={`${permitCounts.issuedLate + permitCounts.scheduledLate + permitCounts.overdue}`} centerBottom="Late" slices={[
{ label: 'On goal or ahead', value: permitCounts.issuedOn, color: GOOD },
{ label: 'Issued late', value: permitCounts.issuedLate, color: '#E0A458' },
{ label: 'Scheduled late', value: permitCounts.scheduledLate, color: ATTN },
{ label: 'Not issued, past goal', value: permitCounts.overdue, color: RED },
{ label: 'Pending / no goal', value: permitCounts.pending + permitCounts.none, color: RULE_STRONG },
]} />
</div>
</Section>

<Section title="Goal vs. forecast timeline" sub="Thin bar = original plan. Thick bar = where the schedule actually stands." right={
<div style={{ display: 'flex', gap: 8 }}>
<Toggle active={range === 'focus'} onClick={() => setRange('focus')}>Focus (±1 yr)</Toggle>
<Toggle active={range === 'all'} onClick={() => setRange('all')}>All dates</Toggle>
</div>
}>
<Gantt jobs={jobs} today={today} range={range} />
</Section>

<Section title="Where the days went" sub="Days lost in permitting vs. days lost in construction, relative to the original goal">
<SlipChart jobs={jobs} />
</Section>

<Section title="Budget vs. the original bank budget" sub="Spent to date and estimate to complete against the budget we posted">
<div style={{ display: 'grid', gridTemplateColumns: isMobile ? 'minmax(0, 1fr)' : 'minmax(0, 1.6fr) minmax(320px, 1fr)', gap: 16, alignItems: 'start' }}>
<BudgetBars jobs={jobs} />
<Waterfall jobs={jobs} />
</div>
</Section>

<Section title="How much is missing, and why" sub="Net gap to the bank budget, split into re-forecast, change orders and costs above line budgets">
<WhyChart jobs={jobs} />
<div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(420px, 100%), 1fr))', gap: 16, marginTop: 16 }}>
<Card style={{ padding: 0 }}>
<div style={{ padding: '14px 16px 6px', ...EYEBROW, fontSize: 11 }}>Budget lines running over</div>
<table data-mobile-cards style={{ width: '100%', borderCollapse: 'collapse' }}>
<thead><tr><th style={TH}>Job / line</th><th style={TH}>Category</th><th style={{ ...TH, textAlign: 'right' }}>Over</th></tr></thead>
<tbody>
{topLines.map((l, i) => (
<tr key={i}>
<td style={TD}><div style={{ fontWeight: 600 }}>{l.label}</div><div style={{ fontSize: 12, color: MUTED }}>{l.job.trim()}</div></td>
<td style={{ ...TD, color: MUTED }}>{l.cat || '—'}</td>
<td style={{ ...TD, textAlign: 'right', fontWeight: 700, color: RED, whiteSpace: 'nowrap' }}>{money(l.over)}</td>
</tr>
))}
{topLines.length === 0 && <tr><td style={{ ...TD, color: MUTED }} colSpan={3}>No line items are running over their budget.</td></tr>}
</tbody>
</table>
</Card>
<Card style={{ padding: 0 }}>
<div style={{ padding: '14px 16px 6px', ...EYEBROW, fontSize: 11 }}>Largest change orders</div>
<table data-mobile-cards style={{ width: '100%', borderCollapse: 'collapse' }}>
<thead><tr><th style={TH}>Job / line</th><th style={TH}>Note</th><th style={{ ...TH, textAlign: 'right' }}>Amount</th></tr></thead>
<tbody>
{topCOs.map(c => (
<tr key={c.id}>
<td style={TD}><div style={{ fontWeight: 600 }}>{c.line}</div><div style={{ fontSize: 12, color: MUTED }}>{c.job.trim()}{c.lux ? ' · Builder initiated' : ''}</div></td>
<td style={{ ...TD, color: MUTED, fontSize: 13, maxWidth: 220 }}>{(c.notes || c.type || '—').slice(0, 110)}</td>
<td style={{ ...TD, textAlign: 'right', fontWeight: 700, color: c.amount > 0 ? ATTN : GOOD, whiteSpace: 'nowrap' }}>{signedMoney(c.amount)}</td>
</tr>
))}
{topCOs.length === 0 && <tr><td style={{ ...TD, color: MUTED }} colSpan={3}>No change orders on these jobs.</td></tr>}
</tbody>
</table>
</Card>
</div>
</Section>

<Section title="Budget vs. schedule progress" sub="Are we spending in step with the work getting done?">
<PaceChart jobs={jobs} />
</Section>

<Section title="Job scorecard" sub="Days, dates and dollars side by side, with the reasons behind each gap" right={
<div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
<span style={{ ...EYEBROW, fontSize: 11 }}>Sort</span>
<Toggle active={sortKey === 'slip'} onClick={() => setSortKey('slip')}>Most behind</Toggle>
<Toggle active={sortKey === 'over'} onClick={() => setSortKey('over')}>Most over budget</Toggle>
<Toggle active={sortKey === 'start'} onClick={() => setSortKey('start')}>Start date</Toggle>
<Toggle active={sortKey === 'name'} onClick={() => setSortKey('name')}>Name</Toggle>
</div>
}>
<div style={{ overflowX: 'auto', border: `1px solid ${RULE}` }}>
<table data-mobile-cards style={{ width: '100%', borderCollapse: 'collapse', minWidth: 1180 }}>
<thead>
<tr>
<th style={TH}>Job</th><th style={TH}>Start</th><th style={TH}>Permit goal → forecast</th><th style={TH}>Permit days</th>
<th style={TH}>Construction days</th><th style={TH}>CO goal → forecast</th><th style={TH}>Status</th>
<th style={{ ...TH, textAlign: 'right' }}>Bank budget</th><th style={{ ...TH, textAlign: 'right' }}>Est. at completion</th><th style={{ ...TH, textAlign: 'right' }}>Over / (under)</th><th style={TH}>Tasks</th>
</tr>
</thead>
<tbody>
{jobs.map(j => (
<React.Fragment key={j.id}>
<tr>
<td style={{ ...TD, borderBottom: 'none' }}>
<div style={{ fontFamily: HEAD_FONT, fontWeight: 500, fontSize: 16 }}>{j.name.trim()}</div>
<div style={{ fontSize: 12, color: MUTED }}>{j.status === 'Punch List - complete' ? 'Punch List' : j.status}{j.phase ? ` · ${j.phase}` : ''}</div>
</td>
<td style={{ ...TD, borderBottom: 'none', whiteSpace: 'nowrap' }}>{fmtShort(j.closing)}</td>
<td style={{ ...TD, borderBottom: 'none', whiteSpace: 'nowrap' }}>
<div>{fmtShort(j.goalPermit)} → <b>{fmtShort(j.fcPermit)}</b></div>
<div style={{ fontSize: 12, color: j.permitState === 'overdue' ? RED : MUTED }}>{j.permitState === 'issued' ? 'Issued' : j.permitState === 'scheduled' ? 'Scheduled' : j.permitState === 'overdue' ? 'Not issued yet' : j.permitState === 'pending' ? 'Pending' : 'No goal'}{j.permitSlip != null ? ` · ${signed(j.permitSlip, ' d')}` : ''}</div>
</td>
<td style={{ ...TD, borderBottom: 'none' }}><DayBar used={j.goalPermitDays != null ? j.permitDaysUsed : null} goal={j.goalPermitDays} label="permit" /></td>
<td style={{ ...TD, borderBottom: 'none' }}><DayBar used={j.estBuild != null ? (j.permitState === 'issued' ? j.buildDaysUsed : null) : null} goal={j.estBuild} label="build" /></td>
<td style={{ ...TD, borderBottom: 'none', whiteSpace: 'nowrap' }}>
<div>{fmtShort(j.goalCO)} → <b>{fmtShort(j.fcCO)}</b></div>
<div style={{ fontSize: 12, color: MUTED }}>{j.buildDaysFc != null ? `${j.buildDaysFc} d build scheduled` : ''}</div>
</td>
<td style={{ ...TD, borderBottom: 'none' }}>
<Pill color={TIMING_COLOR[j.timing]} bg={j.timing === 'late' ? RED_BG : j.timing === 'none' ? PANEL : GOOD_BG}>{TIMING_LABEL[j.timing]}{j.totalSlip != null ? ` ${signed(j.totalSlip, ' d')}` : ''}</Pill>
</td>
<td style={{ ...TD, borderBottom: 'none', textAlign: 'right', whiteSpace: 'nowrap' }}>{money(j.bank)}</td>
<td style={{ ...TD, borderBottom: 'none', textAlign: 'right', whiteSpace: 'nowrap' }}>{money(j.eac)}</td>
<td style={{ ...TD, borderBottom: 'none', textAlign: 'right', whiteSpace: 'nowrap', fontWeight: 700, color: j.over == null ? MUTED : j.over > 0 ? RED : GOOD }}>{j.over == null ? '—' : j.over > 0 ? money(j.over) : `(${money(-j.over)})`}</td>
<td style={{ ...TD, borderBottom: 'none', whiteSpace: 'nowrap' }}>
<div>{j.tasksTotal ? `${j.tasksDone}/${j.tasksTotal}` : '—'}</div>
{j.tasksOverdue > 0 && <div style={{ fontSize: 12, color: RED, fontWeight: 700 }}>{j.tasksOverdue} past due</div>}
</td>
</tr>
<tr>
<td colSpan={11} style={{ ...TD, paddingTop: 0, fontSize: 13, color: MUTED }}>
<span style={{ ...EYEBROW, fontSize: 10, marginRight: 8 }}>Why</span>
{j.reasons.length ? j.reasons.join(' · ') : 'No schedule or budget issues flagged.'}
</td>
</tr>
</React.Fragment>
))}
</tbody>
</table>
</div>
<div style={{ fontSize: 13, color: MUTED, marginTop: 10, lineHeight: 1.5 }}>
Goals (what we hope to hit): permit goal = the Permit Target Date (start/closing date + Owner Holding Days + Est days to permit); CO goal = the Projected CO Date. Forecast (where we&apos;re on track to land): permit = Construction Start Date, CO = Actual CO Date; if there&apos;s no construction start yet, today (or the goal, if it&apos;s still in the future) is used, and without an Actual CO Date the CO is the construction start plus Est days to complete. Budget gap = Total Est @ Completion minus Original Bank Budget.
</div>
</Section>
</>
)}

<div style={{ marginTop: 40 }}>
<div style={{ padding: `20px ${PAGE_X}px 22px`, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 24, flexWrap: 'wrap' }}>
<div style={{ fontWeight: 700, fontSize: 14, letterSpacing: '0.26em', textTransform: 'uppercase' }}>Cornerstake HQ</div>
<div style={{ fontSize: 14, color: MUTED, flex: '1 1 300px', textAlign: 'center' }}>{BRAND_NAME ? `Prepared for ${BRAND_NAME} · ` : ''}Internal document</div>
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

initializeBlock({ interface: () => <TimelinessTracker /> });
