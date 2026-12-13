import React, {useEffect, useState} from 'react';
import {initializeBlock, useBase, useRecords, expandRecord} from '@airtable/blocks/interface/ui';

const T = {jobs: 'tblvUqxhBS6JYmRU1', log: 'tblDF2wZ0F3H6zN4E', vendors: 'tblOOJzo3PNG7XJvn'};
const J: {[k: string]: string} = {
name: 'fldreXXwWHylHOUEA', addr: 'flds63rwN7qaS9HMu', status: 'fldQJB69iG4WhALOC', market: 'fldxbI8TOvM3COzvV',
stage: 'fldoEWr6g7183rRNV', proj: 'fldKcq7QlLVpA4pYE', actual: 'fldwnvkLBA9rhWd2s', notes: 'fld8hPEdonbCExZ4R', updated: 'fldFk6rePmHsfKKWw',
planSet: 'fldghfRHUmMYebLX2', logged: 'fld59gWZO7iQOnUdC', logNo: 'fldjvwuipA20MSf8V', logDate: 'fldXLXPEJ2Aas2GM6', comments: 'fldyseUDMBawHE4P1',
submittal: 'fldSfwYM6nDwaRDBd', daysSince: 'fldzdxeScLHY4zfNj', reviewer: 'fldSH9nhw5QGCK4hL', ready: 'fld7hbxrCuVVURvnU',
lux: 'fldyvj1VgqwXKgBT3', archs: 'fldKiuJB8Upq5YlHj',
};
const L: {[k: string]: string} = {created: 'fldb36Tjah0j4Kk1G', job: 'fldJpLJUNnes6Aiex', notes: 'fldJryHLYo5bajL59', status: 'fld75fRPGq6KTqSMy', by: 'fldWjRpOSVSnTriZV'};
const V: {[k: string]: string} = {email: 'flda86EYkLYZQTk47'};
const IN_REVIEW = ['Submitted', 'In review', 'Comments received', 'Resubmitted', 'Ready to pay'];
const STAGES = ['Bidding', 'Planning', 'Estimating', 'On Hold'];
const DEFAULT_ON = ['Bidding', 'Planning', 'Estimating'];
const FONTS = 'https://fonts.googleapis.com/css2?family=Inter+Tight:wght@400;500;600;700&display=swap';

function val(rec: any, fld: any): any { try { return rec && fld ? rec.getCellValue(fld) : null; } catch (e) { return null; } }
function str(rec: any, fld: any): string { try { return rec && fld ? (rec.getCellValueAsString(fld) || '') : ''; } catch (e) { return ''; } }
function iso(v: any): string { if (Array.isArray(v)) v = v.filter(Boolean)[0]; return v ? String(v).slice(0, 10) : ''; }
function shortDate(v: any): string {
const s = iso(v); if (!s) return '';
const d = new Date(s + 'T12:00:00');
return isNaN(d.getTime()) ? '' : d.toLocaleDateString('en-US', {month: 'short', day: 'numeric', year: '2-digit'});
}
function stamp(v: any): string {
if (!v) return ''; const d = new Date(v); if (isNaN(d.getTime())) return '';
return d.toLocaleDateString('en-US', {month: 'short', day: 'numeric'}) + ', ' + d.toLocaleTimeString('en-US', {hour: 'numeric', minute: '2-digit'}).toLowerCase().replace(' ', '');
}
function localIso(v: any): string { if (!v) return ''; const d = new Date(v); return isNaN(d.getTime()) ? '' : d.toLocaleDateString('en-CA'); }
function daysBetween(a: string, b: string): number { return Math.round((new Date(b + 'T12:00:00Z').getTime() - new Date(a + 'T12:00:00Z').getTime()) / 86400000); }
function ago(d: number | null): string { return d === null ? 'never' : d <= 0 ? 'today' : d === 1 ? '1 day ago' : d + ' days ago'; }
function cleanJob(n: string): string { return (n || '').replace(/\s*\(\d+\)\s*/g, ' ').replace(/\s+/g, ' ').trim(); }

