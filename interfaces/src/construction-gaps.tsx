import React, {useEffect, useState} from 'react';
import {initializeBlock, useBase, useRecords, expandRecord} from '@airtable/blocks/interface/ui';

// Construction Gaps - the construction team's page for jobs Under Construction / Punch List.
const T = {jobs: 'tblvUqxhBS6JYmRU1', vendors: 'tblOOJzo3PNG7XJvn', markets: 'tbl6V2f8GZzIXI6iq', budgets: 'tbllh928KBntp8uFZ',
sched: 'tblgujMDrwW0l1cKo', finish: 'tblo23G67GbSnBfW5', cos: 'tblFgmRAyNyMr2GaP'};
const J: {[k: string]: string} = {
name: 'fldreXXwWHylHOUEA', addr: 'flds63rwN7qaS9HMu', status: 'fldQJB69iG4WhALOC', type: 'fld9CbJqseYlwg3eL',
marketLink: 'fldhHrGQKeEEKk0Zv', market: 'fldxbI8TOvM3COzvV',
sitePm: 'fldqrU6X22exWVAhe', procurement: 'fld0z1ZF8sWdEJmVZ', interior: 'fldcpGSV9PLa1VjE8', luxMgmt: 'fldyvj1VgqwXKgBT3', precon: 'fldXxNqmUMTwDl6O7',
archs: 'fldKiuJB8Upq5YlHj', lender: 'fldNxWxfTOR6MEYik', owners: 'fldyPCznTORjjlfCh',
// plans & docs
planSet: 'fldghfRHUmMYebLX2', plans: 'fldevwtQU3dG2QoN9', archUrl: 'fldT1jYGYJsKynLX5', docsUrl: 'fldypVvhwMwn4E7UQ', envizUrl: 'fld9YPw5PCFjysZYT',
// takeoffs, scopes, design
takeoff: 'fldfH2dT1Yny3Bk7L', pass: 'fldjj4Az2VLOks1ys', roughDate: 'fldfKRIH0MwnWbzrP', finishDate: 'fld5pKlN2wAWknSqe', takeoffFile: 'fldzu1MIHEzIf4VRW',
takeoffNotes: 'fld9kvfrv0OD2xPGH', scope: 'fldf9JbznqPCGpus9', scopeBook: 'fldIBxiSplNCjdXRL', scopeBookDate: 'fldGFIPILRuOAV74v',
specBook: 'fldxHNXriwplZ9Hyz', specBookDate: 'fldLqJHNfh9VswQfD', selections: 'fldJO6pZBofjMYzqB',
// schedule
phase: 'fld0L4jnSVBy9NH8f', tasks: 'fldqQRL0soJcnfapX', csSched: 'fldNHzF2FTFEQmuUa', coSched: 'fldLzhR0yFxygnd3x', coTarget: 'fldnu8uGUtFFWnZ38',
timing: 'fld8XUi44zlLH4ZsE', actual: 'fldwnvkLBA9rhWd2s', proj: 'fldKcq7QlLVpA4pYE',
// money
budget: 'fldgRjbsZzEHOT35H', bankBudget: 'fldUfu9qJfVqOu7gO', forecast: 'fldiAIE871VuHJ7oh', estComplete: 'fldwr3aIfmxpCCqou',
fcVsEst: 'fldyiKb3w4wGK7F61', overBank: 'fldzvRP8aybAtFAei', spent: 'fldjI66hj566VJEVM', pctDone: 'fld8ceHfkuyl50fzL',
draws: 'fldggRfkGaiYGgnxW', spentVsDraws: 'fldSPeX8t4e1kBmC9', coRoll: 'fldeX00Ws0V3LWS45', buyoutVar: 'fldxkZiswOpsQGDGy',
contract: 'fldtiGUuvN9hqvMoQ', ownerCOs: 'flda4Ox7IKBdqhVyt', revContract: 'fldbC7syWV0ACtzQV', contractVar: 'fldraDazR8nnSjkkI',
finishLink: 'fldfiP8T7dCPaIjnn',
};
const V: {[k: string]: string} = {name: 'fld8AijL59hsoKr7e', contact: 'fldtdJGUUBBA6SEot', type: 'fldx5gOM5Whe2xL1m', email: 'flda86EYkLYZQTk47', trade: 'fldF9QQ4JEbw3JAdr'};
const M: {[k: string]: string} = {name: 'fldmMXDKXzvObXeiu', code: 'fldkt7g7HOKd2fX8B'};
const B: {[k: string]: string} = {status: 'fld16PZ16p0CKHDKT', phase: 'fldQX21J8BGqZZljo', bidDate: 'fldt6tlXOYLv2XLdI', scope: 'fldXVlzXXiFrJzrgZ',
desc: 'fldMWbqrQtnveW4zU', hold: 'fldGhW7HqmAwvdRbG', bidVar: 'fld9jeX1CcRMiBOxq', etc: 'fld4tDQn6FoWhqZDA'};
const S: {[k: string]: string} = {job: 'fldTEf5l02lMT2R0b', phase: 'fldcexhs2Crsbld7X', done: 'fldqWvXa6GGvaCHHk', start: 'fldyKYh18aR6XbIKj',
due: 'fldT7x8MoPK1N9Vkq', desc: 'fldcoMMNX7OIjuNiB', reason: 'fldG63JYX1AK04MjR', tag: 'fldNMKiHxtji0AGRV'};
const F: {[k: string]: string} = {job: 'fldD3NDZibeVlHr7g', status: 'fldLqG6zzOK4Ah3pR', item: 'fld7HfyUfxf6gx8hH', room: 'fldO3sJMqnFMcybIa', name: 'fldDTTi5XwIMQs59c'};
const C: {[k: string]: string} = {line: 'fldkLD30rg3OlWqqC', amount: 'fldfMqPvVK7K4GM6F', owner: 'fldSxU5I0gJRAp6DR', status: 'fldm36XhD92NGWDeM', type: 'fldHeRR83C0sxLis8'};

const STAGES = ['Under Construction', 'Punch List - complete'];
const STAGE_LABEL: {[k: string]: string} = {'Punch List - complete': 'Punch List'};
const TABS: [string, string][] = [['gaps', 'Gaps'], ['people', 'People'], ['sched', 'Schedule'], ['budget', 'Budget'], ['bid', 'Bidding & Buyout'],
['scopes', 'Scopes & Takeoffs'], ['finish', 'Finish Schedule'], ['docs', 'Plans & Docs']];
const FONTS = 'https://fonts.googleapis.com/css2?family=Inter+Tight:wght@400;500;600;700&display=swap';
const PHASES: [string, string][] = [['Demolition', 'Demo'], ['Foundation', 'Found.'], ['Framing and Enclosure', 'Framing'], ['MEP Rough-In', 'MEP'],
['Exterior Finishes', 'Ext.'], ['Interior Finishes', 'Int.'], ['Punch and Inspections', 'Punch']];
const EARLY_REASONS = ['Finished Early', 'Moved Earlier'];
const BID_SKIP_PHASE = ['Precon', 'Do Not Send Email'];
const NOT_OUT = ['', 'Budget Only', "Pending Final CD's"];
const OUT = ['Out for Bid', 'Bids in Review', 'Bid Not approved'];
const DECIDED = ['Selected', 'Owner Approved', 'Ordered', 'Delivered', 'N/A'];
const RENDER_OK = ['Renderings Ready', 'Draft Spec Sheets', 'Spec Sheets Complete', 'Spec Sheets Approved', 'Not Applicable'];

type Role = {key: string; label: string; pool: 'staff' | 'ae' | 'lender' | 'owner'; tip: string};
const ROLES: Role[] = [
{key: 'owners', label: 'Owners', pool: 'owner', tip: 'Client / Owner on the job (Vendors Type Payor)'},
{key: 'luxMgmt', label: 'Management', pool: 'staff', tip: 'CEO / CFO on the job'},
{key: 'sitePm', label: 'Site PM', pool: 'staff', tip: 'Runs the build'},
{key: 'precon', label: 'Precon', pool: 'staff', tip: 'Permits, plans and precon coordination'},
{key: 'procurement', label: 'Procurement', pool: 'staff', tip: 'Bids and buyout'},
{key: 'interior', label: 'Interior Design', pool: 'staff', tip: 'Selections, renderings, spec book'},
{key: 'archs', label: 'Architects & Engineers', pool: 'ae', tip: 'Architect, structural, civil, survey, HVAC design...'},
{key: 'lender', label: 'Lender / Payor', pool: 'lender', tip: 'Construction lender or payor'},
];

