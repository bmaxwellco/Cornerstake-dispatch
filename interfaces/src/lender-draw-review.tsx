import React, {useMemo, useState} from 'react';
import {initializeBlock, useBase, useRecords, expandRecord} from '@airtable/blocks/interface/ui';

// ---------- design kit (Cornerstake look; accent from Settings) ----------
// ── Cornerstake master: converted 12/12/26 from Lux Builders' page. Builder name, logo and accent come from Settings > Live.
const SETTINGS_TABLE = 'tbl0dq2LqgK5LPSG7';
const ST_SET = 'fldWcJeMtQ4B8NYu7';
const ST_BUILDER = 'fldHT0mJv3tp0M1EY';
const ST_LOGO = 'flddlfui9NH3MqJbJ';
const ST_ACCENT = 'fldWaJfwMt7pHxfuL';
const DEFAULT_ACCENT = '#0E9F8E';
let BRAND_NAME = '';
let BRAND_LOGO = '';
let ORANGE = DEFAULT_ACCENT; // accent; copied into C.teal on each render
const C: any = {
teal: DEFAULT_ACCENT, deep: '#14171A', ink: '#14171A', paper: '#FFFFFF', concrete: '#F6F6F3',
steel: '#5B6168', line: '#DCDDD8', bad: '#B45309', mint: '#F6F6F3', hair: '#E9EAE6', charcoal: '#3A3A3A',
};
const FONT = "'Inter Tight', Inter, 'Segoe UI', system-ui, sans-serif";
const DISPLAY = "'Inter Tight', Inter, 'Segoe UI', system-ui, sans-serif";
const FONT_CSS = "@import url('https://fonts.googleapis.com/css2?family=Inter+Tight:wght@400;500;600;700&display=swap');";
const EYEBROW: any = {fontFamily: FONT, fontSize: 11, fontWeight: 600, letterSpacing: '0.25em', textTransform: 'uppercase', color: C.steel};
const STATUS_OPTIONS = ['Punch List - complete', 'Under Construction', 'Bidding', 'Planning', 'Complete'];
const DEFAULT_STATUSES = ['Punch List - complete', 'Under Construction', 'Bidding', 'Planning'];
const JOB_STATUS = 'fldQJB69iG4WhALOC';

function v(rec: any, table: any, id: string): any {
if (!rec || !table) return null;
const f = table.getFieldIfExists(id);
if (!f) return null;
try { return rec.getCellValue(f); } catch (e) { return null; }
}
function s(rec: any, table: any, id: string): string {
if (!rec || !table) return '';
const f = table.getFieldIfExists(id);
if (!f) return '';
try { return rec.getCellValueAsString(f) || ''; } catch (e) { return ''; }
}
function num(x: any): number { return typeof x === 'number' && isFinite(x) ? x : 0; }
function sel(x: any): string { return x && typeof x === 'object' && 'name' in x ? String(x.name) : ''; }
function links(x: any): any[] { return Array.isArray(x) ? x.filter((l: any) => l && l.id) : []; }
function money(n: number): string { return n.toLocaleString('en-US', {style: 'currency', currency: 'USD', maximumFractionDigits: 0}); }
function moneyShort(n: number): string {
const a = Math.abs(n); const sign = n < 0 ? '-' : '';
if (a >= 1e6) return sign + '$' + (a / 1e6).toFixed(2) + 'M';
if (a >= 1e3) return sign + '$' + (a / 1e3).toFixed(0) + 'K';
return sign + '$' + a.toFixed(0);
}
function fmtDate(x: any, opts?: any): string {
if (!x) return '—';
const str = String(x);
const d = new Date(str.length === 10 ? str + 'T12:00:00' : str);
if (isNaN(d.getTime())) return '—';
return d.toLocaleDateString('en-US', opts || {month: 'short', day: 'numeric', year: 'numeric'});
}
function clamp01(n: number): number { return Math.max(0, Math.min(1, isFinite(n) ? n : 0)); }

