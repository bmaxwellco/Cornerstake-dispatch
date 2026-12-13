import React, {useMemo, useState} from 'react';
import {initializeBlock, useBase, useRecords} from '@airtable/blocks/interface/ui';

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
const ACTIVE_STATUSES = ['Under Construction', 'Punch List - complete'];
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
function toDate(x: any): Date | null {
if (!x) return null;
const str = String(x);
const d = new Date(str.length === 10 ? str + 'T12:00:00' : str);
return isNaN(d.getTime()) ? null : d;
}
function fmtDate(x: any, opts?: any): string {
const d = toDate(x);
return d ? d.toLocaleDateString('en-US', opts || {month: 'short', day: 'numeric', year: 'numeric'}) : '—';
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
function Bar({value, height = 8}: any) {
return (
<div style={{position: 'relative', background: C.concrete, borderRadius: 999, height, overflow: 'hidden'}}>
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
function Panel({title, right, children, pad = true}: any) {
return (
<div style={{background: '#fff', border: '1px solid ' + C.line, borderRadius: 12, overflow: 'hidden'}}>
<div style={{padding: '12px 16px', borderBottom: '1px solid ' + C.concrete, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8}}>
<span style={{fontFamily: DISPLAY, fontWeight: 600, fontSize: 18}}>{title}</span>
{right ? <span style={{fontSize: 12, color: C.steel}}>{right}</span> : null}
</div>
<div style={{padding: pad ? '12px 16px' : 0}}>{children}</div>
</div>
);
}
function Ring({value, size = 132}: any) {
const r = (size - 14) / 2; const c = 2 * Math.PI * r; const p = clamp01(value);
return (
<svg width={size} height={size} viewBox={'0 0 ' + size + ' ' + size}>
<circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgba(255,255,255,0.15)" strokeWidth="10" />
<circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={C.teal} strokeWidth="10" strokeLinecap="round"
strokeDasharray={c * p + ' ' + c} transform={'rotate(-90 ' + size / 2 + ' ' + size / 2 + ')'} />
<text x="50%" y="48%" textAnchor="middle" fill="#fff" style={{fontFamily: FONT, fontSize: 30, fontWeight: 600}}>{Math.round(p * 100)}%</text>
<text x="50%" y="64%" textAnchor="middle" fill="rgba(255,255,255,0.65)" style={{fontFamily: FONT, fontSize: 11}}>complete</text>
</svg>
);
}

// ---------- Client project portal ----------
const J: any = {
name: 'fldreXXwWHylHOUEA', address: 'flds63rwN7qaS9HMu', contract: 'fld9CbJqseYlwg3eL', pctDone: 'fld8ceHfkuyl50fzL',
coDate: 'fldnu8uGUtFFWnZ38', phase: 'fld0L4jnSVBy9NH8f', sf: 'fldkp0NrcAa63bWYy', beds: 'fldmbS0Kj45VumNFE', baths: 'fldq8TuuZakT4Kt8b',
orig: 'fldtiGUuvN9hqvMoQ', cos: 'flda4Ox7IKBdqhVyt', revised: 'fldbC7syWV0ACtzQV',
};
const SCHED_TABLE = 'tblgujMDrwW0l1cKo';
const S: any = {desc: 'fldcoMMNX7OIjuNiB', done: 'fldqWvXa6GGvaCHHk', start: 'fldyKYh18aR6XbIKj', due: 'fldT7x8MoPK1N9Vkq', phase: 'fldcexhs2Crsbld7X', job: 'fldTEf5l02lMT2R0b'};
const REND_TABLE = 'tblxXsxX6o4lnlZC2';
const R: any = {job: 'fldKChA0kgaBezrpi', view: 'fldQrTRqNRc32TZpO', image: 'fldLZlXwatP4SzYNA', name: 'fldwIPjs71cgTDkXr'};
const CO_TABLE = 'tblFgmRAyNyMr2GaP';
const CO: any = {name: 'fldRAYqMAeWvA0RCZ', job: 'fld56WRwkPkIFhdX1', price: 'fldSxU5I0gJRAp6DR', type: 'fldHeRR83C0sxLis8', status: 'fldm36XhD92NGWDeM', notes: 'fldcjmIY7AJoGWYQb', date: 'fldZxL4eajUEZSvCU'};
const CLIENT_CO_TYPES = ['Owner Change Order', 'Allowance Overage', 'Client Reallocation'];
const PHASES = ['Lending', 'Precon', 'Permitting', 'Demolition', 'Foundation', 'Framing and Enclosure', 'MEP Rough-In', 'Exterior Finishes', 'Interior Design', 'Interior Finishes', 'Punch and Inspections', 'Sale'];
const PHASE_LABEL: any = {Lending: 'Financing', Precon: 'Preconstruction', 'MEP Rough-In': 'Mechanical, electrical and plumbing', 'Punch and Inspections': 'Punch list and inspections', Sale: 'Closing'};

function street(addr: string, fallback: string): [string, string] {
if (!addr) return [fallback, ''];
const i = addr.indexOf(',');
return i < 0 ? [addr, ''] : [addr.slice(0, i).trim(), addr.slice(i + 1).trim()];
}
function imgUrl(files: any, size: string): string {
if (!Array.isArray(files) || !files.length) return '';
const a: any = files[0];
return (a && a.thumbnails && a.thumbnails[size] && a.thumbnails[size].url) || (a && a.url) || '';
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
const jobT = base.getTableByIdIfExists('tblvUqxhBS6JYmRU1') || base.tables[0];
const schedT = base.getTableByIdIfExists(SCHED_TABLE);
const rendT = base.getTableByIdIfExists(REND_TABLE);
const coT = base.getTableByIdIfExists(CO_TABLE);
const jobRecs = useRecords(jobT);
const schedRecs = useRecords(schedT || jobT);
const rendRecs = useRecords(rendT || jobT);
const coRecs = useRecords(coT || jobT);
const [picked, setPicked] = useState<string | null>(null);
const [zoom, setZoom] = useState<any>(null);

const jobs = jobRecs.filter((r: any) => s(r, jobT, J.name).trim().toLowerCase() !== 'template' && ACTIVE_STATUSES.indexOf(sel(v(r, jobT, JOB_STATUS))) >= 0);
const rendersByJob = useMemo(() => {
const m: any = {};
if (!rendT) return m;
for (const r of rendRecs) {
const files = v(r, rendT, R.image);
if (!Array.isArray(files) || !files.length) continue;
for (const l of links(v(r, rendT, R.job))) (m[l.id] = m[l.id] || []).push(r);
}
return m;
}, [rendRecs, rendT]);
const tasksByJob = useMemo(() => {
const m: any = {};
if (!schedT) return m;
for (const r of schedRecs) for (const l of links(v(r, schedT, S.job))) (m[l.id] = m[l.id] || []).push(r);
return m;
}, [schedRecs, schedT]);

const withRenders = jobs.find((j: any) => (rendersByJob[j.id] || []).length > 0);
const job: any = jobs.find((j: any) => j.id === picked) || withRenders || jobs[0];
if (!job) return <Shell title="Your Home" subtitle={'Client project report' + (BRAND_NAME ? ' · ' + BRAND_NAME : '')}><div style={{padding: 40, color: C.steel}}>Your project will appear here once it is set up.</div></Shell>;

const [st, city] = street(s(job, jobT, J.address), s(job, jobT, J.name));
const done = clamp01(num(v(job, jobT, J.pctDone)));
const tasks: any[] = tasksByJob[job.id] || [];
const phaseStats: any[] = [];
for (const p of PHASES) {
const t = tasks.filter((x: any) => sel(v(x, schedT, S.phase)) === p);
if (!t.length) continue;
const d = t.filter((x: any) => !!v(x, schedT, S.done)).length;
phaseStats.push({phase: p, total: t.length, done: d});
}
const current = phaseStats.find((p: any) => p.done < p.total);
const startOf = (x: any) => (toDate(v(x, schedT, S.start)) || toDate(v(x, schedT, S.due)) || new Date(8.64e15)).getTime();
const dueOf = (x: any) => (toDate(v(x, schedT, S.due)) || toDate(v(x, schedT, S.start)) || new Date(0)).getTime();
const upcoming = tasks.filter((x: any) => !v(x, schedT, S.done)).sort((a: any, b: any) => startOf(a) - startOf(b)).slice(0, 6);
const recent = tasks.filter((x: any) => !!v(x, schedT, S.done)).sort((a: any, b: any) => dueOf(b) - dueOf(a)).slice(0, 5);
const renders: any[] = (rendersByJob[job.id] || []).slice(0, 9);
const jobName = s(job, jobT, J.name);
const cos = (coT ? coRecs : []).filter((r: any) => CLIENT_CO_TYPES.indexOf(sel(v(r, coT, CO.type))) >= 0 && s(r, coT, CO.job).indexOf(jobName) >= 0);
const isCustom = sel(v(job, jobT, J.contract)).indexOf('Homeowner') >= 0;
const beds = num(v(job, jobT, J.beds)), baths = num(v(job, jobT, J.baths)), sf = num(v(job, jobT, J.sf));

return (
<Shell title="Your Home" subtitle={'Client project report' + (BRAND_NAME ? ' · ' + BRAND_NAME : '')} right={new Date().toLocaleDateString('en-US', {month: 'long', day: 'numeric', year: 'numeric'})}>
{jobs.length > 1 ? (
<div style={{display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 16}}>
{jobs.map((j: any) => {
const on = j.id === job.id;
return (
<button key={j.id} onClick={() => setPicked(j.id)} style={{fontFamily: FONT, fontSize: 13, fontWeight: 600, padding: '8px 14px', borderRadius: 999, cursor: 'pointer', border: '1px solid ' + (on ? C.ink : C.line), background: on ? C.ink : '#fff', color: on ? '#fff' : C.ink}}>
{street(s(j, jobT, J.address), s(j, jobT, J.name))[0]}
</button>
);
})}
</div>
) : null}

<div style={{position: 'relative', borderRadius: 14, overflow: 'hidden', background: C.ink, color: '#fff', marginBottom: 16, minHeight: 220}}>
{renders.length ? <img src={imgUrl(v(renders[0], rendT, R.image), 'full')} alt="" style={{position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', opacity: 0.45}} /> : null}
<div style={{position: 'relative', padding: '28px 28px', display: 'flex', alignItems: 'center', gap: 24, flexWrap: 'wrap', background: 'linear-gradient(90deg, rgba(27,27,27,0.92) 0%, rgba(27,27,27,0.55) 60%, rgba(27,27,27,0.25) 100%)', minHeight: 220}}>
<div style={{flex: '1 1 320px'}}>
<div style={{fontSize: 12, letterSpacing: '0.08em', textTransform: 'uppercase', color: C.teal, fontWeight: 600}}>{current ? 'Now: ' + (PHASE_LABEL[current.phase] || current.phase) : 'Project status'}</div>
<div style={{fontFamily: DISPLAY, fontSize: 36, fontWeight: 600, marginTop: 6}}>{st}</div>
<div style={{fontSize: 14, color: 'rgba(255,255,255,0.75)', marginTop: 4}}>
{[city, beds ? beds + ' bedrooms' : '', baths ? baths + ' baths' : '', sf ? sf.toLocaleString() + ' SF' : ''].filter(Boolean).join(' · ')}
</div>
<div style={{display: 'flex', gap: 24, marginTop: 18, flexWrap: 'wrap'}}>
<div><div style={{fontSize: 11, color: 'rgba(255,255,255,0.6)', textTransform: 'uppercase', letterSpacing: '0.06em'}}>Projected completion</div><div style={{fontSize: 20, fontWeight: 600, marginTop: 2}}>{fmtDate(v(job, jobT, J.coDate), {month: 'long', year: 'numeric'})}</div></div>
<div><div style={{fontSize: 11, color: 'rgba(255,255,255,0.6)', textTransform: 'uppercase', letterSpacing: '0.06em'}}>Milestones done</div><div style={{fontSize: 20, fontWeight: 600, marginTop: 2}}>{tasks.filter((x: any) => !!v(x, schedT, S.done)).length} of {tasks.length}</div></div>
</div>
</div>
<Ring value={done} />
</div>
</div>

<div style={{display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: 16, alignItems: 'start'}}>
<Panel title="Construction progress" right={phaseStats.length + ' phases'}>
{phaseStats.length === 0 ? <div style={{fontSize: 13, color: C.steel}}>The schedule is being built.</div> : null}
{phaseStats.map((p: any) => {
const complete = p.done >= p.total; const isNow = current && current.phase === p.phase;
return (
<div key={p.phase} style={{padding: '8px 0'}}>
<div style={{display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 6, gap: 8}}>
<span style={{fontWeight: isNow ? 600 : 500, color: complete ? C.steel : C.ink}}>{PHASE_LABEL[p.phase] || p.phase}{isNow ? ' ' : ''}{isNow ? <Chip text="In progress" tone="teal" /> : null}</span>
<span style={{color: C.steel, whiteSpace: 'nowrap'}}>{complete ? 'Done' : p.done + ' / ' + p.total}</span>
</div>
<Bar value={p.done / p.total} height={6} />
</div>
);
})}
</Panel>

<div style={{display: 'flex', flexDirection: 'column', gap: 16}}>
<Panel title="Coming up" right="Next on site" pad={false}>
{upcoming.length === 0 ? <div style={{padding: '12px 16px', fontSize: 13, color: C.steel}}>Everything on the schedule is complete.</div> : null}
{upcoming.map((x: any) => (
<div key={x.id} style={{display: 'flex', justifyContent: 'space-between', gap: 12, padding: '10px 16px', borderTop: '1px solid ' + C.concrete, fontSize: 13}}>
<span><b style={{fontWeight: 600}}>{sel(v(x, schedT, S.desc)) || 'Task'}</b> <span style={{color: C.steel}}>{PHASE_LABEL[sel(v(x, schedT, S.phase))] || sel(v(x, schedT, S.phase))}</span></span>
<span style={{color: C.steel, whiteSpace: 'nowrap'}}>{fmtDate(v(x, schedT, S.start), {month: 'short', day: 'numeric'})}</span>
</div>
))}
</Panel>
<Panel title="Recently completed" pad={false}>
{recent.map((x: any) => (
<div key={x.id} style={{display: 'flex', justifyContent: 'space-between', gap: 12, padding: '10px 16px', borderTop: '1px solid ' + C.concrete, fontSize: 13}}>
<span style={{display: 'flex', alignItems: 'center', gap: 8}}><span style={{width: 16, height: 16, borderRadius: 999, background: C.teal, color: C.ink, fontSize: 10, display: 'inline-flex', alignItems: 'center', justifyContent: 'center'}}>✓</span>{sel(v(x, schedT, S.desc)) || 'Task'}</span>
<span style={{color: C.steel, whiteSpace: 'nowrap'}}>{fmtDate(v(x, schedT, S.due), {month: 'short', day: 'numeric'})}</span>
</div>
))}
{recent.length === 0 ? <div style={{padding: '12px 16px', fontSize: 13, color: C.steel}}>Nothing completed yet.</div> : null}
</Panel>
</div>
</div>

<div style={{marginTop: 16}}>
<Panel title="Design renderings" right={renders.length ? renders.length + ' views' : 'Coming soon'}>
{renders.length === 0 ? <div style={{fontSize: 13, color: C.steel}}>Renderings appear here as the design team finishes each room.</div> : null}
<div style={{display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 12}}>
{renders.map((r: any) => (
<div key={r.id} onClick={() => setZoom(r)} style={{cursor: 'zoom-in', borderRadius: 10, overflow: 'hidden', border: '1px solid ' + C.line, background: C.concrete}}>
<img src={imgUrl(v(r, rendT, R.image), 'large')} alt="" style={{width: '100%', height: 150, objectFit: 'cover', display: 'block'}} />
<div style={{padding: '8px 10px', fontSize: 12, fontWeight: 600, background: '#fff'}}>{sel(v(r, rendT, R.view)) || s(r, rendT, R.name).split(' - ')[0]}</div>
</div>
))}
</div>
</Panel>
</div>

<div style={{display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))', gap: 16, marginTop: 16, alignItems: 'start'}}>
<Panel title="Change orders" right={cos.length ? cos.length + ' on this home' : ''} pad={false}>
{cos.length === 0 ? <div style={{padding: '12px 16px', fontSize: 13, color: C.steel}}>No change orders on this home.</div> : null}
{cos.map((r: any) => {
const price = num(v(r, coT, CO.price)); const stt = sel(v(r, coT, CO.status));
return (
<div key={r.id} style={{padding: '12px 16px', borderTop: '1px solid ' + C.concrete}}>
<div style={{display: 'flex', justifyContent: 'space-between', gap: 8, alignItems: 'baseline'}}>
<span style={{fontWeight: 600, fontSize: 14}}>CO {s(r, coT, CO.name)} <span style={{color: C.steel, fontWeight: 400, fontSize: 12}}>{fmtDate(v(r, coT, CO.date))}</span></span>
<span style={{fontWeight: 600, fontSize: 15, color: price < 0 ? C.deep : C.ink}}>{price < 0 ? '−' + money(-price) : money(price)}</span>
</div>
<div style={{fontSize: 12, color: C.steel, marginTop: 6, lineHeight: 1.45}}>{(s(r, coT, CO.notes) || '').slice(0, 160)}{(s(r, coT, CO.notes) || '').length > 160 ? '…' : ''}</div>
<div style={{marginTop: 8}}><Chip text={stt || 'Pending'} tone={stt === 'Approved' ? 'teal' : 'warn'} /></div>
</div>
);
})}
</Panel>
{isCustom ? (
<Panel title="Contract">
{[['Original contract', num(v(job, jobT, J.orig))], ['Approved change orders', num(v(job, jobT, J.cos))], ['Current contract', num(v(job, jobT, J.revised))]].map((p: any, i: number) => (
<div key={p[0]} style={{display: 'flex', justifyContent: 'space-between', padding: '9px 0', borderTop: i ? '1px solid ' + C.concrete : 'none', fontSize: i === 2 ? 16 : 14, fontWeight: i === 2 ? 600 : 400}}>
<span>{p[0]}</span><span>{money(p[1])}</span>
</div>
))}
</Panel>
) : null}
</div>

<div style={{marginTop: 24, fontSize: 11, color: C.steel}}>
Schedule, renderings and change orders are kept current by {BRAND_NAME || 'your builder'}.
</div>

{zoom ? (
<div onClick={() => setZoom(null)} style={{position: 'fixed', inset: 0, background: 'rgba(27,27,27,0.88)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 50, padding: 24, cursor: 'zoom-out'}}>
<div style={{maxWidth: '92vw', textAlign: 'center'}}>
<img src={imgUrl(v(zoom, rendT, R.image), 'full')} alt="" style={{maxWidth: '92vw', maxHeight: '82vh', borderRadius: 10, display: 'block', margin: '0 auto'}} />
<div style={{color: '#fff', marginTop: 10, fontSize: 14, fontWeight: 600}}>{sel(v(zoom, rendT, R.view)) || s(zoom, rendT, R.name)}</div>
</div>
</div>
) : null}
</Shell>
);
}

initializeBlock({interface: () => <App />});
