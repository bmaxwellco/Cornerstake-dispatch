import React, {useEffect, useState} from 'react';
import {initializeBlock, useBase, useRecords, expandRecord} from '@airtable/blocks/interface/ui';

const T = {jobs: 'tblvUqxhBS6JYmRU1'};
const J: {[k: string]: string} = {
name: 'fldreXXwWHylHOUEA', addr: 'flds63rwN7qaS9HMu', status: 'fldQJB69iG4WhALOC', type: 'fld9CbJqseYlwg3eL', market: 'fldxbI8TOvM3COzvV',
loan: 'fldDZJnEhehRQULqi', permitStage: 'fldoEWr6g7183rRNV', proj: 'fldKcq7QlLVpA4pYE', actual: 'fldwnvkLBA9rhWd2s', hold: 'fldXzyNO9j7YehV8e',
csSched: 'fldNHzF2FTFEQmuUa', csTarget: 'fldqyj0ubqokEwAdA',
asbTest: 'fldsamDa2WGuodjtl', abate: 'fldH6Edqjk8IZz9O8', abateDate: 'fldFUscPbiWnYQFss',
demoApp: 'fldVTMHgQkREMH0n8', cut: 'fldBkXN73EgfmiwvN', tree: 'fldYaVSCWZ076y4Ys', demo: 'fldxUrALmXnbeOY3z', demoDate: 'fld6jkXPHaoZYHcD0',
tap: 'fldbVceyf8JBSLxDl', svc: 'fldQHYsuKiCoycwOp', temp: 'fldUZLAbLJLQzsrj5', setup: 'fld3kgBZLc7vNeRSH', notes: 'fldkTFc3QKiMUZaRU',
vacant: 'fldSAwxGuYmsJh3zD', bankLoan: 'fldA4QeJAYWv5SyIC',
};
const STATUS = ['N/A', 'To do', 'Applied / Ordered', 'Scheduled', 'Done'];
const SHORT: {[k: string]: string} = {'N/A': 'N/A', 'To do': 'To do', 'Applied / Ordered': 'Applied', 'Scheduled': 'Sched.', 'Done': 'Done'};
const OPEN = ['To do', 'Applied / Ordered', 'Scheduled'];
const SOON_DAYS = 30; // open items are highlighted when construction starts within this many days

type Item = {key: string; group: string; label: string; full: string; tip: string};
const ITEMS: Item[] = [
{key: 'asbTest', group: 'Asbestos', label: 'Test', full: 'Asbestos test', tip: 'Asbestos testing on the existing house'},
{key: 'abate', group: 'Asbestos', label: 'Abatement', full: 'Asbestos abatement', tip: 'Abatement before demo (N/A if the test came back clean)'},
{key: 'demoApp', group: 'Demo', label: 'Xcel Demo App', full: 'Xcel demo application', tip: 'Xcel application to disconnect for demo'},
{key: 'cut', group: 'Demo', label: 'Gas & Elec Cut', full: 'Gas and electric cut', tip: 'Xcel gas and electric cut at the street'},
{key: 'tree', group: 'Demo', label: 'Trees', full: 'Tree removal', tip: 'Tree removal / permits'},
{key: 'demo', group: 'Demo', label: 'Demo', full: 'Demolition', tip: 'Demo contractor and house demo'},
{key: 'tap', group: 'Utilities & Site', label: 'Water Tap', full: 'Water tap application', tip: 'Water tap application'},
{key: 'svc', group: 'Utilities & Site', label: 'Xcel New Svc', full: 'Xcel new service application', tip: 'Xcel new service application'},
{key: 'temp', group: 'Utilities & Site', label: 'Temp Elec', full: 'Temp electric', tip: 'Temporary electric on site'},
{key: 'setup', group: 'Utilities & Site', label: 'Site Setup', full: 'Site setup', tip: 'Temp fence, tree fencing and toilet'},
];
const GROUPS = ['Asbestos', 'Demo', 'Utilities & Site'];
const GROUP_DATE: {[g: string]: [string, string]} = {Asbestos: ['abateDate', 'Abated'], Demo: ['demoDate', 'Demo date']};
const VACANT_GROUPS = ['Asbestos', 'Demo']; // vacant land: these items are all N/A
const STAGES = ['Under Construction', 'Bidding', 'Planning', 'Estimating', 'On Hold', 'Punch List - complete'];
const STAGE_LABEL: {[k: string]: string} = {'Punch List - complete': 'Punch List'};
const DEFAULT_ON = ['Under Construction', 'Bidding', 'Planning', 'Estimating'];
const BUILDING = ['Under Construction', 'Punch List - complete']; // these only show while a site prep item is still open or not set
const FONTS = 'https://fonts.googleapis.com/css2?family=Inter+Tight:wght@400;500;600;700&display=swap';