// Cornerstake master: converted 12/12/26 from Lux Builders' page. Builder name, logo and accent come from Settings > Live.
const SETTINGS_TABLE = 'tbl0dq2LqgK5LPSG7';
const ST_SET = 'fldWcJeMtQ4B8NYu7';
const ST_BUILDER = 'fldHT0mJv3tp0M1EY';
const ST_LOGO = 'flddlfui9NH3MqJbJ';
const ST_ACCENT = 'fldWaJfwMt7pHxfuL';
const DEFAULT_ACCENT = '#0E9F8E';
let BRAND_NAME = '';
let BRAND_LOGO = '';
let ORANGE = DEFAULT_ACCENT; // accent; set as the --orange CSS variable on the page root
function CsMark({size = 44}: {size?: number}) {
if (BRAND_LOGO) return <img src={BRAND_LOGO} alt={BRAND_NAME || 'Logo'} style={{height: size, maxWidth: size * 3, objectFit: 'contain', display: 'block', flexShrink: 0, background: '#fff', padding: 3, borderRadius: 3}} />;
return (
<svg width={size} height={size} viewBox="0 0 40 40" aria-label="Cornerstake HQ" style={{flexShrink: 0}}>
<rect x="7" y="7" width="26" height="26" fill="none" stroke="#5B6168" strokeWidth="1.5" strokeDasharray="3 3" />
<rect x="3" y="3" width="8" height="8" fill="#F6F6F3" /><rect x="29" y="3" width="8" height="8" fill="#F6F6F3" /><rect x="29" y="29" width="8" height="8" fill="#F6F6F3" />
<rect x="3" y="29" width="8" height="8" fill={DEFAULT_ACCENT} />
</svg>
);
}

