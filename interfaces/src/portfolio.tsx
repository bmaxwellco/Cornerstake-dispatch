import React, {useMemo} from 'react';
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
function PhotoPlaceholder() {
return (
<div style={{position: 'absolute', inset: 0, background: C.concrete, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
<Mark size={56} />
</div>
);
}

// ---------- Portfolio ----------
const JOB: any = {
name: 'fldreXXwWHylHOUEA', address: 'flds63rwN7qaS9HMu', contract: 'fld9CbJqseYlwg3eL',
budget: 'fldiAIE871VuHJ7oh', projected: 'fldwr3aIfmxpCCqou', spent: 'fldjI66hj566VJEVM', drawn: 'fldggRfkGaiYGgnxW',
pctDone: 'fld8ceHfkuyl50fzL', phase: 'fld0L4jnSVBy9NH8f', coDate: 'fldnu8uGUtFFWnZ38', timing: 'fld8XUi44zlLH4ZsE',
sf: 'fldkp0NrcAa63bWYy', beds: 'fldmbS0Kj45VumNFE', baths: 'fldq8TuuZakT4Kt8b',
};
const REND_TABLE = 'tblxXsxX6o4lnlZC2';
const REND: any = {job: 'fldKChA0kgaBezrpi', view: 'fldQrTRqNRc32TZpO', image: 'fldLZlXwatP4SzYNA'};

function splitAddress(addr: string, fallback: string): [string, string] {
if (!addr) return [fallback, ''];
const i = addr.indexOf(',');
if (i < 0) return [addr, ''];
return [addr.slice(0, i).trim(), addr.slice(i + 1).trim()];
}
function timingChip(t: string) {
if (t === 'Early') return <Chip text="Ahead of schedule" tone="teal" />;
if (t === 'Late') return <Chip text="Behind schedule" tone="bad" />;
if (t) return <Chip text="On schedule" />;
return null;
}

function JobCard({rec, table, image}: any) {
const [street, city] = splitAddress(s(rec, table, JOB.address), s(rec, table, JOB.name));
const budget = num(v(rec, table, JOB.budget));
const projected = num(v(rec, table, JOB.projected));
const spent = num(v(rec, table, JOB.spent));
const drawn = num(v(rec, table, JOB.drawn));
const done = clamp01(num(v(rec, table, JOB.pctDone)));
const variance = projected - budget;
const contract = sel(v(rec, table, JOB.contract));
const phase = sel(v(rec, table, JOB.phase));
const beds = num(v(rec, table, JOB.beds)), baths = num(v(rec, table, JOB.baths)), sf = num(v(rec, table, JOB.sf));
const canOpen = table.hasPermissionToExpandRecords ? table.hasPermissionToExpandRecords() : false;
return (
<div onClick={() => { if (canOpen) expandRecord(rec); }}
style={{background: '#fff', border: '1px solid ' + C.line, borderRadius: 12, overflow: 'hidden', cursor: canOpen ? 'pointer' : 'default', display: 'flex', flexDirection: 'column'}}>
<div style={{position: 'relative', height: 190, background: C.concrete}}>
{image ? <img src={image} alt="" style={{width: '100%', height: '100%', objectFit: 'cover', display: 'block'}} /> : <PhotoPlaceholder />}
<div style={{position: 'absolute', left: 12, top: 12, display: 'flex', gap: 6, flexWrap: 'wrap'}}>
{contract ? <Chip text={contract.indexOf('Homeowner') >= 0 ? 'Custom home' : contract} tone="dark" /> : null}
{timingChip(sel(v(rec, table, JOB.timing)))}
</div>
</div>
<div style={{padding: '14px 16px 16px', display: 'flex', flexDirection: 'column', gap: 12}}>
<div>
<div style={{fontFamily: DISPLAY, fontSize: 20, fontWeight: 600}}>{street}</div>
<div style={{fontSize: 12, color: C.steel, marginTop: 2}}>
{[city, beds ? beds + ' bd' : '', baths ? baths + ' ba' : '', sf ? sf.toLocaleString() + ' SF' : ''].filter(Boolean).join(' · ')}
</div>
</div>
<div>
<div style={{display: 'flex', justifyContent: 'space-between', fontSize: 12, color: C.steel, marginBottom: 6}}>
<span>{phase ? 'Phase: ' + phase : 'Work in place'}</span>
<span style={{color: C.ink, fontWeight: 600}}>{Math.round(done * 100)}% complete</span>
</div>
<Bar value={done} />
</div>
<div style={{display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8}}>
{[['Budget', moneyShort(budget)], ['Spent', moneyShort(spent)], ['Drawn', moneyShort(drawn)]].map((p) => (
<div key={p[0]} style={{background: C.paper, borderRadius: 8, padding: '8px 10px'}}>
<div style={{fontSize: 10, textTransform: 'uppercase', letterSpacing: '0.06em', color: C.steel, fontWeight: 600}}>{p[0]}</div>
<div style={{fontSize: 16, fontWeight: 600, marginTop: 2}}>{p[1]}</div>
</div>
))}
</div>
<div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 12, borderTop: '1px solid ' + C.concrete, paddingTop: 10}}>
<span style={{color: C.steel}}>Projected completion <b style={{color: C.ink}}>{fmtDate(v(rec, table, JOB.coDate), {month: 'short', year: 'numeric'})}</b></span>
<span style={{fontWeight: 600, color: variance > 0 ? C.bad : C.deep}}>
{Math.abs(variance) < 1 ? 'On budget' : (variance > 0 ? moneyShort(variance) + ' over' : moneyShort(-variance) + ' under')}
</span>
</div>
</div>
</div>
);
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
const jobs = base.getTableByIdIfExists('tblvUqxhBS6JYmRU1') || base.tables[0];
const rendT = base.getTableByIdIfExists(REND_TABLE);
const jobRecs = useRecords(jobs);
const rendRecs = useRecords(rendT || jobs);

const imageByJob = useMemo(() => {
const img: any = {}; const best: any = {};
if (!rendT) return img;
const rank = (vw: string) => (vw === 'Front' ? 0 : vw === 'Rear' ? 1 : vw === 'Kitchen' ? 2 : 3);
for (const r of rendRecs) {
const files = v(r, rendT, REND.image);
if (!Array.isArray(files) || !files.length) continue;
const k = rank(sel(v(r, rendT, REND.view)));
for (const l of links(v(r, rendT, REND.job))) {
if (!(l.id in best) || k < best[l.id]) {
best[l.id] = k;
const a: any = files[0];
img[l.id] = (a && a.thumbnails && a.thumbnails.large && a.thumbnails.large.url) || (a && a.url);
}
}
}
return img;
}, [rendRecs, rendT]);

const rows = jobRecs.filter((r: any) => s(r, jobs, JOB.name).trim().toLowerCase() !== 'template' && ACTIVE_STATUSES.indexOf(sel(v(r, jobs, JOB_STATUS))) >= 0);
let budget = 0, spent = 0, drawn = 0, projected = 0;
for (const r of rows) {
budget += num(v(r, jobs, JOB.budget)); spent += num(v(r, jobs, JOB.spent));
drawn += num(v(r, jobs, JOB.drawn)); projected += num(v(r, jobs, JOB.projected));
}
const variance = projected - budget;
const today = new Date().toLocaleDateString('en-US', {month: 'long', day: 'numeric', year: 'numeric'});

return (
<Shell title="Portfolio" subtitle={(BRAND_NAME ? BRAND_NAME + ' · ' : '') + rows.length + ' active ' + (rows.length === 1 ? 'home' : 'homes')} right={today}>
<div style={{display: 'flex', gap: 12, flexWrap: 'wrap', marginBottom: 20}}>
<Kpi label="Homes under contract" value={String(rows.length)} sub="Under construction or in punch list" accent />
<Kpi label="Total budget" value={moneyShort(budget)} sub={money(budget)} />
<Kpi label="Spent to date" value={moneyShort(spent)} sub={budget ? Math.round((spent / budget) * 100) + '% of budget' : ''} />
<Kpi label="Drawn to date" value={moneyShort(drawn)} sub={spent ? Math.round((drawn / spent) * 100) + '% of spend reimbursed' : ''} />
<Kpi label="Projected at completion" value={moneyShort(projected)}
sub={Math.abs(variance) < 1 ? 'On budget' : (variance > 0 ? moneyShort(variance) + ' over budget' : moneyShort(-variance) + ' under budget')} />
</div>
<div style={{display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', margin: '4px 2px 12px'}}>
<div style={{fontFamily: DISPLAY, fontSize: 20, fontWeight: 600}}>Active homes</div>
<div style={{fontSize: 12, color: C.steel}}>Budgets, spend and draws update as invoices are coded</div>
</div>
<div style={{display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 16}}>
{rows.map((r: any) => <JobCard key={r.id} rec={r} table={jobs} image={imageByJob[r.id]} />)}
</div>
{rows.length === 0 ? <div style={{padding: 40, textAlign: 'center', color: C.steel}}>No active homes yet.</div> : null}
</Shell>
);
}

initializeBlock({interface: () => <App />});
