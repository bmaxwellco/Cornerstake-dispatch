import { useSyncExternalStore as useSyncExternalStoreMB } from 'react';
import React, { useState, useMemo, useEffect } from 'react';
import {
initializeBlock,
useBase,
useRecords,
} from '@airtable/blocks/interface/ui';

// ── Table IDs ─────────────────────────────────────────────────────────
const DRAWS_TABLE_ID = 'tblQOVRvIFmycP2Si';
const CR_TABLE_ID = 'tbluzVOV4rKdyiOuZ';

// ── Draw fields ───────────────────────────────────────────────────────
const D_NUM = 'fldwZxchpCQJyLQrt';
const D_JOB = 'fld1Shq1fol90YQlT';
const D_DATE = 'fldrVyJEn57FXPMy0';
const D_TOTAL = 'fldE7PwgBLkcvPFOe';
const D_MISS_REC = 'fld9cFBfhTUVyW6He';
const D_MISS_LN = 'fldUkAanvCfmWBKAl';
const D_BACKUP = 'fldXBSpcmPEaSvIqY';
const D_BANK = 'fldy4AUzzGhaxhBew';
const D_CR_ATT = 'fldunqBoKCoCod3aa';
const D_STATUS = 'fldW0z4Kgh7MGQsFV';
const D_SUBMIT = 'fldray4E8BlUWmmNv';
const D_FUNDED_D = 'fld8V25FdzSx913d2';
const D_CR = 'fldzjIm9rSMUPCEVg';
const D_APPROVAL = 'fld9gOJlK6zkPQhO8';
const D_FUNDED = 'fld0FdYYnP4JFdQir';
const D_VARIANCE = 'fldX6Vmpzw01Gm1bF';
const D_NOTES = 'fldM6qMeyziak5eSi';

// ── Check Register fields ─────────────────────────────────────────────
const CR_DATE = 'fldOQk1zGX6568DW4';
const CR_AMOUNT = 'fld45ZMQrojbbWUqP';
const CR_CHECK_N = 'fldhvDZSEX0uxxAOG';
const CR_PAY_TO = 'fldmzOr06NKLmE6fC';
const CR_INVOICE = 'fldTSwA3j5iOovnfl';
const CR_SUB_NAME = 'fldfB52ABzy33CkPo';
const CR_BUDGET = 'fldAn8FAS69tbVFOd';
const CR_JOB = 'fldj5kb7PzttOPzPm';
const CR_DRAW_NUM = 'fldXIzc0hadz4PeRf';
const CR_APPROVED = 'fldhsOFuFcmjFe6ze';
const CR_RECEIPT = 'fldLwybPf2OhgV3Xq';
const CR_DESC = 'fldBcdLXI9kZiX4Ok';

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
const PAGE_X = 40;

const EYEBROW: React.CSSProperties = {
fontSize: 12, fontWeight: 600, letterSpacing: '0.22em', textTransform: 'uppercase', color: MUTED,
};
const TH: React.CSSProperties = {
padding: '10px 12px', fontSize: 12, fontWeight: 700, letterSpacing: '0.18em',
textTransform: 'uppercase', color: MUTED, borderBottom: `1.5px solid ${RULE_STRONG}`, whiteSpace: 'nowrap', textAlign: 'left',
};
const TD: React.CSSProperties = {
padding: '11px 12px', borderBottom: `1px solid ${RULE}`, fontSize: 15, color: INK, verticalAlign: 'middle',
};

// ── Status vocab ──────────────────────────────────────────────────────
const STAGES = ['In Process', 'Ready for Review', 'Submitted', 'Funded'] as const;
const STAGE_LABEL: Record<string, string> = {
'In Process': 'In Process', 'Ready for Review': 'Needs Approval', 'Submitted': 'Submitted', 'Funded': 'Funded', 'Closed': 'Closed',
};
const STAGE_COLOR: Record<string, string> = {
'In Process': SLATE, 'Ready for Review': ORANGE, 'Submitted': INK, 'Funded': GOOD, 'Closed': RULE_STRONG,
};
const APPROVAL_LABEL: Record<string, string> = { 'Need Changes': 'Needs Revisions' };
const NOT_DRAWN = 'Not Drawn Yet';

// ── Types / helpers ───────────────────────────────────────────────────
type Attachment = { id: string; url: string; filename: string; size?: number; type?: string };