const CSS = `
html,body{margin:0;padding:0;height:100%}
.pw{--orange:#0E9F8E;--bg:#14171A;--panel:#1B1F23;--panel2:#22272C;--line:#2B3137;--border:#3A4149;--ink:#F6F6F3;--muted:#9AA0A6;--dim:#5E5C58;--green:#7FB38A;--red:#E3826B;
--display:'Inter Tight',Inter,'Segoe UI',system-ui,sans-serif;--text:'Inter Tight',Inter,'Segoe UI',system-ui,sans-serif;
position:absolute;inset:0;overflow:auto;background:var(--bg);color:var(--ink);font:400 13px/1.4 var(--text);-webkit-font-smoothing:antialiased}
.pw *{box-sizing:border-box}
.pw button,.pw select,.pw input{font-family:var(--text)}
.pw-wrap{padding:20px 22px 0;min-width:900px}
.pw-head{display:flex;justify-content:space-between;align-items:flex-end;gap:20px;padding-bottom:16px;border-bottom:1px solid var(--line)}
.pw-brand{display:flex;align-items:center;gap:14px}
.pw-eye{font:600 10px/1.3 var(--text);letter-spacing:.2em;text-transform:uppercase;color:var(--muted)}
.pw-eye.or{color:var(--orange)}
.pw-title{font:600 28px/1.1 var(--display);margin:3px 0 0}
.pw-tiles{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px;margin:16px 0}
.pw-tile{background:var(--panel);border:1px solid var(--line);border-radius:4px;padding:12px 14px}
.pw-tile b{font:500 28px/1.1 var(--display);display:block;margin:4px 0 2px}
.pw-tile b.or{color:var(--orange)} .pw-tile b.red{color:var(--red)} .pw-tile b.gr{color:var(--green)}
.pw-tile span{font-size:11.5px;color:var(--muted)}
.pw-tile.click{cursor:pointer}.pw-tile.click:hover{border-color:var(--orange)}
.pw-bar2{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;margin:4px 0 10px}
.pw-chips{display:flex;flex-wrap:wrap;gap:6px;align-items:center}
.pw-chip{border:1px solid var(--border);background:transparent;color:var(--muted);border-radius:999px;padding:4px 11px;font:600 11.5px var(--text);cursor:pointer}
.pw-chip.on{border-color:var(--orange);color:var(--orange);background:rgba(14,159,142,.08)}
.pw-search{background:var(--panel2);border:1px solid var(--border);border-radius:999px;color:var(--ink);padding:4px 12px;font:600 11.5px var(--text);width:170px}
.pw-tw{border:1px solid var(--line);border-radius:4px;background:var(--panel);overflow-x:auto}
.pw-t{border-collapse:separate;border-spacing:0;width:100%;min-width:1900px}
.pw-t th{font:600 9px/1.25 var(--text);letter-spacing:.1em;text-transform:uppercase;color:var(--muted);padding:6px 5px;text-align:left;border-bottom:1px solid var(--border);cursor:help;white-space:nowrap;background:var(--panel)}
.pw-t th.grp{color:var(--orange);letter-spacing:.18em;font-size:9.5px;border-bottom:1px solid var(--orange);padding:10px 5px 6px}
.pw-t th.gl,.pw-t td.gl{border-left:1px solid var(--border)}
.pw-t th.c,.pw-t td.c{text-align:center}
.pw-t td{padding:6px 5px;border-bottom:1px solid var(--line);height:48px;vertical-align:middle;background:var(--panel)}
.pw-t th:first-child,.pw-t td:first-child{position:sticky;left:0;z-index:2;padding-left:12px;min-width:200px;border-right:1px solid var(--border)}
.pw-t tr.grow td{background:#171B1F;font:700 11px var(--text);letter-spacing:.14em;text-transform:uppercase;padding:10px 12px;border-bottom:1px solid var(--orange)}
.pw-t tr.grow td i{display:inline-block;width:7px;height:7px;background:var(--orange);margin-right:8px}
.pw-t tr.grow small{color:var(--muted);font-weight:400;letter-spacing:0;text-transform:none;margin-left:6px}
.pw-t tbody tr.jr:hover td{background:#20252A}
.pw-job{font-weight:700;cursor:pointer;white-space:nowrap}
.pw-job:hover{color:var(--orange)}
.pw-sub{display:block;font:400 10.5px var(--text);color:var(--muted);white-space:nowrap;margin-top:2px}
.pw-sub.or{color:var(--orange)} .pw-sub.red{color:var(--red)}
.pw-sel,.pw-date,.pw-txt{background:var(--panel2);color:var(--ink);border:1px solid var(--border);border-radius:3px;padding:3px 6px;font:600 12px var(--text)}
.pw-sel{max-width:150px}
.pw-date{width:128px;color-scheme:dark}
.pw-txt{width:120px;font-weight:400}
.pw-txt.wide{width:240px}
.pw-sel.miss,.pw-date.miss,.pw-txt.miss{border-color:var(--orange)}
.pw-sel.issued{border-color:var(--green);color:var(--green)}
.pw-sel:focus,.pw-date:focus,.pw-txt:focus{outline:1px solid var(--orange)}
.pw-cb{width:16px;height:16px;border:1.5px solid var(--dim);border-radius:2px;background:transparent;cursor:pointer;padding:0;display:inline-grid;place-items:center;color:#14171A;font-size:11px;line-height:1}
.pw-cb.due{border-color:var(--orange)}
.pw-cb.on{background:var(--orange);border-color:var(--orange)}
.pw-cb:disabled{cursor:default;opacity:.6}
.pw-plan{white-space:nowrap;font-weight:600}
.pw-plan.none{color:var(--orange);font-weight:400}
.pw-days{font:600 18px/1 var(--display);display:block}
.pw-days.open{color:var(--orange)}
.pw-days.done{color:var(--green)}
.pw-btn{border:1px solid var(--orange);background:var(--orange);color:#14171A;border-radius:3px;padding:4px 10px;font:700 11.5px var(--text);cursor:pointer;text-decoration:none;display:inline-block}
.pw-btn.off{background:transparent;color:var(--dim);border-color:var(--border);cursor:default}
.pw-gaps{font:700 13px var(--text)}
.pw-gaps.ok{color:var(--green)} .pw-gaps.bad{color:var(--orange)}
.pw-log{white-space:nowrap}
.pw-log.old{color:var(--red)}
.pw-empty{padding:30px;color:var(--muted);text-align:center}
.pw-how{font-size:11.5px;color:var(--muted);padding:10px 2px;line-height:1.5}
.pw-err{color:var(--red);font-size:12px;padding:6px 0}
.pw-foot{display:flex;justify-content:space-between;font-size:11px;color:var(--muted);padding:22px 0 12px}
.pw-foot b{color:var(--ink);letter-spacing:.3em}
.pw-fbar{height:6px;background:var(--orange)}
`;

