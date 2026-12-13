import React, {useEffect, useMemo, useState, useCallback} from 'react';
import {
initializeBlock,
useBase,
useRecords,
useCustomProperties,
useColorScheme,
expandRecord,
} from '@airtable/blocks/interface/ui';
import {FieldType} from '@airtable/blocks/interface/models';
import type {Base, Field} from '@airtable/blocks/interface/models';

/* ---------- Cornerstake branding (converted 12/12/26 from Lux Builders' page) ---------- */

const FONT_HREF =
'https://fonts.googleapis.com/css2?family=Inter+Tight:wght@400;500;600;700&display=swap';

const CSS = `
.cs{--orange:#0E9F8E;--ink:#14171A;--rust:#B45309;--charcoal:#3A3F45;--gray:#5B6168;--muted:#8B9096;--panel:#F6F6F3;--rule:#DCDDD8;--hair:#E9EAE6;--paper:#FFFFFF;
font-family:'Inter Tight',Inter,'Segoe UI',system-ui,sans-serif;color:var(--ink);background:var(--paper);min-height:100vh;box-sizing:border-box;font-size:14px;line-height:1.45}
.cs.dark{--ink:#EDEBE6;--rust:#E39A5B;--charcoal:#C9C6BF;--gray:#A8A6A0;--muted:#77756F;--panel:#232220;--rule:#3A3936;--hair:#2C2B29;--paper:#14171A}
.cs *{box-sizing:border-box}
.cs .wrap{max-width:1180px;margin:0 auto;padding:20px 24px 0}
.cs .jost{font-family:'Inter Tight',Inter,'Segoe UI',system-ui,sans-serif;font-weight:600;letter-spacing:-0.01em}
.cs .eyebrow{font-weight:600;font-size:11px;letter-spacing:.25em;text-transform:uppercase;color:var(--gray)}
.cs .hdr{display:flex;align-items:center;gap:16px;border-bottom:4px solid var(--ink);padding-bottom:14px;flex-wrap:wrap}
.cs .title{font-size:32px;line-height:1.1}
.cs .hdr-right{margin-left:auto;display:flex;gap:28px;align-items:flex-end}
.cs .pill{display:inline-block;background:var(--orange);color:#14171A;font-weight:700;font-size:12px;padding:4px 13px;border-radius:999px;white-space:nowrap}
.cs .tag{display:inline-block;border:1px solid var(--ink);color:var(--ink);font-weight:600;font-size:11px;padding:1px 9px;border-radius:999px;white-space:nowrap}
.cs .tag.flag{border-color:var(--rust);color:var(--rust);text-transform:uppercase;letter-spacing:.08em}
.cs .layout{display:grid;grid-template-columns:1fr;gap:32px;margin-top:22px}
.cs .rail{border-right:1px solid var(--hair);padding-right:20px;max-height:calc(100vh - 150px);overflow:auto;position:sticky;top:12px;align-self:start}
.cs .marker{display:flex;align-items:center;gap:8px;font-weight:700;font-size:11px;letter-spacing:.25em;text-transform:uppercase;color:var(--ink);margin-bottom:10px}
.cs .marker i{width:9px;height:9px;background:var(--orange);display:inline-block}
.cs .jobbtn{display:block;width:100%;text-align:left;background:none;border:0;border-bottom:1px solid var(--hair);padding:9px 8px 9px 10px;cursor:pointer;color:var(--ink);font:inherit;border-left:3px solid transparent}
.cs .jobbtn:hover{background:var(--panel)}
.cs .jobbtn.on{background:var(--panel);border-left-color:var(--orange)}
.cs .jobbtn .nm{font-weight:600;font-size:14px;display:block}
.cs .jobbtn .meta{font-size:12px;color:var(--gray)}
.cs .search{width:100%;border:0;border-bottom:1px solid var(--rule);background:transparent;color:var(--ink);font:inherit;padding:7px 2px;outline:none}
.cs .search:focus{border-bottom-color:var(--orange)}
.cs .picker{display:flex;flex-wrap:wrap;gap:8px 10px;align-items:center;padding:6px 0 10px}
.cs .pbtn{font:inherit;font-size:14px;font-weight:600;min-height:44px;padding:0 16px;border:1px solid var(--ink);background:transparent;color:var(--ink);border-radius:999px;cursor:pointer}
.cs .pbtn.on{background:var(--orange);border-color:var(--orange);color:#14171A}
.cs .pbtn:disabled{opacity:.4;cursor:default}
.cs .jobselect{flex:1 1 240px;min-height:44px;font-size:16px;font:inherit;padding:9px 8px;border:1px solid var(--rule);background:var(--paper);color:var(--ink);border-radius:0}
.cs .kf{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:18px;padding:4px 0 18px;border-bottom:1px solid var(--rule)}
.cs .kf .dot{width:22px;height:22px;border-radius:50%;margin-bottom:8px}
.cs .kf .val{font-weight:600;font-size:20px;font-variant-numeric:tabular-nums}
.cs .controls{display:flex;flex-wrap:wrap;gap:10px 22px;align-items:flex-end;padding:14px 0;border-bottom:1px solid var(--hair)}
.cs .seg{display:flex;gap:4px;flex-wrap:wrap}
.cs .seg button{font:inherit;font-size:12px;font-weight:600;border:1px solid var(--rule);background:transparent;color:var(--gray);padding:4px 11px;border-radius:999px;cursor:pointer}
.cs .seg button.on{border-color:var(--ink);color:var(--ink);background:var(--panel)}
.cs .day{display:flex;justify-content:space-between;align-items:baseline;border-bottom:1.5px solid var(--ink);padding:22px 0 6px;gap:12px}
.cs .day .jost{font-size:19px}
.cs .rpt{display:grid;grid-template-columns:92px 1fr;gap:16px;padding:16px 0;border-bottom:1px solid var(--hair)}
.cs .rpt .when{font-variant-numeric:tabular-nums;color:var(--gray);font-size:13px}
.cs .rpt .who{font-weight:600;color:var(--ink);font-size:14px}
.cs .rpt .row1{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-bottom:6px}
.cs .notes{white-space:pre-wrap;word-break:break-word;font-size:14.5px}
.cs .internal{background:var(--panel);padding:9px 12px;margin-top:10px;font-size:13.5px;white-space:pre-wrap;color:var(--charcoal)}
.cs .ai{margin-top:8px;font-size:13px;color:var(--gray)}
.cs .ai summary{cursor:pointer;font-weight:600;letter-spacing:.2em;text-transform:uppercase;font-size:10.5px;list-style:none}
.cs .ai summary::-webkit-details-marker{display:none}
.cs .photos{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px}
.cs .photos button{padding:0;border:0;background:var(--panel);cursor:pointer;width:96px;height:96px;overflow:hidden;position:relative}
.cs .photos img{width:100%;height:100%;object-fit:cover;display:block}
.cs .photos .more{position:absolute;inset:0;background:rgba(20,23,26,.62);color:#fff;font-weight:700;display:grid;place-items:center;font-size:16px}
.cs .file{display:inline-flex;align-items:center;height:96px;padding:0 12px;border:1px solid var(--rule);font-size:12px;color:var(--ink);text-decoration:none;max-width:200px;overflow:hidden;text-overflow:ellipsis}
.cs .link{background:none;border:0;padding:0;color:var(--gray);font:inherit;font-size:12px;font-weight:600;letter-spacing:.15em;text-transform:uppercase;cursor:pointer}
.cs .link:hover{color:var(--ink);text-decoration:underline}
.cs .empty{padding:48px 0;color:var(--gray);text-align:center}
.cs .foot{display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap;font-size:12px;color:var(--gray);padding:28px 0 12px}
.cs .foot b{color:var(--ink);letter-spacing:.3em}
.cs .bar{height:8px;background:var(--orange)}
.cs .lb{position:fixed;inset:0;background:rgba(10,10,10,.92);z-index:50;display:flex;flex-direction:column}
.cs .lb .top{display:flex;justify-content:space-between;align-items:center;color:#EDEBE6;padding:12px 16px;gap:12px}
.cs .lb .stage{flex:1;display:flex;align-items:center;justify-content:center;min-height:0;padding:0 56px 16px;position:relative}
.cs .lb img{max-width:100%;max-height:100%;object-fit:contain}
.cs .lb .nav{position:absolute;top:50%;transform:translateY(-50%);background:none;border:0;color:#fff;font-size:40px;cursor:pointer;padding:12px;line-height:1}
.cs .lb .btn{background:none;border:1px solid #EDEBE6;color:#EDEBE6;font:inherit;font-size:12px;font-weight:600;padding:5px 12px;border-radius:999px;cursor:pointer;text-decoration:none}
@media (max-width:760px){
.cs .wrap{padding:14px 14px 0}
.cs .title{font-size:24px}
.cs .hdr-right{margin-left:0;width:100%;gap:20px}
.cs .layout{grid-template-columns:1fr;gap:12px}
.cs .kf{grid-template-columns:repeat(2,minmax(0,1fr))}
.cs .rpt{grid-template-columns:1fr;gap:4px}
.cs .photos button{width:calc(33.33% - 6px);height:auto;aspect-ratio:1/1}
.cs .lb .stage{padding:0 8px 12px}
}
`;

