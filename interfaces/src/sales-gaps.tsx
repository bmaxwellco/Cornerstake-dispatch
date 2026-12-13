import React, {useEffect, useState} from 'react';
import {initializeBlock, useBase, useRecords, expandRecord} from '@airtable/blocks/interface/ui';

const T = {jobs: 'tblvUqxhBS6JYmRU1', rend: 'tblxXsxX6o4lnlZC2'};
const J: {[k: string]: string} = {
name: 'fldreXXwWHylHOUEA', addr: 'flds63rwN7qaS9HMu', status: 'fldQJB69iG4WhALOC', type: 'fld9CbJqseYlwg3eL', market: 'fldxbI8TOvM3COzvV',
id: 'fldcpGSV9PLa1VjE8', specBook: 'fldxHNXriwplZ9Hyz', lookBook: 'fldgOJ5lpsRWGIIDp', lookOk: 'fldeniYWwxgzuE3fE',
beds: 'fldmbS0Kj45VumNFE', baths: 'fldq8TuuZakT4Kt8b', lot: 'fldxlXyO8LvSXtWRW',
soon: 'fldsZD8jUqfn8LKp5', sign: 'fldzyKX2hzDCNVX4Z', insp: 'fldAvD6Jx8DQIZPqo', sewer: 'fldmhPjW1qCzFaMu3', stage: 'fldJ5nlZuNSaGcbxa',
ready: 'fldKn1RivZHyrJLoW', agree: 'fld9J5ef1X4ABmq3V', sale: 'fldrPzk3wSTMitYYy', contract: 'fldKn7shzVP8We7Ig', close: 'fldSY9EFJUXPeS4u7',
target: 'fldFZbrCGvtVkidhO', saleDate: 'fld4khWEfGw92aTxP', kSoon: 'fldLdDz7TJX5RJVNo', kPriv: 'fld1TOzNS5IMpJCoc', kList: 'fldALFc7GJyjmLT8H', coStart: 'fld2n242yJqVR5hQ5',
};
const R: {[k: string]: string} = {job: 'fldKChA0kgaBezrpi', status: 'fldpGYQdC0424bC0g', inBook: 'fldIAeyeAqdiTJ6pe', caption: 'fldA5tithV9s5c9Up', name: 'fldwIPjs71cgTDkXr'};
const DONE_R = ['Draft Spec Sheet', 'Spec Sheet Review', 'Approved Spec Sheets'];
const ON_MARKET = ['Private Exclusive', 'Active - Listed', 'Under Contract', 'Presold'];
const LISTED = ['Active - Listed', 'Under Contract', 'Private Exclusive', 'Presold'];
const SOLD = ['Under Contract', 'Presold'];
const STAGES = ['Punch List - complete', 'Under Construction', 'Bidding', 'Planning', 'Estimating', 'On Hold', 'Complete'];
const STAGE_LABEL: {[k: string]: string} = {'Punch List - complete': 'Punch List'};
const DEFAULT_ON = ['Punch List - complete', 'Under Construction'];
const ASK: {[k: string]: {title: string; note: string; fields: [string, string][]}} = {
'Coming Soon': {title: 'Coming Soon', note: 'When do we plan to list it?', fields: [['target', 'Target list date']]},
'Under Contract': {title: 'Under Contract', note: 'Contract signed. Add the dates so the close shows on the page.', fields: [['contract', 'Contract date'], ['close', 'Projected close']]},
'Presold': {title: 'Presold', note: 'Sold before listing. Add the contract and projected close.', fields: [['contract', 'Contract date'], ['close', 'Projected close']]},
'Closed': {title: 'Sold', note: 'Add the sale date. Closed jobs drop off this page.', fields: [['saleDate', 'Sale date']]},
};
const FONTS = 'https://fonts.googleapis.com/css2?family=Inter+Tight:wght@400;500;600;700&display=swap';

function val(rec: any, fld: any): any { try { return rec && fld ? rec.getCellValue(fld) : null; } catch (e) { return null; } }
function str(rec: any, fld: any): string { try { return rec && fld ? (rec.getCellValueAsString(fld) || '') : ''; } catch (e) { return ''; } }
function files(rec: any, fld: any): any[] { const v = val(rec, fld); return Array.isArray(v) ? v.filter((a: any) => a && a.url) : []; }
function num(rec: any, fld: any): number { const v = val(rec, fld); return typeof v === 'number' ? v : 0; }
function iso(v: any): string { return v ? String(v).slice(0, 10) : ''; }
function shortDate(v: any): string {
if (!v) return '';
const d = new Date(iso(v) + 'T12:00:00');
return isNaN(d.getTime()) ? '' : d.toLocaleDateString('en-US', {month: 'short', day: 'numeric', year: '2-digit'});
}
function stageOf(s: string): number {
if (s === 'Planning' || s === 'On Hold') return 1;
if (s === 'Bidding') return 2;
if (s === 'Under Construction') return 3;
if (s === 'Punch List - complete') return 4;
if (s === 'Complete') return 5;
return 0;
}
function cleanJob(n: string): string { return (n || '').replace(/\s*\(\d+\)\s*/g, ' ').replace(/\s+/g, ' ').trim(); }