function val(rec: any, fld: any): any { try { return rec && fld ? rec.getCellValue(fld) : null; } catch (e) { return null; } }
function str(rec: any, fld: any): string { try { return rec && fld ? (rec.getCellValueAsString(fld) || '') : ''; } catch (e) { return ''; } }
function iso(v: any): string { if (Array.isArray(v)) v = v.filter(Boolean)[0]; return v ? String(v).slice(0, 10) : ''; }
function shortDate(v: any): string {
const s = iso(v); if (!s) return '';
const d = new Date(s + 'T12:00:00');
return isNaN(d.getTime()) ? '' : d.toLocaleDateString('en-US', {month: 'short', day: 'numeric', year: '2-digit'});
}
function addDays(s: string, n: number): string { const d = new Date(s + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); }
function daysBetween(a: string, b: string): number { return Math.round((new Date(b + 'T12:00:00Z').getTime() - new Date(a + 'T12:00:00Z').getTime()) / 86400000); }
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
.sp{--orange:#0E9F8E;--bg:#14171A;--panel:#1B1F23;--panel2:#22272C;--line:#2B3137;--border:#3A4149;--ink:#F6F6F3;--muted:#9AA0A6;--dim:#5E5C58;--green:#7FB38A;--blue:#7DA7D9;
--display:'Inter Tight',Inter,'Segoe UI',system-ui,sans-serif;--text:'Inter Tight',Inter,'Segoe UI',system-ui,sans-serif;
position:absolute;inset:0;overflow:auto;background:var(--bg);color:var(--ink);font:400 13px/1.4 var(--text);-webkit-font-smoothing:antialiased}
.sp *{box-sizing:border-box}
.sp button,.sp select,.sp input{font-family:var(--text)}
.sp-wrap{padding:20px 22px 0;min-width:900px}
.sp-head{display:flex;justify-content:space-between;align-items:flex-end;gap:20px;padding-bottom:16px;border-bottom:1px solid var(--line)}
.sp-brand{display:flex;align-items:center;gap:14px}
.sp-eye{font:600 10px/1.3 var(--text);letter-spacing:.2em;text-transform:uppercase;color:var(--muted)}
.sp-eye.or{color:var(--orange)}
.sp-title{font:600 28px/1.1 var(--display);margin:3px 0 0}
.sp-kpis{display:flex;gap:28px}
.sp-kpi{text-align:right}
.sp-kpi b{font:500 30px/1.1 var(--display);display:block;margin-top:4px}
.sp-kpi b span{color:var(--muted);font-size:20px}
.sp-kpi b.or{color:var(--orange)}
.sp-kpi .s{font-size:11.5px;color:var(--muted)}
.sp-reports{display:flex;align-items:center;gap:8px;padding:14px 0}
.sp-tab{border:1px solid var(--orange);background:transparent;color:var(--ink);font:700 10.5px var(--text);letter-spacing:.14em;text-transform:uppercase;padding:7px 12px;cursor:pointer;border-radius:3px}
.sp-tab.on{background:var(--orange);color:#14171A}
.sp-note{font-size:11.5px;color:var(--muted);margin-left:6px}
.sp-panel{background:var(--panel);border:1px solid var(--line);border-top:2px solid var(--orange);border-radius:4px;padding:14px 16px;margin-bottom:18px}
.sp-bar{display:grid;grid-template-columns:230px 1fr 150px;align-items:center;gap:12px;padding:4px 0;font-size:12.5px}
.sp-bar small{color:var(--muted);font-size:10.5px;margin-left:6px}
.sp-track{height:4px;background:#2B3137;border-radius:2px;overflow:hidden;display:flex}
.sp-track i{display:block;height:100%;background:var(--orange)}
.sp-track i.b{background:var(--blue)}
.sp-bar b{text-align:right;font-weight:600;font-variant-numeric:tabular-nums}
.sp-list{width:100%;border-collapse:collapse;font-size:12.5px}
.sp-list th{font:600 9.5px var(--text);letter-spacing:.14em;text-transform:uppercase;color:var(--muted);text-align:left;padding:6px 8px;border-bottom:1px solid var(--border)}
.sp-list td{padding:7px 8px;border-bottom:1px solid var(--line);vertical-align:middle}
.sp-miss{color:var(--orange)}
.sp-bar2{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;margin:4px 0 10px}
.sp-chips{display:flex;flex-wrap:wrap;gap:6px}
.sp-chip{border:1px solid var(--border);background:transparent;color:var(--muted);border-radius:999px;padding:4px 11px;font:600 11.5px var(--text);cursor:pointer}
.sp-chip.on{border-color:var(--orange);color:var(--orange);background:rgba(14,159,142,.08)}
.sp-search{background:var(--panel2);border:1px solid var(--border);border-radius:999px;color:var(--ink);padding:4px 12px;font:600 11.5px var(--text);width:170px}
.sp-tw{border:1px solid var(--line);border-radius:4px;background:var(--panel);overflow-x:auto}
.sp-t{border-collapse:collapse;width:100%;min-width:1380px}
.sp-t th{font:600 9px/1.25 var(--text);letter-spacing:.1em;text-transform:uppercase;color:var(--muted);padding:6px 4px;text-align:center;border-bottom:1px solid var(--border);cursor:help}
.sp-t th.grp{color:var(--orange);letter-spacing:.18em;font-size:9.5px;border-bottom:1px solid var(--orange);padding:10px 4px 6px}
.sp-t th.gl,.sp-t td.gl{border-left:1px solid var(--border)}
.sp-t th:first-child,.sp-t td:first-child{text-align:left;padding-left:12px;width:210px}
.sp-t td{padding:6px 4px;border-bottom:1px solid var(--line);text-align:center;height:38px}
.sp-t tr.grow td{background:#171B1F;font:700 11px var(--text);letter-spacing:.14em;text-transform:uppercase;text-align:left;padding:10px 12px;border-bottom:1px solid var(--orange)}
.sp-t tr.grow td i{display:inline-block;width:7px;height:7px;background:var(--orange);margin-right:8px}
.sp-t tr.grow small{color:var(--muted);font-weight:400;letter-spacing:0;text-transform:none;margin-left:6px}
.sp-t tbody tr.jr:hover td{background:#20252A}
.sp-job{font-weight:700;cursor:pointer;white-space:nowrap}
.sp-job:hover{color:var(--orange)}
.sp-sub{display:block;font:400 10.5px var(--text);color:var(--muted);white-space:nowrap}
.sp-sub.or{color:var(--orange)}
.sp-st{appearance:none;-webkit-appearance:none;border:1px solid var(--border);background:var(--panel2);color:var(--muted);border-radius:3px;padding:3px 4px;font:600 11px var(--text);width:74px;text-align:center;text-align-last:center;cursor:pointer}
.sp-st.todo{color:var(--ink);border-color:#555}
.sp-st.prog{color:var(--blue);border-color:var(--blue)}
.sp-st.done{color:#14171A;background:var(--green);border-color:var(--green)}
.sp-st.na{color:var(--dim);border-color:var(--line);background:transparent}
.sp-st.blank{color:var(--orange);border-color:var(--orange);border-style:dashed;background:transparent}
.sp-st.soon{color:var(--orange);border-color:var(--orange);background:rgba(14,159,142,.1)}
.sp-st:disabled{cursor:default;opacity:.6}
.sp-date{background:var(--panel2);color:var(--ink);border:1px solid var(--border);border-radius:3px;padding:3px 5px;font:600 12px var(--text);width:128px;color-scheme:dark}
.sp-num{background:var(--panel2);color:var(--ink);border:1px solid var(--border);border-radius:3px;padding:3px 5px;font:600 12px var(--text);width:60px;text-align:right}
.sp-txt{background:var(--panel2);color:var(--ink);border:1px solid var(--border);border-radius:3px;padding:3px 7px;font:400 12px var(--text);width:220px}
.sp-date:focus,.sp-st:focus,.sp-txt:focus,.sp-num:focus{outline:1px solid var(--orange)}
.sp-ok{color:var(--green)}
.sp-na{color:var(--dim)}
.sp-cs{white-space:nowrap;font-weight:600}
.sp-cs.soon{color:var(--orange)}
.sp-pill{display:inline-block;border:1px solid var(--border);border-radius:999px;padding:1px 8px;font:600 10.5px var(--text);white-space:nowrap}
.sp-pill.ok{border-color:var(--green);color:var(--green)}
.sp-pill.no{border-color:var(--orange);color:var(--orange)}
.sp-empty{padding:30px;color:var(--muted);text-align:center}
.sp-how{font-size:11.5px;color:var(--muted);padding:10px 2px;line-height:1.5}
.sp-err{color:#E3826B;font-size:12px;padding:6px 0}
.sp-foot{display:flex;justify-content:space-between;font-size:11px;color:var(--muted);padding:22px 0 12px}
.sp-foot b{color:var(--ink);letter-spacing:.3em}
.sp-fbar{height:6px;background:var(--orange)}
.sp-cb{width:16px;height:16px;border:1.5px solid var(--dim);border-radius:2px;background:transparent;cursor:pointer;padding:0;display:inline-grid;place-items:center;color:#14171A;font-size:11px;line-height:1}
.sp-cb.on{background:var(--green);border-color:var(--green)}
.sp-cb:disabled{cursor:default;opacity:.6}
.sp-legend{display:inline-flex;gap:6px;align-items:center;margin-right:10px}
.sp-legend .sp-st{width:auto;padding:1px 6px;cursor:default}
`;

function DateIn({value, disabled, label, onSave}: {value: string; disabled: boolean; label: string; onSave: (v: string) => void}) {
const [v, setV] = useState(value);
useEffect(() => { setV(value); }, [value]);
return <input type="date" className="sp-date" value={v} disabled={disabled} aria-label={label}
onChange={(e) => setV(e.target.value)}
onBlur={() => { if (v !== value && (v === '' || /^\d{4}-\d{2}-\d{2}$/.test(v))) onSave(v); }} />;
}
function TextIn({value, disabled, label, onSave, cls, type}: {value: string; disabled: boolean; label: string; onSave: (v: string) => void; cls: string; type?: string}) {
const [v, setV] = useState(value);
useEffect(() => { setV(value); }, [value]);
// number fields render as text so a mouse wheel can't change them by accident
return <input type={type === 'number' ? 'text' : (type || 'text')} inputMode={type === 'number' ? 'numeric' : undefined} className={cls} value={v} disabled={disabled} aria-label={label} title={v}
onChange={(e) => setV(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') (e.target as any).blur(); }}
onBlur={() => { if (v !== value) onSave(v); }} />;
}

function Main({jobs}: {jobs: any}) {
const fieldIds = Object.keys(J).map((k) => J[k]).filter((id) => jobs.getFieldIfExists(id));
const recs: any[] = useRecords(jobs, {fields: fieldIds}) as any;
const jf: any = {}; Object.keys(J).forEach((k) => (jf[k] = jobs.getFieldIfExists(J[k])));
const [tab, setTab] = useState('open');
const [market, setMarket] = useState('all');
const [stages, setStages] = useState<string[]>(DEFAULT_ON);
const [openOnly, setOpenOnly] = useState(false);
const [q, setQ] = useState('');
const [busy, setBusy] = useState<{[k: string]: string}>({});
useEffect(() => {
try {
if (!document.getElementById('sp-fonts')) { const l = document.createElement('link'); l.id = 'sp-fonts'; l.rel = 'stylesheet'; l.href = FONTS; document.head.appendChild(l); }
} catch (e) { return; }
}, []);
let canEdit = true; try { canEdit = jobs.hasPermissionToUpdateRecords(); } catch (e) { canEdit = true; }
let canExpand = false; try { canExpand = jobs.hasPermissionToExpandRecords(); } catch (e) { canExpand = false; }
const today = new Date().toLocaleDateString('en-CA');

const all = (recs || []).filter((r) => { const s = str(r, jf.status); return s && s !== 'Template' && s !== 'Complete'; }).map((rec) => {
const status = str(rec, jf.status);
const permit = iso(val(rec, jf.actual)) || iso(val(rec, jf.proj));
const hold = Number(val(rec, jf.hold) || 0);
const sched = iso(val(rec, jf.csSched));
const est = permit ? addDays(permit, hold) : '';
const cs = sched || est || iso(val(rec, jf.csTarget));
const csSrc = sched ? 'schedule' : est ? 'permit + hold' : cs ? 'target' : '';
const daysOut = cs ? daysBetween(today, cs) : null;
const soon = status === 'Under Construction' || status === 'Punch List - complete' || (daysOut !== null && daysOut <= SOON_DAYS);
const cells = ITEMS.map((it) => {
const v = str(rec, jf[it.key]);
const open = OPEN.indexOf(v) >= 0;
return {it, v, open, blank: !v, late: open && soon};
});
return {rec, id: rec.id, name: cleanJob(str(rec, jf.addr).trim() || str(rec, jf.name)), status, market: str(rec, jf.market) || 'No market',
cells, cs, csSrc, daysOut, soon, permit, hold, loan: str(rec, jf.bankLoan) === 'No' || !!val(rec, jf.loan), noLoan: str(rec, jf.bankLoan) === 'No', permitStage: str(rec, jf.permitStage), vacant: !!val(rec, jf.vacant),
allNA: (g: string) => cells.filter((c) => c.it.group === g).every((c) => c.v === 'N/A'),
open: cells.filter((c) => c.open).length, blank: cells.filter((c) => c.blank).length, late: cells.filter((c) => c.late).length,
done: cells.filter((c) => c.v === 'Done' || c.v === 'N/A').length};
});
const markets = Array.from(new Set(all.map((r) => r.market))).sort();
const inMarket = all.filter((r) => market === 'all' || r.market === market);
const shown = inMarket.filter((r) => stages.indexOf(r.status) >= 0 && ((!openOnly && BUILDING.indexOf(r.status) < 0) || r.open + r.blank > 0) && (!q || r.name.toLowerCase().indexOf(q.toLowerCase()) >= 0));
const ready = shown.filter((r) => r.open + r.blank === 0).length;
const lateTotal = shown.reduce((n, r) => n + r.late, 0);
const openTotal = shown.reduce((n, r) => n + r.open, 0);

async function save(r: any, key: string, fields: {[id: string]: any}) {
const k = r.id + key;
setBusy((b) => ({...b, [k]: 'saving'}));
try { await jobs.updateRecordAsync(r.rec, fields); setBusy((b) => { const n = {...b}; delete n[k]; return n; }); }
catch (e: any) { setBusy((b) => ({...b, [k]: 'error:' + (e && e.message ? e.message : 'Could not save')})); }
}
const setField = (r: any, key: string, v: any) => { if (jf[key]) save(r, key, {[jf[key].id]: v}); };
const open = (r: any) => { if (canExpand) expandRecord(r.rec); };
function setVacant(r: any, on: boolean) {
if (!jf.vacant) return;
const fields: {[id: string]: any} = {[jf.vacant.id]: on};
if (on) ITEMS.filter((it) => VACANT_GROUPS.indexOf(it.group) >= 0).forEach((it) => { if (jf[it.key]) fields[jf[it.key].id] = {name: 'N/A'}; });
save(r, 'vacant', fields);
}
const groupDate = (r: any, g: string) => r.allNA(g)
? <span className="sp-na" title={'All ' + g.toLowerCase() + ' items are N/A' + (r.vacant ? ' (vacant land)' : '')}>N/A</span>
: <DateIn value={iso(val(r.rec, jf[GROUP_DATE[g][0]]))} disabled={!canEdit || !jf[GROUP_DATE[g][0]]} label={GROUP_DATE[g][1] + ' for ' + r.name}
onSave={(v) => setField(r, GROUP_DATE[g][0], v || null)} />;
const vacantBox = (r: any) => (
<button className={'sp-cb' + (r.vacant ? ' on' : '')} disabled={!canEdit || !jf.vacant || busy[r.id + 'vacant'] === 'saving'}
title={r.vacant ? 'Vacant land (untick to change it back; item statuses stay as they are)' : 'Vacant land: sets every Asbestos and Demo item to N/A'}
aria-label={'Vacant land for ' + r.name} onClick={() => setVacant(r, !r.vacant)}>{r.vacant ? '✓' : ''}</button>
);
const errors = Object.keys(busy).filter((k) => busy[k].indexOf('error:') === 0).map((k) => busy[k].slice(6));

const stSelect = (r: any, c: any) => {
const cls = !c.v ? 'blank' : c.v === 'Done' ? 'done' : c.v === 'N/A' ? 'na' : c.late ? 'soon' : c.v === 'To do' ? 'todo' : 'prog';
const tip = c.it.full + ' · ' + (c.v || 'not set') + (c.late ? ' · construction starts ' + (r.daysOut !== null && r.daysOut < 0 ? 'already' : 'in ' + r.daysOut + ' days') : '') + ' · ' + c.it.tip;
return (
<select className={'sp-st ' + cls} value={c.v} title={tip} aria-label={c.it.full + ' for ' + r.name}
disabled={!canEdit || !jf[c.it.key] || busy[r.id + c.it.key] === 'saving'}
onChange={(e) => setField(r, c.it.key, e.target.value ? {name: e.target.value} : null)}>
<option value="">Not set</option>
{STATUS.map((s) => <option key={s} value={s}>{SHORT[s]}</option>)}
</select>
);
};
const csCell = (r: any) => (
<div title={r.csSrc ? 'Construction start from the ' + r.csSrc : 'No permit date or target yet'}>
<span className={'sp-cs' + (r.soon && r.open ? ' soon' : '')}>{shortDate(r.cs) || '–'}</span>
<span className="sp-sub">{r.cs ? (r.daysOut !== null && r.daysOut >= 0 ? 'in ' + r.daysOut + 'd' : 'started') + ' · ' + r.csSrc : 'no date'}</span>
</div>
);

// Reports
const summary = ITEMS.map((it, i) => {
const rows = shown.map((r) => r.cells[i]);
return {it, open: rows.filter((c) => c.open).length, late: rows.filter((c) => c.late).length, blank: rows.filter((c) => c.blank).length};
}).filter((s) => s.open + s.blank > 0).sort((a, b) => b.late - a.late || b.open - a.open);
const maxS = Math.max(1, ...summary.map((s) => s.open + s.blank));
const upcoming = shown.filter((r) => r.cs && r.open + r.blank > 0).sort((a, b) => a.cs.localeCompare(b.cs));

return (
<div className="sp" style={{['--orange' as any]: ORANGE} as any}>
<style>{CSS}</style>
<div className="sp-wrap">
<header className="sp-head">
<div className="sp-brand">
<CsMark size={44} />
<div><div className="sp-eye or">{BRAND_NAME ? BRAND_NAME + ' · ' : ''}Site Prep, Demo & Utilities</div><h1 className="sp-title">Site Prep &amp; Demo</h1></div>
</div>
<div className="sp-kpis">
<div className="sp-kpi"><div className="sp-eye">Ready for construction</div><b>{ready} <span>/ {shown.length}</span></b><div className="s">all items done or N/A</div></div>
<div className="sp-kpi"><div className="sp-eye">Open items</div><b>{openTotal}</b><div className="s">to do, applied or scheduled</div></div>
<div className="sp-kpi"><div className="sp-eye">Due soon</div><b className={lateTotal ? 'or' : ''}>{lateTotal}</b><div className="s">open, construction within {SOON_DAYS}d</div></div>
</div>
</header>

<div className="sp-reports">
<span className="sp-eye" style={{marginRight: 6}}>Reports</span>
{([['open', 'Open Items'], ['next', 'Next Up'], ['list', 'Job Dates & Notes']] as [string, string][]).map(([k, l]) => (
<button key={k} className={'sp-tab' + (tab === k ? ' on' : '')} onClick={() => setTab(k)}>{l}</button>
))}
<span className="sp-note">Uses the filters below</span>
</div>

<div className="sp-panel">
{tab === 'open' && (
<div>
<div className="sp-eye" style={{marginBottom: 8}}>Open items by type <span style={{color: 'var(--orange)'}}>■ due soon</span> <span style={{color: 'var(--blue)'}}>■ open</span></div>
{summary.length === 0 && <div className="sp-note" style={{margin: 0}}>Nothing open on these jobs.</div>}
{summary.map((s) => (
<div key={s.it.key} className="sp-bar">
<span>{s.it.full}<small>{s.it.group}</small></span>
<div className="sp-track"><i style={{width: (100 * s.late / maxS) + '%'}} /><i className="b" style={{width: (100 * (s.open - s.late) / maxS) + '%'}} /></div>
<b>{s.open} open{s.blank ? ' · ' + s.blank + ' not set' : ''}</b>
</div>
))}
</div>
)}
{tab === 'next' && (
<div style={{overflowX: 'auto'}}>
<table className="sp-list">
<thead><tr><th>Construction start</th><th>Job</th><th>Job status</th><th>Loan closed</th><th>Permit</th><th>Still open</th></tr></thead>
<tbody>
{upcoming.length === 0 && <tr><td colSpan={6} className="sp-note">Nothing open with a construction date.</td></tr>}
{upcoming.map((r) => {
const miss = r.cells.filter((c: any) => c.open || c.blank).map((c: any) => c.it.full + (c.blank ? ' (not set)' : c.v === 'To do' ? '' : ' (' + SHORT[c.v].toLowerCase() + ')'));
return (
<tr key={r.id}>
<td>{csCell(r)}</td>
<td><span className="sp-job" onClick={() => open(r)}>{r.name}</span></td>
<td>{STAGE_LABEL[r.status] || r.status}</td>
<td><span className={'sp-pill ' + (r.loan ? 'ok' : 'no')}>{r.noLoan ? 'No loan' : r.loan ? 'Closed' : 'Not yet'}</span></td>
<td>{r.permitStage || '–'}{r.permit && <span className="sp-sub">{shortDate(r.permit)}</span>}</td>
<td className={r.soon ? 'sp-miss' : ''} style={{whiteSpace: 'normal'}}>{miss.join(', ')}</td>
</tr>
);
})}
</tbody>
</table>
</div>
)}
{tab === 'list' && (
<div style={{overflowX: 'auto'}}>
<table className="sp-list">
<thead><tr><th>Job</th><th>Job status</th><th title="Vacant land: Asbestos and Demo items are N/A">Vacant</th><th>Loan closed</th><th>Permit stage</th><th title="Actual permit date if received, else projected">Permit date</th><th title="Calendar days to hold construction after the permit">Hold days</th><th>Construction start</th><th>Abatement date</th><th>Demo date</th><th>Site prep notes</th></tr></thead>
<tbody>
{shown.map((r) => (
<tr key={r.id}>
<td><span className="sp-job" onClick={() => open(r)}>{r.name}</span></td>
<td>{STAGE_LABEL[r.status] || r.status}</td>
<td>{vacantBox(r)}</td>
<td><span className={'sp-pill ' + (r.loan ? 'ok' : 'no')}>{r.noLoan ? 'No loan' : r.loan ? 'Closed' : 'Not yet'}</span></td>
<td>{r.permitStage || '–'}</td>
<td>{shortDate(r.permit) || '–'}</td>
<td><TextIn cls="sp-num" type="number" value={r.hold ? String(r.hold) : ''} disabled={!canEdit || !jf.hold} label={'Construction hold days for ' + r.name}
onSave={(v) => setField(r, 'hold', v === '' ? null : Math.max(0, Math.round(Number(v) || 0)))} /></td>
<td>{csCell(r)}</td>
<td>{groupDate(r, 'Asbestos')}</td>
<td>{groupDate(r, 'Demo')}</td>
<td><TextIn cls="sp-txt" value={str(r.rec, jf.notes)} disabled={!canEdit || !jf.notes} label={'Site prep notes for ' + r.name} onSave={(v) => setField(r, 'notes', v)} /></td>
</tr>
))}
</tbody>
</table>
</div>
)}
</div>

<div className="sp-bar2">
<span className="sp-eye or">Job by job · click a status to change it</span>
<div className="sp-chips">
{markets.map((m) => (
<button key={m} className={'sp-chip' + (market === m ? ' on' : '')} onClick={() => setMarket(market === m ? 'all' : m)}>
{m === 'DEN' ? 'Denver' : m === 'SD' ? 'San Diego' : m} · {all.filter((r) => r.market === m && stages.indexOf(r.status) >= 0).length}
</button>
))}
<button className={'sp-chip' + (market === 'all' ? ' on' : '')} onClick={() => setMarket('all')}>All markets</button>
<span style={{width: 10}} />
{STAGES.map((s) => (
<button key={s} className={'sp-chip' + (stages.indexOf(s) >= 0 ? ' on' : '')}
onClick={() => setStages(stages.indexOf(s) >= 0 ? stages.filter((x) => x !== s) : stages.concat([s]))}>
{STAGE_LABEL[s] || s} · {inMarket.filter((r) => r.status === s && (BUILDING.indexOf(s) < 0 || r.open + r.blank > 0)).length}
</button>
))}
<button className={'sp-chip' + (openOnly ? ' on' : '')} onClick={() => setOpenOnly(!openOnly)}>Only jobs with open items</button>
<input className="sp-search" placeholder="Search job…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search job" />
</div>
</div>
{errors.length > 0 && <div className="sp-err">{errors[0]}</div>}

<div className="sp-tw">
<table className="sp-t">
<thead>
<tr>
<th className="grp" style={{textAlign: 'left'}} />
<th className="grp gl" colSpan={2}>Timing</th>
{GROUPS.map((g) => <th key={g} className="grp gl" colSpan={ITEMS.filter((i) => i.group === g).length + (GROUP_DATE[g] ? 1 : 0)}>{g}</th>)}
<th className="grp gl">Notes</th>
</tr>
<tr>
<th>Job</th>
<th className="gl" title="Construction start: the schedule's first task after Permit Received; else permit date + hold days; else Target Construction Start">Constr. start</th>
<th title="Vacant land: ticking sets every Asbestos and Demo item to N/A">Vacant</th>
{GROUPS.map((g) => (
<React.Fragment key={g}>
{ITEMS.filter((i) => i.group === g).map((it, i) => <th key={it.key} className={i === 0 ? 'gl' : ''} title={it.full + ' · ' + it.tip}>{it.label}</th>)}
{GROUP_DATE[g] && <th title={GROUP_DATE[g][1]}>{GROUP_DATE[g][1]}</th>}
</React.Fragment>
))}
<th className="gl">Site prep notes</th>
</tr>
</thead>
<tbody>
{STAGES.filter((s) => stages.indexOf(s) >= 0).map((s) => {
const rows = shown.filter((r) => r.status === s).sort((a, b) => (a.cs || '9999').localeCompare(b.cs || '9999') || a.name.localeCompare(b.name));
if (!rows.length) return null;
return (
<React.Fragment key={s}>
<tr className="grow"><td colSpan={ITEMS.length + 6}><i />{STAGE_LABEL[s] || s}<small>{rows.length} jobs · {rows.reduce((n, r) => n + r.open, 0)} open · {rows.reduce((n, r) => n + r.late, 0)} due soon</small></td></tr>
{rows.map((r) => (
<tr key={r.id} className="jr">
<td><span className="sp-job" onClick={() => open(r)} title="Open the job">{r.name}</span>
<span className={'sp-sub' + (!r.loan && r.soon ? ' or' : '')}>{(r.vacant ? 'Vacant land · ' : '') + (r.noLoan ? 'No bank loan' : r.loan ? 'Loan closed' : 'Loan not closed') + (r.permitStage ? ' · Permit ' + r.permitStage.toLowerCase() : '')}</span></td>
<td className="gl">{csCell(r)}</td>
<td>{vacantBox(r)}</td>
{GROUPS.map((g) => (
<React.Fragment key={g}>
{r.cells.filter((c: any) => c.it.group === g).map((c: any, i: number) => <td key={c.it.key} className={i === 0 ? 'gl' : ''}>{stSelect(r, c)}</td>)}
{GROUP_DATE[g] && <td>{groupDate(r, g)}</td>}
</React.Fragment>
))}
<td className="gl"><TextIn cls="sp-txt" value={str(r.rec, jf.notes)} disabled={!canEdit || !jf.notes} label={'Site prep notes for ' + r.name} onSave={(v) => setField(r, 'notes', v)} /></td>
</tr>
))}
</React.Fragment>
);
})}
{shown.length === 0 && <tr><td colSpan={ITEMS.length + 6} className="sp-empty">No jobs match these filters.</td></tr>}
</tbody>
</table>
</div>
<div className="sp-how">
<span className="sp-legend"><span className="sp-st blank">Not set</span><span className="sp-st todo">To do</span><span className="sp-st prog">Applied</span><span className="sp-st soon">Due soon</span><span className="sp-st done">Done</span><span className="sp-st na">N/A</span></span>
Site prep can happen any time (loans, permits, owners), so nothing here is tied to the schedule. An open item is highlighted when construction starts within {SOON_DAYS} days or the job is under construction.
Construction start comes from the schedule (first task after Permit Received), else permit date + Construction Hold Days, else Target Construction Start. Tick Vacant for a lot with no house: every Asbestos and Demo item becomes N/A (Trees can be set back if the lot has trees to remove); when a whole section is N/A its date shows N/A. Under Construction and Punch List jobs only show while an item is still open or not set. Everything saves straight to the job; click a job to open it.
</div>
<footer className="sp-foot"><b>CORNERSTAKE HQ</b><span>{BRAND_NAME ? 'Prepared for ' + BRAND_NAME + ' · ' : ''}Internal</span><span>{new Date().toLocaleDateString('en-US', {month: 'long', day: 'numeric', year: 'numeric'})}</span></footer>
</div>
<div className="sp-fbar" />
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
if (!jobs) return <div style={{padding: 24}}>This page needs the Job Name table.</div>;
return <Main jobs={jobs} />;
}

initializeBlock({interface: () => <App />});