function val(rec: any, fld: any): any { try { return rec && fld ? rec.getCellValue(fld) : null; } catch (e) { return null; } }
function str(rec: any, fld: any): string { try { return rec && fld ? (rec.getCellValueAsString(fld) || '') : ''; } catch (e) { return ''; } }
function num(rec: any, fld: any): number { const v = val(rec, fld); return typeof v === 'number' ? v : 0; }
function has(rec: any, fld: any): boolean { const v = val(rec, fld); return Array.isArray(v) ? v.length > 0 : !!v; }
function iso(v: any): string {
// lookups come back as [{linkedRecordId, value}]; take the latest date
if (Array.isArray(v)) v = v.map((x: any) => (x && typeof x === 'object' && 'value' in x ? x.value : x)).filter(Boolean).map(String).sort().pop();
return v ? String(v).slice(0, 10) : '';
}
function shortDate(v: any): string {
const s = iso(v); if (!s) return '';
const d = new Date(s + 'T12:00:00');
return isNaN(d.getTime()) ? '' : d.toLocaleDateString('en-US', {month: 'short', day: 'numeric', year: '2-digit'});
}
function addDays(s: string, n: number): string { const d = new Date(s + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); }
function daysBetween(a: string, b: string): number { return Math.round((new Date(b + 'T12:00:00Z').getTime() - new Date(a + 'T12:00:00Z').getTime()) / 86400000); }
function cleanJob(n: string): string { return (n || '').replace(/\s*\(\d+\)\s*/g, ' ').replace(/\s+/g, ' ').trim(); }
function money(n: any): string {
if (typeof n !== 'number' || isNaN(n)) return '–';
const a = Math.abs(n), s = n < 0 ? '-' : '';
return s + '$' + (a >= 1e6 ? (a / 1e6).toFixed(2) + 'M' : a >= 1e3 ? Math.round(a / 1e3) + 'k' : Math.round(a));
}
const ids = (v: any): string[] => ((v || []) as any[]).map((x: any) => x.id);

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
.pg{--orange:#0E9F8E;--bg:#14171A;--panel:#1B1F23;--panel2:#22272C;--line:#2B3137;--border:#3A4149;--ink:#F6F6F3;--muted:#9AA0A6;--dim:#5E5C58;--green:#7FB38A;--red:#E3826B;--blue:#7DA7D9;
--display:'Inter Tight',Inter,'Segoe UI',system-ui,sans-serif;--text:'Inter Tight',Inter,'Segoe UI',system-ui,sans-serif;
position:absolute;inset:0;overflow:auto;background:var(--bg);color:var(--ink);font:400 13px/1.4 var(--text);-webkit-font-smoothing:antialiased}
.pg *{box-sizing:border-box}
.pg button,.pg select,.pg input{font-family:var(--text)}
.pg-wrap{padding:20px 22px 0;min-width:900px}
.pg-head{display:flex;justify-content:space-between;align-items:flex-end;gap:20px;padding-bottom:16px;border-bottom:1px solid var(--line)}
.pg-brand{display:flex;align-items:center;gap:14px}
.pg-eye{font:600 10px/1.3 var(--text);letter-spacing:.2em;text-transform:uppercase;color:var(--muted)}
.pg-eye.or{color:var(--orange)}
.pg-title{font:600 28px/1.1 var(--display);margin:3px 0 0}
.pg-kpis{display:flex;gap:28px;align-items:flex-end}
.pg-kpi{text-align:right}
.pg-kpi b{font:500 28px/1.1 var(--display);display:block;margin-top:4px}
.pg-kpi b span{color:var(--muted);font-size:18px}
.pg-kpi b.red{color:var(--red)} .pg-kpi b.or{color:var(--orange)}
.pg-kpi .s{font-size:11px;color:var(--muted)}
.pg-tabs{display:flex;flex-wrap:wrap;align-items:center;gap:8px;padding:14px 0 10px}
.pg-tab{border:1px solid var(--orange);background:transparent;color:var(--ink);font:700 10.5px var(--text);letter-spacing:.14em;text-transform:uppercase;padding:7px 12px;cursor:pointer;border-radius:3px}
.pg-tab.on{background:var(--orange);color:#14171A}
.pg-bar2{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;margin:2px 0 10px}
.pg-chips{display:flex;flex-wrap:wrap;gap:6px;align-items:center}
.pg-chip{border:1px solid var(--border);background:transparent;color:var(--muted);border-radius:999px;padding:4px 11px;font:600 11.5px var(--text);cursor:pointer}
.pg-chip.on{border-color:var(--orange);color:var(--orange);background:rgba(14,159,142,.08)}
.pg-search{background:var(--panel2);border:1px solid var(--border);border-radius:999px;color:var(--ink);padding:4px 12px;font:600 11.5px var(--text);width:170px}
.pg-panel{background:var(--panel);border:1px solid var(--line);border-top:2px solid var(--orange);border-radius:4px;padding:14px 16px;margin-bottom:14px}
.pg-sbar{display:grid;grid-template-columns:280px 1fr 70px;align-items:center;gap:12px;padding:3px 0;font-size:12.5px}
.pg-sbar small{color:var(--muted);font-size:10.5px;margin-left:6px}
.pg-track{height:4px;background:#2B3137;border-radius:2px;overflow:hidden}
.pg-track i{display:block;height:100%;background:var(--orange)}
.pg-sbar b{text-align:right;font-weight:600}
.pg-tw{border:1px solid var(--line);border-radius:4px;background:var(--panel);overflow-x:auto}
.pg-t{border-collapse:separate;border-spacing:0;width:100%}
.pg-t th{font:600 9px/1.25 var(--text);letter-spacing:.1em;text-transform:uppercase;color:var(--muted);padding:6px 6px;text-align:left;border-bottom:1px solid var(--border);white-space:nowrap;background:var(--panel);cursor:help}
.pg-t th.grp{color:var(--orange);letter-spacing:.18em;font-size:9.5px;border-bottom:1px solid var(--orange);padding:10px 6px 6px}
.pg-t th.c,.pg-t td.c{text-align:center}
.pg-t th.r,.pg-t td.r{text-align:right}
.pg-t th.gl,.pg-t td.gl{border-left:1px solid var(--border)}
.pg-t td{padding:6px 6px;border-bottom:1px solid var(--line);vertical-align:middle;background:var(--panel);height:52px}
.pg-t th:first-child,.pg-t td:first-child{position:sticky;left:0;z-index:2;padding-left:12px;min-width:190px;border-right:1px solid var(--border)}
.pg-t tr.grow td{background:#171B1F;font:700 11px var(--text);letter-spacing:.14em;text-transform:uppercase;padding:10px 12px;border-bottom:1px solid var(--orange)}
.pg-t tr.grow td i{display:inline-block;width:7px;height:7px;background:var(--orange);margin-right:8px}
.pg-t tr.grow small{color:var(--muted);font-weight:400;letter-spacing:0;text-transform:none;margin-left:6px}
.pg-t tbody tr.jr:hover td{background:#20252A}
.pg-job{font-weight:700;cursor:pointer;white-space:nowrap}
.pg-job:hover{color:var(--orange)}
.pg-sub{display:block;font:400 10.5px var(--text);color:var(--muted);white-space:nowrap;margin-top:1px}
.pg-sub.or{color:var(--orange)} .pg-sub.red{color:var(--red)} .pg-sub.gr{color:var(--green)}
.pg-ok{color:var(--green);font-size:13px}
.pg-dot{display:inline-block;width:8px;height:8px;border-radius:50%;background:var(--orange)}
.pg-cnt{color:var(--orange);font-weight:700;font-size:11.5px}
.pg-na{color:var(--dim)}
.pg-in,.pg-sel,.pg-date{background:var(--panel2);color:var(--ink);border:1px solid var(--border);border-radius:3px;padding:3px 6px;font:600 12px var(--text)}
.pg-sel{max-width:190px}
.pg-in.url{width:220px;font-weight:400}
.pg-in.miss,.pg-sel.miss{border-color:var(--orange)}
.pg-in:focus,.pg-sel:focus{outline:1px solid var(--orange)}
.pg-ro{white-space:nowrap}
.pg-neg{color:var(--green)} .pg-pos{color:var(--red)}
.pg-var{font-weight:700;white-space:nowrap}
.pg-var.late{color:var(--red)} .pg-var.early{color:var(--green)}
.pg-people{display:flex;flex-wrap:wrap;gap:4px;align-items:center;min-width:170px;max-width:280px}
.pg-pill{display:inline-flex;align-items:center;gap:4px;border:1px solid var(--border);border-radius:999px;padding:1px 4px 1px 8px;font:600 11px var(--text);white-space:nowrap;background:var(--panel2)}
.pg-pill button{border:0;background:transparent;color:var(--muted);cursor:pointer;font-size:12px;padding:0 3px;line-height:1}
.pg-pill button:hover{color:var(--red)}
.pg-add{background:transparent;border:1px dashed var(--border);border-radius:999px;color:var(--muted);font:600 11px var(--text);padding:1px 6px;max-width:110px}
.pg-add.miss{border-color:var(--orange);color:var(--orange)}
.pg-link{color:var(--ink);text-decoration:underline;text-decoration-color:var(--orange);text-underline-offset:3px;white-space:nowrap}
.pg-btn{border:1px solid var(--border);background:transparent;color:var(--ink);border-radius:999px;padding:4px 11px;font:600 11.5px var(--text);cursor:pointer;white-space:nowrap}
.pg-btn.go{background:var(--orange);border-color:var(--orange);color:#14171A;font-weight:700}
.pg-btn:disabled{opacity:.5;cursor:default}
.pg-bidbar{display:flex;height:8px;border-radius:2px;overflow:hidden;background:#2B3137;width:150px}
.pg-bidbar i{display:block;height:100%}
.pg-ph{display:inline-block;min-width:44px;text-align:center;font:600 10.5px var(--text);padding:2px 4px;border-radius:3px;background:#262626;color:var(--muted)}
.pg-ph.done{background:rgba(127,179,138,.18);color:var(--green)}
.pg-ph.on{background:rgba(125,167,217,.18);color:var(--blue)}
.pg-list{white-space:normal;min-width:220px;max-width:340px;font-size:11.5px;color:var(--muted)}
.pg-list b{color:var(--ink);font-weight:600}
.pg-empty{padding:30px;color:var(--muted);text-align:center}
.pg-how{font-size:11.5px;color:var(--muted);padding:10px 2px;line-height:1.5}
.pg-err{color:var(--red);font-size:12px;padding:6px 0}
.pg-foot{display:flex;justify-content:space-between;font-size:11px;color:var(--muted);padding:22px 0 12px}
.pg-foot b{color:var(--ink);letter-spacing:.3em}
.pg-fbar{height:6px;background:var(--orange)}
.pg-modal-bg{position:fixed;inset:0;background:rgba(0,0,0,.6);display:grid;place-items:center;z-index:50}
.pg-modal{background:var(--panel);border:1px solid var(--border);border-top:3px solid var(--orange);border-radius:6px;padding:18px 20px;width:560px;max-width:94vw;max-height:90vh;overflow:auto}
.pg-modal h2{font:500 22px var(--display);margin:4px 0 6px}
.pg-modal p{color:var(--muted);font-size:12.5px;margin:0 0 12px}
.pg-form{display:grid;grid-template-columns:1fr 1fr;gap:10px 14px}
.pg-form label{display:flex;flex-direction:column;gap:4px}
.pg-form label.full{grid-column:1 / -1}
.pg-form .pg-in{width:100%;font-size:13px;padding:6px 8px}
.pg-btns{display:flex;gap:8px;justify-content:flex-end;margin-top:14px}
.pg-stsel{display:block;margin-top:3px;background:transparent;border:1px solid var(--border);border-radius:999px;color:var(--muted);font:600 10px var(--text);padding:1px 4px;cursor:pointer}
.pg-stsel:hover{border-color:var(--orange);color:var(--orange)}
`;

function TextIn({value, disabled, label, miss, cls, placeholder, clear, onSave}: {value: string; disabled: boolean; label: string; miss?: boolean; cls?: string; placeholder?: string; clear?: boolean; onSave: (v: string) => void}) {
const [v, setV] = useState(value);
useEffect(() => { setV(value); }, [value]);
return <input type="text" className={'pg-in ' + (cls || '') + (miss ? ' miss' : '')} value={v} disabled={disabled} aria-label={label} title={v} placeholder={placeholder}
onChange={(e) => setV(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') (e.target as any).blur(); }}
onBlur={() => { if (v !== value) { onSave(v.trim()); if (clear) setV(value); } }} />;
}

// Gaps checklist for jobs in construction (no precon items)
type Item = {key: string; group: string; label: string; full: string};
const ITEMS: Item[] = [
{key: 'team', group: 'Team', label: 'Team', full: 'Site PM, Procurement and Interior Design assigned'},
{key: 'owner', group: 'Team', label: 'Owner', full: 'Owner / client on the job'},
{key: 'plans', group: 'Plans', label: 'Plans', full: 'Plans uploaded or linked'},
{key: 'stamped', group: 'Plans', label: 'Stamped', full: 'Plan Set = Stamped Plans'},
{key: 'docs', group: 'Plans', label: 'Docs URL', full: 'Project docs folder linked'},
{key: 'takeoff', group: 'Scopes', label: 'Takeoff', full: 'Takeoff approved'},
{key: 'finishPass', group: 'Scopes', label: 'Finish pass', full: 'Finish takeoff pass done (Takeoff Pass = Finish or Permit Check)'},
{key: 'scopes', group: 'Scopes', label: 'Scopes', full: 'Scopes approved'},
{key: 'scopeBook', group: 'Scopes', label: 'Scope book', full: 'Scope book attached'},
{key: 'specBook', group: 'Scopes', label: 'Spec book', full: 'Spec book attached'},
{key: 'renders', group: 'Design', label: 'Renderings', full: 'Renderings ready (Selections Status at Renderings Ready or later)'},
{key: 'specSheets', group: 'Design', label: 'Spec sheets', full: 'Spec sheets complete'},
{key: 'finish', group: 'Design', label: 'Finish sched.', full: 'Every Finish Schedule item decided (Selected or Owner Approved; N/A items left out) - number = items still Not Started / Options Sent'},
{key: 'buyout', group: 'Buyout', label: 'Bought out', full: 'Every construction budget line awarded - number = lines not awarded'},
{key: 'sched', group: 'Schedule', label: 'Schedule', full: 'Job has a schedule'},
{key: 'overdue', group: 'Schedule', label: 'Overdue', full: 'No construction tasks past due and not complete - number = tasks'},
{key: 'coTarget', group: 'Schedule', label: 'CO on target', full: 'Schedule CO on or before Target CO - number = days late'},
{key: 'budget', group: 'Money', label: 'Budget', full: 'Estimate at completion within forecast budget - shows $ over'},
{key: 'pendingCO', group: 'Money', label: 'Owner COs', full: 'No owner change orders waiting (Draft / Sent to Client) - number = waiting'},
];
const GROUPS = ['Team', 'Plans', 'Scopes', 'Design', 'Buyout', 'Schedule', 'Money'];

function Main({tbl}: {tbl: {[k: string]: any}}) {
const jobs = tbl.jobs;
const only = (t: any, m: {[k: string]: string}) => (t ? Object.keys(m).map((k) => m[k]).filter((id) => t.getFieldIfExists(id)) : []);
const recs: any[] = (useRecords(jobs, {fields: only(jobs, J)}) as any) || [];
const vends: any[] = (useRecords(tbl.vendors, {fields: only(tbl.vendors, V)}) as any) || [];
const mkts: any[] = (useRecords(tbl.markets, {fields: only(tbl.markets, M)}) as any) || [];
const buds: any[] = (useRecords(tbl.budgets, {fields: only(tbl.budgets, B)}) as any) || [];
const tasks: any[] = (useRecords(tbl.sched, {fields: only(tbl.sched, S)}) as any) || [];
const fins: any[] = (useRecords(tbl.finish, {fields: only(tbl.finish, F)}) as any) || [];
const cos: any[] = (useRecords(tbl.cos, {fields: only(tbl.cos, C)}) as any) || [];
const fld = (t: any, m: {[k: string]: string}) => { const o: any = {}; Object.keys(m).forEach((k) => (o[k] = t ? t.getFieldIfExists(m[k]) : null)); return o; };
const jf = fld(jobs, J), vf = fld(tbl.vendors, V), mf = fld(tbl.markets, M), bf = fld(tbl.budgets, B), sf = fld(tbl.sched, S), ff = fld(tbl.finish, F), cf = fld(tbl.cos, C);
const [tab, setTab] = useState('gaps');
const [market, setMarket] = useState('all');
const [stages, setStages] = useState<string[]>(STAGES);
const [gapsOnly, setGapsOnly] = useState(false);
const [q, setQ] = useState('');
const [busy, setBusy] = useState<{[k: string]: string}>({});
const [newContact, setNewContact] = useState<any>(null);
useEffect(() => {
try {
if (!document.getElementById('pg-fonts')) { const l = document.createElement('link'); l.id = 'pg-fonts'; l.rel = 'stylesheet'; l.href = FONTS; document.head.appendChild(l); }
} catch (e) { return; }
}, []);
let canEdit = true; try { canEdit = jobs.hasPermissionToUpdateRecords(); } catch (e) { canEdit = true; }
let canExpand = false; try { canExpand = jobs.hasPermissionToExpandRecords(); } catch (e) { canExpand = false; }
const today = new Date().toLocaleDateString('en-CA');
const in14 = addDays(today, 14);

// Lookups
const vName = (v: any) => { const n = str(v, vf.name).trim(); const c = str(v, vf.contact).trim(); return n || c || 'Unnamed'; };
const vendById: {[id: string]: any} = {}; vends.forEach((v) => (vendById[v.id] = v));
const pools: {[k: string]: any[]} = {
staff: vends.filter((v) => str(v, vf.type) === 'Project Manager'),
ae: vends.filter((v) => str(v, vf.type) === 'Precon' && !(BRAND_NAME && vName(v).toLowerCase().indexOf(BRAND_NAME.toLowerCase()) === 0)),
lender: vends.filter((v) => ['Lender', 'Payor'].indexOf(str(v, vf.type)) >= 0),
owner: vends.filter((v) => str(v, vf.type) === 'Payor'),
};
Object.keys(pools).forEach((k) => pools[k].sort((a, b) => vName(a).localeCompare(vName(b))));
const budById: {[id: string]: any} = {}; buds.forEach((b) => (budById[b.id] = b));
const tasksByJob: {[id: string]: any[]} = {};
tasks.forEach((t) => ids(val(t, sf.job)).forEach((j) => { (tasksByJob[j] = tasksByJob[j] || []).push(t); }));
const finByJob: {[id: string]: any[]} = {};
fins.forEach((f) => ids(val(f, ff.job)).forEach((j) => { (finByJob[j] = finByJob[j] || []).push(f); }));
const cosByLine: {[id: string]: any[]} = {};
cos.forEach((c) => ids(val(c, cf.line)).forEach((l) => { (cosByLine[l] = cosByLine[l] || []).push(c); }));
const statusChoices: string[] = jf.status && jf.status.options ? jf.status.options.choices.map((c: any) => c.name).filter((n: string) => n !== 'Template') : [];
const choices = (f: any): string[] => (f && f.options && f.options.choices ? f.options.choices.map((c: any) => c.name) : []);

const all = recs.filter((r) => STAGES.indexOf(str(r, jf.status)) >= 0).map((rec) => {
const status = str(rec, jf.status);
const spec = !/^homeowner/i.test(str(rec, jf.type));
// budget lines
const allLines = ids(val(rec, jf.budget)).map((id) => budById[id]).filter(Boolean);
const lines = allLines.filter((b: any) => BID_SKIP_PHASE.indexOf(str(b, bf.phase)) < 0 && str(b, bf.status) !== 'Not Applicable');
const notOut = lines.filter((b: any) => NOT_OUT.indexOf(str(b, bf.status)) >= 0);
const out = lines.filter((b: any) => OUT.indexOf(str(b, bf.status)) >= 0);
const awarded = lines.length - notOut.length - out.length;
const nextBid = notOut.map((b: any) => iso(val(b, bf.bidDate))).filter(Boolean).sort()[0] || '';
const holds = lines.filter((b: any) => !!val(b, bf.hold)).length;
const bidVar = allLines.reduce((n: number, b: any) => n + num(b, bf.bidVar), 0);
const contLines = allLines.filter((b: any) => str(b, bf.desc) === 'Contingencies');
const contEtc = contLines.length ? contLines.reduce((n: number, b: any) => n + num(b, bf.etc), 0) : null;
const scopeLines = lines.filter((b: any) => str(b, bf.scope) !== 'N/A');
const scopeCount = (s: string) => scopeLines.filter((b: any) => str(b, bf.scope) === s).length;
// change orders
const jobCOs: any[] = []; allLines.forEach((b: any) => (cosByLine[b.id] || []).forEach((c) => { if (jobCOs.indexOf(c) < 0) jobCOs.push(c); }));
const pendingCOs = jobCOs.filter((c) => ['Draft', 'Sent to Client'].indexOf(str(c, cf.status)) >= 0 && str(c, cf.type) !== 'Internal Budget Adjustment');
const pendingAmt = pendingCOs.reduce((n, c) => n + (num(c, cf.owner) || num(c, cf.amount)), 0);
// schedule
const jt = (tasksByJob[rec.id] || []);
const build = jt.filter((t) => num(t, sf.tag) >= 2000 || str(t, sf.phase) === 'Demolition');
const open = build.filter((t) => !val(t, sf.done));
const overdue = open.filter((t) => { const d = iso(val(t, sf.due)); return d && d < today; }).sort((a, b) => iso(val(a, sf.due)).localeCompare(iso(val(b, sf.due))));
const upcoming = open.filter((t) => { const s = iso(val(t, sf.start)); return s && s >= today && s <= in14; }).sort((a, b) => iso(val(a, sf.start)).localeCompare(iso(val(b, sf.start))));
const delays = build.filter((t) => { const r = str(t, sf.reason); return r && EARLY_REASONS.indexOf(r) < 0; }).length;
const byPhase = PHASES.map(([p]) => { const pt = build.filter((t) => str(t, sf.phase) === p); return {total: pt.length, done: pt.filter((t) => !!val(t, sf.done)).length}; });
const coT = iso(val(rec, jf.coTarget)), coS = iso(val(rec, jf.coSched));
const coVar = coT && coS ? daysBetween(coT, coS) : null;
// finish schedule
const jfin = (finByJob[rec.id] || []).filter((f) => str(f, ff.status) !== 'N/A');
const finCount = (s: string) => jfin.filter((f) => str(f, ff.status) === s).length;
const undecided = jfin.filter((f) => DECIDED.indexOf(str(f, ff.status)) < 0);
// money
const overFc = num(rec, jf.fcVsEst);
const cells: {[k: string]: {done: boolean; n?: string; na?: boolean}} = {
team: {done: has(rec, jf.sitePm) && has(rec, jf.procurement) && has(rec, jf.interior)},
owner: {done: has(rec, jf.owners)},
plans: {done: has(rec, jf.plans) || has(rec, jf.archUrl)},
stamped: {done: str(rec, jf.planSet) === 'Stamped Plans'},
docs: {done: has(rec, jf.docsUrl)},
takeoff: {done: str(rec, jf.takeoff) === 'Approved'},
finishPass: {done: ['Finish', 'Permit Check'].indexOf(str(rec, jf.pass)) >= 0},
scopes: {done: str(rec, jf.scope) === 'Approved'},
scopeBook: {done: has(rec, jf.scopeBook)},
specBook: {done: has(rec, jf.specBook)},
renders: {done: RENDER_OK.indexOf(str(rec, jf.selections)) >= 0},
specSheets: {done: ['Spec Sheets Complete', 'Spec Sheets Approved', 'Not Applicable'].indexOf(str(rec, jf.selections)) >= 0},
finish: jfin.length ? {done: undecided.length === 0, n: String(undecided.length)} : status === 'Punch List - complete' ? {done: false, na: true} : {done: false, n: 'none'},
buyout: {done: lines.length > 0 && notOut.length + out.length === 0, n: lines.length ? String(notOut.length + out.length) : 'none'},
sched: {done: build.length > 0},
overdue: build.length ? {done: overdue.length === 0, n: String(overdue.length)} : {done: false, na: true},
coTarget: coVar === null ? {done: false, na: true} : {done: coVar <= 0, n: '+' + coVar + 'd'},
budget: {done: overFc <= 0, n: money(overFc)},
pendingCO: {done: pendingCOs.length === 0, n: String(pendingCOs.length)},
};
const gaps = ITEMS.filter((it) => !cells[it.key].done && !cells[it.key].na).length;
return {rec, id: rec.id, name: cleanJob(str(rec, jf.addr).trim() || str(rec, jf.name)), status, spec, cells, gaps,
market: str(rec, jf.market) || 'No market', lines: lines.length, notOut: notOut.length, out: out.length, awarded, nextBid, holds,
scopeLines: scopeLines.length, scopeApproved: scopeCount('Approved'), scopeReview: scopeCount('Needs Review'), scopeDraft: scopeCount('Draft'),
scopeBlank: scopeLines.filter((b: any) => !str(b, bf.scope)).length,
pendingCOs, pendingAmt, build, overdue, upcoming, delays, byPhase, coT, coS, coVar,
jfin, finCount, undecided, bidVar, contEtc};
});
const markets = Array.from(new Set(all.map((r) => r.market))).sort();
const inMarket = all.filter((r) => market === 'all' || r.market === market);
const shown = inMarket.filter((r) => stages.indexOf(r.status) >= 0 && (!gapsOnly || r.gaps > 0) && (!q || r.name.toLowerCase().indexOf(q.toLowerCase()) >= 0));
const totOverdue = shown.reduce((n, r) => n + r.overdue.length, 0);
const lateCo = shown.filter((r) => r.coVar !== null && r.coVar > 0).length;
const totUndecided = shown.reduce((n, r) => n + r.undecided.length, 0);

async function save(r: any, key: string, fields: {[fid: string]: any}) {
const k = r.id + key;
setBusy((b) => ({...b, [k]: 'saving'}));
try { await jobs.updateRecordAsync(r.rec, fields); setBusy((b) => { const n = {...b}; delete n[k]; return n; }); }
catch (e: any) { setBusy((b) => ({...b, [k]: 'error:' + (e && e.message ? e.message : 'Could not save')})); }
}
const setF = (r: any, key: string, v: any) => { if (jf[key]) save(r, key, {[jf[key].id]: v}); };
const dis = (r: any, key: string) => !canEdit || !jf[key] || busy[r.id + key] === 'saving';
const open = (rec: any) => { if (canExpand && rec) expandRecord(rec); };
const errors = Object.keys(busy).filter((k) => busy[k].indexOf('error:') === 0).map((k) => busy[k].slice(6));
const selectOf = (r: any, key: string, label: string, opts: string[], blank?: string) => (
<select className={'pg-sel' + (str(r.rec, jf[key]) ? '' : ' miss')} value={str(r.rec, jf[key])} disabled={dis(r, key)} aria-label={label + ' for ' + r.name}
onChange={(e) => setF(r, key, e.target.value ? {name: e.target.value} : null)}>
<option value="">{blank || '–'}</option>{opts.map((c) => <option key={c} value={c}>{c}</option>)}</select>
);

// People
const peopleCell = (r: any, role: Role) => {
const cur = ((val(r.rec, jf[role.key]) || []) as any[]);
const curIds = cur.map((x: any) => x.id);
const opts = pools[role.pool].filter((v) => curIds.indexOf(v.id) < 0);
const missing = !cur.length && ['sitePm', 'procurement', 'interior', 'owners'].indexOf(role.key) >= 0;
return (
<div className="pg-people">
{cur.map((x: any) => (
<span key={x.id} className="pg-pill" title={vendById[x.id] ? (str(vendById[x.id], vf.contact) + ' ' + str(vendById[x.id], vf.email)).trim() : ''}>{x.name}
{canEdit && <button aria-label={'Remove ' + x.name} disabled={dis(r, role.key)} onClick={() => setF(r, role.key, cur.filter((y: any) => y.id !== x.id).map((y: any) => ({id: y.id})))}>×</button>}
</span>
))}
{canEdit && jf[role.key] && (
<select className={'pg-add' + (missing ? ' miss' : '')} value="" disabled={dis(r, role.key)} aria-label={'Add ' + role.label + ' to ' + r.name}
onChange={(e) => { const id = e.target.value; if (id === '__new') { setNewContact({pool: role.pool, role: role.key, job: r, name: '', contact: '', email: ''}); return; }
if (id) setF(r, role.key, curIds.concat([id]).map((x) => ({id: x}))); }}>
<option value="">+ add</option>
{opts.map((v) => <option key={v.id} value={v.id}>{vName(v)}</option>)}
{role.pool !== 'staff' && <option value="__new">+ New contact…</option>}
</select>
)}
</div>
);
};
async function createContact() {
const c = newContact; const vt = tbl.vendors; if (!c || !c.name.trim() || !vt) return;
const f: {[id: string]: any} = {[vf.name.id]: c.name.trim()};
if (vf.contact && c.contact) f[vf.contact.id] = c.contact.trim();
if (vf.email && c.email) f[vf.email.id] = c.email.trim();
if (vf.type) f[vf.type.id] = {name: c.pool === 'lender' ? 'Lender' : c.pool === 'owner' ? 'Payor' : 'Precon'};
if (vf.trade && c.pool === 'ae') f[vf.trade.id] = {name: 'Design, Engineering & Survey'};
setBusy((b) => ({...b, newcontact: 'saving'}));
try {
const id = await vt.createRecordAsync(f);
const cur = ((val(c.job.rec, jf[c.role]) || []) as any[]).map((x: any) => ({id: x.id}));
await jobs.updateRecordAsync(c.job.rec, {[jf[c.role].id]: cur.concat([{id}])});
setBusy((b) => { const n = {...b}; delete n.newcontact; return n; });
setNewContact(null);
} catch (e: any) { setBusy((b) => ({...b, newcontact: 'error:' + (e && e.message ? e.message : 'Could not add the contact')})); }
}
async function addPlanLink(r: any, url: string) {
if (!/^https?:\/\//i.test(url) || !jf.plans) return;
const cur = ((val(r.rec, jf.plans) || []) as any[]).map((a: any) => ({id: a.id}));
const fname = decodeURIComponent(url.split('?')[0].split('/').pop() || 'plans.pdf');
await save(r, 'plans', {[jf.plans.id]: cur.concat([{url, filename: fname}])});
}

// ---------- shared row helpers ----------
const groupRows = (render: (r: any) => any, cols: number, sort?: (a: any, b: any) => number) => STAGES.filter((s) => stages.indexOf(s) >= 0).map((s) => {
const rows = shown.filter((r) => r.status === s).sort(sort || ((a, b) => b.gaps - a.gaps || a.name.localeCompare(b.name)));
if (!rows.length) return null;
return (
<React.Fragment key={s}>
<tr className="grow"><td colSpan={cols}><i />{STAGE_LABEL[s] || s}<small>{rows.length} jobs</small></td></tr>
{rows.map((r) => render(r))}
</React.Fragment>
);
});
const jobCell = (r: any, sub?: string) => (
<td><span className="pg-job" onClick={() => open(r.rec)} title="Open the job">{r.name}</span>
<span className="pg-sub">{sub !== undefined ? sub : (r.spec ? 'Spec' : 'Homeowner') + ' · ' + (r.gaps ? r.gaps + ' gaps' : 'no gaps')}</span>
{canEdit && jf.status && <select className="pg-stsel" value={r.status} disabled={dis(r, 'status')} title="Move the job status" aria-label={'Job status for ' + r.name}
onChange={(e) => { if (e.target.value && e.target.value !== r.status) setF(r, 'status', {name: e.target.value}); }}>
{statusChoices.map((c) => <option key={c} value={c}>{c}</option>)}</select>}</td>
);
const fileLink = (r: any, key: string, label: string, dateKey?: string) => {
const fl = ((val(r.rec, jf[key]) || []) as any[]);
if (!fl.length) return <span className="pg-sub or">None</span>;
return <><a className="pg-link" href={fl[fl.length - 1].url} target="_blank" rel="noreferrer" title={fl.map((f: any) => f.filename).join('\n')}>{label}{fl.length > 1 ? ' (' + fl.length + ')' : ''}</a>
{dateKey && val(r.rec, jf[dateKey]) && <span className="pg-sub">{shortDate(val(r.rec, jf[dateKey]))}</span>}</>;
};
const taskList = (list: any[], dateKey: string, max: number) => list.length
? <div className="pg-list">{list.slice(0, max).map((t: any, i: number) => <span key={t.id}>{i ? ' · ' : ''}<b>{str(t, sf.desc)}</b> {shortDate(val(t, sf[dateKey]))}</span>)}{list.length > max ? ' +' + (list.length - max) + ' more' : ''}</div>
: <span className="pg-na">–</span>;
const bidVarCell = (v: number) => <td className={'r pg-ro' + (v > 0 ? ' pg-neg' : v < 0 ? ' pg-pos' : '')} title="Bought out under budget (builder margin) on homeowner lines">{v ? money(v) : <span className="pg-na">–</span>}</td>;
const moneyCell = (v: any, signed?: boolean) => {
if (typeof v !== 'number') return <td className="r pg-ro"><span className="pg-na">–</span></td>;
return <td className={'r pg-ro' + (signed ? (v > 0 ? ' pg-pos' : v < 0 ? ' pg-neg' : '') : '')}>{(signed && v > 0 ? '+' : '') + money(v)}</td>;
};

// ---------- Gaps ----------
const summary = ITEMS.map((it) => {
const due = shown.filter((r) => !r.cells[it.key].na);
return {it, miss: due.filter((r) => !r.cells[it.key].done).length, of: due.length};
}).filter((x) => x.miss > 0).sort((a, b) => b.miss - a.miss).slice(0, 8);
const maxOf = Math.max(1, ...summary.map((s) => s.of));
const gapsTab = (
<>
<div className="pg-panel">
<div className="pg-eye" style={{marginBottom: 8}}>Most common gaps</div>
{summary.length === 0 && <div className="pg-sub" style={{fontSize: 12}}>Nothing missing on these jobs.</div>}
{summary.map((s) => (
<div key={s.it.key} className="pg-sbar"><span>{s.it.full.split(' - ')[0]}<small>{s.it.group}</small></span>
<div className="pg-track"><i style={{width: (100 * s.miss / maxOf) + '%'}} /></div><b>{s.miss} / {s.of}</b></div>
))}
</div>
<div className="pg-tw"><table className="pg-t" style={{minWidth: 1500}}>
<thead>
<tr><th className="grp" />{GROUPS.map((g) => <th key={g} className="grp gl c" colSpan={ITEMS.filter((i) => i.group === g).length}>{g}</th>)}</tr>
<tr><th>Job</th>{ITEMS.map((it, i) => <th key={it.key} className={'c' + (i === 0 || ITEMS[i - 1].group !== it.group ? ' gl' : '')} title={it.full}>{it.label}</th>)}</tr>
</thead>
<tbody>
{groupRows((r) => (
<tr key={r.id} className="jr">{jobCell(r)}
{ITEMS.map((it, i) => {
const c = r.cells[it.key];
const gl = i === 0 || ITEMS[i - 1].group !== it.group ? ' gl' : '';
const inner = c.na ? <span className="pg-na">–</span> : c.done ? <span className="pg-ok">✓</span> : c.n !== undefined ? <span className="pg-cnt">{c.n}</span> : <span className="pg-dot" />;
return <td key={it.key} className={'c' + gl} title={it.full + (c.na ? ' · N/A' : c.done ? ' · done' : ' · MISSING')}>{inner}</td>;
})}
</tr>
), ITEMS.length + 1)}
{shown.length === 0 && <tr><td colSpan={ITEMS.length + 1} className="pg-empty">No jobs match these filters.</td></tr>}
</tbody>
</table></div>
<div className="pg-how"><span className="pg-ok">✓</span> done · <span className="pg-dot" /> missing · <span className="pg-cnt">3</span> how many are open · <span className="pg-na">–</span> N/A. Hover a column for exactly what it checks. Each tab above has the detail behind its columns.</div>
</>
);

// ---------- People ----------
const peopleTab = (
<div className="pg-tw"><table className="pg-t" style={{minWidth: 2200}}>
<thead><tr><th>Job</th><th className="gl">Market</th><th>Contract type</th>{ROLES.map((ro, i) => <th key={ro.key} className={i === 0 || ROLES[i - 1].pool !== ro.pool ? 'gl' : ''} title={ro.tip}>{ro.label}</th>)}</tr></thead>
<tbody>
{groupRows((r) => {
const mk = ids(val(r.rec, jf.marketLink))[0] || '';
return (
<tr key={r.id} className="jr">{jobCell(r)}
<td className="gl"><select className={'pg-sel' + (mk ? '' : ' miss')} value={mk} disabled={dis(r, 'marketLink')} aria-label={'Market for ' + r.name}
onChange={(e) => setF(r, 'marketLink', e.target.value ? [{id: e.target.value}] : [])}>
<option value="">–</option>{mkts.map((m) => <option key={m.id} value={m.id}>{str(m, mf.name)}</option>)}</select></td>
<td>{selectOf(r, 'type', 'Contract type', choices(jf.type))}</td>
{ROLES.map((ro, i) => <td key={ro.key} className={i === 0 || ROLES[i - 1].pool !== ro.pool ? 'gl' : ''}>{peopleCell(r, ro)}</td>)}
</tr>
);
}, ROLES.length + 3, (a, b) => a.name.localeCompare(b.name))}
</tbody>
</table></div>
);

// ---------- Schedule ----------
const schedTab = (
<div className="pg-tw"><table className="pg-t" style={{minWidth: 2000}}>
<thead>
<tr><th className="grp" /><th className="grp gl" colSpan={2}>Where it is</th><th className="grp gl" colSpan={PHASES.length}>Tasks done by phase</th><th className="grp gl" colSpan={3}>Needs attention</th><th className="grp gl" colSpan={5}>Dates</th></tr>
<tr><th>Job</th><th className="gl" title="Current Construction Phase on the job (set by the PM)">Current phase</th><th title="Project Timing Status">Timing</th>
{PHASES.map(([p, l], i) => <th key={p} className={'c' + (i === 0 ? ' gl' : '')} title={p}>{l}</th>)}
<th className="gl" title="Construction tasks past their due date and not marked complete">Overdue</th><th title="Construction tasks starting in the next 14 days">Next 2 weeks</th><th className="c" title="Tasks pushed later with a Delay Reason">Delays</th>
<th className="gl">Constr. start</th><th>Schedule CO</th><th>Target CO</th><th>CO vs target</th><th className="c" title="Construction tasks done / total">Done</th></tr>
</thead>
<tbody>
{groupRows((r) => {
const done = r.build.filter((t: any) => !!val(t, sf.done)).length;
const curIdx = r.byPhase.findIndex((p: any) => p.total && p.done < p.total);
return (
<tr key={r.id} className="jr">{jobCell(r, r.build.length ? r.build.length + ' tasks' : 'No schedule')}
<td className="gl">{selectOf(r, 'phase', 'Current construction phase', choices(jf.phase))}</td>
<td className="pg-ro">{str(r.rec, jf.timing) ? <span className={'pg-sub ' + (str(r.rec, jf.timing) === 'Late' ? 'red' : 'gr')} style={{fontSize: 12}}>{str(r.rec, jf.timing)}</span> : <span className="pg-na">–</span>}</td>
{r.byPhase.map((p: any, i: number) => <td key={i} className={'c' + (i === 0 ? ' gl' : '')}>
{p.total ? <span className={'pg-ph' + (p.done === p.total ? ' done' : i === curIdx ? ' on' : '')}>{p.done === p.total ? '✓' : p.done + '/' + p.total}</span> : <span className="pg-na">–</span>}</td>)}
<td className="gl">{r.overdue.length ? <><span className="pg-cnt">{r.overdue.length} overdue</span>{taskList(r.overdue, 'due', 3)}</> : <span className="pg-ok">✓</span>}</td>
<td>{taskList(r.upcoming, 'start', 4)}</td>
<td className="c">{r.delays || <span className="pg-na">0</span>}</td>
<td className="gl pg-ro">{shortDate(val(r.rec, jf.csSched)) || '–'}</td>
<td className="pg-ro">{shortDate(r.coS) || '–'}</td>
<td className="pg-ro">{shortDate(r.coT) || '–'}</td>
<td>{r.coVar === null ? <span className="pg-na">–</span> : <span className={'pg-var ' + (r.coVar > 0 ? 'late' : 'early')}>{r.coVar > 0 ? '+' + r.coVar + 'd late' : r.coVar === 0 ? 'on target' : Math.abs(r.coVar) + 'd early'}</span>}</td>
<td className="c pg-ro">{r.build.length ? Math.round(100 * done / r.build.length) + '%' : '–'}</td>
</tr>
);
}, 11 + PHASES.length, (a, b) => b.overdue.length - a.overdue.length || a.name.localeCompare(b.name))}
</tbody>
</table></div>
);

// ---------- Budget ----------
const budgetTab = (
<div className="pg-tw"><table className="pg-t" style={{minWidth: 1900}}>
<thead>
<tr><th className="grp" /><th className="grp gl" colSpan={5}>Budget</th><th className="grp gl" colSpan={4}>Spent & draws</th><th className="grp gl" colSpan={4}>Changes</th><th className="grp gl" colSpan={2}>Homeowner contract</th></tr>
<tr><th>Job</th>
<th className="gl r" title="Original Bank Budget">Bank budget</th><th className="r" title="Forecast Budget (sum of budget lines)">Forecast</th><th className="r" title="Total Est @ Completion">Est @ complete</th>
<th className="r" title="Est @ completion minus forecast (red = over)">vs forecast</th><th className="r" title="Est @ completion minus bank budget (red = over)">vs bank</th>
<th className="gl r" title="Spent to Date">Spent</th><th className="r" title="% Complete by $">% by $</th><th className="r" title="Draws @ Current">Draws</th><th className="r" title="Spent to Date vs Draws @ Current">Spent vs draws</th>
<th className="gl r" title="Change Orders rollup">Change orders</th><th className="r" title="Total Bid Variance on the job's budget lines - bought out under budget (builder margin)">Bid variance</th><th className="r" title="Est to Complete on the Contingencies line(s)">Contingency ETC</th><th title="Owner change orders in Draft or Sent to Client">Owner COs waiting</th>
<th className="gl r" title="Revised Contract Price">Revised contract</th><th className="r" title="Contract vs Cost Variance">Contract vs cost</th></tr>
</thead>
<tbody>
{groupRows((r) => (
<tr key={r.id} className="jr">{jobCell(r, r.spec ? 'Spec' : 'Homeowner')}
<td className="gl r pg-ro">{money(val(r.rec, jf.bankBudget))}</td>
{moneyCell(val(r.rec, jf.forecast))}
{moneyCell(val(r.rec, jf.estComplete))}
{moneyCell(val(r.rec, jf.fcVsEst), true)}
{moneyCell(val(r.rec, jf.overBank), true)}
<td className="gl r pg-ro">{money(val(r.rec, jf.spent))}</td>
<td className="r pg-ro">{typeof val(r.rec, jf.pctDone) === 'number' ? Math.round(100 * val(r.rec, jf.pctDone)) + '%' : '–'}</td>
{moneyCell(val(r.rec, jf.draws))}
{moneyCell(val(r.rec, jf.spentVsDraws))}
<td className="gl r pg-ro">{money(val(r.rec, jf.coRoll))}</td>
{bidVarCell(r.bidVar)}
{moneyCell(r.contEtc)}
<td>{r.pendingCOs.length ? <><span className="pg-cnt">{r.pendingCOs.length} waiting</span><span className="pg-sub">{money(r.pendingAmt)}</span></> : <span className="pg-ok">✓</span>}</td>
{r.spec ? <td className="gl pg-na">–</td> : <td className="gl r pg-ro">{money(val(r.rec, jf.revContract))}</td>}
{r.spec ? <td className="pg-na">–</td> : moneyCell(val(r.rec, jf.contractVar))}
</tr>
), 16, (a, b) => num(b.rec, jf.fcVsEst) - num(a.rec, jf.fcVsEst))}
</tbody>
</table></div>
);

// ---------- Bidding & Buyout ----------
const bidTab = (
<div className="pg-tw"><table className="pg-t" style={{minWidth: 1200}}>
<thead><tr><th>Job</th><th className="gl c" title="Construction budget lines (not precon, not N/A)">Lines</th><th className="c" title="Budget Only / Pending Final CD's / blank">Not out yet</th><th className="c" title="Out for Bid, Bids in Review, Bid Not approved">Out for bid</th><th className="c" title="Approved, contracted or further along">Awarded</th><th>Bought out</th><th title="Earliest Bid Request Date on lines not out yet">Next bid request</th><th className="r" title="Total Bid Variance on the job's budget lines - bought out under budget (builder margin)">Bid variance</th><th className="c" title="Lines on Overage Hold">Overage holds</th></tr></thead>
<tbody>
{groupRows((r) => {
const t = Math.max(1, r.lines);
const overdue = r.nextBid && r.nextBid < today;
return (
<tr key={r.id} className="jr">{jobCell(r, r.spec ? 'Spec' : 'Homeowner')}
<td className="gl c">{r.lines}</td>
<td className="c">{r.notOut ? <span className="pg-cnt">{r.notOut}</span> : <span className="pg-na">0</span>}</td>
<td className="c">{r.out || <span className="pg-na">0</span>}</td>
<td className="c">{r.awarded}</td>
<td><div className="pg-bidbar" title={r.awarded + ' awarded · ' + r.out + ' out · ' + r.notOut + ' not out'}>
<i style={{width: (100 * r.awarded / t) + '%', background: 'var(--green)'}} /><i style={{width: (100 * r.out / t) + '%', background: 'var(--blue)'}} /></div>
<span className="pg-sub">{Math.round(100 * r.awarded / t)}%</span></td>
<td className="pg-ro">{r.nextBid ? <span style={{color: overdue ? 'var(--red)' : undefined}}>{shortDate(r.nextBid)}{overdue ? ' · past due' : ''}</span> : <span className="pg-na">–</span>}</td>
{bidVarCell(r.bidVar)}
<td className="c">{r.holds ? <span className="pg-cnt">{r.holds}</span> : <span className="pg-na">0</span>}</td>
</tr>
);
}, 9, (a, b) => (b.notOut + b.out) - (a.notOut + a.out))}
</tbody>
</table></div>
);

// ---------- Scopes & Takeoffs ----------
const scopesTab = (
<div className="pg-tw"><table className="pg-t" style={{minWidth: 1900}}>
<thead>
<tr><th className="grp" /><th className="grp gl" colSpan={5}>Takeoff</th><th className="grp gl" colSpan={6}>Scopes</th><th className="grp gl" colSpan={1}>Spec book</th></tr>
<tr><th>Job</th><th className="gl">Takeoff status</th><th>Pass</th><th>Rough</th><th>Finish</th><th>Takeoff file</th>
<th className="gl">Scope status</th><th className="c" title="Budget lines with an approved scope">Approved</th><th className="c" title="Scopes waiting on review">Needs review</th><th className="c">Draft</th><th className="c" title="Lines with no scope status">Not started</th><th>Scope book</th>
<th className="gl">Spec book</th></tr>
</thead>
<tbody>
{groupRows((r) => (
<tr key={r.id} className="jr">{jobCell(r, str(r.rec, jf.planSet) || 'No plan set')}
<td className="gl">{selectOf(r, 'takeoff', 'Takeoff status', choices(jf.takeoff))}</td>
<td>{selectOf(r, 'pass', 'Takeoff pass', choices(jf.pass))}</td>
<td className="pg-ro">{shortDate(val(r.rec, jf.roughDate)) || <span className="pg-na">–</span>}</td>
<td className="pg-ro">{shortDate(val(r.rec, jf.finishDate)) || <span className="pg-na">–</span>}</td>
<td>{fileLink(r, 'takeoffFile', 'Takeoff')}</td>
<td className="gl">{selectOf(r, 'scope', 'Scope status', choices(jf.scope))}</td>
<td className="c">{r.scopeApproved}<span className="pg-sub">of {r.scopeLines}</span></td>
<td className="c">{r.scopeReview ? <span className="pg-cnt">{r.scopeReview}</span> : <span className="pg-na">0</span>}</td>
<td className="c">{r.scopeDraft || <span className="pg-na">0</span>}</td>
<td className="c">{r.scopeBlank ? <span className="pg-cnt">{r.scopeBlank}</span> : <span className="pg-na">0</span>}</td>
<td>{fileLink(r, 'scopeBook', 'Scope book', 'scopeBookDate')}</td>
<td className="gl">{fileLink(r, 'specBook', 'Spec book', 'specBookDate')}</td>
</tr>
), 13, (a, b) => a.name.localeCompare(b.name))}
</tbody>
</table></div>
);

// ---------- Finish Schedule ----------
const FIN_ST = ['Not Started', 'Options Sent', 'Selected', 'Owner Approved'];
const finishTab = (
<div className="pg-tw"><table className="pg-t" style={{minWidth: 1200}}>
<thead>
<tr><th className="grp" /><th className="grp gl" colSpan={FIN_ST.length + 1}>Items by status (N/A left out)</th><th className="grp gl" colSpan={2}>Progress</th><th className="grp gl">Design</th></tr>
<tr><th>Job</th><th className="gl c">Items</th>{FIN_ST.map((s) => <th key={s} className="c">{s}</th>)}
<th className="gl c" title="Not Started or Options Sent">Undecided</th><th title="Share of items Selected or Owner Approved">Decided</th>
<th className="gl">Selections</th></tr>
</thead>
<tbody>
{groupRows((r) => {
const t = Math.max(1, r.jfin.length);
const dec = r.jfin.length - r.undecided.length;
return (
<tr key={r.id} className="jr">{jobCell(r, r.spec ? 'Spec' : 'Homeowner')}
<td className="gl c">{r.jfin.length || <span className="pg-sub or">none</span>}</td>
{FIN_ST.map((s) => { const n = r.finCount(s); return <td key={s} className="c">{n || <span className="pg-na">0</span>}</td>; })}
<td className="gl c">{r.undecided.length ? <span className="pg-cnt">{r.undecided.length}</span> : <span className="pg-na">0</span>}</td>
<td>{r.jfin.length ? <><div className="pg-bidbar"><i style={{width: (100 * dec / t) + '%', background: 'var(--green)'}} /></div><span className="pg-sub">{Math.round(100 * dec / t)}%</span></> : <span className="pg-na">–</span>}</td>
<td className="gl">{selectOf(r, 'selections', 'Selections status', choices(jf.selections))}</td>
</tr>
);
}, FIN_ST.length + 5, (a, b) => b.undecided.length - a.undecided.length || a.name.localeCompare(b.name))}
</tbody>
</table></div>
);

// ---------- Plans & Docs ----------
const docsTab = (
<div className="pg-tw"><table className="pg-t" style={{minWidth: 1600}}>
<thead><tr><th>Job</th><th className="gl">Plan set</th><th>Plans on file</th><th title="Paste a link to a PDF to attach it, or open the job to upload a file">Add plans</th>
<th className="gl">Architectural set URL</th><th>Project docs URL</th><th>Enviz URL</th></tr></thead>
<tbody>
{groupRows((r) => {
const fl = ((val(r.rec, jf.plans) || []) as any[]);
return (
<tr key={r.id} className="jr">{jobCell(r)}
<td className="gl">{selectOf(r, 'planSet', 'Plan set', choices(jf.planSet), 'No plans')}</td>
<td>{fl.length ? <><a className="pg-link" href={fl[fl.length - 1].url} target="_blank" rel="noreferrer">{(fl[fl.length - 1].filename || 'Plans').slice(0, 28)}</a>{fl.length > 1 && <span className="pg-sub">{fl.length} files</span>}</> : <span className="pg-sub or">None</span>}</td>
<td><div style={{display: 'flex', gap: 6, alignItems: 'center'}}>
<TextIn cls="url" value="" clear placeholder="Paste PDF link…" disabled={dis(r, 'plans')} label={'Add plans link for ' + r.name} onSave={(v) => addPlanLink(r, v)} />
{canExpand && <button className="pg-btn" onClick={() => open(r.rec)} title="Open the job to upload a file from your computer">Upload</button>}</div></td>
<td className="gl"><TextIn cls="url" value={str(r.rec, jf.archUrl)} disabled={dis(r, 'archUrl')} label={'Architectural set URL for ' + r.name} onSave={(v) => setF(r, 'archUrl', v || null)} /></td>
<td><TextIn cls="url" value={str(r.rec, jf.docsUrl)} disabled={dis(r, 'docsUrl')} miss={!str(r.rec, jf.docsUrl)} label={'Project docs URL for ' + r.name} onSave={(v) => setF(r, 'docsUrl', v || null)} /></td>
<td><TextIn cls="url" value={str(r.rec, jf.envizUrl)} disabled={dis(r, 'envizUrl')} label={'Enviz URL for ' + r.name} onSave={(v) => setF(r, 'envizUrl', v || null)} /></td>
</tr>
);
}, 7, (a, b) => a.name.localeCompare(b.name))}
</tbody>
</table></div>
);

const body: {[k: string]: any} = {gaps: gapsTab, people: peopleTab, sched: schedTab, budget: budgetTab, bid: bidTab, scopes: scopesTab, finish: finishTab, docs: docsTab};
const HOW: {[k: string]: string} = {
gaps: '',
people: 'Market and contract type save straight to the job. Pick people from the dropdowns; × removes them. Owners come from Vendors with Type = Payor; staff from Type = Project Manager; architects & engineers from Type = Precon; lenders from Type = Lender / Payor.',
sched: 'Construction and demolition tasks only (Tag 2000+, plus Demolition). Phase boxes show done / total; green = phase finished, blue = the phase the job is in now. Overdue = past due and not marked complete. Delays = tasks pushed later with a Delay Reason. Current phase saves to the job.',
budget: 'From the job\'s budget rollups. Red = over (est @ completion above forecast or bank budget); green = under. Bid variance = total bought out under budget on the lines (builder margin), green when positive. Contingency ETC = Est to Complete left on the Contingencies line. Owner COs waiting = owner change orders still in Draft or Sent to Client. Sorted with the most over forecast first.',
bid: 'Construction budget lines (precon, Do Not Send Email and N/A lines left out). Bought out = awarded share of lines. Sorted with the most lines still to buy out first.',
scopes: 'Takeoff status, pass and scope status save to the job. Scope counts are per budget line (N/A lines left out).',
finish: 'From the Finish Schedule, with N/A items left out. Undecided = Not Started or Options Sent. Selections status saves to the job.',
docs: 'Paste a link to a PDF to attach it to Architectural Plans, or click Upload to open the job and attach a file. Plan set and links save straight to the job.',
};

return (
<div className="pg" style={{['--orange' as any]: ORANGE} as any}>
<style>{CSS}</style>
<div className="pg-wrap">
<header className="pg-head">
<div className="pg-brand">
<CsMark size={44} />
<div><div className="pg-eye or">{BRAND_NAME ? BRAND_NAME + ' · ' : ''}Jobs in construction</div><h1 className="pg-title">Construction Gaps</h1></div>
</div>
<div className="pg-kpis">
<div className="pg-kpi"><div className="pg-eye">Overdue tasks</div><b className={totOverdue ? 'red' : ''}>{totOverdue}</b><div className="s">construction tasks past due</div></div>
<div className="pg-kpi"><div className="pg-eye">Finishes undecided</div><b className={totUndecided ? 'or' : ''}>{totUndecided}</b><div className="s">Not Started / Options Sent</div></div>
<div className="pg-kpi"><div className="pg-eye">CO behind target</div><b className={lateCo ? 'red' : ''}>{lateCo} <span>/ {shown.length}</span></b><div className="s">jobs</div></div>
</div>
</header>

<div className="pg-tabs">
{TABS.map(([k, l]) => <button key={k} className={'pg-tab' + (tab === k ? ' on' : '')} onClick={() => setTab(k)}>{l}</button>)}
</div>

<div className="pg-bar2">
<div className="pg-chips">
{markets.map((m) => <button key={m} className={'pg-chip' + (market === m ? ' on' : '')} onClick={() => setMarket(market === m ? 'all' : m)}>{m === 'DEN' ? 'Denver' : m === 'SD' ? 'San Diego' : m} · {all.filter((r) => r.market === m && stages.indexOf(r.status) >= 0).length}</button>)}
<button className={'pg-chip' + (market === 'all' ? ' on' : '')} onClick={() => setMarket('all')}>All markets</button>
<span style={{width: 8}} />
{STAGES.map((s) => <button key={s} className={'pg-chip' + (stages.indexOf(s) >= 0 ? ' on' : '')} onClick={() => setStages(stages.indexOf(s) >= 0 ? stages.filter((x) => x !== s) : stages.concat([s]))}>{STAGE_LABEL[s] || s} · {inMarket.filter((r) => r.status === s).length}</button>)}
<button className={'pg-chip' + (gapsOnly ? ' on' : '')} onClick={() => setGapsOnly(!gapsOnly)}>Only jobs with gaps</button>
</div>
<input className="pg-search" placeholder="Search job…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search job" />
</div>
{errors.length > 0 && <div className="pg-err">{errors[0]}</div>}

{body[tab]}
{HOW[tab] && <div className="pg-how">{HOW[tab]}</div>}
<footer className="pg-foot"><b>CORNERSTAKE HQ</b><span>{BRAND_NAME ? 'Prepared for ' + BRAND_NAME + ' · ' : ''}Internal</span><span>{new Date().toLocaleDateString('en-US', {month: 'long', day: 'numeric', year: 'numeric'})}</span></footer>
</div>
<div className="pg-fbar" />

{newContact && (
<div className="pg-modal-bg" onClick={() => setNewContact(null)}>
<div className="pg-modal" onClick={(e) => e.stopPropagation()} role="dialog" aria-label="New contact">
<div className="pg-eye or">{newContact.job.name}</div>
<h2>{newContact.pool === 'lender' ? 'New lender' : newContact.pool === 'owner' ? 'New owner' : 'New architect / engineer'}</h2>
<p>Adds them to Vendors ({newContact.pool === 'lender' ? 'Type Lender' : newContact.pool === 'owner' ? 'Type Payor' : 'Type Precon, Design, Engineering & Survey'}) and puts them on this job.</p>
<div className="pg-form">
<label className="full"><span className="pg-eye">{newContact.pool === 'owner' ? 'Owner / entity name' : 'Company'}</span><input className="pg-in" value={newContact.name} onChange={(e) => setNewContact({...newContact, name: e.target.value})} /></label>
<label><span className="pg-eye">Contact name</span><input className="pg-in" value={newContact.contact} onChange={(e) => setNewContact({...newContact, contact: e.target.value})} /></label>
<label><span className="pg-eye">Email</span><input className="pg-in" value={newContact.email} onChange={(e) => setNewContact({...newContact, email: e.target.value})} /></label>
</div>
{busy.newcontact && busy.newcontact.indexOf('error:') === 0 && <div className="pg-err">{busy.newcontact.slice(6)}</div>}
<div className="pg-btns"><button className="pg-btn" onClick={() => setNewContact(null)}>Cancel</button>
<button className="pg-btn go" disabled={!newContact.name.trim() || busy.newcontact === 'saving'} onClick={createContact}>Add</button></div>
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
const tbl: {[k: string]: any} = {};
Object.keys(T).forEach((k) => (tbl[k] = base.getTableByIdIfExists((T as any)[k])));
if (!tbl.jobs) return <div style={{padding: 24}}>This page needs the Job Name table.</div>;
return <Main tbl={tbl} />;
}

initializeBlock({interface: () => <App />});