function fmt(val: number | null | undefined): string {
if (val == null || Number.isNaN(val as number)) return '$0';
return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(val as number);
}
function fmtCents(val: number): string {
return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(val);
}
function parseNum(val: unknown): number {
if (val == null) return 0;
if (typeof val === 'number') return val;
const n = parseFloat(String(val).replace(/[$,]/g, ''));
return Number.isNaN(n) ? 0 : n;
}
function parseDate(s: string | null | undefined): Date | null {
if (!s) return null;
const d = new Date(s.length <= 10 ? s + 'T00:00:00' : s);
return Number.isNaN(d.getTime()) ? null : d;
}
function fmtDate(s: string | null | undefined): string {
const d = parseDate(s);
if (!d) return '—';
return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}
function fmtShort(s: string | null | undefined): string {
const d = parseDate(s);
if (!d) return '—';
return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}
function daysSince(s: string | null | undefined): number | null {
const d = parseDate(s);
if (!d) return null;
return Math.floor((Date.now() - d.getTime()) / 86400000);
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

type LineRow = {
id: string; sub: string; budget: string; invoice: string; payTo: string; amount: number;
checkNum: string; approved: boolean; hasReceipt: boolean; job: string; date: string | null; drawLabel: string;
};
type DrawRow = {
id: string; job: string; num: string; numSort: number; date: string | null; status: string; approval: string;
total: number; funded: number; variance: number; missReceipts: number; missLiens: number;
submitDate: string | null; fundedDate: string | null; notes: string;
bank: Attachment[]; crFiles: Attachment[]; backup: Attachment[]; lineIds: string[];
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

function SectionCard({ title, sub, children, actions }: { title: string; sub?: string; children: React.ReactNode; actions?: React.ReactNode }): React.ReactElement {
const isMobile = useIsMobile();
return (
<div style={{ marginBottom: isMobile ? 28 : 44 }}>
<div style={{
display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap',
paddingBottom: 12, borderBottom: `3px solid ${INK}`,
}}>
<div style={{ display: 'flex', alignItems: 'baseline', gap: 14, flexWrap: 'wrap', minWidth: 0 }}>
<span style={{ width: 10, height: 10, background: ORANGE, display: 'inline-block', flexShrink: 0, alignSelf: 'center' }} />
<h2 style={{ margin: 0, fontFamily: HEAD_FONT, fontWeight: 600, fontSize: isMobile ? 20 : 24, letterSpacing: '-0.01em', color: INK }}>{title}</h2>
{sub && <span style={{ fontSize: 15, color: MUTED }}>{sub}</span>}
</div>
{actions && <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>{actions}</div>}
</div>
<div>{children}</div>
</div>
);
}

function KpiCard({ label, value, note, tone = 'default' }: { label: string; value: string; note?: string; tone?: 'default' | 'primary' | 'warn' | 'good' }): React.ReactElement {
const isMobile = useIsMobile();
const bar = tone === 'primary' ? ORANGE : tone === 'warn' ? ATTN : tone === 'good' ? GOOD : INK;
return (
<div style={{ background: PANEL, padding: isMobile ? '12px 12px 14px' : '16px 18px 18px', flex: isMobile ? '1 1 130px' : '1 1 190px', minWidth: isMobile ? 0 : 160, borderTop: `3px solid ${bar}` }}>
<div style={{ ...EYEBROW, fontSize: 11, marginBottom: 10 }}>{label}</div>
<div style={{ fontFamily: HEAD_FONT, fontWeight: 500, fontSize: isMobile ? 20 : 26, color: tone === 'warn' ? ATTN : INK, lineHeight: 1.15, whiteSpace: 'nowrap' }}>{value}</div>
{note && <div style={{ fontSize: 13, color: MUTED, marginTop: 6 }}>{note}</div>}
</div>
);
}

const BTN_GHOST: React.CSSProperties = {
padding: '7px 14px', borderRadius: 8, fontSize: 12, fontWeight: 700, fontFamily: BODY_FONT,
background: '#fff', color: INK, border: `1.5px solid ${INK}`, cursor: 'pointer',
letterSpacing: '0.18em', textTransform: 'uppercase', whiteSpace: 'nowrap',
};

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

function FileLinks({ label, files }: { label: string; files: Attachment[] }): React.ReactElement {
return (
<div style={{ marginBottom: 14 }}>
<div style={{ ...EYEBROW, fontSize: 11, color: INK, fontWeight: 700, marginBottom: 6 }}>{label} · {files.length}</div>
{files.length === 0 ? (
<div style={{ fontSize: 14, color: MUTED }}>None attached</div>
) : (
<div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
{files.map(f => (
<a key={f.id + f.url} href={f.url} target="_blank" rel="noopener noreferrer" style={{ fontSize: 14, color: INK, fontWeight: 600, textDecoration: 'underline', wordBreak: 'break-word' }}>{f.filename}</a>
))}
</div>
)}
</div>
);
}

function StackBar({ parts, max }: { parts: { value: number; color: string; label: string }[]; max: number }): React.ReactElement {
const total = parts.reduce((s, p) => s + Math.max(p.value, 0), 0);
const width = max > 0 ? (total / max) * 100 : 0;
return (
<div style={{ height: 18, background: PANEL, width: '100%' }}>
<div style={{ display: 'flex', height: '100%', width: `${width}%`, minWidth: total > 0 ? 3 : 0 }}>
{parts.filter(p => p.value > 0).map(p => (
<div key={p.label} title={`${p.label}: ${fmt(p.value)}`} style={{ width: `${(p.value / total) * 100}%`, background: p.color }} />
))}
</div>
</div>
);
}

// ── Main component ────────────────────────────────────────────────────
type SortKey = 'job' | 'num' | 'date' | 'status' | 'total' | 'funded' | 'variance' | 'issues';

function DrawOverview(): React.ReactElement {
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
const drawsTable = base.getTableByIdIfExists(DRAWS_TABLE_ID);
const crTable = base.getTableByIdIfExists(CR_TABLE_ID);

const drawRecords = useRecords(drawsTable, { fields: [D_NUM, D_JOB, D_DATE, D_TOTAL, D_MISS_REC, D_MISS_LN, D_BACKUP, D_BANK, D_CR_ATT, D_STATUS, D_SUBMIT, D_FUNDED_D, D_CR, D_APPROVAL, D_FUNDED, D_VARIANCE, D_NOTES] });
const crRecords = useRecords(crTable, { fields: [CR_SUB_NAME, CR_DATE, CR_AMOUNT, CR_CHECK_N, CR_PAY_TO, CR_BUDGET, CR_JOB, CR_INVOICE, CR_DRAW_NUM, CR_APPROVED, CR_RECEIPT, CR_DESC] });

const [windowDays, setWindowDays] = useState<number>(90);
const [statusOn, setStatusOn] = useState<Record<string, boolean>>({ 'In Process': true, 'Ready for Review': true, 'Submitted': true, 'Funded': true, 'Closed': false });
const [jobFilter, setJobFilter] = useState<string>('');
const [issuesOnly, setIssuesOnly] = useState(false);
const [sortKey, setSortKey] = useState<SortKey>('date');
const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');
const [openDrawId, setOpenDrawId] = useState<string>('');
const [openJob, setOpenJob] = useState<string>('');

useEffect(() => {
const existing = document.getElementById('draw-overview-styles');
if (existing) existing.remove();
const style = document.createElement('style');
style.id = 'draw-overview-styles';
style.textContent = "@import url('https://fonts.googleapis.com/css2?family=Inter+Tight:wght@400;500;600;700&display=swap');";
document.head.appendChild(style);
return () => { const el = document.getElementById('draw-overview-styles'); if (el) el.remove(); };
}, []);

// Normalise check register lines
const lines: LineRow[] = useMemo(() => {
if (!crRecords) return [];
return crRecords.map(r => {
const att = r.getCellValue(CR_RECEIPT) as unknown[] | null;
const inv = r.getCellValue(CR_INVOICE) as { value?: string | null } | null;
const budgetLinks = r.getCellValue(CR_BUDGET) as { name: string }[] | null;
const checkN = r.getCellValue(CR_CHECK_N);
return {
id: r.id,
sub: flattenNames(r.getCellValue(CR_SUB_NAME))[0] ?? 'Line item',
budget: budgetLinks?.[0]?.name ?? '—',
invoice: inv?.value?.trim() || '—',
payTo: (r.getCellValue(CR_PAY_TO) as { name: string } | null)?.name ?? '—',
amount: parseNum(r.getCellValue(CR_AMOUNT)),
checkNum: checkN ? String(checkN) : '—',
approved: !!r.getCellValue(CR_APPROVED),
hasReceipt: Array.isArray(att) && att.length > 0,
job: flattenNames(r.getCellValue(CR_JOB))[0] ?? 'Unassigned',
date: (r.getCellValue(CR_DATE) as string | null) ?? null,
drawLabel: (r.getCellValue(CR_DRAW_NUM) as { name: string } | null)?.name ?? '',
};
});
}, [crRecords]);
const lineById = useMemo(() => new Map(lines.map(l => [l.id, l])), [lines]);

// Normalise draws
const draws: DrawRow[] = useMemo(() => {
if (!drawRecords) return [];
return drawRecords.map(r => {
const links = r.getCellValue(D_CR) as { id: string }[] | null;
const numStr = String(r.getCellValue(D_NUM) ?? '');
return {
id: r.id,
job: flattenNames(r.getCellValue(D_JOB)).join(', ') || 'No job',
num: numStr,
numSort: parseInt(numStr, 10) || 0,
date: (r.getCellValue(D_DATE) as string | null) ?? null,
status: (r.getCellValue(D_STATUS) as { name: string } | null)?.name ?? '',
approval: (r.getCellValue(D_APPROVAL) as { name: string } | null)?.name ?? '',
total: parseNum(r.getCellValue(D_TOTAL)),
funded: parseNum(r.getCellValue(D_FUNDED)),
variance: parseNum(r.getCellValue(D_VARIANCE)),
missReceipts: parseNum(r.getCellValue(D_MISS_REC)),
missLiens: parseNum(r.getCellValue(D_MISS_LN)),
submitDate: (r.getCellValue(D_SUBMIT) as string | null) ?? null,
fundedDate: (r.getCellValue(D_FUNDED_D) as string | null) ?? null,
notes: String(r.getCellValue(D_NOTES) ?? ''),
bank: collectAttachments(r.getCellValue(D_BANK)),
crFiles: collectAttachments(r.getCellValue(D_CR_ATT)),
backup: collectAttachments(r.getCellValue(D_BACKUP)),
lineIds: Array.isArray(links) ? links.map(l => l.id) : [],
};
});
}, [drawRecords]);

// Draws inside the date window (status filter applied separately so the stage cards stay stable)
const windowed = useMemo(() => {
return draws.filter(d => {
if (windowDays <= 0) return true;
const age = daysSince(d.date);
return age == null ? true : age <= windowDays;
});
}, [draws, windowDays]);

const jobOptions = useMemo(() => Array.from(new Set(windowed.map(d => d.job))).sort((a, b) => a.localeCompare(b)), [windowed]);
useEffect(() => { if (jobFilter && !jobOptions.includes(jobFilter)) setJobFilter(''); }, [jobOptions, jobFilter]);

const scoped = useMemo(() => windowed.filter(d => !jobFilter || d.job === jobFilter), [windowed, jobFilter]);

const stageStats = useMemo(() => {
const m: Record<string, { count: number; total: number }> = {};
for (const s of [...STAGES, 'Closed']) m[s] = { count: 0, total: 0 };
for (const d of scoped) if (m[d.status]) { m[d.status].count += 1; m[d.status].total += d.total; }
return m;
}, [scoped]);

const visible = useMemo(() => {
const rows = scoped.filter(d => statusOn[d.status] && (!issuesOnly || d.missReceipts > 0 || d.missLiens > 0));
const dir = sortDir === 'asc' ? 1 : -1;
const stageIdx = (s: string) => { const i = (STAGES as readonly string[]).indexOf(s); return i < 0 ? 99 : i; };
return rows.slice().sort((a, b) => {
let c = 0;
switch (sortKey) {
case 'job': c = a.job.localeCompare(b.job) || a.numSort - b.numSort; break;
case 'num': c = a.numSort - b.numSort; break;
case 'date': c = (parseDate(a.date)?.getTime() ?? 0) - (parseDate(b.date)?.getTime() ?? 0); break;
case 'status': c = stageIdx(a.status) - stageIdx(b.status); break;
case 'total': c = a.total - b.total; break;
case 'funded': c = a.funded - b.funded; break;
case 'variance': c = a.variance - b.variance; break;
case 'issues': c = (a.missReceipts + a.missLiens) - (b.missReceipts + b.missLiens); break;
}
return c * dir;
});
}, [scoped, statusOn, issuesOnly, sortKey, sortDir]);

const visibleTotal = visible.reduce((s, d) => s + d.total, 0);

// KPIs
const inProcessTotal = stageStats['In Process'].total;
const needsApprovalTotal = stageStats['Ready for Review'].total;
const submittedTotal = stageStats['Submitted'].total;
const fundedTotal = stageStats['Funded'].total;
const activeDraws = scoped.filter(d => (STAGES as readonly string[]).includes(d.status));
const drawsMissingReceipts = activeDraws.filter(d => d.missReceipts > 0);
const receiptLineCount = activeDraws.reduce((s, d) => s + d.missReceipts, 0);
const drawsMissingLiens = activeDraws.filter(d => d.missLiens > 0);
const lienLineCount = activeDraws.reduce((s, d) => s + d.missLiens, 0);
const fundedDraws = scoped.filter(d => d.status === 'Funded');
const fundingDiscrepancy = fundedDraws.reduce((s, d) => s + d.variance, 0);
const discrepancyDraws = fundedDraws.filter(d => Math.abs(d.variance) >= 0.01).length;
const awaitingFunding = scoped.filter(d => d.status === 'Submitted').reduce((s, d) => s + d.total, 0);

// Not drawn
const notDrawn = useMemo(() => lines.filter(l => l.drawLabel === NOT_DRAWN), [lines]);
const notDrawnByJob = useMemo(() => {
const m = new Map<string, { job: string; total: number; items: LineRow[]; noReceipt: number }>();
for (const l of notDrawn) {
const g = m.get(l.job) ?? { job: l.job, total: 0, items: [], noReceipt: 0 };
g.total += l.amount; g.items.push(l); if (!l.hasReceipt) g.noReceipt += 1;
m.set(l.job, g);
}
return Array.from(m.values()).sort((a, b) => b.total - a.total);
}, [notDrawn]);
const notDrawnTotal = notDrawn.reduce((s, l) => s + l.amount, 0);
const notDrawnMax = notDrawnByJob[0]?.total ?? 0;

// Pipeline by job
const byJob = useMemo(() => {
const m = new Map<string, Record<string, number>>();
for (const d of scoped) {
if (!(STAGES as readonly string[]).includes(d.status)) continue;
const g = m.get(d.job) ?? {};
g[d.status] = (g[d.status] ?? 0) + d.total;
m.set(d.job, g);
}
return Array.from(m.entries())
.map(([job, g]) => ({ job, g, total: STAGES.reduce((s, k) => s + (g[k] ?? 0), 0) }))
.sort((a, b) => b.total - a.total);
}, [scoped]);
const byJobMax = byJob[0]?.total ?? 0;

const setSort = (k: SortKey) => {
if (k === sortKey) setSortDir(d => (d === 'asc' ? 'desc' : 'asc'));
else { setSortKey(k); setSortDir(k === 'job' || k === 'status' ? 'asc' : 'desc'); }
};
const toggleStatus = (s: string) => setStatusOn(prev => ({ ...prev, [s]: !prev[s] }));
const loading = !drawRecords || !crRecords;

const selectStyle: React.CSSProperties = {
padding: '7px 12px', fontSize: 14, fontFamily: BODY_FONT, border: `1.5px solid ${RULE_STRONG}`, borderRadius: 8, background: '#fff', color: INK,
};

const sortHead = (k: SortKey, label: string, align: 'left' | 'right' = 'left') => (
<th
key={k}
onClick={() => setSort(k)}
style={{ ...TH, textAlign: align, cursor: 'pointer', userSelect: 'none', color: sortKey === k ? INK : MUTED }}
>
{label}{sortKey === k ? (sortDir === 'asc' ? ' ▲' : ' ▼') : ''}
</th>
);

return (
<div style={{ background: '#fff', minHeight: '100%', fontFamily: BODY_FONT, color: INK, display: 'flex', flexDirection: 'column' }}>

{/* HERO */}
<div style={{ padding: isMobile ? '16px 12px 0' : `36px ${PAGE_X}px 0` }}>
<div style={{ display: 'flex', alignItems: 'center', gap: isMobile ? 14 : 28, flexWrap: 'wrap', paddingBottom: isMobile ? 16 : 26 }}>
<LuxMark size={isMobile ? 52 : 76} />
<div style={{ flex: isMobile ? '1 1 0' : '1 1 320px', minWidth: 0 }}>
<div style={{ ...EYEBROW, fontSize: isMobile ? 11 : 14, letterSpacing: isMobile ? '0.14em' : '0.24em', marginBottom: 6 }}>Draw Overview{BRAND_NAME ? ` · ${BRAND_NAME}` : ''}</div>
<div style={{ fontFamily: HEAD_FONT, fontWeight: 600, fontSize: isMobile ? 26 : 40, lineHeight: 1.1, letterSpacing: '-0.02em', overflowWrap: 'anywhere' }}>
{jobFilter || 'All Projects'}
</div>
</div>
<div style={{ display: 'flex', gap: isMobile ? 20 : 32, alignItems: 'center', flexWrap: 'wrap', width: isMobile ? '100%' : undefined }}>
<div>
<div style={{ ...EYEBROW, marginBottom: 8 }}>Open Draws</div>
<div style={{ fontFamily: HEAD_FONT, fontWeight: 500, fontSize: 22 }}>{activeDraws.filter(d => d.status === 'In Process' || d.status === 'Ready for Review').length}</div>
</div>
<div>
<div style={{ ...EYEBROW, marginBottom: 8 }}>Open Value</div>
<div style={{ fontFamily: HEAD_FONT, fontWeight: 500, fontSize: 22 }}>{fmt(inProcessTotal + needsApprovalTotal)}</div>
</div>
</div>
</div>
<div style={{ height: 4, background: INK }} />
</div>

{/* FILTER BAR */}
<div style={{ padding: isMobile ? '12px 12px' : `16px ${PAGE_X}px`, background: PANEL, borderBottom: `1px solid ${RULE}`, display: 'flex', gap: isMobile ? 12 : 22, flexWrap: 'wrap', alignItems: 'center' }}>
<div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
<span style={EYEBROW}>Draw date</span>
{[{ d: 30, l: 'Last 30 days' }, { d: 90, l: 'Last 90 days' }, { d: 365, l: 'Last year' }, { d: 0, l: 'All time' }].map(o => (
<Pill key={o.d} active={windowDays === o.d} onClick={() => setWindowDays(o.d)}>{o.l}</Pill>
))}
</div>
<div style={{ display: 'flex', alignItems: 'center', gap: 10, width: isMobile ? '100%' : undefined }}>
<span style={EYEBROW}>Project</span>
<select value={jobFilter} onChange={e => setJobFilter(e.target.value)} style={{ ...selectStyle, ...(isMobile ? { flex: 1, minWidth: 0 } : {}) }}>
<option value="">All projects</option>
{jobOptions.map(j => <option key={j} value={j}>{j}</option>)}
</select>
</div>
</div>

<div style={{ flex: 1 }}>
{loading ? (
<div style={{ padding: isMobile ? '40px 12px' : `60px ${PAGE_X}px`, color: MUTED, fontSize: 17 }}>Loading draws…</div>
) : (
<div style={{ padding: isMobile ? '16px 12px 16px' : `32px ${PAGE_X}px 24px` }}>

{/* STAGE CARDS (click to filter the table) */}
<div style={{ display: 'flex', gap: isMobile ? 10 : 14, flexWrap: 'wrap', marginBottom: 14 }}>
{STAGES.map(s => {
const on = statusOn[s];
const st = stageStats[s];
return (
<button
key={s}
type="button"
onClick={() => toggleStatus(s)}
title={on ? 'Click to hide these draws from the table' : 'Click to show these draws in the table'}
style={{
flex: isMobile ? '1 1 130px' : '1 1 190px', minWidth: isMobile ? 0 : 170, textAlign: 'left', cursor: 'pointer', fontFamily: BODY_FONT,
background: on ? PANEL : '#fff', color: INK, padding: isMobile ? '12px 12px 14px' : '16px 18px 18px',
border: `1.5px solid ${on ? INK : RULE}`, borderTop: `5px solid ${STAGE_COLOR[s]}`, opacity: on ? 1 : 0.55,
}}
>
<div style={{ ...EYEBROW, fontSize: 11, marginBottom: 10, color: INK }}>{STAGE_LABEL[s]}</div>
<div style={{ fontFamily: HEAD_FONT, fontWeight: 500, fontSize: 28, lineHeight: 1.1 }}>{fmt(st.total)}</div>
<div style={{ fontSize: 13, color: MUTED, marginTop: 6 }}>{st.count} draw{st.count !== 1 ? 's' : ''}</div>
</button>
);
})}
</div>

{/* ALERT KPIs */}
<div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', marginBottom: 44 }}>
<KpiCard
label="Missing Receipts"
value={String(Math.round(receiptLineCount))}
tone={receiptLineCount > 0 ? 'warn' : 'good'}
note={`${drawsMissingReceipts.length} draw${drawsMissingReceipts.length !== 1 ? 's' : ''} affected`}
/>
<KpiCard
label="Missing Lien Releases"
value={String(Math.round(lienLineCount))}
tone={lienLineCount > 0 ? 'warn' : 'good'}
note={`${drawsMissingLiens.length} draw${drawsMissingLiens.length !== 1 ? 's' : ''} affected`}
/>
<KpiCard
label="Awaiting Funding"
value={fmt(awaitingFunding)}
tone="primary"
note={`${stageStats['Submitted'].count} submitted to the bank`}
/>
<KpiCard
label="Funding Discrepancy"
value={fmt(fundingDiscrepancy)}
tone={discrepancyDraws > 0 ? 'warn' : 'default'}
note={`${discrepancyDraws} funded draw${discrepancyDraws !== 1 ? 's' : ''} off by more than $0.01`}
/>
<KpiCard
label="Not Drawn Yet"
value={fmt(notDrawnTotal)}
note={`${notDrawn.length} check register line${notDrawn.length !== 1 ? 's' : ''}`}
/>
</div>

{/* DRAW TABLE */}
<SectionCard
title="Draws"
sub={`${visible.length} shown · ${fmt(visibleTotal)}`}
actions={
<>
<label style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: 14, cursor: 'pointer' }}>
<input type="checkbox" checked={statusOn['Closed']} onChange={() => toggleStatus('Closed')} style={{ width: 16, height: 16, accentColor: INK }} />
Include closed ({stageStats['Closed'].count})
</label>
<label style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: 14, cursor: 'pointer' }}>
<input type="checkbox" checked={issuesOnly} onChange={() => setIssuesOnly(v => !v)} style={{ width: 16, height: 16, accentColor: ATTN }} />
Only draws with missing items
</label>
</>
}
>
{visible.length === 0 ? (
<div style={{ padding: '24px 0', color: MUTED, fontSize: 15 }}>No draws match these filters.</div>
) : (
<div style={{ overflowX: 'auto', margin: isMobile ? 0 : '0 -12px' }}>
<table data-mobile-cards style={{ width: '100%', borderCollapse: 'collapse' }}>
<thead>
<tr>
<th style={{ ...TH, width: 28 }} />
{sortHead('job', 'Project')}
{sortHead('num', 'Draw')}
{sortHead('date', 'Draw Date')}
{sortHead('status', 'Status')}
<th style={TH}>Approval</th>
{sortHead('total', 'Draw Total', 'right')}
{sortHead('funded', 'Funded', 'right')}
{sortHead('variance', 'Variance', 'right')}
{sortHead('issues', 'Missing')}
</tr>
</thead>
<tbody>
{visible.map(d => {
const open = openDrawId === d.id;
const drawLines = d.lineIds.map(id => lineById.get(id)).filter((x): x is LineRow => !!x);
const lineTotal = drawLines.reduce((s, l) => s + l.amount, 0);
const approvedCt = drawLines.filter(l => l.approved).length;
const hasFunded = d.funded > 0;
const age = daysSince(d.submitDate);
return (
<React.Fragment key={d.id}>
<tr onClick={() => setOpenDrawId(open ? '' : d.id)} style={{ cursor: 'pointer', background: open ? PANEL : undefined }}>
<td style={{ ...TD, color: MUTED, textAlign: 'center' }}>{open ? '▾' : '▸'}</td>
<td style={{ ...TD, fontWeight: 600 }}>
<span style={{ display: 'inline-block', width: 8, height: 8, background: STAGE_COLOR[d.status] ?? RULE_STRONG, marginRight: 10 }} />
{d.job}
</td>
<td style={{ ...TD, fontFamily: HEAD_FONT, fontWeight: 500 }}>#{d.num}</td>
<td style={{ ...TD, color: MUTED, whiteSpace: 'nowrap' }}>{fmtDate(d.date)}</td>
<td style={TD}><Chip variant={d.status === 'Ready for Review' ? 'open' : d.status === 'Funded' ? 'solid' : 'outline'} color={d.status === 'Funded' ? GOOD : undefined}>{STAGE_LABEL[d.status] ?? d.status}</Chip></td>
<td style={{ ...TD, color: MUTED }}>{d.approval ? (APPROVAL_LABEL[d.approval] ?? d.approval) : '—'}</td>
<td style={{ ...TD, textAlign: 'right', fontWeight: 700, fontVariantNumeric: 'tabular-nums' }}>{fmtCents(d.total)}</td>
<td style={{ ...TD, textAlign: 'right', fontVariantNumeric: 'tabular-nums', color: hasFunded ? INK : MUTED }}>{hasFunded ? fmtCents(d.funded) : '—'}</td>
<td style={{ ...TD, textAlign: 'right', fontVariantNumeric: 'tabular-nums', color: hasFunded && Math.abs(d.variance) >= 0.01 ? ATTN : MUTED, fontWeight: hasFunded && Math.abs(d.variance) >= 0.01 ? 700 : 400 }}>
{hasFunded ? fmtCents(d.variance) : '—'}
</td>
<td style={{ ...TD, whiteSpace: 'nowrap' }}>
{d.missReceipts === 0 && d.missLiens === 0 ? (
<span style={{ color: GOOD, fontWeight: 600 }}>Complete</span>
) : (
<span style={{ color: ATTN, fontWeight: 600 }}>
{d.missReceipts > 0 ? `${Math.round(d.missReceipts)} receipt${d.missReceipts !== 1 ? 's' : ''}` : ''}
{d.missReceipts > 0 && d.missLiens > 0 ? ' · ' : ''}
{d.missLiens > 0 ? `${Math.round(d.missLiens)} lien${d.missLiens !== 1 ? 's' : ''}` : ''}
</span>
)}
</td>
</tr>
{open && (
<tr>
<td colSpan={10} style={{ padding: 0, borderBottom: `3px solid ${INK}` }}>
<div style={{ background: PANEL, borderLeft: `6px solid ${ORANGE}`, padding: isMobile ? '14px 12px' : '22px 26px' }}>
<div style={{ display: 'flex', gap: isMobile ? 18 : 36, flexWrap: 'wrap', marginBottom: 22 }}>
{[
['Draw Date', fmtDate(d.date)],
['Submitted', d.submitDate ? `${fmtDate(d.submitDate)}${age != null && d.status === 'Submitted' ? ` · ${age}d ago` : ''}` : '—'],
['Funded Date', fmtDate(d.fundedDate)],
['Lines', `${drawLines.length} · ${fmtCents(lineTotal)}`],
['Lines Approved', `${approvedCt}/${drawLines.length}`],
].map(([k, v]) => (
<div key={k}>
<div style={{ ...EYEBROW, fontSize: 11, marginBottom: 6 }}>{k}</div>
<div style={{ fontFamily: HEAD_FONT, fontWeight: 500, fontSize: 18 }}>{v}</div>
</div>
))}
</div>

{d.notes && (
<div style={{ marginBottom: 22 }}>
<div style={{ ...EYEBROW, fontSize: 11, color: INK, fontWeight: 700, marginBottom: 6 }}>Accounting Notes</div>
<div style={{ fontSize: 15, lineHeight: 1.5, whiteSpace: 'pre-wrap' }}>{d.notes}</div>
</div>
)}

<div style={{ ...EYEBROW, fontSize: 11, color: INK, fontWeight: 700, marginBottom: 6 }}>Check register lines</div>
{drawLines.length === 0 ? (
<div style={{ fontSize: 14, color: MUTED, marginBottom: 18 }}>No check register items linked to this draw</div>
) : (
<div style={{ overflowX: 'auto', marginBottom: 22, background: '#fff' }}>
<table data-mobile-cards style={{ width: '100%', borderCollapse: 'collapse' }}>
<thead>
<tr>
{['Subcontractor', 'Budget Line Item', 'Invoice #', 'Payment To', 'Check #', 'Receipt', 'Approved', 'Amount'].map(h => (
<th key={h} style={{ ...TH, textAlign: h === 'Amount' ? 'right' : 'left' }}>{h}</th>
))}
</tr>
</thead>
<tbody>
{drawLines.map(l => (
<tr key={l.id}>
<td style={{ ...TD, fontWeight: 600 }}>{l.sub}</td>
<td style={{ ...TD, maxWidth: 240, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }} title={l.budget}>{l.budget}</td>
<td style={{ ...TD, color: MUTED }}>{l.invoice}</td>
<td style={{ ...TD, color: MUTED }}>{l.payTo}</td>
<td style={{ ...TD, color: MUTED }}>{l.checkNum}</td>
<td style={{ ...TD, color: l.hasReceipt ? GOOD : ATTN, fontWeight: 600 }}>{l.hasReceipt ? 'Attached' : 'Missing'}</td>
<td style={{ ...TD, color: l.approved ? GOOD : MUTED, fontWeight: 600 }}>{l.approved ? 'Yes' : 'No'}</td>
<td style={{ ...TD, textAlign: 'right', fontWeight: 700, fontVariantNumeric: 'tabular-nums' }}>{fmtCents(l.amount)}</td>
</tr>
))}
</tbody>
</table>
</div>
)}

<div style={{ display: 'flex', gap: isMobile ? 20 : 48, flexWrap: 'wrap' }}>
<FileLinks label="Bank draw sheet" files={d.bank} />
<FileLinks label="Check register file" files={d.crFiles} />
<FileLinks label="Backup (receipts & invoices)" files={d.backup} />
</div>
</div>
</td>
</tr>
)}
</React.Fragment>
);
})}
</tbody>
<tfoot>
<tr>
<td colSpan={6} style={{ padding: '16px 12px', borderTop: `3px solid ${INK}`, fontWeight: 700, fontSize: 13, letterSpacing: '0.2em', textTransform: 'uppercase' }}>Total</td>
<td style={{ padding: '16px 12px', borderTop: `3px solid ${INK}`, textAlign: 'right', fontWeight: 700, fontSize: 18, fontVariantNumeric: 'tabular-nums' }}>{fmtCents(visibleTotal)}</td>
<td style={{ padding: '16px 12px', borderTop: `3px solid ${INK}`, textAlign: 'right', fontWeight: 700, fontSize: 18, fontVariantNumeric: 'tabular-nums' }}>{fmtCents(visible.reduce((s, d) => s + d.funded, 0))}</td>
<td colSpan={2} style={{ borderTop: `3px solid ${INK}` }} />
</tr>
</tfoot>
</table>
</div>
)}
</SectionCard>

{/* PIPELINE BY JOB */}
<SectionCard title="Draw Pipeline by Project" sub={`${byJob.length} project${byJob.length !== 1 ? 's' : ''} with active draws`}>
<div style={{ display: 'flex', gap: 18, flexWrap: 'wrap', padding: '14px 0 6px' }}>
{STAGES.map(s => (
<span key={s} style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: 13, color: MUTED }}>
<span style={{ width: 10, height: 10, background: STAGE_COLOR[s], display: 'inline-block' }} />{STAGE_LABEL[s]}
</span>
))}
</div>
{byJob.length === 0 ? (
<div style={{ padding: '16px 0', color: MUTED, fontSize: 15 }}>No active draws in this window.</div>
) : byJob.map(j => (
<div key={j.job} style={{ display: 'grid', gridTemplateColumns: 'minmax(160px, 260px) 1fr 120px', gap: 18, alignItems: 'center', padding: '10px 0', borderBottom: `1px solid ${RULE}` }}>
<div style={{ fontSize: 15, fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={j.job}>{j.job}</div>
<StackBar max={byJobMax} parts={STAGES.map(s => ({ label: STAGE_LABEL[s], value: j.g[s] ?? 0, color: STAGE_COLOR[s] }))} />
<div style={{ textAlign: 'right', fontWeight: 700, fontVariantNumeric: 'tabular-nums' }}>{fmt(j.total)}</div>
</div>
))}
</SectionCard>

{/* NOT DRAWN */}
<SectionCard
title="Not Drawn Invoices"
sub={`${notDrawn.length} lines · ${fmt(notDrawnTotal)} across ${notDrawnByJob.length} project${notDrawnByJob.length !== 1 ? 's' : ''}`}
>
{notDrawnByJob.length === 0 ? (
<div style={{ padding: '16px 0', color: MUTED, fontSize: 15 }}>Everything in the check register has been drawn.</div>
) : notDrawnByJob.map(g => {
const open = openJob === g.job;
return (
<div key={g.job} style={{ borderBottom: `1px solid ${RULE}` }}>
<div
onClick={() => setOpenJob(open ? '' : g.job)}
style={{ display: 'grid', gridTemplateColumns: '20px minmax(160px, 260px) 1fr 160px 120px', gap: 18, alignItems: 'center', padding: '10px 0', cursor: 'pointer' }}
>
<span style={{ color: MUTED }}>{open ? '▾' : '▸'}</span>
<div style={{ fontSize: 15, fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={g.job}>{g.job}</div>
<StackBar max={notDrawnMax} parts={[{ label: 'Not drawn', value: g.total, color: ORANGE }]} />
<div style={{ fontSize: 13, color: g.noReceipt > 0 ? ATTN : MUTED, fontWeight: g.noReceipt > 0 ? 600 : 400 }}>
{g.items.length} line{g.items.length !== 1 ? 's' : ''}{g.noReceipt > 0 ? ` · ${g.noReceipt} no receipt` : ''}
</div>
<div style={{ textAlign: 'right', fontWeight: 700, fontVariantNumeric: 'tabular-nums' }}>{fmt(g.total)}</div>
</div>
{open && (
<div style={{ background: PANEL, borderLeft: `6px solid ${ORANGE}`, padding: '8px 20px 16px', marginBottom: 12, overflowX: 'auto' }}>
<table data-mobile-cards style={{ width: '100%', borderCollapse: 'collapse' }}>
<thead>
<tr>
{['Date', 'Subcontractor', 'Budget Line Item', 'Invoice #', 'Receipt', 'Amount'].map(h => (
<th key={h} style={{ ...TH, textAlign: h === 'Amount' ? 'right' : 'left' }}>{h}</th>
))}
</tr>
</thead>
<tbody>
{g.items.slice().sort((a, b) => (parseDate(b.date)?.getTime() ?? 0) - (parseDate(a.date)?.getTime() ?? 0)).map(l => (
<tr key={l.id}>
<td style={{ ...TD, color: MUTED, whiteSpace: 'nowrap' }}>{fmtShort(l.date)}</td>
<td style={{ ...TD, fontWeight: 600 }}>{l.sub}</td>
<td style={{ ...TD, maxWidth: 260, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }} title={l.budget}>{l.budget}</td>
<td style={{ ...TD, color: MUTED }}>{l.invoice}</td>
<td style={{ ...TD, color: l.hasReceipt ? GOOD : ATTN, fontWeight: 600 }}>{l.hasReceipt ? 'Attached' : 'Missing'}</td>
<td style={{ ...TD, textAlign: 'right', fontWeight: 700, fontVariantNumeric: 'tabular-nums' }}>{fmtCents(l.amount)}</td>
</tr>
))}
</tbody>
</table>
</div>
)}
</div>
);
})}
</SectionCard>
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

initializeBlock({ interface: () => <DrawOverview /> });