type Ctx = {rec: any; jf: any; rends: any[]; rf: any; stage: number; near: boolean; mkt: boolean; soon: boolean; priv: boolean; pre: boolean};
type Item = {key: string; group: string; label: string; full: string; owner: string; field?: string;
due: (c: Ctx) => boolean; ok?: (c: Ctx) => boolean; show?: (c: Ctx) => string; tip?: (c: Ctx) => string};

const ITEMS: Item[] = [
{key: 'rend', group: 'Marketing', label: 'Renderings', full: 'Renderings approved', owner: 'Interior Design', due: (c) => c.stage >= 1,
ok: (c) => { const live = c.rends.filter((r) => str(r, c.rf.status) !== 'N/A'); return live.length > 0 && live.every((r) => DONE_R.indexOf(str(r, c.rf.status)) >= 0); },
show: (c) => { const live = c.rends.filter((r) => str(r, c.rf.status) !== 'N/A'); const d = live.filter((r) => DONE_R.indexOf(str(r, c.rf.status)) >= 0).length; return live.length && d < live.length ? d + '/' + live.length : ''; },
tip: (c) => { const live = c.rends.filter((r) => str(r, c.rf.status) !== 'N/A'); return live.length ? live.filter((r) => DONE_R.indexOf(str(r, c.rf.status)) >= 0).length + ' of ' + live.length + ' renderings approved' : 'No Renderings rows yet'; }},
{key: 'spec', group: 'Marketing', label: 'Spec Book', full: 'Spec book', owner: 'Interior Design', due: (c) => c.stage >= 2,
ok: (c) => files(c.rec, c.jf.specBook).length > 0, tip: () => 'Spec Book PDF on the job'},
{key: 'look', group: 'Marketing', label: 'Look Book', full: 'Look book made', owner: 'Sales Assistant', due: (c) => c.mkt,
ok: (c) => files(c.rec, c.jf.lookBook).length > 0, tip: () => 'Look Book PDF on the job'},
{key: 'caps', group: 'Marketing', label: 'Captions', full: 'Look book captions', owner: 'Sales Assistant', due: (c) => c.mkt,
ok: (c) => { const b = c.rends.filter((r) => !!val(r, c.rf.inBook)); return b.length > 0 && b.every((r) => str(r, c.rf.caption).trim()); },
show: (c) => { const b = c.rends.filter((r) => !!val(r, c.rf.inBook)); const d = b.filter((r) => str(r, c.rf.caption).trim()).length; return b.length && d < b.length ? d + '/' + b.length : ''; },
tip: (c) => { const b = c.rends.filter((r) => !!val(r, c.rf.inBook)); return b.length ? b.filter((r) => str(r, c.rf.caption).trim()).length + ' of ' + b.length + ' look-book renderings have a Marketing Caption' : 'No renderings ticked In Look Book'; }},
{key: 'lookOk', group: 'Marketing', label: 'Look Book OK', full: 'Look book approved (CEO)', owner: 'CEO', field: 'lookOk', due: (c) => c.mkt},
{key: 'web', group: 'Marketing', label: 'Website Info', full: 'Website info', owner: 'Sales Assistant', due: (c) => c.mkt,
ok: (c) => num(c.rec, c.jf.beds) > 0 && num(c.rec, c.jf.baths) > 0 && num(c.rec, c.jf.lot) > 0, tip: () => 'Beds, Baths and Lot SF filled in for the website'},
{key: 'soon', group: 'Signage', label: 'Presale Sign', full: 'Presale sign', owner: 'Sales Assistant', field: 'soon', due: (c) => c.soon},
{key: 'sign', group: 'Signage', label: 'For Sale', full: 'For Sale sign', owner: 'Sales Assistant', field: 'sign', due: (c) => c.near && !c.priv && !c.pre},
{key: 'market', group: 'Market', label: 'On Market', full: 'On market (private exclusive, listed or presold)', owner: 'CEO', due: (c) => c.mkt,
ok: (c) => ON_MARKET.indexOf(str(c.rec, c.jf.sale)) >= 0, tip: (c) => 'Sale Status: ' + (str(c.rec, c.jf.sale) || 'not set') + '. Due when framing is done (drywall starts).'},
{key: 'insp', group: 'Listing Prep', label: 'Home Insp.', full: 'Home inspection', owner: 'Sales Assistant', field: 'insp', due: (c) => c.near && !c.pre},
{key: 'sewer', group: 'Listing Prep', label: 'Sewer Scope', full: 'Sewer scope', owner: 'Sales Assistant', field: 'sewer', due: (c) => c.near && !c.pre},
{key: 'stage', group: 'Listing Prep', label: 'Staging', full: 'Staging', owner: 'Sales Assistant', field: 'stage', due: (c) => c.near && !c.pre},
{key: 'ready', group: 'Listing Prep', label: 'Listing Ready', full: 'Listing ready (photos, copy)', owner: 'Sales Assistant', field: 'ready', due: (c) => c.near && !c.pre},
{key: 'agree', group: 'Listing Prep', label: 'Listing Agmt', full: 'Listing agreement', owner: 'CEO', field: 'agree', due: (c) => c.near && !c.pre},
{key: 'listed', group: 'Listing Prep', label: 'Listed', full: 'Listed', owner: 'Sales Assistant', due: (c) => c.near && !c.pre,
ok: (c) => LISTED.indexOf(str(c.rec, c.jf.sale)) >= 0, tip: (c) => 'Sale Status: ' + (str(c.rec, c.jf.sale) || 'not set') + '. Private Exclusive and Presold count; they never need list dates.'},
];
const GROUPS = ['Marketing', 'Signage', 'Market', 'Listing Prep'];
const GROUP_TIP: {[k: string]: string} = {
'Marketing': 'Renderings due from Planning, spec book from Bidding; look book, captions and website info when framing is done (Drywall Hang start on the schedule).',
'Signage': 'Presale sign due at Permit Received on the schedule; For Sale sign with listing prep (not on Private Exclusive or Presold).',
'Market': 'On the market (Private Exclusive, listed or Presold) once framing is done (Drywall Hang start on the schedule).',
'Listing Prep': 'Due 20 days before the CO inspection on the schedule, at Punch List, or once the home is Active - Listed / Under Contract. Not needed on Presold homes.',
};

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
.sg{--orange:#0E9F8E;--bg:#14171A;--panel:#1B1F23;--panel2:#22272C;--line:#2B3137;--border:#3A4149;--ink:#F6F6F3;--muted:#9AA0A6;--dim:#5E5C58;--green:#7FB38A;
--display:'Inter Tight',Inter,'Segoe UI',system-ui,sans-serif;--text:'Inter Tight',Inter,'Segoe UI',system-ui,sans-serif;
position:absolute;inset:0;overflow:auto;background:var(--bg);color:var(--ink);font:400 13px/1.4 var(--text);-webkit-font-smoothing:antialiased}
.sg *{box-sizing:border-box}
.sg button{font-family:var(--text)}
.sg-wrap{padding:20px 22px 0;min-width:900px}
.sg-head{display:flex;justify-content:space-between;align-items:flex-end;gap:20px;padding-bottom:16px;border-bottom:1px solid var(--line)}
.sg-brand{display:flex;align-items:center;gap:14px}
.sg-eye{font:600 10px/1.3 var(--text);letter-spacing:.2em;text-transform:uppercase;color:var(--muted)}
.sg-eye.or{color:var(--orange)}
.sg-title{font:600 28px/1.1 var(--display);margin:3px 0 0}
.sg-kpi{text-align:right}
.sg-kpi b{font:500 30px/1.1 var(--display);display:block;margin-top:4px}
.sg-kpi b span{color:var(--muted);font-size:20px}
.sg-kpi .s{font-size:11.5px;color:var(--muted)}
.sg-reports{display:flex;align-items:center;gap:8px;padding:14px 0}
.sg-tab{border:1px solid var(--orange);background:transparent;color:var(--ink);font:700 10.5px var(--text);letter-spacing:.14em;text-transform:uppercase;padding:7px 12px;cursor:pointer;border-radius:3px}
.sg-tab.on{background:var(--orange);color:#14171A}
.sg-note{font-size:11.5px;color:var(--muted);margin-left:6px}
.sg-panel{background:var(--panel);border:1px solid var(--line);border-top:2px solid var(--orange);border-radius:4px;padding:14px 16px;margin-bottom:18px}
.sg-bar{display:grid;grid-template-columns:230px 1fr 60px;align-items:center;gap:12px;padding:4px 0;font-size:12.5px}
.sg-bar small{color:var(--muted);font-size:10.5px;margin-left:6px}
.sg-track{height:4px;background:#2B3137;border-radius:2px;overflow:hidden}
.sg-track i{display:block;height:100%;background:var(--orange)}
.sg-bar b{text-align:right;font-weight:600;font-variant-numeric:tabular-nums}
.sg-people{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:14px}
.sg-person h3{font:500 16px var(--display);margin:0 0 6px;display:flex;justify-content:space-between}
.sg-person h3 span{color:var(--orange);font:700 13px var(--text)}
.sg-pi{display:flex;justify-content:space-between;gap:8px;padding:5px 0;border-bottom:1px solid var(--line);font-size:12.5px;cursor:pointer}
.sg-pi:hover b{color:var(--orange)}
.sg-pi span{color:var(--muted);text-align:right}
.sg-list{width:100%;border-collapse:collapse;font-size:12.5px}
.sg-list th{font:600 9.5px var(--text);letter-spacing:.14em;text-transform:uppercase;color:var(--muted);text-align:left;padding:6px 8px;border-bottom:1px solid var(--border)}
.sg-list td{padding:7px 8px;border-bottom:1px solid var(--line);vertical-align:top}
.sg-list a{color:var(--ink);text-decoration:underline;text-decoration-color:var(--orange);text-underline-offset:3px}
.sg-sel{background:var(--panel2);color:var(--ink);border:1px solid var(--border);border-radius:3px;padding:3px 6px;font:600 12px var(--text)}
.sg-miss{color:var(--orange)}
.sg-bar2{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;margin:4px 0 10px}
.sg-chips{display:flex;flex-wrap:wrap;gap:6px}
.sg-chip{border:1px solid var(--border);background:transparent;color:var(--muted);border-radius:999px;padding:4px 11px;font:600 11.5px var(--text);cursor:pointer}
.sg-chip.on{border-color:var(--orange);color:var(--orange);background:rgba(14,159,142,.08)}
.sg-tw{border:1px solid var(--line);border-radius:4px;background:var(--panel);overflow-x:auto}
.sg-t{border-collapse:collapse;width:100%;min-width:1180px}
.sg-t th{font:600 9px/1.25 var(--text);letter-spacing:.1em;text-transform:uppercase;color:var(--muted);padding:6px 4px;text-align:center;border-bottom:1px solid var(--border);cursor:help}
.sg-t th.grp{color:var(--orange);letter-spacing:.18em;font-size:9.5px;border-bottom:1px solid var(--orange);padding:10px 4px 6px}
.sg-t th.gl,.sg-t td.gl{border-left:1px solid var(--border)}
.sg-t th:first-child,.sg-t td:first-child{text-align:left;padding-left:12px;width:200px}
.sg-t td{padding:7px 4px;border-bottom:1px solid var(--line);text-align:center;height:34px}
.sg-t tr.grow td{background:#171B1F;font:700 11px var(--text);letter-spacing:.14em;text-transform:uppercase;text-align:left;padding:10px 12px;border-bottom:1px solid var(--orange)}
.sg-t tr.grow td i{display:inline-block;width:7px;height:7px;background:var(--orange);margin-right:8px}
.sg-t tr.grow small{color:var(--muted);font-weight:400;letter-spacing:0;text-transform:none;margin-left:6px}
.sg-t tbody tr.jr:hover td{background:#20252A}
.sg-job{font-weight:700;cursor:pointer;white-space:nowrap}
.sg-job:hover{color:var(--orange)}
.sg-sub{display:block;font:400 10.5px var(--text);color:var(--muted)}
.sg-ok{color:var(--green);font-size:13px}
.sg-dot{display:inline-block;width:8px;height:8px;border-radius:50%;background:var(--orange)}
.sg-na{color:var(--dim)}
.sg-frac{font:600 11px var(--text);color:var(--orange)}
.sg-cb{width:15px;height:15px;border:1.5px solid var(--dim);border-radius:2px;background:transparent;cursor:pointer;padding:0;display:inline-grid;place-items:center;color:#14171A;font-size:11px;line-height:1}
.sg-cb.due{border-color:var(--orange)}
.sg-cb.on{background:var(--green);border-color:var(--green)}
.sg-cb:disabled{cursor:default;opacity:.6}
.sg-pill{display:inline-block;border:1px solid var(--border);border-radius:999px;padding:1px 8px;font:600 10.5px var(--text);white-space:nowrap}
.sg-pill.live{border-color:var(--green);color:var(--green)}
.sg-empty{padding:30px;color:var(--muted);text-align:center}
.sg-how{font-size:11.5px;color:var(--muted);padding:10px 2px;line-height:1.5}
.sg-err{color:#E3826B;font-size:12px;padding:6px 0}
.sg-foot{display:flex;justify-content:space-between;font-size:11px;color:var(--muted);padding:22px 0 12px}
.sg-foot b{color:var(--ink);letter-spacing:.3em}
.sg-fbar{height:6px;background:var(--orange)}
.sg-salecell{display:flex;flex-direction:column;align-items:center;gap:2px}
.sg-sel.live{border-color:var(--green);color:var(--green)}
.sg-sel.pe{border-color:var(--orange);color:var(--orange)}
.sg-date{background:var(--panel2);color:var(--ink);border:1px solid var(--border);border-radius:3px;padding:3px 5px;font:600 12px var(--text);width:132px;color-scheme:dark}
.sg-date:focus,.sg-sel:focus{outline:1px solid var(--orange)}
.sg-kick{color:var(--muted);white-space:nowrap}
.sg-misscell{min-width:240px;white-space:nowrap;font-size:12px}
.sg-list td{vertical-align:middle}
.sg-modal-bg{position:fixed;inset:0;background:rgba(0,0,0,.6);display:grid;place-items:center;z-index:50}
.sg-modal{background:var(--panel);border:1px solid var(--border);border-top:3px solid var(--orange);border-radius:6px;padding:18px 20px;width:340px;max-width:92vw}
.sg-modal h2{font:500 22px var(--display);margin:4px 0 4px}
.sg-modal p{color:var(--muted);font-size:12.5px;margin:0 0 12px}
.sg-modal label{display:block;margin-bottom:10px}
.sg-modal .sg-date{width:100%;font-size:14px;padding:6px 8px;margin-top:4px}
.sg-btns{display:flex;gap:8px;justify-content:flex-end;margin-top:6px}
.sg-btn{border:1px solid var(--border);background:transparent;color:var(--ink);border-radius:999px;padding:6px 14px;font:600 12.5px var(--text);cursor:pointer}
.sg-btn.go{background:var(--orange);border-color:var(--orange);color:#14171A;font-weight:700}
.sg-btn:disabled{opacity:.5;cursor:default}
`;

function DateIn({value, disabled, label, onSave}: {value: string; disabled: boolean; label: string; onSave: (v: string) => void}) {
const [v, setV] = useState(value);
useEffect(() => { setV(value); }, [value]);
return (
<input type="date" className="sg-date" value={v} disabled={disabled} aria-label={label}
onChange={(e) => setV(e.target.value)}
onBlur={() => { if (v !== value && (v === '' || /^\d{4}-\d{2}-\d{2}$/.test(v))) onSave(v); }} />
);
}

function Main({jobs, rend}: {jobs: any; rend: any}) {
const only = (t: any, ids: {[k: string]: string}) => (t ? Object.keys(ids).map((k) => ids[k]).filter((id) => t.getFieldIfExists(id)) : []);
const jRecs: any[] = useRecords(jobs, {fields: only(jobs, J)}) as any;
const rRecs: any[] = ((useRecords(rend, {fields: only(rend, R)}) as any) || []);
const jf: any = {}; Object.keys(J).forEach((k) => (jf[k] = jobs.getFieldIfExists(J[k])));
const rf: any = {}; Object.keys(R).forEach((k) => (rf[k] = rend ? rend.getFieldIfExists(R[k]) : null));
const [tab, setTab] = useState('list');
const [market, setMarket] = useState('all');
const [stages, setStages] = useState<string[]>(DEFAULT_ON);
const [gapsOnly, setGapsOnly] = useState(false);
const [busy, setBusy] = useState<{[k: string]: string}>({});
const [ask, setAsk] = useState<{r: any; to: string; vals: {[k: string]: string}} | null>(null);
useEffect(() => {
try {
if (!document.getElementById('sg-fonts')) { const l = document.createElement('link'); l.id = 'sg-fonts'; l.rel = 'stylesheet'; l.href = FONTS; document.head.appendChild(l); }
} catch (e) { return; }
}, []);
let canEdit = true; try { canEdit = jobs.hasPermissionToUpdateRecords(); } catch (e) { canEdit = true; }
let canExpand = false; try { canExpand = jobs.hasPermissionToExpandRecords(); } catch (e) { canExpand = false; }

const rendByJob: {[id: string]: any[]} = {};
rRecs.forEach((r) => ((val(r, rf.job) || []) as any[]).forEach((l: any) => (rendByJob[l.id] = rendByJob[l.id] || []).push(r)));
const todayIso = new Date().toLocaleDateString('en-CA');
const passed = (v: any) => !!v && iso(v) <= todayIso;

const all = (jRecs || []).filter((r) => str(r, jf.status) !== 'Template' && !/^homeowner/i.test(str(r, jf.type)) && str(r, jf.sale) !== 'Closed').map((rec) => {
const status = str(rec, jf.status);
const stage = stageOf(status);
const sale = str(rec, jf.sale);
const kSoon = iso(val(rec, jf.kSoon)), kPriv = iso(val(rec, jf.kPriv)), kList = iso(val(rec, jf.kList));
const priv = sale === 'Private Exclusive';
const pre = sale === 'Presold';
const live = sale === 'Active - Listed' || sale === 'Under Contract';
const soon = kSoon ? passed(kSoon) : stage >= 3;
const mkt = (kPriv ? passed(kPriv) : stage >= 3) || priv || pre || live || stage >= 4;
const near = (kList ? passed(kList) : false) || stage >= 4 || live;
const c: Ctx = {rec, jf, rends: rendByJob[rec.id] || [], rf, stage, near, mkt, soon, priv, pre};
const cells = ITEMS.map((it) => {
const done = it.field ? !!val(rec, jf[it.field]) : (it.ok ? it.ok(c) : false);
const due = it.due(c);
return {it, done, due, gap: due && !done, show: it.show ? it.show(c) : '', tip: it.tip ? it.tip(c) : ''};
});
const idNames = ((val(rec, jf.id) || []) as any[]).map((x: any) => x.name).filter(Boolean);
return {rec, id: rec.id, name: cleanJob(str(rec, jf.addr).trim() || str(rec, jf.name)), status, stage, sale, market: str(rec, jf.market) || 'No market', cells,
gaps: cells.filter((x) => x.gap).length, idName: idNames.join(', '), kPriv, kList, co: iso(val(rec, jf.coStart))};
});
const markets = Array.from(new Set(all.map((r) => r.market))).sort();
const inMarket = all.filter((r) => market === 'all' || r.market === market);
const shown = inMarket.filter((r) => stages.indexOf(r.status) >= 0 && (!gapsOnly || r.gaps > 0));
const totalGaps = shown.reduce((n, r) => n + r.gaps, 0);
const clean = shown.filter((r) => r.gaps === 0).length;
const ownerOf = (r: any, it: Item) => (it.owner === 'Interior Design' ? (r.idName || 'Interior Design') + ' · Interior Design' : it.owner === 'CEO' ? 'CEO' : 'Sales Assistant');

async function save(r: any, key: string, fields: {[id: string]: any}) {
const k = r.id + key;
setBusy((b) => ({...b, [k]: 'saving'}));
try { await jobs.updateRecordAsync(r.rec, fields); setBusy((b) => { const n = {...b}; delete n[k]; return n; }); return true; }
catch (e: any) { setBusy((b) => ({...b, [k]: 'error:' + (e && e.message ? e.message : 'Could not save')})); return false; }
}
function toggle(r: any, it: Item, cur: boolean) {
const f = jf[it.field || ''];
if (f) save(r, it.key, {[f.id]: !cur});
}
function pickSale(r: any, to: string) {
if (!jf.sale || to === r.sale) return;
const a = ASK[to];
if (a) {
const vals: {[k: string]: string} = {};
a.fields.forEach(([k]) => { vals[k] = iso(val(r.rec, jf[k])) || (k === 'target' ? iso(val(r.rec, jf.coStart)) : '') || ''; });
setAsk({r, to, vals});
} else save(r, 'sale', {[jf.sale.id]: to ? {name: to} : null});
}
async function confirmAsk() {
if (!ask) return;
const fields: {[id: string]: any} = {[jf.sale.id]: {name: ask.to}};
Object.keys(ask.vals).forEach((k) => { if (jf[k]) fields[jf[k].id] = ask.vals[k] || null; });
const ok = await save(ask.r, 'sale', fields);
if (ok) setAsk(null);
}
const setDate = (r: any, k: string, v: string) => { if (jf[k]) save(r, k, {[jf[k].id]: v || null}); };
const open = (r: any) => { if (canExpand) expandRecord(r.rec); };
const errors = Object.keys(busy).filter((k) => busy[k].indexOf('error:') === 0).map((k) => busy[k].slice(6));

const summary = ITEMS.map((it, i) => {
const dueRows = shown.filter((r) => r.cells[i].due);
return {it, miss: dueRows.filter((r) => r.cells[i].gap).length, of: dueRows.length};
}).filter((x) => x.miss > 0).sort((a, b) => b.miss - a.miss).slice(0, 8);
const maxOf = Math.max(1, ...summary.map((s) => s.of));

const people: {[k: string]: {job: any; it: Item}[]} = {};
shown.forEach((r) => r.cells.forEach((c: any) => { if (c.gap) (people[ownerOf(r, c.it)] = people[ownerOf(r, c.it)] || []).push({job: r, it: c.it}); }));
const peopleKeys = Object.keys(people).sort((a, b) => people[b].length - people[a].length);
const saleChoices: string[] = jf.sale && jf.sale.options && jf.sale.options.choices ? jf.sale.options.choices.map((c: any) => c.name) : [];

const saleSelect = (r: any) => (
<select className={'sg-sel' + (r.sale === 'Private Exclusive' ? ' pe' : ON_MARKET.indexOf(r.sale) >= 0 ? ' live' : '')} value={r.sale}
disabled={!canEdit || !jf.sale || busy[r.id + 'sale'] === 'saving'} aria-label={'Sale status for ' + r.name} onChange={(e) => pickSale(r, e.target.value)}>
<option value="">Not set</option>
{saleChoices.map((c) => <option key={c} value={c}>{c === 'Closed' ? 'Closed (sold)' : c}</option>)}
</select>
);
const saleNote = (r: any) => {
if (SOLD.indexOf(r.sale) >= 0) { const d = shortDate(val(r.rec, jf.close)); return d ? 'Close ' + d : 'No close date'; }
if (r.sale === 'Coming Soon') { const d = shortDate(val(r.rec, jf.target)); return d ? 'List ' + d : 'No list date'; }
if (r.sale === 'Private Exclusive') return 'Private, no list dates';
return '';
};
const cellEl = (r: any, c: any, gl: boolean) => {
const st = busy[r.id + c.it.key] || '';
let inner: any;
if (c.it.field) {
inner = (
<button className={'sg-cb' + (c.done ? ' on' : c.due ? ' due' : '')} disabled={!canEdit || st === 'saving'}
aria-label={c.it.full + ' for ' + r.name} onClick={() => toggle(r, c.it, c.done)}>{c.done ? '✓' : ''}</button>
);
} else if (c.done) inner = <span className="sg-ok">✓</span>;
else if (c.show) inner = <span className={c.due ? 'sg-frac' : 'sg-na'}>{c.show}</span>;
else if (c.due) inner = <span className="sg-dot" />;
else inner = <span className="sg-na">–</span>;
const tip = c.it.full + ' · ' + c.it.owner + (c.tip ? ' · ' + c.tip : '') + (c.done ? ' · done' : c.due ? ' · MISSING' : ' · not due yet');
return <td key={c.it.key} className={gl ? 'gl' : ''} title={tip}>{inner}</td>;
};
const kick = (r: any) => [r.kPriv && 'Private excl. ' + shortDate(r.kPriv), r.kList && 'List prep ' + shortDate(r.kList), r.co && 'CO ' + shortDate(r.co)].filter(Boolean).join(' · ');

return (
<div className="sg" style={{['--orange' as any]: ORANGE} as any}>
<style>{CSS}</style>
<div className="sg-wrap">
<header className="sg-head">
<div className="sg-brand">
<CsMark size={44} />
<div><div className="sg-eye or">{BRAND_NAME ? BRAND_NAME + ' · ' : ''}Sales Readiness</div><h1 className="sg-title">Sales Gaps</h1></div>
</div>
<div className="sg-kpi">
<div className="sg-eye">Jobs with nothing missing</div>
<b>{clean} <span>/ {shown.length}</span></b>
<div className="s">{totalGaps} gaps across these jobs</div>
</div>
</header>

<div className="sg-reports">
<span className="sg-eye" style={{marginRight: 6}}>Reports</span>
{([['sum', 'Gaps Summary'], ['person', 'By Person'], ['list', 'Job Status List']] as [string, string][]).map(([k, l]) => (
<button key={k} className={'sg-tab' + (tab === k ? ' on' : '')} onClick={() => setTab(k)}>{l}</button>
))}
<span className="sg-note">Uses the status filters below</span>
</div>

<div className="sg-panel">
{tab === 'sum' && (
<div>
<div className="sg-eye" style={{marginBottom: 8}}>Most common gaps</div>
{summary.length === 0 && <div className="sg-note" style={{margin: 0}}>Nothing missing on these jobs.</div>}
{summary.map((s) => (
<div key={s.it.key} className="sg-bar">
<span>{s.it.full}<small>{s.it.group}</small></span>
<div className="sg-track"><i style={{width: (100 * s.miss / maxOf) + '%'}} /></div>
<b>{s.miss} / {s.of}</b>
</div>
))}
</div>
)}
{tab === 'person' && (
<div className="sg-people">
{peopleKeys.length === 0 && <div className="sg-note" style={{margin: 0}}>Nothing missing on these jobs.</div>}
{peopleKeys.map((p) => (
<div key={p} className="sg-person">
<h3>{p}<span>{people[p].length}</span></h3>
{people[p].map((x, i) => (
<div key={i} className="sg-pi" onClick={() => open(x.job)}><b>{x.job.name}</b><span>{x.it.full}</span></div>
))}
</div>
))}
</div>
)}
{tab === 'list' && (
<div style={{overflowX: 'auto'}}>
<table className="sg-list">
<thead><tr><th>Job</th><th>Job status</th><th>Sale status</th><th title="From the schedule: Drywall Hang start">Private excl. kickoff</th><th title="From the schedule: 20 days before the CO inspection">List prep kickoff</th><th title="From the schedule: start of task 2105 Certificate of Occupancy">Projected CO</th><th>Target list</th><th>Contract</th><th>Projected close</th><th>Sale date</th><th>Missing now</th></tr></thead>
<tbody>
{shown.map((r) => {
const miss = r.cells.filter((c: any) => c.gap).map((c: any) => c.it.full);
const dis = !canEdit;
return (
<tr key={r.id}>
<td><span className="sg-job" onClick={() => open(r)}>{r.name}</span></td>
<td>{STAGE_LABEL[r.status] || r.status}</td>
<td>{saleSelect(r)}</td>
<td className="sg-kick">{shortDate(r.kPriv) || '–'}</td>
<td className="sg-kick">{shortDate(r.kList) || '–'}</td>
<td className="sg-kick">{shortDate(r.co) || '–'}</td>
<td><DateIn value={iso(val(r.rec, jf.target))} disabled={dis || !jf.target || r.sale === 'Private Exclusive'} label={'Target list date for ' + r.name} onSave={(v) => setDate(r, 'target', v)} /></td>
<td><DateIn value={iso(val(r.rec, jf.contract))} disabled={dis || !jf.contract} label={'Contract date for ' + r.name} onSave={(v) => setDate(r, 'contract', v)} /></td>
<td><DateIn value={iso(val(r.rec, jf.close))} disabled={dis || !jf.close} label={'Projected close for ' + r.name} onSave={(v) => setDate(r, 'close', v)} /></td>
<td><DateIn value={iso(val(r.rec, jf.saleDate))} disabled={dis || !jf.saleDate} label={'Sale date for ' + r.name} onSave={(v) => setDate(r, 'saleDate', v)} /></td>
<td className={'sg-misscell' + (miss.length ? ' sg-miss' : '')} title={miss.join('\n')}>{miss.length ? miss.slice(0, 2).join(', ') + (miss.length > 2 ? ' +' + (miss.length - 2) + ' more' : '') : 'Nothing'}</td>
</tr>
);
})}
</tbody>
</table>
</div>
)}
</div>

<div className="sg-bar2">
<span className="sg-eye or">Job actuals · what each job is missing</span>
<div className="sg-chips">
{markets.map((m) => (
<button key={m} className={'sg-chip' + (market === m ? ' on' : '')} onClick={() => setMarket(market === m ? 'all' : m)}>
{m === 'DEN' ? 'Denver' : m === 'SD' ? 'San Diego' : m} · {all.filter((r) => r.market === m && stages.indexOf(r.status) >= 0).length}
</button>
))}
<button className={'sg-chip' + (market === 'all' ? ' on' : '')} onClick={() => setMarket('all')}>All markets</button>
<span style={{width: 10}} />
{STAGES.map((s) => (
<button key={s} className={'sg-chip' + (stages.indexOf(s) >= 0 ? ' on' : '')}
onClick={() => setStages(stages.indexOf(s) >= 0 ? stages.filter((x) => x !== s) : stages.concat([s]))}>
{STAGE_LABEL[s] || s} · {inMarket.filter((r) => r.status === s).length}
</button>
))}
<button className={'sg-chip' + (gapsOnly ? ' on' : '')} onClick={() => setGapsOnly(!gapsOnly)}>Only jobs with gaps</button>
</div>
</div>
{errors.length > 0 && <div className="sg-err">{errors[0]}</div>}

<div className="sg-tw">
<table className="sg-t">
<thead>
<tr>
<th className="grp" style={{textAlign: 'left'}} />
{GROUPS.map((g) => <th key={g} className="grp gl" title={GROUP_TIP[g]} colSpan={ITEMS.filter((i) => i.group === g).length}>{g}</th>)}
<th className="grp gl">Sale</th>
</tr>
<tr>
<th>Job</th>
{ITEMS.map((it, i) => <th key={it.key} className={i === 0 || ITEMS[i - 1].group !== it.group ? 'gl' : ''} title={it.full + ' · ' + it.owner}>{it.label}</th>)}
<th className="gl">Status</th>
</tr>
</thead>
<tbody>
{STAGES.filter((s) => stages.indexOf(s) >= 0).map((s) => {
const rows = shown.filter((r) => r.status === s).sort((a, b) => b.gaps - a.gaps || a.name.localeCompare(b.name));
if (!rows.length) return null;
return (
<React.Fragment key={s}>
<tr className="grow"><td colSpan={ITEMS.length + 2}><i />{STAGE_LABEL[s] || s}<small>{rows.length} jobs · {rows.reduce((n, r) => n + r.gaps, 0)} gaps</small></td></tr>
{rows.map((r) => (
<tr key={r.id} className="jr">
<td><span className="sg-job" onClick={() => open(r)} title="Open the job">{r.name}</span>
{kick(r) && <span className="sg-sub">{kick(r)}</span>}</td>
{r.cells.map((c: any, i: number) => cellEl(r, c, i === 0 || ITEMS[i - 1].group !== c.it.group))}
<td className="gl"><div className="sg-salecell">{saleSelect(r)}{saleNote(r) && <span className="sg-sub">{saleNote(r)}</span>}</div></td>
</tr>
))}
</React.Fragment>
);
})}
{shown.length === 0 && <tr><td colSpan={ITEMS.length + 2} className="sg-empty">No jobs match these filters.</td></tr>}
</tbody>
</table>
</div>
<div className="sg-how">
Spec jobs only; homeowner jobs and sold (Closed) homes are left out. <span className="sg-ok">✓</span> done · <span className="sg-dot" /> missing and due now · <span className="sg-na">–</span> not due yet.
Boxes save straight to the job; highlighted boxes are due. Due dates come from each job's schedule: presale sign at Permit Received, private exclusive and marketing when Drywall Hang starts,
listing prep 20 days before the CO inspection (shown under each job). Private Exclusive and Presold homes skip the For Sale sign and list dates. Website info = Beds, Baths and Lot SF on the job (from the plans). Hover any cell or header for the owner and rule; click a job to open it.
</div>
<footer className="sg-foot"><b>CORNERSTAKE HQ</b><span>{BRAND_NAME ? 'Prepared for ' + BRAND_NAME + ' · ' : ''}Internal</span><span>{new Date().toLocaleDateString('en-US', {month: 'long', day: 'numeric', year: 'numeric'})}</span></footer>
</div>
<div className="sg-fbar" />
{ask && (
<div className="sg-modal-bg" onClick={() => setAsk(null)}>
<div className="sg-modal" onClick={(e) => e.stopPropagation()} role="dialog" aria-label={ASK[ask.to].title}>
<div className="sg-eye or">{ask.r.name}</div>
<h2>{ASK[ask.to].title}</h2>
<p>{ASK[ask.to].note}{ask.r.co ? ' Projected CO on the schedule: ' + shortDate(ask.r.co) + '.' : ''}</p>
{ASK[ask.to].fields.map(([k, l]) => (
<label key={k}><span className="sg-eye">{l}</span>
<input type="date" className="sg-date" value={ask.vals[k] || ''} onChange={(e) => setAsk({...ask, vals: {...ask.vals, [k]: e.target.value}})} />
</label>
))}
{busy[ask.r.id + 'sale'] && busy[ask.r.id + 'sale'].indexOf('error:') === 0 && <div className="sg-err">{busy[ask.r.id + 'sale'].slice(6)}</div>}
<div className="sg-btns">
<button className="sg-btn" onClick={() => setAsk(null)}>Cancel</button>
<button className="sg-btn go" disabled={busy[ask.r.id + 'sale'] === 'saving'} onClick={confirmAsk}>Save</button>
</div>
</div>
</div>
)}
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
const rend = base.getTableByIdIfExists(T.rend);
if (!jobs) return <div style={{padding: 24}}>This page needs the Job Name table.</div>;
return <Main jobs={jobs} rend={rend} />;
}

initializeBlock({interface: () => <App />});