/* ---------- helpers ---------- */

type Att = {id: string; url: string; filename: string; type?: string; thumbnails?: {small?: {url: string}; large?: {url: string}; full?: {url: string}}};
type Linked = {id: string; name: string};

const PHOTO_LIMIT = 8;
const DAY_PAGE = 20;
const RANGES = [
{key: 'all', label: 'All', days: 0},
{key: '7', label: '7 days', days: 7},
{key: '30', label: '30 days', days: 30},
{key: '90', label: '90 days', days: 90},
];

function dayKey(d: Date): string {
return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
const longDate = (d: Date) => d.toLocaleDateString('en-US', {month: 'long', day: 'numeric', year: 'numeric'});
const weekday = (d: Date) => d.toLocaleDateString('en-US', {weekday: 'long'});
const shortDate = (d: Date) => d.toLocaleDateString('en-US', {month: 'short', day: 'numeric'});
const time = (d: Date) => d.toLocaleTimeString('en-US', {hour: 'numeric', minute: '2-digit'});
const isImage = (a: Att) => (a.type || '').startsWith('image/') || /\.(jpe?g|png|gif|webp|heic)$/i.test(a.filename || '');

function useFonts() {
useEffect(() => {
if (document.getElementById('cs-fonts')) return;
const link = document.createElement('link');
link.id = 'cs-fonts';
link.rel = 'stylesheet';
link.href = FONT_HREF;
document.head.appendChild(link);
}, []);
}

/* ---------- builder settings ---------- */

function getCustomProperties(b: Base) {
const table = b.getTableByIdIfExists(DAILY_LOG_TABLE) || b.tables[0];
const pick = (id: string, name: string) => table.getFieldIfExists(id) || table.getFieldIfExists(name) || undefined;
const of = (...types: FieldType[]) => (f: {config: {type: FieldType}}) => types.includes(f.config.type);
return [
{key: 'jobField', label: 'Job', type: 'field' as const, table, shouldFieldBeAllowed: of(FieldType.MULTIPLE_RECORD_LINKS), defaultValue: pick('fldJpLJUNnes6Aiex', 'Job Name')},
{key: 'dateField', label: 'Report date', type: 'field' as const, table, shouldFieldBeAllowed: of(FieldType.CREATED_TIME, FieldType.DATE, FieldType.DATE_TIME), defaultValue: pick('fldb36Tjah0j4Kk1G', 'Created Date')},
{key: 'notesField', label: 'Notes', type: 'field' as const, table, defaultValue: pick('fldJryHLYo5bajL59', 'Job Notes')},
{key: 'photosField', label: 'Photos', type: 'field' as const, table, shouldFieldBeAllowed: of(FieldType.MULTIPLE_ATTACHMENTS), defaultValue: pick('fldDB2v9yZlWAEmNy', 'Photos/Attachments')},
{key: 'authorField', label: 'Submitted by', type: 'field' as const, table, defaultValue: pick('fldWjRpOSVSnTriZV', 'Created By')},
{key: 'statusField', label: 'Status', type: 'field' as const, table, shouldFieldBeAllowed: of(FieldType.SINGLE_SELECT), defaultValue: pick('fld75fRPGq6KTqSMy', 'Status')},
{key: 'subField', label: 'Subcontractor', type: 'field' as const, table, shouldFieldBeAllowed: of(FieldType.MULTIPLE_RECORD_LINKS), defaultValue: pick('fldHZuCVW6u0F3yIL', 'Subcontractor')},
{key: 'internalField', label: 'Internal notes', type: 'field' as const, table, defaultValue: pick('fldtuwwAZini72hAb', "Internal only notes - Subs won't see")},
{key: 'aiField', label: 'Photo summary', type: 'field' as const, table, defaultValue: pick('fldqeLH6ZsXGm1FK6', 'Notes - AI summary')},
];
}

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
const DAILY_LOG_TABLE = 'tblDF2wZ0F3H6zN4E'; // named, because the page now also reads Settings

function LuxMark({ size = 56 }: { size?: number }): React.ReactElement {
if (BRAND_LOGO) return <img src={BRAND_LOGO} alt={BRAND_NAME || 'Logo'} style={{ height: size, maxWidth: size * 3, objectFit: 'contain', display: 'block', flexShrink: 0 }} />;
return (
<svg width={size} height={size} viewBox="0 0 40 40" aria-label="Cornerstake HQ" style={{ flexShrink: 0 }}>
<rect x="7" y="7" width="26" height="26" fill="none" stroke="#B7BAB3" strokeWidth="1.5" strokeDasharray="3 3" />
<rect x="3" y="3" width="8" height="8" fill="#14171A" /><rect x="29" y="3" width="8" height="8" fill="#14171A" /><rect x="29" y="29" width="8" height="8" fill="#14171A" />
<rect x="3" y="29" width="8" height="8" fill={DEFAULT_ACCENT} />
</svg>
);
}

/* ---------- app ---------- */

function DailyReports(): React.ReactElement {
useFonts();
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
const {colorScheme} = useColorScheme();
const accentVar = {'--orange': ORANGE} as React.CSSProperties;

const {customPropertyValueByKey: P, errorState} = useCustomProperties(getCustomProperties);
const value = {
table: base.getTableByIdIfExists(DAILY_LOG_TABLE) || base.tables[0],
job: (P.jobField as Field | undefined) || null,
date: (P.dateField as Field | undefined) || null,
notes: (P.notesField as Field | undefined) || null,
photos: (P.photosField as Field | undefined) || null,
author: (P.authorField as Field | undefined) || null,
status: (P.statusField as Field | undefined) || null,
subs: (P.subField as Field | undefined) || null,
internal: (P.internalField as Field | undefined) || null,
ai: (P.aiField as Field | undefined) || null,
};
const [params, setParams] = useState<Record<string, string>>({});
const searchParams = params;

const table = value.table;
const records = useRecords(table);
const [textQuery, setTextQuery] = useState('');
const [lightbox, setLightbox] = useState<{photos: Att[]; i: number; recId: string} | null>(null);

const {job, date, notes, photos, author, status, subs, internal, ai} = value;

// Normalize reports
const reports = useMemo(() => {
if (!job || !date) return [];
return records
.map((r) => {
const raw = r.getCellValue(date) as string | null;
const d = raw ? new Date(raw) : null;
const jobs = ((r.getCellValue(job) as Linked[] | null) || []);
const st = status ? (r.getCellValue(status) as {name: string; color?: string} | null) : null;
return {
rec: r,
id: r.id,
date: d,
jobs,
notes: notes ? r.getCellValueAsString(notes).trim() : '',
internal: internal ? r.getCellValueAsString(internal).trim() : '',
ai: ai ? r.getCellValueAsString(ai).trim() : '',
author: author ? r.getCellValueAsString(author).trim() : '',
status: st?.name || '',
subs: subs ? (((r.getCellValue(subs) as Linked[] | null) || []).map((s) => s.name)) : [],
files: photos ? ((r.getCellValue(photos) as Att[] | null) || []) : [],
};
})
.filter((x) => x.date && x.jobs.length);
}, [records, job, date, notes, internal, ai, author, status, subs, photos]);

// Jobs that have reports, newest activity first
const jobs = useMemo(() => {
const m = new Map<string, {id: string; name: string; count: number; last: Date}>();
for (const r of reports) {
for (const j of r.jobs) {
const cur = m.get(j.id);
if (!cur) m.set(j.id, {id: j.id, name: j.name, count: 1, last: r.date!});
else {
cur.count++;
if (r.date! > cur.last) cur.last = r.date!;
}
}
}
return [...m.values()].sort((a, b) => b.last.getTime() - a.last.getTime());
}, [reports]);

const allMode = searchParams.job === 'all';
const selectedId = !allMode && searchParams.job && jobs.some((j) => j.id === searchParams.job) ? searchParams.job : undefined;
const selected = useMemo(() => {
if (allMode) {
if (!jobs.length) return undefined;
const last = jobs.reduce((m, j) => (j.last > m ? j.last : m), jobs[0].last);
return {id: 'all', name: 'All jobs', count: reports.length, last};
}
return jobs.find((j) => j.id === selectedId);
}, [allMode, jobs, reports, selectedId]);
const [dayLimit, setDayLimit] = useState(DAY_PAGE);
useEffect(() => setDayLimit(DAY_PAGE), [searchParams.job, searchParams.range, searchParams.status, textQuery]);
const range = RANGES.find((r) => r.key === searchParams.range) || RANGES[0];
const statusFilter = searchParams.status || '';

const setParam = useCallback((k: string, v: string) => {
setParams((prev) => {
const next = {...prev, [k]: v};
if (!v) delete next[k];
return next;
});
}, []);

const jobReports = useMemo(() => {
if (allMode) return reports;
if (!selectedId) return [];
return reports.filter((r) => r.jobs.some((j) => j.id === selectedId));
}, [reports, selectedId, allMode]);
const statuses = useMemo(() => [...new Set(jobReports.map((r) => r.status).filter(Boolean))].sort(), [jobReports]);

const shown = useMemo(() => {
const cutoff = range.days ? Date.now() - range.days * 86400000 : 0;
const q = textQuery.trim().toLowerCase();
return jobReports
.filter((r) => r.date!.getTime() >= cutoff)
.filter((r) => !statusFilter || r.status === statusFilter)
.filter((r) => !q || [r.notes, r.internal, r.author, r.subs.join(' '), r.status].join(' ').toLowerCase().includes(q))
.sort((a, b) => b.date!.getTime() - a.date!.getTime());
}, [jobReports, range, statusFilter, textQuery]);

const groups = useMemo(() => {
const out: {key: string; d: Date; items: typeof shown}[] = [];
for (const r of shown) {
const k = dayKey(r.date!);
const last = out[out.length - 1];
if (last && last.key === k) last.items.push(r);
else out.push({key: k, d: r.date!, items: [r]});
}
return out;
}, [shown]);

const photoCount = jobReports.reduce((n, r) => n + r.files.filter(isImage).length, 0);
const daysSince = selected ? Math.floor((Date.now() - selected.last.getTime()) / 86400000) : 0;
const canExpand = table.hasPermissionToExpandRecords();
const today = longDate(new Date());

// Lightbox keys
useEffect(() => {
if (!lightbox) return;
const onKey = (e: KeyboardEvent) => {
if (e.key === 'Escape') setLightbox(null);
if (e.key === 'ArrowRight') setLightbox((l) => (l ? {...l, i: (l.i + 1) % l.photos.length} : l));
if (e.key === 'ArrowLeft') setLightbox((l) => (l ? {...l, i: (l.i - 1 + l.photos.length) % l.photos.length} : l));
};
window.addEventListener('keydown', onKey);
return () => window.removeEventListener('keydown', onKey);
}, [lightbox]);

const cls = `cs${colorScheme === 'dark' ? ' dark' : ''}`;

if (errorState) {
return <div className={cls} style={accentVar}><style>{CSS}</style><div className="wrap"><p>Couldn't set up this page: {errorState.error.message}</p></div></div>;
}
if (!job || !date) {
return (
<div className={cls} style={accentVar}><style>{CSS}</style><div className="wrap">
<p>Pick the <b>Job</b> and <b>Report date</b> fields in the properties panel to show daily reports.</p>
</div></div>
);
}

return (
<div className={cls} style={accentVar}>
<style>{CSS}</style>
<div className="wrap">
{/* Header */}
<header className="hdr">
<LuxMark size={56} />
<div style={{minWidth: 0}}>
<div className="eyebrow">Daily reports{BRAND_NAME ? ` · ${BRAND_NAME}` : ''}</div>
<div className="jost title">{selected ? selected.name : jobs.length ? 'Choose a job' : 'No reports yet'}</div>
</div>
<div className="hdr-right">
<div>
<div className="eyebrow">Last report</div>
<div className="jost" style={{fontSize: 18}}>{selected ? longDate(selected.last) : '-'}</div>
</div>
<div>
<div className="eyebrow">Reports</div>
<span className="pill">{selected ? `${selected.count} on file` : `${reports.length} total`}</span>
</div>
</div>
</header>

<div className="layout">
<main style={{minWidth: 0}}>
<div className="picker">
<label htmlFor="job-pick" className="eyebrow">Job</label>
<select id="job-pick" className="jobselect" value={allMode ? 'all' : selectedId || ''} onChange={(e) => setParam('job', e.target.value)}>
<option value="">Select a job ({jobs.length})</option>
{jobs.map((j) => <option key={j.id} value={j.id}>{j.name} ({j.count})</option>)}
</select>
<button className={`pbtn${allMode ? ' on' : ''}`} onClick={() => setParam('job', 'all')}>All jobs</button>
<button className="pbtn" onClick={() => setParam('job', '')} disabled={!allMode && !selectedId}>Clear</button>
</div>

{selected && (
<>
<div className="marker" style={{marginTop: 12}}><i />Key figures</div>
<div className="kf">
<div><div className="dot" style={{background: 'var(--ink)'}} /><div className="eyebrow">Reports</div><div className="val">{selected.count}</div></div>
<div><div className="dot" style={{background: 'var(--orange)'}} /><div className="eyebrow">Photos</div><div className="val">{photoCount}</div></div>
<div><div className="dot" style={{background: 'var(--charcoal)'}} /><div className="eyebrow">First report</div><div className="val">{jobReports.length ? shortDate(new Date(Math.min(...jobReports.map((r) => r.date!.getTime())))) : '-'}</div></div>
<div>
<div className="dot" style={{border: '2px dashed var(--rust)'}} />
<div className="eyebrow">Days since last</div>
<div className="val" style={{color: daysSince > 3 ? 'var(--rust)' : undefined}}>{daysSince}</div>
</div>
</div>

<div className="controls">
<div>
<div className="eyebrow" style={{marginBottom: 5}}>Period</div>
<div className="seg">
{RANGES.map((r) => (
<button key={r.key} className={r.key === range.key ? 'on' : ''} onClick={() => setParam('range', r.key === 'all' ? '' : r.key)}>{r.label}</button>
))}
</div>
</div>
{statuses.length > 1 && (
<div>
<div className="eyebrow" style={{marginBottom: 5}}>Status</div>
<div className="seg">
<button className={!statusFilter ? 'on' : ''} onClick={() => setParam('status', '')}>All</button>
{statuses.map((s) => (
<button key={s} className={statusFilter === s ? 'on' : ''} onClick={() => setParam('status', s)}>{s}</button>
))}
</div>
</div>
)}
<div style={{flex: '1 1 180px'}}>
<div className="eyebrow" style={{marginBottom: 2}}>Search notes</div>
<input className="search" placeholder="Sub, trade, inspection..." value={textQuery} onChange={(e) => setTextQuery(e.target.value)} aria-label="Search notes" />
</div>
</div>
</>
)}

{/* Reports by day */}
{groups.slice(0, dayLimit).map((g) => (
<section key={g.key}>
<div className="day">
<span className="jost">{longDate(g.d)}</span>
<span className="eyebrow">{weekday(g.d)} · {g.items.length} report{g.items.length === 1 ? '' : 's'}</span>
</div>
{g.items.map((r) => {
const imgs = r.files.filter(isImage);
const others = r.files.filter((f) => !isImage(f));
const flag = r.status === 'Major Issue';
return (
<article key={r.id} className="rpt">
<div>
<div className="when">{time(r.date!)}</div>
{r.author && <div className="who">{r.author}</div>}
</div>
<div style={{minWidth: 0}}>
<div className="row1">
{allMode && <span className="who">{r.jobs.map((j) => j.name).join(', ')}</span>}
{r.status && <span className={`tag${flag ? ' flag' : ''}`}>{r.status}</span>}
{r.subs.map((s) => <span key={s} className="eyebrow" style={{letterSpacing: '.15em'}}>{s}</span>)}
{canExpand && (
<button className="link" style={{marginLeft: 'auto'}} onClick={() => expandRecord(r.rec)}>Open</button>
)}
</div>
{r.notes ? <div className="notes">{r.notes}</div> : <div className="notes" style={{color: 'var(--muted)'}}>No notes</div>}
{r.internal && (
<div className="internal"><div className="eyebrow" style={{marginBottom: 3}}>Internal only</div>{r.internal}</div>
)}
{(imgs.length > 0 || others.length > 0) && (
<div className="photos">
{imgs.slice(0, PHOTO_LIMIT).map((p, i) => (
<button key={p.id} onClick={() => setLightbox({photos: imgs, i, recId: r.id})} aria-label={`Open photo ${i + 1} of ${imgs.length}`}>
<img src={p.thumbnails?.large?.url || p.url} alt={p.filename} loading="lazy" />
{i === PHOTO_LIMIT - 1 && imgs.length > PHOTO_LIMIT && <span className="more">+{imgs.length - PHOTO_LIMIT}</span>}
</button>
))}
{others.map((f) => (
<a key={f.id} className="file" href={f.url} target="_blank" rel="noreferrer">{f.filename}</a>
))}
</div>
)}
{r.ai && imgs.length > 0 && (
<details className="ai">
<summary>Photo summary +</summary>
<div style={{marginTop: 4}}>{r.ai}</div>
</details>
)}
</div>
</article>
);
})}
</section>
))}

{groups.length > dayLimit && (
<div style={{padding: '20px 0', textAlign: 'center'}}>
<button className="pbtn" onClick={() => setDayLimit((n) => n + DAY_PAGE)}>Show more days ({groups.length - dayLimit} left)</button>
</div>
)}
{selected && groups.length === 0 && (
<div className="empty">No daily reports for {selected.name} in this period{textQuery || statusFilter ? ' with these filters' : ''}.</div>
)}
{!selected && jobs.length > 0 && <div className="empty">Pick a job from the dropdown, or choose All jobs, to see daily reports.</div>}
{!selected && jobs.length === 0 && <div className="empty">No daily reports have been logged yet. They show up here as soon as one is submitted with a job.</div>}
</main>
</div>

<footer className="foot">
<b>CORNERSTAKE HQ</b>
<span>{BRAND_NAME ? `Prepared for ${BRAND_NAME} · ` : ''}Internal</span>
<span>{today}</span>
</footer>
</div>
<div className="bar" />

{lightbox && (
<div className="lb" role="dialog" aria-modal="true" aria-label="Photo viewer" onClick={() => setLightbox(null)}>
<div className="top" onClick={(e) => e.stopPropagation()}>
<span style={{fontSize: 13}}>{lightbox.i + 1} / {lightbox.photos.length} · {lightbox.photos[lightbox.i].filename}</span>
<span style={{display: 'flex', gap: 8}}>
<a className="btn" href={lightbox.photos[lightbox.i].url} target="_blank" rel="noreferrer">Full size</a>
<button className="btn" onClick={() => setLightbox(null)}>Close</button>
</span>
</div>
<div className="stage" onClick={(e) => e.stopPropagation()}>
{lightbox.photos.length > 1 && (
<button className="nav" style={{left: 4}} aria-label="Previous photo" onClick={() => setLightbox({...lightbox, i: (lightbox.i - 1 + lightbox.photos.length) % lightbox.photos.length})}>‹</button>
)}
<img src={lightbox.photos[lightbox.i].thumbnails?.full?.url || lightbox.photos[lightbox.i].url} alt={lightbox.photos[lightbox.i].filename} />
{lightbox.photos.length > 1 && (
<button className="nav" style={{right: 4}} aria-label="Next photo" onClick={() => setLightbox({...lightbox, i: (lightbox.i + 1) % lightbox.photos.length})}>›</button>
)}
</div>
</div>
)}
</div>
);
}

initializeBlock({interface: () => <DailyReports />});