function DateIn({value, disabled, label, miss, onSave}: {value: string; disabled: boolean; label: string; miss?: boolean; onSave: (v: string) => void}) {
const [v, setV] = useState(value);
useEffect(() => { setV(value); }, [value]);
return <input type="date" className={'pw-date' + (miss ? ' miss' : '')} value={v} disabled={disabled} aria-label={label}
onChange={(e) => setV(e.target.value)}
onBlur={() => { if (v !== value && (v === '' || /^\d{4}-\d{2}-\d{2}$/.test(v))) onSave(v); }} />;
}
function TextIn({value, disabled, label, miss, wide, onSave}: {value: string; disabled: boolean; label: string; miss?: boolean; wide?: boolean; onSave: (v: string) => void}) {
const [v, setV] = useState(value);
useEffect(() => { setV(value); }, [value]);
return <input type="text" className={'pw-txt' + (wide ? ' wide' : '') + (miss ? ' miss' : '')} value={v} disabled={disabled} aria-label={label} title={v}
onChange={(e) => setV(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') (e.target as any).blur(); }}
onBlur={() => { if (v !== value) onSave(v.trim()); }} />;
}

function Main({jobs, logT, vendT}: {jobs: any; logT: any; vendT: any}) {
const only = (t: any, ids: {[k: string]: string}) => (t ? Object.keys(ids).map((k) => ids[k]).filter((id) => t.getFieldIfExists(id)) : []);
const recs: any[] = useRecords(jobs, {fields: only(jobs, J)}) as any;
const logs: any[] = ((useRecords(logT, {fields: only(logT, L)}) as any) || []);
const vends: any[] = ((useRecords(vendT, {fields: only(vendT, V)}) as any) || []);
const jf: any = {}; Object.keys(J).forEach((k) => (jf[k] = jobs.getFieldIfExists(J[k])));
const lf: any = {}; Object.keys(L).forEach((k) => (lf[k] = logT ? logT.getFieldIfExists(L[k]) : null));
const vf: any = {}; Object.keys(V).forEach((k) => (vf[k] = vendT ? vendT.getFieldIfExists(V[k]) : null));
const [market, setMarket] = useState('all');
const [stages, setStages] = useState<string[]>(DEFAULT_ON);
const [gapsOnly, setGapsOnly] = useState(false);
const [q, setQ] = useState('');
const [busy, setBusy] = useState<{[k: string]: string}>({});
useEffect(() => {
try {
if (!document.getElementById('pw-fonts')) { const l = document.createElement('link'); l.id = 'pw-fonts'; l.rel = 'stylesheet'; l.href = FONTS; document.head.appendChild(l); }
} catch (e) { return; }
}, []);
let canEdit = true; try { canEdit = jobs.hasPermissionToUpdateRecords(); } catch (e) { canEdit = true; }
let canExpand = false; try { canExpand = jobs.hasPermissionToExpandRecords(); } catch (e) { canExpand = false; }
const today = new Date().toLocaleDateString('en-CA');

const emailOf: {[id: string]: string} = {};
vends.forEach((v) => { const e = str(v, vf.email).trim(); if (e) emailOf[v.id] = e; });
const lastLog: {[id: string]: any} = {};
logs.forEach((l) => {
const c = val(l, lf.created);
((val(l, lf.job) || []) as any[]).forEach((j: any) => { if (!lastLog[j.id] || String(c) > String(val(lastLog[j.id], lf.created))) lastLog[j.id] = l; });
});
const stageChoices: string[] = jf.stage && jf.stage.options && jf.stage.options.choices ? jf.stage.options.choices.map((c: any) => c.name) : [];

const all = (recs || []).filter((r) => STAGES.indexOf(str(r, jf.status)) >= 0).map((rec) => {
const status = str(rec, jf.status);
const stage = str(rec, jf.stage);
const proj = iso(val(rec, jf.proj)), actual = iso(val(rec, jf.actual));
const inReview = IN_REVIEW.indexOf(stage) >= 0;
const gaps: string[] = [];
if (!stage) gaps.push('Permit stage');
if (!actual && !proj) gaps.push('Projected permit date');
if (inReview) {
if (!val(rec, jf.logged)) gaps.push('Plans logged');
if (!str(rec, jf.logNo).trim()) gaps.push('Log #');
if (!iso(val(rec, jf.logDate))) gaps.push('Permit log date');
if (!iso(val(rec, jf.submittal))) gaps.push('Most recent submittal');
if (!/@/.test(str(rec, jf.reviewer))) gaps.push('City reviewer email');
}
if (stage === 'Comments received' && !val(rec, jf.comments)) gaps.push('Comments received box');
if (stage === 'Issued' && !actual) gaps.push('Actual permit received date');
const updRaw = val(rec, jf.updated);
const upd = localIso(updRaw);
const updDays = upd ? daysBetween(upd, today) : null;
const ll = lastLog[rec.id];
const llDay = ll ? localIso(val(ll, lf.created)) : '';
const logDays = llDay ? daysBetween(llDay, today) : null;
return {rec, id: rec.id, name: cleanJob(str(rec, jf.addr).trim() || str(rec, jf.name)), status, stage, proj, actual, inReview, gaps,
market: str(rec, jf.market) || 'No market', updRaw, updDays, ll, logDays,
permitSoon: !actual && !!proj && daysBetween(today, proj) <= 30};
});
const markets = Array.from(new Set(all.map((r) => r.market))).sort();
const inMarket = all.filter((r) => market === 'all' || r.market === market);
const shown = inMarket.filter((r) => stages.indexOf(r.status) >= 0 && (!gapsOnly || r.gaps.length > 0) && (!q || r.name.toLowerCase().indexOf(q.toLowerCase()) >= 0));
// Always in order of projected permit date (earliest first); jobs without one go last.
const sortRows = (rows: any[]) => rows.slice().sort((a, b) => (a.proj || '9999').localeCompare(b.proj || '9999') || a.name.localeCompare(b.name));
const gapTotal = shown.reduce((n, r) => n + r.gaps.length, 0);
const stale = shown.filter((r) => r.updDays === null || r.updDays > 7).length;
const noLog = shown.filter((r) => r.logDays === null || r.logDays > 7).length;
const soon = shown.filter((r) => r.permitSoon).length;

async function save(r: any, key: string, fields: {[id: string]: any}) {
const k = r.id + key;
setBusy((b) => ({...b, [k]: 'saving'}));
try { await jobs.updateRecordAsync(r.rec, fields); setBusy((b) => { const n = {...b}; delete n[k]; return n; }); }
catch (e: any) { setBusy((b) => ({...b, [k]: 'error:' + (e && e.message ? e.message : 'Could not save')})); }
}
const setF = (r: any, key: string, v: any) => { if (jf[key]) save(r, key, {[jf[key].id]: v}); };
const dis = (r: any, key: string) => !canEdit || !jf[key] || busy[r.id + key] === 'saving';
const open = (rec: any) => { if (canExpand && rec) expandRecord(rec); };
const errors = Object.keys(busy).filter((k) => busy[k].indexOf('error:') === 0).map((k) => busy[k].slice(6));
const miss = (r: any, label: string) => r.gaps.indexOf(label) >= 0;

const cb = (r: any, key: string, label: string, due: boolean) => {
const on = !!val(r.rec, jf[key]);
return <button className={'pw-cb' + (on ? ' on' : due ? ' due' : '')} disabled={dis(r, key)} aria-label={label + ' for ' + r.name} title={label}
onClick={() => setF(r, key, !on)}>{on ? '✓' : ''}</button>;
};
const mail = (r: any) => {
const reviewer = str(r.rec, jf.reviewer).split(/[,;\s]+/).filter((e) => /@/.test(e));
const archs = ((val(r.rec, jf.archs) || []) as any[]).map((v: any) => emailOf[v.id]).filter(Boolean);
const to = Array.from(new Set(archs.concat(reviewer)));
const logNo = str(r.rec, jf.logNo).trim();
const sub = iso(val(r.rec, jf.submittal));
const subject = 'Permit status - ' + r.name + (logNo ? ' - Log #' + logNo : '');
const body = 'Hi all,\n\nChecking in on the permit for ' + r.name + (logNo ? ' (Log #' + logNo + ')' : '') + (sub ? ', last submitted ' + shortDate(sub) : '') +
'. Can you let us know where the review stands and whether there are any comments we need to address?\n\nThank you,';
if (!to.length) return <span className="pw-btn off" title="No architect / engineer or plan reviewer email on this job">Email</span>;
const href = 'mailto:' + to.join(',') + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
return <a className="pw-btn" href={href} target="_blank" rel="noreferrer" title={'Opens your email to: ' + to.join(', ')}>Email</a>;
};
const daysCell = (r: any) => {
const ds = val(r.rec, jf.daysSince);
if (typeof ds !== 'number') return <span className="pw-sub">no log date</span>;
const done = !!iso(val(r.rec, jf.ready));
return <div title={done ? 'Days from permit log date to permit ready' : 'Days since the permit log date (not ready yet)'}>
<span className={'pw-days ' + (done ? 'done' : 'open')}>{ds}</span><span className="pw-sub">{done ? 'to ready' : 'and counting'}</span></div>;
};
const tile = (label: string, n: number, sub: string, cls: string, onClick?: () => void) => (
<div className={'pw-tile' + (onClick ? ' click' : '')} onClick={onClick}><div className="pw-eye">{label}</div><b className={cls}>{n}</b><span>{sub}</span></div>
);
const COLS = 17;

return (
<div className="pw" style={{['--orange' as any]: ORANGE} as any}>
<style>{CSS}</style>
<div className="pw-wrap">
<header className="pw-head">
<div className="pw-brand">
<CsMark size={44} />
<div><div className="pw-eye or">{BRAND_NAME ? BRAND_NAME + ' · ' : ''}Planning, Bidding & Estimating jobs</div><h1 className="pw-title">Precon Weekly Review</h1></div>
</div>
<div className="pw-eye">{new Date().toLocaleDateString('en-US', {weekday: 'long', month: 'long', day: 'numeric'})}</div>
</header>

<div className="pw-tiles">
{tile('Planning', inMarket.filter((r) => r.status === 'Planning').length, 'jobs', '')}
{tile('Bidding', inMarket.filter((r) => r.status === 'Bidding').length, 'jobs', '')}
{tile('Estimating', inMarket.filter((r) => r.status === 'Estimating').length, 'jobs', '')}
{tile('Open gaps', gapTotal, 'across precon checks', gapTotal ? 'or' : 'gr', () => setGapsOnly(!gapsOnly))}
{tile('Permit not updated 7d', stale, 'jobs', stale ? 'red' : 'gr')}
{tile('No log in 7d', noLog, 'jobs', noLog ? 'red' : 'gr')}
{tile('Permit due ≤30d', soon, 'projected, not received', soon ? 'or' : '')}
</div>

<div className="pw-bar2">
<div className="pw-chips">
{STAGES.map((s) => (
<button key={s} className={'pw-chip' + (stages.indexOf(s) >= 0 ? ' on' : '')}
onClick={() => setStages(stages.indexOf(s) >= 0 ? stages.filter((x) => x !== s) : stages.concat([s]))}>{s} · {inMarket.filter((r) => r.status === s).length}</button>
))}
<span style={{width: 8}} />
{markets.map((m) => (
<button key={m} className={'pw-chip' + (market === m ? ' on' : '')} onClick={() => setMarket(market === m ? 'all' : m)}>{m === 'DEN' ? 'Denver' : m === 'SD' ? 'San Diego' : m}</button>
))}
<button className={'pw-chip' + (market === 'all' ? ' on' : '')} onClick={() => setMarket('all')}>All markets</button>
<span style={{width: 8}} />
<button className={'pw-chip' + (gapsOnly ? ' on' : '')} onClick={() => setGapsOnly(!gapsOnly)}>Gaps only</button>
</div>
<div className="pw-chips">
<span className="pw-eye">In order of projected permit date</span>
<input className="pw-search" placeholder="Search job…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search job" />
</div>
</div>
{errors.length > 0 && <div className="pw-err">{errors[0]}</div>}

<div className="pw-tw">
<table className="pw-t">
<thead>
<tr>
<th className="grp" />
<th className="grp gl" colSpan={3}>Permit</th>
<th className="grp gl" colSpan={7}>Plans & city submittal</th>
<th className="grp gl" colSpan={3}>Permit ready & received</th>
<th className="grp gl" colSpan={3}>Follow-up</th>
</tr>
<tr>
<th>Job</th>
<th className="gl" title="Where the permit is: Not started > Drafting > Submitted > In review > Comments received > Resubmitted > Ready to pay > Issued">Permit stage</th>
<th title="Best current guess of the permit date (the list is in this order)">Projected permit</th>
<th title="Permit notes, with when any permit field was last updated">Permit notes · last updated</th>
<th className="gl" title="From the job (not editable here)">Plan set</th>
<th className="c" title="Plans logged with the city">Logged</th>
<th>Log #</th>
<th title="Date the plans were logged with the city (the day count starts here)">Permit log date</th>
<th className="c" title="Plan comments received from the city">Comments</th>
<th>Most recent submittal</th>
<th>Plan reviewer email</th>
<th className="gl" title="Date the city says the permit is ready (to pay / pick up)">Permit ready</th>
<th className="c" title="Days from the permit log date to permit ready (or to today while not ready)">Days</th>
<th title="Date the permit was actually received">Actual received</th>
<th className="gl c" title="Email the architects, engineers and plan reviewer from your mail app">Email</th>
<th title="Most recent Daily Log entry">Last log</th>
<th className="c">Gaps</th>
</tr>
</thead>
<tbody>
{STAGES.filter((s) => stages.indexOf(s) >= 0).map((s) => {
const rows = sortRows(shown.filter((r) => r.status === s));
if (!rows.length) return null;
return (
<React.Fragment key={s}>
<tr className="grow"><td colSpan={COLS}><i />{s}<small>{rows.length} jobs · {rows.reduce((n, r) => n + r.gaps.length, 0)} gaps</small></td></tr>
{rows.map((r) => {
const issued = r.stage === 'Issued';
const plan = str(r.rec, jf.planSet);
const llNote = r.ll ? str(r.ll, lf.notes) : '';
const updOld = r.updDays === null || r.updDays > 7;
return (
<tr key={r.id} className="jr">
<td><span className="pw-job" onClick={() => open(r.rec)} title="Open the job">{r.name}</span>
<span className={'pw-sub' + (r.permitSoon ? ' or' : '')}>{r.market === 'DEN' ? 'Denver' : r.market}{r.actual ? ' · permit received ' + shortDate(r.actual) : ''}</span></td>
<td className="gl">
<select className={'pw-sel' + (issued ? ' issued' : '') + (miss(r, 'Permit stage') ? ' miss' : '')} value={r.stage} disabled={dis(r, 'stage')}
aria-label={'Permit stage for ' + r.name} onChange={(e) => setF(r, 'stage', e.target.value ? {name: e.target.value} : null)}>
<option value="">Not set</option>
{stageChoices.map((o) => <option key={o} value={o}>{o}</option>)}
</select>
</td>
<td><DateIn value={r.proj} disabled={dis(r, 'proj')} label={'Projected permit date for ' + r.name} miss={miss(r, 'Projected permit date')} onSave={(v) => setF(r, 'proj', v || null)} /></td>
<td><TextIn wide value={str(r.rec, jf.notes)} disabled={dis(r, 'notes')} label={'Permit notes for ' + r.name} onSave={(v) => setF(r, 'notes', v)} />
<span className={'pw-sub' + (updOld ? ' red' : '')}>{r.updRaw ? 'Updated ' + stamp(r.updRaw) + ' · ' + ago(r.updDays) : 'Never updated'}</span></td>
<td className="gl"><span className={'pw-plan' + (plan ? '' : ' none')}>{plan || 'No plans'}</span></td>
<td className="c">{cb(r, 'logged', 'Plans logged', miss(r, 'Plans logged'))}</td>
<td><TextIn value={str(r.rec, jf.logNo)} disabled={dis(r, 'logNo')} label={'Log # for ' + r.name} miss={miss(r, 'Log #')} onSave={(v) => setF(r, 'logNo', v)} /></td>
<td><DateIn value={iso(val(r.rec, jf.logDate))} disabled={dis(r, 'logDate')} label={'Permit log date for ' + r.name} miss={miss(r, 'Permit log date')} onSave={(v) => setF(r, 'logDate', v || null)} /></td>
<td className="c">{cb(r, 'comments', 'Plan comments received', miss(r, 'Comments received box'))}</td>
<td><DateIn value={iso(val(r.rec, jf.submittal))} disabled={dis(r, 'submittal')} label={'Most recent submittal for ' + r.name} miss={miss(r, 'Most recent submittal')} onSave={(v) => setF(r, 'submittal', v || null)} /></td>
<td><TextIn wide value={str(r.rec, jf.reviewer)} disabled={dis(r, 'reviewer')} label={'Plan reviewer email for ' + r.name} miss={miss(r, 'City reviewer email')}
onSave={(v) => { if (v === '' || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) setF(r, 'reviewer', v || null); else setBusy((b) => ({...b, [r.id + 'reviewer']: 'error:Plan reviewer email must be one email address (' + r.name + ')'})); }} /></td>
<td className="gl"><DateIn value={iso(val(r.rec, jf.ready))} disabled={dis(r, 'ready')} label={'Permit ready date for ' + r.name} onSave={(v) => setF(r, 'ready', v || null)} /></td>
<td className="c">{daysCell(r)}</td>
<td><DateIn value={r.actual} disabled={dis(r, 'actual')} label={'Actual permit received date for ' + r.name} miss={miss(r, 'Actual permit received date')} onSave={(v) => setF(r, 'actual', v || null)} /></td>
<td className="gl c">{mail(r)}</td>
<td title={llNote}>{r.ll ? <span className={'pw-log' + (r.logDays !== null && r.logDays > 7 ? ' old' : '')} style={{cursor: 'pointer'}} onClick={() => open(r.ll)}>{ago(r.logDays)}</span>
: <span className="pw-log old">No logs</span>}
{r.ll && <span className="pw-sub">{str(r.ll, lf.by) || ''}</span>}</td>
<td className="c" title={r.gaps.length ? 'Missing: ' + r.gaps.join(', ') : 'Nothing missing'}><span className={'pw-gaps ' + (r.gaps.length ? 'bad' : 'ok')}>{r.gaps.length}</span></td>
</tr>
);
})}
</React.Fragment>
);
})}
{shown.length === 0 && <tr><td colSpan={COLS} className="pw-empty">No jobs match these filters.</td></tr>}
</tbody>
</table>
</div>
<div className="pw-how">
Jobs are in order of projected permit date. Everything except plan set saves straight to the job. Highlighted outlines are gaps: a permit stage and projected permit date on every job; once submitted (Submitted through Ready to pay)
the logged box, Log #, permit log date, most recent submittal and plan reviewer email; the comments box when comments are received; the actual received date once Issued. Hover the gap count to see what's missing.
Days counts from the permit log date to permit ready (highlighted while still waiting). Email opens your mail app to the job's architects, engineers and plan reviewer.
</div>
<footer className="pw-foot"><b>CORNERSTAKE HQ</b><span>{BRAND_NAME ? 'Prepared for ' + BRAND_NAME + ' · ' : ''}Internal</span><span>{new Date().toLocaleDateString('en-US', {month: 'long', day: 'numeric', year: 'numeric'})}</span></footer>
</div>
<div className="pw-fbar" />
</div>
);
}

function App() {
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
const jobs = base.getTableByIdIfExists(T.jobs) || base.tables[0];
const logT = base.getTableByIdIfExists(T.log);
const vendT = base.getTableByIdIfExists(T.vendors);
if (!jobs) return <div style={{padding: 24}}>This page needs the Job Name table.</div>;
return <Main jobs={jobs} logT={logT} vendT={vendT} />;
}

initializeBlock({interface: () => <App />});