function Mark({size = 28}: any) {
if (BRAND_LOGO) return <img src={BRAND_LOGO} alt={BRAND_NAME || 'Logo'} style={{height: size, maxWidth: size * 3, objectFit: 'contain', display: 'block', flex: '0 0 auto'}} />;
return (
<svg width={size} height={size} viewBox="0 0 40 40" aria-label="Cornerstake HQ" style={{flex: '0 0 auto'}}>
<rect x="7" y="7" width="26" height="26" fill="none" stroke="#B7BAB3" strokeWidth="1.5" strokeDasharray="3 3" />
<rect x="3" y="3" width="8" height="8" fill="#14171A" /><rect x="29" y="3" width="8" height="8" fill="#14171A" /><rect x="29" y="29" width="8" height="8" fill="#14171A" />
<rect x="3" y="29" width="8" height="8" fill={DEFAULT_ACCENT} />
</svg>
);
}
function Shell({title, subtitle, right, children}: any) {
const today = new Date().toLocaleDateString('en-US', {month: 'long', day: 'numeric', year: 'numeric'});
return (
<div style={{fontFamily: FONT, background: C.paper, color: C.ink, minHeight: '100vh', display: 'flex', flexDirection: 'column'}}>
<style>{FONT_CSS}</style>
<div style={{padding: '20px 24px 0', maxWidth: 1280, width: '100%', margin: '0 auto', boxSizing: 'border-box'}}>
<div style={{display: 'flex', alignItems: 'center', gap: 16, flexWrap: 'wrap', borderBottom: '4px solid ' + C.ink, paddingBottom: 14}}>
<Mark size={52} />
<div style={{display: 'flex', flexDirection: 'column', gap: 4}}>
<span style={EYEBROW}>{subtitle || BRAND_NAME || 'Cornerstake HQ'}</span>
<span style={{fontFamily: DISPLAY, fontWeight: 600, fontSize: 30, lineHeight: 1.1}}>{title}</span>
</div>
{right ? <div style={{marginLeft: 'auto', textAlign: 'right'}}><div style={EYEBROW}>Report date</div><div style={{fontFamily: DISPLAY, fontSize: 17, marginTop: 4}}>{right}</div></div> : null}
</div>
</div>
<div style={{padding: '20px 24px 28px', maxWidth: 1280, width: '100%', margin: '0 auto', boxSizing: 'border-box', flex: '1 0 auto'}}>{children}</div>
<div style={{maxWidth: 1280, width: '100%', margin: '0 auto', padding: '12px 24px', boxSizing: 'border-box', display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap', fontSize: 12, color: C.steel, borderTop: '1px solid ' + C.line}}>
<b style={{color: C.ink, letterSpacing: '0.3em'}}>{(BRAND_NAME || 'Cornerstake HQ').toUpperCase()}</b>
<span>Prepared by {BRAND_NAME || 'Cornerstake HQ'} · Confidential Client Report</span>
<span>{today}</span>
</div>
<div style={{height: 8, background: C.teal}} />
</div>
);
}
function Kpi({label, value, sub, accent = false}: any) {
return (
<div style={{background: '#fff', border: '1px solid ' + C.line, borderTop: accent ? '3px solid ' + C.teal : '1px solid ' + C.line, borderRadius: 10, padding: '14px 16px', flex: '1 1 180px', minWidth: 160}}>
<div style={{fontSize: 11, letterSpacing: '0.2em', textTransform: 'uppercase', color: C.steel, fontWeight: 600}}>{label}</div>
<div style={{fontSize: 26, fontWeight: 600, marginTop: 6, fontVariantNumeric: 'tabular-nums'}}>{value}</div>
{sub ? <div style={{fontSize: 12, color: C.steel, marginTop: 4}}>{sub}</div> : null}
</div>
);
}
function Bar({value, height = 8, second}: any) {
return (
<div style={{position: 'relative', background: C.concrete, borderRadius: 999, height, overflow: 'hidden'}}>
{second != null ? <div style={{position: 'absolute', left: 0, top: 0, bottom: 0, width: clamp01(second) * 100 + '%', background: '#BFE5E0'}} /> : null}
<div style={{position: 'absolute', left: 0, top: 0, bottom: 0, width: clamp01(value) * 100 + '%', background: C.teal, borderRadius: 999}} />
</div>
);
}
function Chip({text, tone = 'neutral'}: any) {
// Pills: status = accent fill with ink text; flags = thin rust outline; tags = thin ink outline.
const map: any = {teal: [C.teal, C.ink, C.teal], warn: ['transparent', C.bad, C.bad], bad: ['transparent', C.bad, C.bad], neutral: ['transparent', C.ink, C.line], dark: [C.ink, '#fff', C.ink]};
const pair = map[tone] || map.neutral;
return <span style={{display: 'inline-block', background: pair[0], color: pair[1], border: '1px solid ' + pair[2], fontSize: 11, fontWeight: 700, padding: '2px 10px', borderRadius: 999, whiteSpace: 'nowrap'}}>{text}</span>;
}

// ---------- Lender draw review ----------
const D: any = {
num: 'fldwZxchpCQJyLQrt', job: 'fld1Shq1fol90YQlT', date: 'fldrVyJEn57FXPMy0', total: 'fldE7PwgBLkcvPFOe',
status: 'fldW0z4Kgh7MGQsFV', submitted: 'fldray4E8BlUWmmNv', fundedDate: 'fld8V25FdzSx913d2', funded: 'fld0FdYYnP4JFdQir',
approval: 'fld9gOJlK6zkPQhO8',
};
const JOB_TABLE = 'tblvUqxhBS6JYmRU1';
const J: any = {name: 'fldreXXwWHylHOUEA', address: 'flds63rwN7qaS9HMu', budget: 'fldiAIE871VuHJ7oh', spent: 'fldjI66hj566VJEVM', pctDone: 'fld8ceHfkuyl50fzL', coDate: 'fldnu8uGUtFFWnZ38', lender: 'fldNxWxfTOR6MEYik'};

function statusTone(st: string): string {
if (st === 'Funded') return 'teal';
if (st === 'Submitted' || st === 'Ready for Review') return 'warn';
return 'neutral';
}
function street(addr: string, fallback: string): string {
if (!addr) return fallback;
const i = addr.indexOf(',');
return i < 0 ? addr : addr.slice(0, i).trim();
}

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
C.teal = ORANGE;
const draws = base.getTableByIdIfExists('tblQOVRvIFmycP2Si') || base.tables[0];
const jobT = base.getTableByIdIfExists(JOB_TABLE);
const drawRecs = useRecords(draws);
const jobRecs = useRecords(jobT || draws);

const byJob = useMemo(() => {
const m: any = {};
for (const r of drawRecs) {
for (const l of links(v(r, draws, D.job))) { (m[l.id] = m[l.id] || []).push(r); }
}
for (const k of Object.keys(m)) {
m[k].sort((a: any, b: any) => (parseFloat(s(b, draws, D.num)) || 0) - (parseFloat(s(a, draws, D.num)) || 0));
}
return m;
}, [drawRecs, draws]);

const [statusOn, setStatusOn] = useState<string[]>(DEFAULT_STATUSES);
const nextDrawTime = (j: any): number => {
let best = Infinity;
for (const d of byJob[j.id] || []) {
if (sel(v(d, draws, D.status)) === 'Funded') continue;
const raw = v(d, draws, D.date);
const t = raw ? new Date(String(raw).length === 10 ? raw + 'T12:00:00' : String(raw)).getTime() : NaN;
if (isFinite(t) && t < best) best = t;
}
return best;
};
const jobs = (jobT ? jobRecs : [])
.filter((r: any) => byJob[r.id] && s(r, jobT, J.name).trim().toLowerCase() !== 'template' && statusOn.includes(sel(v(r, jobT, JOB_STATUS))))
.sort((a: any, b: any) => nextDrawTime(a) - nextDrawTime(b));
const pendingFirst = jobs.find((j: any) => byJob[j.id].some((d: any) => sel(v(d, draws, D.status)) !== 'Funded'));
const [picked, setPicked] = useState<string | null>(null);
const job: any = jobs.find((j: any) => j.id === picked) || pendingFirst || jobs[0];

const statusBar = (
<div role="group" aria-label="Filter jobs by status" style={{display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center', marginBottom: 12}}>
<span style={EYEBROW}>Status</span>
{STATUS_OPTIONS.map((st) => {
const on = statusOn.includes(st);
return (
<button key={st} type="button" aria-pressed={on}
onClick={() => setStatusOn(on ? statusOn.filter((x) => x !== st) : [...statusOn, st])}
style={{fontFamily: FONT, fontSize: 12, fontWeight: 600, padding: '6px 12px', borderRadius: 999, cursor: 'pointer',
border: '1px solid ' + (on ? C.teal : C.line), background: on ? C.teal : '#fff', color: C.ink}}>
{st}
</button>
);
})}
</div>
);

if (!job) {
return <Shell title="Draw Review" subtitle="Lender draw review">{statusBar}<div style={{padding: 40, color: C.steel}}>No jobs with draws match the selected statuses.</div></Shell>;
}

const list = byJob[job.id] || [];
const pending = list.filter((d: any) => sel(v(d, draws, D.status)) !== 'Funded');
const budget = num(v(job, jobT, J.budget));
const spent = num(v(job, jobT, J.spent));
const done = clamp01(num(v(job, jobT, J.pctDone)));
let funded = 0; let fundedCount = 0;
for (const d of list) { const f = num(v(d, draws, D.funded)); if (f > 0) { funded += f; fundedCount += 1; } }
const requested = pending.reduce((a: number, d: any) => a + num(v(d, draws, D.total)), 0);
const lenderLinks = links(v(job, jobT, J.lender));
const lender = lenderLinks.length ? lenderLinks[0].name : '';
const addr = street(s(job, jobT, J.address), s(job, jobT, J.name));
const canOpen = draws.hasPermissionToExpandRecords ? draws.hasPermissionToExpandRecords() : false;

return (
<Shell title="Draw Review" subtitle={'Lender draw review' + (lender ? ' · ' + lender : '')} right={new Date().toLocaleDateString('en-US', {month: 'long', day: 'numeric', year: 'numeric'})}>
{statusBar}
<div style={{display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 18}}>
{jobs.map((j: any) => {
const on = j.id === job.id;
const waiting = byJob[j.id].filter((d: any) => sel(v(d, draws, D.status)) !== 'Funded').length;
return (
<button key={j.id} onClick={() => setPicked(j.id)}
style={{fontFamily: FONT, fontSize: 13, fontWeight: 600, padding: '8px 14px', borderRadius: 999, cursor: 'pointer',
border: '1px solid ' + (on ? C.ink : C.line), background: on ? C.ink : '#fff', color: on ? '#fff' : C.ink, display: 'flex', alignItems: 'center', gap: 8}}>
{street(s(j, jobT, J.address), s(j, jobT, J.name))}
{waiting ? <span style={{background: C.teal, color: C.ink, borderRadius: 999, fontSize: 11, padding: '1px 7px'}}>{waiting}</span> : null}
</button>
);
})}
</div>

<div style={{fontFamily: DISPLAY, fontSize: 26, fontWeight: 600, marginBottom: 12}}>{addr}</div>
<div style={{display: 'flex', gap: 12, flexWrap: 'wrap', marginBottom: 16}}>
<Kpi label="Construction budget" value={moneyShort(budget)} sub={money(budget)} />
<Kpi label="Funded to date" value={moneyShort(funded)} sub={fundedCount + ' draws funded'} accent />
<Kpi label="Remaining to fund" value={moneyShort(Math.max(0, budget - funded))} sub={budget ? Math.round((funded / budget) * 100) + '% of budget funded' : ''} />
<Kpi label="Work in place" value={Math.round(done * 100) + '%'} sub={moneyShort(spent) + ' spent · completion ' + fmtDate(v(job, jobT, J.coDate), {month: 'short', year: 'numeric'})} />
</div>

<div style={{background: '#fff', border: '1px solid ' + C.line, borderRadius: 12, padding: '14px 16px', marginBottom: 16}}>
<div style={{display: 'flex', justifyContent: 'space-between', fontSize: 12, color: C.steel, marginBottom: 8, flexWrap: 'wrap', gap: 8}}>
<span><span style={{display: 'inline-block', width: 10, height: 10, borderRadius: 3, background: C.teal, marginRight: 6}} />Funded {money(funded)}</span>
<span><span style={{display: 'inline-block', width: 10, height: 10, borderRadius: 3, background: '#BFE5E0', marginRight: 6}} />Spent {money(spent)}</span>
<span>Budget {money(budget)}</span>
</div>
<Bar value={budget ? funded / budget : 0} second={budget ? spent / budget : 0} height={12} />
</div>

<div style={{display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 16, alignItems: 'start'}}>
<div style={{background: '#fff', border: '1px solid ' + C.line, borderRadius: 12, overflow: 'hidden'}}>
<div style={{padding: '12px 16px', borderBottom: '1px solid ' + C.concrete, display: 'flex', justifyContent: 'space-between', alignItems: 'center'}}>
<span style={{fontFamily: DISPLAY, fontWeight: 600, fontSize: 18}}>Awaiting review</span>
<span style={{fontSize: 12, color: C.steel}}>{pending.length ? money(requested) + ' requested' : 'Nothing pending'}</span>
</div>
{pending.length === 0 ? <div style={{padding: 16, fontSize: 13, color: C.steel}}>All draws on this home are funded.</div> : null}
{pending.map((d: any) => {
const appr = sel(v(d, draws, D.approval));
return (
<div key={d.id} onClick={() => { if (canOpen) expandRecord(d); }} style={{padding: '14px 16px', borderBottom: '1px solid ' + C.concrete, cursor: canOpen ? 'pointer' : 'default'}}>
<div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'baseline'}}>
<span style={{fontSize: 15, fontWeight: 600}}>Draw {s(d, draws, D.num)}</span>
<span style={{fontSize: 20, fontWeight: 600}}>{money(num(v(d, draws, D.total)))}</span>
</div>
<div style={{display: 'flex', gap: 6, marginTop: 8, flexWrap: 'wrap', alignItems: 'center'}}>
<Chip text={sel(v(d, draws, D.status)) || 'In process'} tone={statusTone(sel(v(d, draws, D.status)))} />
{appr === 'Approved' ? <Chip text="Builder approved" tone="teal" /> : null}
<span style={{fontSize: 12, color: C.steel, marginLeft: 4}}>
{s(d, draws, D.submitted) ? 'Submitted ' + fmtDate(v(d, draws, D.submitted)) : 'Being assembled'}
</span>
</div>
<div style={{fontSize: 12, color: C.steel, marginTop: 8}}>Invoices, lien waivers and receipts are attached to the draw packet.</div>
</div>
);
})}
</div>

<div style={{background: '#fff', border: '1px solid ' + C.line, borderRadius: 12, overflow: 'hidden'}}>
<div style={{padding: '12px 16px', borderBottom: '1px solid ' + C.concrete, display: 'flex', justifyContent: 'space-between'}}>
<span style={{fontFamily: DISPLAY, fontWeight: 600, fontSize: 18}}>Draw history</span>
<span style={{fontSize: 12, color: C.steel}}>{list.length} draws</span>
</div>
<div style={{overflowX: 'auto'}}>
<table style={{width: '100%', borderCollapse: 'collapse', fontSize: 13}}>
<thead>
<tr style={{textAlign: 'left', color: C.steel, fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.05em'}}>
{['Draw', 'Requested', 'Funded', 'Status', 'Funded on'].map((h) => <th key={h} style={{padding: '10px 16px', fontWeight: 600, whiteSpace: 'nowrap', textAlign: h === 'Requested' || h === 'Funded' ? 'right' : 'left'}}>{h}</th>)}
</tr>
</thead>
<tbody>
{list.map((d: any) => {
const st = sel(v(d, draws, D.status));
return (
<tr key={d.id} onClick={() => { if (canOpen) expandRecord(d); }} style={{borderTop: '1px solid ' + C.concrete, cursor: canOpen ? 'pointer' : 'default'}}>
<td style={{padding: '10px 16px', fontWeight: 600, whiteSpace: 'nowrap'}}>#{s(d, draws, D.num)} <span style={{color: C.steel, fontWeight: 400}}>{fmtDate(v(d, draws, D.date), {month: 'short', day: 'numeric', year: '2-digit'})}</span></td>
<td style={{padding: '10px 16px', textAlign: 'right'}}>{money(num(v(d, draws, D.total)))}</td>
<td style={{padding: '10px 16px', textAlign: 'right'}}>{num(v(d, draws, D.funded)) ? money(num(v(d, draws, D.funded))) : '—'}</td>
<td style={{padding: '10px 16px'}}><Chip text={st || '—'} tone={statusTone(st)} /></td>
<td style={{padding: '10px 16px', color: C.steel, whiteSpace: 'nowrap'}}>{fmtDate(v(d, draws, D.fundedDate))}</td>
</tr>
);
})}
</tbody>
</table>
</div>
</div>
</div>
<div style={{marginTop: 24, fontSize: 11, color: C.steel}}>
{BRAND_NAME || 'The builder'} prepares each draw packet with its invoices, lien waivers and receipts.
</div>
</Shell>
);
}

initializeBlock({interface: () => <App />});
