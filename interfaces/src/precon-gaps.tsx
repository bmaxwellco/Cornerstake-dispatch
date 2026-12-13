import React, {useEffect, useState} from 'react';
import {initializeBlock, useBase, useRecords, expandRecord} from '@airtable/blocks/interface/ui';

const T = {jobs: 'tblvUqxhBS6JYmRU1', vendors: 'tblOOJzo3PNG7XJvn', markets: 'tbl6V2f8GZzIXI6iq', budgets: 'tbllh928KBntp8uFZ'};
const J: {[k: string]: string} = {
name: 'fldreXXwWHylHOUEA', addr: 'flds63rwN7qaS9HMu', status: 'fldQJB69iG4WhALOC', type: 'fld9CbJqseYlwg3eL', build: 'fldUIo8rHmkyRcuL6',
marketLink: 'fldhHrGQKeEEKk0Zv', market: 'fldxbI8TOvM3COzvV',
// people
sitePm: 'fldqrU6X22exWVAhe', procurement: 'fld0z1ZF8sWdEJmVZ', interior: 'fldcpGSV9PLa1VjE8', luxMgmt: 'fldyvj1VgqwXKgBT3', precon: 'fldXxNqmUMTwDl6O7',
archs: 'fldKiuJB8Upq5YlHj', lender: 'fldNxWxfTOR6MEYik', owners: 'fldyPCznTORjjlfCh',
bankLoan: 'fldA4QeJAYWv5SyIC', im: 'fldRSboLIzz5ng7O7',
// dates
closing: 'fldQLQCZ6DhZvj6kq', daysToPermit: 'fld4XKhHuX8I2QP12', hold: 'fldXzyNO9j7YehV8e', buildDays: 'fldnUqrabQSYFBsLq', coDays: 'fldKm6uiqTogHdV6Q',
permitTarget: 'fldCeLihcGmKFXlYv', csTarget: 'fldqyj0ubqokEwAdA', coTarget: 'fldnu8uGUtFFWnZ38', csSched: 'fldNHzF2FTFEQmuUa', coSched: 'fldLzhR0yFxygnd3x',
// permitting
stage: 'fldoEWr6g7183rRNV', proj: 'fldKcq7QlLVpA4pYE', actual: 'fldwnvkLBA9rhWd2s', logDate: 'fldXLXPEJ2Aas2GM6', daysSince: 'fldzdxeScLHY4zfNj',
ready: 'fld7hbxrCuVVURvnU', permitNotes: 'fld8hPEdonbCExZ4R', permitUpdated: 'fldFk6rePmHsfKKWw',
// plans & docs
planSet: 'fldghfRHUmMYebLX2', plans: 'fldevwtQU3dG2QoN9', archUrl: 'fldT1jYGYJsKynLX5', docsUrl: 'fldypVvhwMwn4E7UQ', envizUrl: 'fld9YPw5PCFjysZYT',
takeoff: 'fldfH2dT1Yny3Bk7L', scope: 'fldf9JbznqPCGpus9', selections: 'fldJO6pZBofjMYzqB', scopeBook: 'fldIBxiSplNCjdXRL', specBook: 'fldxHNXriwplZ9Hyz',
// site prep
vacant: 'fldSAwxGuYmsJh3zD', asbTest: 'fldsamDa2WGuodjtl', abate: 'fldH6Edqjk8IZz9O8', demoApp: 'fldVTMHgQkREMH0n8', cut: 'fldBkXN73EgfmiwvN', tree: 'fldYaVSCWZ076y4Ys',
demo: 'fldxUrALmXnbeOY3z', tap: 'fldbVceyf8JBSLxDl', svc: 'fldQHYsuKiCoycwOp', temp: 'fldUZLAbLJLQzsrj5', setup: 'fld3kgBZLc7vNeRSH', demoDate: 'fld6jkXPHaoZYHcD0',
// budgets
budget: 'fldgRjbsZzEHOT35H',
// schedule on demand
tasks: 'fldqQRL0soJcnfapX', addSched: 'fldKJpe3tw1QCr2nx', schedBuilt: 'fldKwCLsYEhVsWgZn',
// lender / investor
lKick: 'fldEggPmA0sZm9dIm', lAppraisal: 'fldIOrYqgNehII1W6', lApproval: 'fldZppM0v6iucjdSm', lBank: 'fldJp7Nvb8xWPCgtp', lClose: 'fldDZJnEhehRQULqi',
iIM: 'fldA3hMmNASRc1pq1', iBudget: 'fldtgFC4oLDoC0fgp', iProforma: 'fldagRklUQf9PCzY8', iSend: 'fldDJto8a5xhUn5hY', iJoinder: 'fldxHfowDDB3m429C',
iSign: 'fld0icbPQtCMKGSHl', iActivate: 'fldiqFd8T2o0hWOhP', iWire: 'fldKNpnS2RirXXuw4', iBankIM: 'fldiCfVdYbOPKGwYZ', iCall: 'fld3skTSXJ6EkwA7m', iOwn: 'fldNGbxTCBmEqGgnj',
};
const V: {[k: string]: string} = {name: 'fld8AijL59hsoKr7e', contact: 'fldtdJGUUBBA6SEot', type: 'fldx5gOM5Whe2xL1m', email: 'flda86EYkLYZQTk47', trade: 'fldF9QQ4JEbw3JAdr'};
const M: {[k: string]: string} = {name: 'fldmMXDKXzvObXeiu', code: 'fldkt7g7HOKd2fX8B'};
const B: {[k: string]: string} = {status: 'fld16PZ16p0CKHDKT', phase: 'fldQX21J8BGqZZljo', bidDate: 'fldt6tlXOYLv2XLdI'};

const STAGES = ['Bidding', 'Planning', 'Estimating', 'On Hold', 'Under Construction'];
const DEFAULT_ON = ['Bidding', 'Planning', 'Estimating'];
const TABS: [string, string][] = [['gaps', 'Gaps'], ['people', 'People'], ['dates', 'Dates & Timing'], ['permit', 'Permitting'], ['site', 'Site Prep'], ['bid', 'Bidding'], ['docs', 'Plans & Docs']];
const FONTS = 'https://fonts.googleapis.com/css2?family=Inter+Tight:wght@400;500;600;700&display=swap';

// People roles on the job. pool = which Vendors records can be picked.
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

// Gaps checklist
type Item = {key: string; group: string; label: string; full: string; gate?: string; toggle?: string; field?: string; ok?: (r: any, jf: any) => boolean};
const has = (r: any, f: any) => { const v = val(r, f); return Array.isArray(v) ? v.length > 0 : !!v; };
const ITEMS: Item[] = [
{key: 'team', group: 'Team', label: 'Team', full: 'Site PM, Precon and Procurement assigned', ok: (r, jf) => has(r, jf.sitePm) && has(r, jf.precon) && has(r, jf.procurement)},
{key: 'ae', group: 'Team', label: 'Architect', full: 'Architect / engineers assigned', ok: (r, jf) => has(r, jf.archs)},
{key: 'closing', group: 'Dates', label: 'Closing', full: 'Closing date', ok: (r, jf) => has(r, jf.closing)},
{key: 'durations', group: 'Dates', label: 'Durations', full: 'Est days to permit and build days', ok: (r, jf) => num(r, jf.daysToPermit) > 0 && num(r, jf.buildDays) > 0},
{key: 'proj', group: 'Dates', label: 'Permit date', full: 'Projected (or actual) permit date', ok: (r, jf) => has(r, jf.proj) || has(r, jf.actual)},
{key: 'plans', group: 'Plans', label: 'Plans', full: 'Plans uploaded or linked', ok: (r, jf) => has(r, jf.plans) || has(r, jf.archUrl)},
{key: 'planSet', group: 'Plans', label: 'Plan Set', full: 'Plan set chosen', ok: (r, jf) => has(r, jf.planSet)},
{key: 'docs', group: 'Plans', label: 'Docs URL', full: 'Project docs folder linked', ok: (r, jf) => has(r, jf.docsUrl)},
{key: 'takeoff', group: 'Plans', label: 'Takeoff', full: 'Takeoff approved', ok: (r, jf) => str(r, jf.takeoff) === 'Approved'},
{key: 'scope', group: 'Plans', label: 'Scopes', full: 'Scopes approved', ok: (r, jf) => str(r, jf.scope) === 'Approved'},
{key: 'sel', group: 'Plans', label: 'Selections', full: 'Selections / spec sheets complete', ok: (r, jf) => ['Spec Sheets Complete', 'Spec Sheets Approved', 'Not Applicable'].indexOf(str(r, jf.selections)) >= 0},
{key: 'loanQ', group: 'Lender', label: 'Bank loan?', full: 'Bank loan on this job? (Yes = lender items apply, No = N/A)', toggle: 'bankLoan'},
{key: 'lKick', group: 'Lender', label: 'Kick Off', full: 'Lender: project kick off', gate: 'bankLoan', field: 'lKick'},
{key: 'lAppraisal', group: 'Lender', label: 'Appraisal', full: 'Lender: order appraisal', gate: 'bankLoan', field: 'lAppraisal'},
{key: 'lApproval', group: 'Lender', label: 'Approval', full: 'Lender: loan approval', gate: 'bankLoan', field: 'lApproval'},
{key: 'lBank', group: 'Lender', label: 'Bank Acct', full: 'Lender: new bank account', gate: 'bankLoan', field: 'lBank'},
{key: 'lClose', group: 'Lender', label: 'Closing', full: 'Lender: loan closing', gate: 'bankLoan', field: 'lClose'},
{key: 'imQ', group: 'Investor', label: 'Using IM?', full: 'Raised through the Investment Manager? (Yes = investor items apply, No = N/A)', toggle: 'im'},
{key: 'iIM', group: 'Investor', label: 'Add IM', full: 'Investor: add to IM', gate: 'im', field: 'iIM'},
{key: 'iBudget', group: 'Investor', label: 'Budget', full: 'Investor: upload budget', gate: 'im', field: 'iBudget'},
{key: 'iProforma', group: 'Investor', label: 'Proforma', full: 'Investor: upload proforma', gate: 'im', field: 'iProforma'},
{key: 'iSend', group: 'Investor', label: 'Send', full: 'Investor: send to investors', gate: 'im', field: 'iSend'},
{key: 'iJoinder', group: 'Investor', label: 'Joinder', full: 'Investor: joinder agreement', gate: 'im', field: 'iJoinder'},
{key: 'iSign', group: 'Investor', label: 'Signatures', full: 'Investor: final signatures', gate: 'im', field: 'iSign'},
{key: 'iActivate', group: 'Investor', label: 'Activate', full: 'Investor: activate on IM', gate: 'im', field: 'iActivate'},
{key: 'iWire', group: 'Investor', label: 'Wire', full: 'Investor: wire instructions', gate: 'im', field: 'iWire'},
{key: 'iBankIM', group: 'Investor', label: 'Bank on IM', full: 'Investor: bank account on IM', gate: 'im', field: 'iBankIM'},
{key: 'iCall', group: 'Investor', label: 'Cap Call', full: 'Investor: capital call', gate: 'im', field: 'iCall'},
{key: 'iOwn', group: 'Investor', label: 'Own %', full: 'Investor: ownership %', gate: 'im', field: 'iOwn'},
];
const GROUPS = ['Team', 'Dates', 'Plans', 'Lender', 'Investor'];
const SITE_ITEMS = ['asbTest', 'abate', 'demoApp', 'cut', 'tree', 'demo', 'tap', 'svc', 'temp', 'setup'];
const SITE_LABEL: {[k: string]: string} = {asbTest: 'Asbestos test', abate: 'Abatement', demoApp: 'Xcel demo app', cut: 'Gas & elec cut', tree: 'Trees', demo: 'Demo', tap: 'Water tap', svc: 'Xcel new service', temp: 'Temp electric', setup: 'Site setup'};
const BID_SKIP_PHASE = ['Precon', 'Do Not Send Email'];
const NOT_OUT = ['', 'Budget Only', "Pending Final CD's"];
const OUT = ['Out for Bid', 'Bids in Review', 'Bid Not approved'];

function val(rec: any, fld: any): any { try { return rec && fld ? rec.getCellValue(fld) : null; } catch (e) { return null; } }
function str(rec: any, fld: any): string { try { return rec && fld ? (rec.getCellValueAsString(fld) || '') : ''; } catch (e) { return ''; } }
function num(rec: any, fld: any): number { const v = val(rec, fld); return typeof v === 'number' ? v : 0; }
function iso(v: any): string {
// lookups come back as [{linkedRecordId, value}]; take the latest date
if (Array.isArray(v)) v = v.map((x: any) => (x && typeof x === 'object' && 'value' in x ? x.value : x)).filter(Boolean).map(String).sort().pop();
if (v && typeof v === 'object' && v.valuesByLinkedRecordId) { const all = Object.values(v.valuesByLinkedRecordId).flat() as any[]; v = all.filter(Boolean)[0]; }
return v ? String(v).slice(0, 10) : '';
}
function shortDate(v: any): string {
const s = iso(v); if (!s) return '';
const d = new Date(s + 'T12:00:00');
return isNaN(d.getTime()) ? '' : d.toLocaleDateString('en-US', {month: 'short', day: 'numeric', year: '2-digit'});
}
function daysBetween(a: string, b: string): number { return Math.round((new Date(b + 'T12:00:00Z').getTime() - new Date(a + 'T12:00:00Z').getTime()) / 86400000); }
function cleanJob(n: string): string { return (n || '').replace(/\s*\(\d+\)\s*/g, ' ').replace(/\s+/g, ' ').trim(); }
function stamp(v: any): string { if (!v) return ''; const d = new Date(v); return isNaN(d.getTime()) ? '' : d.toLocaleDateString('en-US', {month: 'short', day: 'numeric'}); }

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
.pg-kpi b.or{color:var(--orange)} .pg-kpi b.red{color:var(--red)}
.pg-kpi .s{font-size:11px;color:var(--muted)}
.pg-tabs{display:flex;flex-wrap:wrap;align-items:center;gap:8px;padding:14px 0 10px}
.pg-tab{border:1px solid var(--orange);background:transparent;color:var(--ink);font:700 10.5px var(--text);letter-spacing:.14em;text-transform:uppercase;padding:7px 12px;cursor:pointer;border-radius:3px}
.pg-tab.on{background:var(--orange);color:#14171A}
.pg-tab.new{border-style:dashed;margin-left:auto}
.pg-bar2{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;margin:2px 0 10px}
.pg-chips{display:flex;flex-wrap:wrap;gap:6px;align-items:center}
.pg-chip{border:1px solid var(--border);background:transparent;color:var(--muted);border-radius:999px;padding:4px 11px;font:600 11.5px var(--text);cursor:pointer}
.pg-chip.on{border-color:var(--orange);color:var(--orange);background:rgba(14,159,142,.08)}
.pg-search{background:var(--panel2);border:1px solid var(--border);border-radius:999px;color:var(--ink);padding:4px 12px;font:600 11.5px var(--text);width:170px}
.pg-panel{background:var(--panel);border:1px solid var(--line);border-top:2px solid var(--orange);border-radius:4px;padding:14px 16px;margin-bottom:14px}
.pg-sbar{display:grid;grid-template-columns:260px 1fr 70px;align-items:center;gap:12px;padding:3px 0;font-size:12.5px}
.pg-sbar small{color:var(--muted);font-size:10.5px;margin-left:6px}
.pg-track{height:4px;background:#2B3137;border-radius:2px;overflow:hidden}
.pg-track i{display:block;height:100%;background:var(--orange)}
.pg-sbar b{text-align:right;font-weight:600}
.pg-tw{border:1px solid var(--line);border-radius:4px;background:var(--panel);overflow-x:auto}
.pg-t{border-collapse:separate;border-spacing:0;width:100%}
.pg-t th{font:600 9px/1.25 var(--text);letter-spacing:.1em;text-transform:uppercase;color:var(--muted);padding:6px 6px;text-align:left;border-bottom:1px solid var(--border);white-space:nowrap;background:var(--panel);cursor:help}
.pg-t th.grp{color:var(--orange);letter-spacing:.18em;font-size:9.5px;border-bottom:1px solid var(--orange);padding:10px 6px 6px}
.pg-t th.c,.pg-t td.c{text-align:center}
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
.pg-na{color:var(--dim)}
.pg-cnt{color:var(--orange);font-weight:700;font-size:11.5px}
.pg-cb{width:16px;height:16px;border:1.5px solid var(--dim);border-radius:2px;background:transparent;cursor:pointer;padding:0;display:inline-grid;place-items:center;color:#14171A;font-size:11px;line-height:1}
.pg-cb.due{border-color:var(--orange)}
.pg-cb.on{background:var(--green);border-color:var(--green)}
.pg-cb:disabled{cursor:default;opacity:.6}
.pg-in,.pg-sel,.pg-date{background:var(--panel2);color:var(--ink);border:1px solid var(--border);border-radius:3px;padding:3px 6px;font:600 12px var(--text)}
.pg-date{width:128px;color-scheme:dark}
.pg-in.num{width:64px;text-align:right}
.pg-in.url{width:220px;font-weight:400}
.pg-in.miss,.pg-sel.miss,.pg-date.miss{border-color:var(--orange)}
.pg-in:focus,.pg-sel:focus,.pg-date:focus{outline:1px solid var(--orange)}
.pg-ro{white-space:nowrap}
.pg-ro.muted{color:var(--muted)}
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
.pg-mini{display:flex;gap:3px;align-items:center}
.pg-mini i{display:inline-block;width:9px;height:9px;border-radius:2px;background:#333}
.pg-mini i.done{background:var(--green)} .pg-mini i.open{background:var(--blue)} .pg-mini i.blank{background:transparent;border:1px dashed var(--orange)} .pg-mini i.na{background:#2A2A2A}
.pg-bidbar{display:flex;height:8px;border-radius:2px;overflow:hidden;background:#2B3137;width:160px}
.pg-bidbar i{display:block;height:100%}
.pg-empty{padding:30px;color:var(--muted);text-align:center}
.pg-how{font-size:11.5px;color:var(--muted);padding:10px 2px;line-height:1.5}
.pg-err{color:var(--red);font-size:12px;padding:6px 0}
.pg-okmsg{color:var(--green);font-size:12px;padding:6px 0}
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
.pg-form .pg-in,.pg-form .pg-sel,.pg-form .pg-date{width:100%;font-size:13px;padding:6px 8px}
.pg-btns{display:flex;gap:8px;justify-content:flex-end;margin-top:14px}
.pg-yn{background:var(--panel2);color:var(--muted);border:1px dashed var(--border);border-radius:999px;font:700 10.5px var(--text);padding:1px 4px}
.pg-yn.yes{color:var(--green);border:1px solid var(--green)} .pg-yn.no{color:var(--muted);border:1px solid var(--border)} .pg-yn.miss{color:var(--orange);border-color:var(--orange)}
.pg-stsel{display:block;margin-top:3px;background:transparent;border:1px solid var(--border);border-radius:999px;color:var(--muted);font:600 10px var(--text);padding:1px 4px;cursor:pointer}
.pg-stsel:hover{border-color:var(--orange);color:var(--orange)}
.pg-legend{display:inline-flex;gap:8px;align-items:center;margin-right:8px}
`;

function DateIn({value, disabled, label, miss, onSave}: {value: string; disabled: boolean; label: string; miss?: boolean; onSave: (v: string) => void}) {
const [v, setV] = useState(value);
useEffect(() => { setV(value); }, [value]);
return <input type="date" className={'pg-date' + (miss ? ' miss' : '')} value={v} disabled={disabled} aria-label={label}
onChange={(e) => setV(e.target.value)}
onBlur={() => { if (v !== value && (v === '' || /^\d{4}-\d{2}-\d{2}$/.test(v))) onSave(v); }} />;
}
function TextIn({value, disabled, label, miss, cls, type, placeholder, clear, onSave}: {value: string; disabled: boolean; label: string; miss?: boolean; cls?: string; type?: string; placeholder?: string; clear?: boolean; onSave: (v: string) => void}) {
const [v, setV] = useState(value);
useEffect(() => { setV(value); }, [value]);
// number fields render as text so a mouse wheel can't change them by accident
return <input type={type === 'number' ? 'text' : (type || 'text')} inputMode={type === 'number' ? 'numeric' : undefined} className={'pg-in ' + (cls || '') + (miss ? ' miss' : '')} value={v} disabled={disabled} aria-label={label} title={v} placeholder={placeholder}
onChange={(e) => setV(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') (e.target as any).blur(); }}
onBlur={() => { if (v !== value) { onSave(v.trim()); if (clear) setV(value); } }} />;
}

function Main({jobs, vendT, mktT, budT}: {jobs: any; vendT: any; mktT: any; budT: any}) {
const only = (t: any, ids: {[k: string]: string}) => (t ? Object.keys(ids).map((k) => ids[k]).filter((id) => t.getFieldIfExists(id)) : []);
const recs: any[] = useRecords(jobs, {fields: only(jobs, J)}) as any;
const vends: any[] = ((useRecords(vendT, {fields: only(vendT, V)}) as any) || []);
const mkts: any[] = ((useRecords(mktT, {fields: only(mktT, M)}) as any) || []);
const buds: any[] = ((useRecords(budT, {fields: only(budT, B)}) as any) || []);
const jf: any = {}; Object.keys(J).forEach((k) => (jf[k] = jobs.getFieldIfExists(J[k])));
const vf: any = {}; Object.keys(V).forEach((k) => (vf[k] = vendT ? vendT.getFieldIfExists(V[k]) : null));
const mf: any = {}; Object.keys(M).forEach((k) => (mf[k] = mktT ? mktT.getFieldIfExists(M[k]) : null));
const bf: any = {}; Object.keys(B).forEach((k) => (bf[k] = budT ? budT.getFieldIfExists(B[k]) : null));
const [tab, setTab] = useState('gaps');
const [market, setMarket] = useState('all');
const [stages, setStages] = useState<string[]>(DEFAULT_ON);
const [gapsOnly, setGapsOnly] = useState(false);
const [q, setQ] = useState('');
const [busy, setBusy] = useState<{[k: string]: string}>({});
const [newJob, setNewJob] = useState<any>(null);
const [newContact, setNewContact] = useState<any>(null);
const [msg, setMsg] = useState('');
useEffect(() => {
try {
if (!document.getElementById('pg-fonts')) { const l = document.createElement('link'); l.id = 'pg-fonts'; l.rel = 'stylesheet'; l.href = FONTS; document.head.appendChild(l); }
} catch (e) { return; }
}, []);
let canEdit = true; try { canEdit = jobs.hasPermissionToUpdateRecords(); } catch (e) { canEdit = true; }
let canCreate = true; try { canCreate = jobs.hasPermissionToCreateRecords(); } catch (e) { canCreate = true; }
let canExpand = false; try { canExpand = jobs.hasPermissionToExpandRecords(); } catch (e) { canExpand = false; }
const today = new Date().toLocaleDateString('en-CA');
const in60 = (() => { const d = new Date(today + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + 60); return d.toISOString().slice(0, 10); })();

// Vendor pools for the people pickers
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
const statusChoices: string[] = jf.status && jf.status.options ? jf.status.options.choices.map((c: any) => c.name).filter((n: string) => n !== 'Template') : [];
const choices = (f: any): string[] => (f && f.options && f.options.choices ? f.options.choices.map((c: any) => c.name) : []);

const all = (recs || []).filter((r) => STAGES.indexOf(str(r, jf.status)) >= 0).map((rec) => {
const status = str(rec, jf.status);
const spec = !/^homeowner/i.test(str(rec, jf.type));
// Lender / Investor items apply when Bank Loan / Investment Manager = Yes; No = N/A; blank = applies on spec jobs only.
const applies = (g: string) => { const v = str(rec, jf[g]); return v === 'Yes' || (v === '' && spec); };
const cells = ITEMS.map((it) => {
if (it.toggle) { const done = !!str(rec, jf[it.toggle]) || !spec; return {it, na: false, done, gap: !done}; }
const na = !!it.gate && !applies(it.gate);
const done = !na && (it.field ? !!val(rec, jf[it.field]) : (it.ok ? it.ok(rec, jf) : false));
return {it, na, done, gap: !na && !done};
});
const siteVals = SITE_ITEMS.map((k) => str(rec, jf[k]));
const lines = ((val(rec, jf.budget) || []) as any[]).map((l: any) => budById[l.id]).filter(Boolean)
.filter((b: any) => BID_SKIP_PHASE.indexOf(str(b, bf.phase)) < 0 && str(b, bf.status) !== 'Not Applicable');
const notOut = lines.filter((b: any) => NOT_OUT.indexOf(str(b, bf.status)) >= 0);
const out = lines.filter((b: any) => OUT.indexOf(str(b, bf.status)) >= 0);
const awarded = lines.length - notOut.length - out.length;
const nextBid = notOut.map((b: any) => iso(val(b, bf.bidDate))).filter(Boolean).sort()[0] || '';
const coT = iso(val(rec, jf.coTarget)), coS = iso(val(rec, jf.coSched));
const permit = iso(val(rec, jf.actual)) || iso(val(rec, jf.proj)), permitActual = !!iso(val(rec, jf.actual));
const nTasks = ((val(rec, jf.tasks) || []) as any[]).length;
const schedQueued = !nTasks && !!val(rec, jf.addSched);
const schedDue = !nTasks && !!permit && permit <= in60;
return {rec, id: rec.id, name: cleanJob(str(rec, jf.addr).trim() || str(rec, jf.name)), status, spec, cells,
gaps: cells.filter((c) => c.gap).length, market: str(rec, jf.market) || 'No market',
siteVals, lines: lines.length, notOut: notOut.length, out: out.length, awarded, nextBid,
coT, coS, coVar: coT && coS ? daysBetween(coT, coS) : null, permit, permitActual, nTasks, schedQueued, schedDue};
});
const markets = Array.from(new Set(all.map((r) => r.market))).sort();
const inMarket = all.filter((r) => market === 'all' || r.market === market);
const shown = inMarket.filter((r) => stages.indexOf(r.status) >= 0 && (!gapsOnly || r.gaps > 0) && (!q || r.name.toLowerCase().indexOf(q.toLowerCase()) >= 0));
const totalGaps = shown.reduce((n, r) => n + r.gaps, 0);
const clean = shown.filter((r) => r.gaps === 0).length;
const lateCo = shown.filter((r) => r.coVar !== null && r.coVar > 0).length;

async function save(id: string, rec: any, key: string, fields: {[fid: string]: any}) {
const k = id + key;
setBusy((b) => ({...b, [k]: 'saving'}));
try { await jobs.updateRecordAsync(rec, fields); setBusy((b) => { const n = {...b}; delete n[k]; return n; }); return true; }
catch (e: any) { setBusy((b) => ({...b, [k]: 'error:' + (e && e.message ? e.message : 'Could not save')})); return false; }
}
const setF = (r: any, key: string, v: any) => { if (jf[key]) save(r.id, r.rec, key, {[jf[key].id]: v}); };
const dis = (r: any, key: string) => !canEdit || !jf[key] || busy[r.id + key] === 'saving';
const open = (rec: any) => { if (canExpand && rec) expandRecord(rec); };
const errors = Object.keys(busy).filter((k) => busy[k].indexOf('error:') === 0).map((k) => busy[k].slice(6));

// People picker cell
const peopleCell = (r: any, role: Role) => {
const cur = ((val(r.rec, jf[role.key]) || []) as any[]);
const curIds = cur.map((x: any) => x.id);
const opts = pools[role.pool].filter((v) => curIds.indexOf(v.id) < 0);
const missing = !cur.length && ['sitePm', 'precon', 'procurement', 'archs'].indexOf(role.key) >= 0;
return (
<div className="pg-people">
{cur.map((x: any) => (
<span key={x.id} className="pg-pill" title={vendById[x.id] ? (str(vendById[x.id], vf.contact) + ' ' + str(vendById[x.id], vf.email)).trim() : ''}>{x.name}
{canEdit && <button aria-label={'Remove ' + x.name} disabled={dis(r, role.key)} onClick={() => setF(r, role.key, cur.filter((y: any) => y.id !== x.id).map((y: any) => ({id: y.id})))}>×</button>}
</span>
))}
{canEdit && jf[role.key] && (
<select className={'pg-add' + (missing ? ' miss' : '')} value="" disabled={dis(r, role.key)} aria-label={'Add ' + role.label + ' to ' + r.name}
onChange={(e) => { const id = e.target.value; if (id === '__new') { setNewContact({pool: role.pool, role: role.key, job: r, name: '', contact: '', email: '', trade: ''}); return; }
if (id) setF(r, role.key, curIds.concat([id]).map((x) => ({id: x}))); }}>
<option value="">+ add</option>
{opts.map((v) => <option key={v.id} value={v.id}>{vName(v)}</option>)}
{role.pool !== 'staff' && <option value="__new">+ New contact…</option>}
</select>
)}
</div>
);
};

async function createJob() {
if (!newJob || !newJob.name.trim()) return;
const f: {[id: string]: any} = {[jf.name.id]: newJob.name.trim()};
if (jf.addr) f[jf.addr.id] = (newJob.addr || newJob.name).trim();
if (jf.status && newJob.status) f[jf.status.id] = {name: newJob.status};
if (jf.type && newJob.type) f[jf.type.id] = {name: newJob.type};
if (jf.build && newJob.build) f[jf.build.id] = {name: newJob.build};
if (jf.marketLink && newJob.market) f[jf.marketLink.id] = [{id: newJob.market}];
if (jf.closing && newJob.closing) f[jf.closing.id] = newJob.closing;
if (jf.daysToPermit && newJob.daysToPermit) f[jf.daysToPermit.id] = Number(newJob.daysToPermit);
if (jf.buildDays && newJob.buildDays) f[jf.buildDays.id] = Number(newJob.buildDays);
if (jf.hold && newJob.hold) f[jf.hold.id] = Number(newJob.hold);
if (jf.docsUrl && newJob.docsUrl) f[jf.docsUrl.id] = newJob.docsUrl.trim();
if (jf.bankLoan && newJob.bankLoan) f[jf.bankLoan.id] = {name: newJob.bankLoan};
if (jf.im && newJob.im) f[jf.im.id] = {name: newJob.im};
ROLES.filter((ro) => ro.pool === 'staff').forEach((ro) => { if (jf[ro.key] && newJob[ro.key]) f[jf[ro.key].id] = [{id: newJob[ro.key]}]; });
setBusy((b) => ({...b, newjob: 'saving'}));
try {
await jobs.createRecordAsync(f);
setBusy((b) => { const n = {...b}; delete n.newjob; return n; });
setMsg('Added ' + newJob.name.trim() + ' at ' + (newJob.status || 'Estimating') + '. Next, request its estimate on Estimating › New Estimate. Add its schedule from the Gaps tab (+ Add schedule) when the permit is about 60 days out.');
setNewJob(null);
} catch (e: any) { setBusy((b) => ({...b, newjob: 'error:' + (e && e.message ? e.message : 'Could not add the job')})); }
}
async function createContact() {
const c = newContact; if (!c || !c.name.trim() || !vendT) return;
const f: {[id: string]: any} = {[vf.name.id]: c.name.trim()};
if (vf.contact && c.contact) f[vf.contact.id] = c.contact.trim();
if (vf.email && c.email) f[vf.email.id] = c.email.trim();
if (vf.type) f[vf.type.id] = {name: c.pool === 'lender' ? 'Lender' : c.pool === 'owner' ? 'Payor' : 'Precon'};
if (vf.trade && c.pool === 'ae') f[vf.trade.id] = {name: 'Design, Engineering & Survey'};
setBusy((b) => ({...b, newcontact: 'saving'}));
try {
const id = await vendT.createRecordAsync(f);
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
await save(r.id, r.rec, 'plans', {[jf.plans.id]: cur.concat([{url, filename: fname}])});
}

// ---------- Tab bodies ----------
const groupRows = (render: (r: any) => any, cols: number, sort?: (a: any, b: any) => number) => STAGES.filter((s) => stages.indexOf(s) >= 0).map((s) => {
const rows = shown.filter((r) => r.status === s).sort(sort || ((a, b) => b.gaps - a.gaps || a.name.localeCompare(b.name)));
if (!rows.length) return null;
return (
<React.Fragment key={s}>
<tr className="grow"><td colSpan={cols}><i />{s}<small>{rows.length} jobs</small></td></tr>
{rows.map((r) => render(r))}
</React.Fragment>
);
});
const jobCell = (r: any, sub?: string, subCls?: string) => (
<td><span className="pg-job" onClick={() => open(r.rec)} title="Open the job">{r.name}</span>
<span className={'pg-sub ' + (subCls || '')}>{sub !== undefined ? sub : (r.spec ? 'Spec' : 'Homeowner') + ' · ' + (r.gaps ? r.gaps + ' gaps' : 'no gaps')}</span>
{canEdit && jf.status && <select className="pg-stsel" value={r.status} disabled={dis(r, 'status')} title="Move the job status" aria-label={'Job status for ' + r.name}
onChange={(e) => { if (e.target.value && e.target.value !== r.status) setF(r, 'status', {name: e.target.value}); }}>
{statusChoices.map((c) => <option key={c} value={c}>{c}</option>)}</select>}</td>
);

const summary = ITEMS.map((it, i) => {
const due = shown.filter((r) => !r.cells[i].na);
return {it, miss: due.filter((r) => r.cells[i].gap).length, of: due.length};
}).filter((x) => x.miss > 0).sort((a, b) => b.miss - a.miss).slice(0, 8);
const maxOf = Math.max(1, ...summary.map((s) => s.of));

const schedCell = (r: any) => {
if (r.nTasks) return <><span className="pg-ok">✓</span> <span style={{fontSize: 12}}>{r.nTasks} tasks</span>{val(r.rec, jf.schedBuilt) && <span className="pg-sub">built {shortDate(val(r.rec, jf.schedBuilt))}</span>}</>;
if (r.schedQueued) return <><span className="pg-cnt">Queued</span><span className="pg-sub">builds tonight · <a style={{color: 'inherit', cursor: 'pointer', textDecoration: 'underline'}} onClick={() => setF(r, 'addSched', false)}>cancel</a></span></>;
return <><button className={'pg-btn' + (r.schedDue ? ' go' : '')} disabled={dis(r, 'addSched')} onClick={() => setF(r, 'addSched', true)}
title={r.schedDue ? 'Permit is within 60 days - add the schedule' : 'Not needed until 60 days before the permit'}>+ Add schedule</button>
{r.schedDue && <span className="pg-sub or">permit within 60 days</span>}</>;
};
const schedDueN = shown.filter((r) => r.schedDue && !r.schedQueued).length;
const gapsTab = (
<>
<div className="pg-panel">
<div className="pg-eye" style={{marginBottom: 8}}>Most common gaps</div>
{summary.length === 0 && <div className="pg-sub" style={{fontSize: 12}}>Nothing missing on these jobs.</div>}
{summary.map((s) => (
<div key={s.it.key} className="pg-sbar"><span>{s.it.full}<small>{s.it.group}</small></span>
<div className="pg-track"><i style={{width: (100 * s.miss / maxOf) + '%'}} /></div><b>{s.miss} / {s.of}</b></div>
))}
</div>
<div className="pg-tw"><table className="pg-t" style={{minWidth: 1500}}>
<thead>
<tr><th className="grp" /><th className="grp gl" colSpan={2}>Permit</th>{GROUPS.map((g) => <th key={g} className="grp gl c" colSpan={ITEMS.filter((i) => i.group === g).length}>{g}</th>)}</tr>
<tr><th>Job</th><th className="gl" title="Projected permit date (actual if received). Rows are in this order.">Anticipated</th><th title="Job schedule. Add schedule is highlighted 60 days before the permit; queued schedules are built each evening.">Schedule</th>{ITEMS.map((it, i) => <th key={it.key} className={'c' + (i === 0 || ITEMS[i - 1].group !== it.group ? ' gl' : '')} title={it.full}>{it.label}</th>)}</tr>
</thead>
<tbody>
{groupRows((r) => (
<tr key={r.id} className="jr">{jobCell(r)}
<td className="gl pg-ro">{shortDate(r.permit) || <span className="pg-sub or">Not set</span>}{r.permit && <span className="pg-sub">{r.permitActual ? 'received' : 'projected'}</span>}</td>
<td className="pg-ro">{schedCell(r)}</td>
{r.cells.map((c: any, i: number) => {
const gl = i === 0 || ITEMS[i - 1].group !== c.it.group ? ' gl' : '';
let inner: any;
if (c.it.toggle) {
const tv = str(r.rec, jf[c.it.toggle]);
inner = <select className={'pg-yn' + (tv === 'Yes' ? ' yes' : tv === 'No' ? ' no' : c.gap ? ' miss' : '')} value={tv} disabled={dis(r, c.it.toggle)} aria-label={c.it.full + ' for ' + r.name}
onChange={(e) => setF(r, c.it.toggle, e.target.value ? {name: e.target.value} : null)}><option value="">?</option><option value="Yes">Yes</option><option value="No">No</option></select>;
} else if (c.na) inner = <span className="pg-na">–</span>;
else if (c.it.field) inner = <button className={'pg-cb' + (c.done ? ' on' : ' due')} disabled={dis(r, c.it.field)} aria-label={c.it.full + ' for ' + r.name} onClick={() => setF(r, c.it.field, !c.done)}>{c.done ? '✓' : ''}</button>;
else inner = c.done ? <span className="pg-ok">✓</span> : <span className="pg-dot" />;
return <td key={c.it.key} className={'c' + gl} title={c.it.full + (c.na ? ' · N/A' : c.done ? ' · done' : ' · MISSING')}>{inner}</td>;
})}
</tr>
), ITEMS.length + 3, (a, b) => (a.permit || '9999').localeCompare(b.permit || '9999') || a.name.localeCompare(b.name))}
{shown.length === 0 && <tr><td colSpan={ITEMS.length + 3} className="pg-empty">No jobs match these filters.</td></tr>}
</tbody>
</table></div>
<div className="pg-how"><span className="pg-ok">✓</span> done · <span className="pg-dot" /> missing · <span className="pg-na">–</span> N/A. Team, dates and plans items fill in from the other tabs. Set Bank loan? and Using IM? per job: Yes = the lender / investor boxes apply, No = they show N/A (blank = applies on spec jobs, N/A on homeowner jobs). Lender and investor boxes save here.</div>
</>
);

const peopleTab = (
<div className="pg-tw"><table className="pg-t" style={{minWidth: 2200}}>
<thead><tr><th>Job</th><th className="gl" title="Market the job is in">Market</th><th title="Spec or Homeowner - Lump Sum">Contract type</th>{ROLES.map((ro, i) => <th key={ro.key} className={i === 0 || ROLES[i - 1].pool !== ro.pool ? 'gl' : ''} title={ro.tip}>{ro.label}</th>)}</tr></thead>
<tbody>
{groupRows((r) => {
const mk = (((val(r.rec, jf.marketLink) || []) as any[])[0] || {}).id || '';
const ct = str(r.rec, jf.type);
return (
<tr key={r.id} className="jr">{jobCell(r)}
<td className="gl"><select className={'pg-sel' + (mk ? '' : ' miss')} value={mk} disabled={dis(r, 'marketLink')} aria-label={'Market for ' + r.name}
onChange={(e) => setF(r, 'marketLink', e.target.value ? [{id: e.target.value}] : [])}>
<option value="">–</option>{mkts.map((m) => <option key={m.id} value={m.id}>{str(m, mf.name)}</option>)}</select></td>
<td><select className={'pg-sel' + (ct ? '' : ' miss')} value={ct} disabled={dis(r, 'type')} aria-label={'Contract type for ' + r.name}
onChange={(e) => setF(r, 'type', e.target.value ? {name: e.target.value} : null)}>
<option value="">–</option>{choices(jf.type).map((c) => <option key={c} value={c}>{c}</option>)}</select></td>
{ROLES.map((ro, i) => <td key={ro.key} className={i === 0 || ROLES[i - 1].pool !== ro.pool ? 'gl' : ''}>{peopleCell(r, ro)}</td>)}
</tr>
);
}, ROLES.length + 3, (a, b) => a.name.localeCompare(b.name))}
</tbody>
</table></div>
);

const datesTab = (
<div className="pg-tw"><table className="pg-t" style={{minWidth: 1600}}>
<thead>
<tr><th className="grp" /><th className="grp gl" colSpan={4}>Set here</th><th className="grp gl" colSpan={3}>Benchmark (fixed)</th><th className="grp gl" colSpan={4}>Live (permit date + schedule)</th></tr>
<tr><th>Job</th>
<th className="gl" title="Land / loan closing date">Closing</th><th title="Calendar days from closing to permit">Days to permit</th>
<th title="Calendar days to hold construction after the permit (moves the schedule)">Hold days</th><th title="Est Days to Complete (calendar days from construction start to CO)">Build days</th>
<th className="gl" title="Closing + days to permit">Target permit</th><th title="Target permit + hold days">Target start</th><th title="Target start + build days + change order days">Target CO</th>
<th className="gl" title="Projected permit date (or actual)">Permit</th><th title="First construction task on the schedule">Constr. start</th><th title="Certificate of Occupancy on the schedule">Schedule CO</th><th title="Schedule CO vs Target CO (calendar days)">CO vs target</th>
</tr>
</thead>
<tbody>
{groupRows((r) => {
const permit = iso(val(r.rec, jf.actual)) || iso(val(r.rec, jf.proj));
return (
<tr key={r.id} className="jr">{jobCell(r, r.spec ? 'Spec' : 'Homeowner')}
<td className="gl"><DateIn value={iso(val(r.rec, jf.closing))} disabled={dis(r, 'closing')} miss={!val(r.rec, jf.closing)} label={'Closing date for ' + r.name} onSave={(v) => setF(r, 'closing', v || null)} /></td>
<td><TextIn cls="num" type="number" value={num(r.rec, jf.daysToPermit) ? String(num(r.rec, jf.daysToPermit)) : ''} disabled={dis(r, 'daysToPermit')} miss={!num(r.rec, jf.daysToPermit)} label={'Days to permit for ' + r.name} onSave={(v) => setF(r, 'daysToPermit', v === '' ? null : Math.max(0, Math.round(Number(v) || 0)))} /></td>
<td><TextIn cls="num" type="number" value={num(r.rec, jf.hold) ? String(num(r.rec, jf.hold)) : ''} disabled={dis(r, 'hold')} label={'Construction hold days for ' + r.name} onSave={(v) => setF(r, 'hold', v === '' ? null : Math.max(0, Math.round(Number(v) || 0)))} /></td>
<td><TextIn cls="num" type="number" value={num(r.rec, jf.buildDays) ? String(num(r.rec, jf.buildDays)) : ''} disabled={dis(r, 'buildDays')} miss={!num(r.rec, jf.buildDays)} label={'Build days for ' + r.name} onSave={(v) => setF(r, 'buildDays', v === '' ? null : Math.max(0, Math.round(Number(v) || 0)))} /></td>
<td className="gl pg-ro">{shortDate(val(r.rec, jf.permitTarget)) || '–'}</td>
<td className="pg-ro">{shortDate(val(r.rec, jf.csTarget)) || '–'}</td>
<td className="pg-ro">{shortDate(r.coT) || '–'}{num(r.rec, jf.coDays) ? <span className="pg-sub">incl. {num(r.rec, jf.coDays)} CO days</span> : null}</td>
<td className="gl pg-ro">{shortDate(permit) || '–'}<span className="pg-sub">{iso(val(r.rec, jf.actual)) ? 'received' : permit ? 'projected' : 'not set'}</span></td>
<td className="pg-ro">{shortDate(val(r.rec, jf.csSched)) || '–'}</td>
<td className="pg-ro">{shortDate(r.coS) || '–'}</td>
<td>{r.coVar === null ? <span className="pg-na">–</span> : <span className={'pg-var ' + (r.coVar > 0 ? 'late' : 'early')}>{r.coVar > 0 ? '+' + r.coVar + 'd late' : r.coVar === 0 ? 'on target' : Math.abs(r.coVar) + 'd early'}</span>}</td>
</tr>
);
}, 13, (a, b) => (iso(val(a.rec, jf.closing)) || '9999').localeCompare(iso(val(b.rec, jf.closing)) || '9999'))}
</tbody>
</table></div>
);

const permitTab = (
<div className="pg-tw"><table className="pg-t" style={{minWidth: 1300}}>
<thead><tr><th>Job</th><th className="gl">Permit stage</th><th>Projected</th><th>Received</th><th>Log date</th><th className="c" title="Log date to permit ready (or today)">Days</th><th>Ready</th><th>Updated</th><th>Permit notes</th></tr></thead>
<tbody>
{groupRows((r) => {
const upd = val(r.rec, jf.permitUpdated);
const old = !upd || daysBetween(new Date(upd).toLocaleDateString('en-CA'), today) > 7;
const ds = val(r.rec, jf.daysSince);
return (
<tr key={r.id} className="jr">{jobCell(r, str(r.rec, jf.planSet) || 'No plans', str(r.rec, jf.planSet) ? '' : 'or')}
<td className="gl">{str(r.rec, jf.stage) || <span className="pg-sub or">Not set</span>}</td>
<td className="pg-ro">{shortDate(val(r.rec, jf.proj)) || '–'}</td>
<td className="pg-ro">{shortDate(val(r.rec, jf.actual)) || '–'}</td>
<td className="pg-ro">{shortDate(val(r.rec, jf.logDate)) || '–'}</td>
<td className="c pg-ro">{typeof ds === 'number' ? <b>{ds}</b> : '–'}</td>
<td className="pg-ro">{shortDate(val(r.rec, jf.ready)) || '–'}</td>
<td><span className={'pg-sub ' + (old ? 'red' : 'gr')}>{upd ? stamp(upd) : 'never'}</span></td>
<td style={{whiteSpace: 'normal', minWidth: 220}}>{str(r.rec, jf.permitNotes) || <span className="pg-na">–</span>}</td>
</tr>
);
}, 9, (a, b) => (iso(val(a.rec, jf.proj)) || '9999').localeCompare(iso(val(b.rec, jf.proj)) || '9999'))}
</tbody>
</table></div>
);

const siteTab = (
<div className="pg-tw"><table className="pg-t" style={{minWidth: 1100}}>
<thead><tr><th>Job</th><th className="gl c">Vacant</th><th>Items</th><th className="c">Open</th><th className="c">Not set</th><th>Still open</th><th>Demo date</th><th>Constr. start</th></tr></thead>
<tbody>
{groupRows((r) => {
const open = SITE_ITEMS.filter((k, i) => ['To do', 'Applied / Ordered', 'Scheduled'].indexOf(r.siteVals[i]) >= 0);
const blank = SITE_ITEMS.filter((k, i) => !r.siteVals[i]);
return (
<tr key={r.id} className="jr">{jobCell(r, r.spec ? 'Spec' : 'Homeowner')}
<td className="gl c">{val(r.rec, jf.vacant) ? <span className="pg-ok">✓</span> : <span className="pg-na">–</span>}</td>
<td><div className="pg-mini">{r.siteVals.map((v: string, i: number) => <i key={i} title={SITE_LABEL[SITE_ITEMS[i]] + ': ' + (v || 'not set')}
className={!v ? 'blank' : v === 'Done' ? 'done' : v === 'N/A' ? 'na' : 'open'} />)}</div></td>
<td className="c">{open.length || <span className="pg-na">0</span>}</td>
<td className="c">{blank.length ? <span style={{color: 'var(--orange)'}}>{blank.length}</span> : <span className="pg-na">0</span>}</td>
<td style={{whiteSpace: 'normal', minWidth: 240}}>{open.map((k) => SITE_LABEL[k]).join(', ') || <span className="pg-na">–</span>}</td>
<td className="pg-ro">{shortDate(val(r.rec, jf.demoDate)) || '–'}</td>
<td className="pg-ro">{shortDate(val(r.rec, jf.csSched)) || '–'}</td>
</tr>
);
}, 8, (a, b) => a.name.localeCompare(b.name))}
</tbody>
</table></div>
);

const bidTab = (
<div className="pg-tw"><table className="pg-t" style={{minWidth: 1100}}>
<thead><tr><th>Job</th><th className="gl c" title="Construction budget lines (not precon, not N/A)">Lines</th><th className="c" title="Budget Only / Pending Final CD's / blank">Not out yet</th><th className="c" title="Out for Bid, Bids in Review, Bid Not approved">Out for bid</th><th className="c" title="Approved, contracted or further along">Awarded</th><th>Progress</th><th title="Earliest Bid Request Date on lines not out yet">Next bid request</th><th>Permit</th></tr></thead>
<tbody>
{groupRows((r) => {
const t = Math.max(1, r.lines);
const permit = iso(val(r.rec, jf.actual)) || iso(val(r.rec, jf.proj));
const overdue = r.nextBid && r.nextBid < today;
return (
<tr key={r.id} className="jr">{jobCell(r, r.spec ? 'Spec' : 'Homeowner')}
<td className="gl c">{r.lines}</td>
<td className="c">{r.notOut}</td>
<td className="c">{r.out}</td>
<td className="c">{r.awarded}</td>
<td><div className="pg-bidbar" title={r.awarded + ' awarded · ' + r.out + ' out · ' + r.notOut + ' not out'}>
<i style={{width: (100 * r.awarded / t) + '%', background: 'var(--green)'}} /><i style={{width: (100 * r.out / t) + '%', background: 'var(--blue)'}} /></div></td>
<td className="pg-ro">{r.nextBid ? <span style={{color: overdue ? 'var(--red)' : undefined}}>{shortDate(r.nextBid)}{overdue ? ' · past due' : ''}</span> : <span className="pg-na">–</span>}</td>
<td className="pg-ro">{shortDate(permit) || '–'}</td>
</tr>
);
}, 8, (a, b) => (a.nextBid || '9999').localeCompare(b.nextBid || '9999'))}
</tbody>
</table></div>
);

const fileLinks = (r: any, key: string, label: string) => {
const fl = ((val(r.rec, jf[key]) || []) as any[]);
if (!fl.length) return <span className="pg-na">–</span>;
return <a className="pg-link" href={fl[fl.length - 1].url} target="_blank" rel="noreferrer" title={fl.map((f: any) => f.filename).join('\n')}>{label}{fl.length > 1 ? ' (' + fl.length + ')' : ''}</a>;
};
const docsTab = (
<div className="pg-tw"><table className="pg-t" style={{minWidth: 1750}}>
<thead><tr><th>Job</th><th className="gl">Plan set</th><th>Plans on file</th><th title="Paste a link to a PDF to attach it, or open the job to upload a file">Add plans</th>
<th className="gl">Architectural set URL</th><th>Project docs URL</th><th>Enviz URL</th><th className="gl">Takeoff</th><th>Scopes</th><th>Scope book</th><th>Spec book</th></tr></thead>
<tbody>
{groupRows((r) => {
const fl = ((val(r.rec, jf.plans) || []) as any[]);
return (
<tr key={r.id} className="jr">{jobCell(r)}
<td className="gl"><select className={'pg-sel' + (str(r.rec, jf.planSet) ? '' : ' miss')} value={str(r.rec, jf.planSet)} disabled={dis(r, 'planSet')} aria-label={'Plan set for ' + r.name}
onChange={(e) => setF(r, 'planSet', e.target.value ? {name: e.target.value} : null)}>
<option value="">No plans</option>{choices(jf.planSet).map((c) => <option key={c} value={c}>{c}</option>)}</select></td>
<td>{fl.length ? <><a className="pg-link" href={fl[fl.length - 1].url} target="_blank" rel="noreferrer">{(fl[fl.length - 1].filename || 'Plans').slice(0, 28)}</a>{fl.length > 1 && <span className="pg-sub">{fl.length} files</span>}</> : <span className="pg-sub or">None</span>}</td>
<td><div style={{display: 'flex', gap: 6, alignItems: 'center'}}>
<TextIn cls="url" value="" clear placeholder="Paste PDF link…" disabled={dis(r, 'plans')} label={'Add plans link for ' + r.name} onSave={(v) => addPlanLink(r, v)} />
{canExpand && <button className="pg-btn" onClick={() => open(r.rec)} title="Open the job to upload a file from your computer">Upload</button>}</div></td>
<td className="gl"><TextIn cls="url" value={str(r.rec, jf.archUrl)} disabled={dis(r, 'archUrl')} label={'Architectural set URL for ' + r.name} onSave={(v) => setF(r, 'archUrl', v || null)} /></td>
<td><TextIn cls="url" value={str(r.rec, jf.docsUrl)} disabled={dis(r, 'docsUrl')} miss={!str(r.rec, jf.docsUrl)} label={'Project docs URL for ' + r.name} onSave={(v) => setF(r, 'docsUrl', v || null)} /></td>
<td><TextIn cls="url" value={str(r.rec, jf.envizUrl)} disabled={dis(r, 'envizUrl')} label={'Enviz URL for ' + r.name} onSave={(v) => setF(r, 'envizUrl', v || null)} /></td>
<td className="gl pg-ro">{str(r.rec, jf.takeoff) || <span className="pg-na">–</span>}</td>
<td className="pg-ro">{str(r.rec, jf.scope) || <span className="pg-na">–</span>}</td>
<td>{fileLinks(r, 'scopeBook', 'Scope book')}</td>
<td>{fileLinks(r, 'specBook', 'Spec book')}</td>
</tr>
);
}, 11, (a, b) => a.name.localeCompare(b.name))}
</tbody>
</table></div>
);

const body: {[k: string]: any} = {gaps: gapsTab, people: peopleTab, dates: datesTab, permit: permitTab, site: siteTab, bid: bidTab, docs: docsTab};
const HOW: {[k: string]: string} = {
gaps: 'Schedule: jobs have no schedule until you click + Add schedule (it is highlighted 60 days before the permit). Queued schedules are built from the Template each evening - interior design starts the following Monday and stays put; construction starts after the permit + hold days and moves with the permit date.',
people: 'Market and contract type save straight to the job. Pick people from the dropdowns; × removes them. Owners come from Vendors with Type = Payor (Client / Owner field); staff from Type = Project Manager; architects & engineers from Type = Precon; lenders from Type = Lender / Payor. "+ New contact" adds a firm to Vendors and puts it on the job.',
dates: 'Closing, days to permit, hold days and build days save to the job. Benchmarks are fixed from closing; the live columns follow the permit date and the schedule. Changing hold days moves the schedule (construction starts that many days after the permit).',
permit: 'Read-only here - permits are kept up to date on Precon Weekly Review. Red "updated" = not touched in 7+ days.',
site: 'Read-only summary of the Site Prep & Demo page (green done, blue open, dashed not set, grey N/A). Change items on that page.',
bid: 'From the job\'s budget lines (precon and N/A lines left out). Next bid request is the earliest Bid Request Date on lines not sent yet; the permit-date automation sets these 4 weeks before the permit.',
docs: 'Paste a link to a PDF to attach it to Architectural Plans, or click Upload to open the job and attach a file from your computer. Plan set, set URL, docs folder and Enviz link save straight to the job.',
};

return (
<div className="pg" style={{['--orange' as any]: ORANGE} as any}>
<style>{CSS}</style>
<div className="pg-wrap">
<header className="pg-head">
<div className="pg-brand">
<CsMark size={44} />
<div><div className="pg-eye or">{BRAND_NAME ? BRAND_NAME + ' · ' : ''}Precon command center</div><h1 className="pg-title">Precon Gaps</h1></div>
</div>
<div className="pg-kpis">
<div className="pg-kpi"><div className="pg-eye">Jobs with nothing missing</div><b>{clean} <span>/ {shown.length}</span></b><div className="s">{totalGaps} gaps</div></div>
<div className="pg-kpi"><div className="pg-eye">Schedules to add</div><b className={schedDueN ? 'or' : ''}>{schedDueN}</b><div className="s">permit within 60 days</div></div>
<div className="pg-kpi"><div className="pg-eye">CO behind target</div><b className={lateCo ? 'red' : ''}>{lateCo}</b><div className="s">schedule CO later than target</div></div>
</div>
</header>

<div className="pg-tabs">
{TABS.map(([k, l]) => <button key={k} className={'pg-tab' + (tab === k ? ' on' : '')} onClick={() => setTab(k)}>{l}</button>)}
{canCreate && <button className="pg-tab new" onClick={() => setNewJob({name: '', addr: '', status: 'Estimating', type: 'Spec', build: 'Single Family New Build', market: (mkts.find((m) => str(m, mf.code) === market) || mkts[0] || {id: ''}).id, closing: '', daysToPermit: '', buildDays: '', hold: '', docsUrl: ''})}>+ New Job</button>}
</div>

<div className="pg-bar2">
<div className="pg-chips">
{markets.map((m) => <button key={m} className={'pg-chip' + (market === m ? ' on' : '')} onClick={() => setMarket(market === m ? 'all' : m)}>{m === 'DEN' ? 'Denver' : m === 'SD' ? 'San Diego' : m} · {all.filter((r) => r.market === m && stages.indexOf(r.status) >= 0).length}</button>)}
<button className={'pg-chip' + (market === 'all' ? ' on' : '')} onClick={() => setMarket('all')}>All markets</button>
<span style={{width: 8}} />
{STAGES.map((s) => <button key={s} className={'pg-chip' + (stages.indexOf(s) >= 0 ? ' on' : '')} onClick={() => setStages(stages.indexOf(s) >= 0 ? stages.filter((x) => x !== s) : stages.concat([s]))}>{s} · {inMarket.filter((r) => r.status === s).length}</button>)}
<button className={'pg-chip' + (gapsOnly ? ' on' : '')} onClick={() => setGapsOnly(!gapsOnly)}>Only jobs with gaps</button>
</div>
<input className="pg-search" placeholder="Search job…" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search job" />
</div>
{errors.length > 0 && <div className="pg-err">{errors[0]}</div>}
{msg && <div className="pg-okmsg">{msg} <button className="pg-btn" style={{marginLeft: 8}} onClick={() => setMsg('')}>OK</button></div>}

{body[tab]}
{HOW[tab] && <div className="pg-how">{HOW[tab]}</div>}
<footer className="pg-foot"><b>CORNERSTAKE HQ</b><span>{BRAND_NAME ? 'Prepared for ' + BRAND_NAME + ' · ' : ''}Internal</span><span>{new Date().toLocaleDateString('en-US', {month: 'long', day: 'numeric', year: 'numeric'})}</span></footer>
</div>
<div className="pg-fbar" />

{newJob && (
<div className="pg-modal-bg" onClick={() => setNewJob(null)}>
<div className="pg-modal" onClick={(e) => e.stopPropagation()} role="dialog" aria-label="New job">
<div className="pg-eye or">Add a job</div>
<h2>New Job</h2>
<p>Creates the job in Job Name at Estimating. Next, request its estimate on Estimating › New Estimate. Moving the job to Planning sets up its budget lines, Forecast, Finish Schedule and Renderings; add the schedule from the Gaps tab about 60 days before the permit.</p>
<div className="pg-form">
<label className="full"><span className="pg-eye">Job name (usually the address)</span><input className="pg-in" value={newJob.name} onChange={(e) => setNewJob({...newJob, name: e.target.value})} /></label>
<label className="full"><span className="pg-eye">Address</span><input className="pg-in" value={newJob.addr} placeholder="Same as job name if blank" onChange={(e) => setNewJob({...newJob, addr: e.target.value})} /></label>
<label><span className="pg-eye">Market</span><select className="pg-sel" value={newJob.market} onChange={(e) => setNewJob({...newJob, market: e.target.value})}>{mkts.map((m) => <option key={m.id} value={m.id}>{str(m, mf.name)}</option>)}</select></label>
<label><span className="pg-eye">Job status</span><select className="pg-sel" value={newJob.status} onChange={(e) => setNewJob({...newJob, status: e.target.value})}>{statusChoices.map((c) => <option key={c} value={c}>{c}</option>)}</select></label>
<label><span className="pg-eye">Contract type</span><select className="pg-sel" value={newJob.type} onChange={(e) => setNewJob({...newJob, type: e.target.value})}>{choices(jf.type).map((c) => <option key={c} value={c}>{c}</option>)}</select></label>
<label><span className="pg-eye">Build type</span><select className="pg-sel" value={newJob.build} onChange={(e) => setNewJob({...newJob, build: e.target.value})}>{choices(jf.build).map((c) => <option key={c} value={c}>{c}</option>)}</select></label>
<label><span className="pg-eye">Closing date</span><input type="date" className="pg-date" value={newJob.closing} onChange={(e) => setNewJob({...newJob, closing: e.target.value})} /></label>
<label><span className="pg-eye">Est days to permit</span><input type="number" className="pg-in" value={newJob.daysToPermit} onChange={(e) => setNewJob({...newJob, daysToPermit: e.target.value})} /></label>
<label><span className="pg-eye">Build days (to CO)</span><input type="number" className="pg-in" value={newJob.buildDays} onChange={(e) => setNewJob({...newJob, buildDays: e.target.value})} /></label>
<label><span className="pg-eye">Construction hold days</span><input type="number" className="pg-in" value={newJob.hold} onChange={(e) => setNewJob({...newJob, hold: e.target.value})} /></label>
{ROLES.filter((ro) => ro.pool === 'staff').map((ro) => (
<label key={ro.key}><span className="pg-eye">{ro.label}</span><select className="pg-sel" value={newJob[ro.key] || ''} onChange={(e) => setNewJob({...newJob, [ro.key]: e.target.value})}>
<option value="">–</option>{pools.staff.map((v) => <option key={v.id} value={v.id}>{vName(v)}</option>)}</select></label>
))}
<label><span className="pg-eye">Bank loan?</span><select className="pg-sel" value={newJob.bankLoan || ''} onChange={(e) => setNewJob({...newJob, bankLoan: e.target.value})}><option value="">Not decided</option><option>Yes</option><option>No</option></select></label>
<label><span className="pg-eye">Using Investment Manager?</span><select className="pg-sel" value={newJob.im || ''} onChange={(e) => setNewJob({...newJob, im: e.target.value})}><option value="">Not decided</option><option>Yes</option><option>No</option></select></label>
<label className="full"><span className="pg-eye">Project docs URL</span><input className="pg-in" value={newJob.docsUrl} onChange={(e) => setNewJob({...newJob, docsUrl: e.target.value})} /></label>
</div>
{busy.newjob && busy.newjob.indexOf('error:') === 0 && <div className="pg-err">{busy.newjob.slice(6)}</div>}
<div className="pg-btns"><button className="pg-btn" onClick={() => setNewJob(null)}>Cancel</button>
<button className="pg-btn go" disabled={!newJob.name.trim() || busy.newjob === 'saving'} onClick={createJob}>Add job</button></div>
</div>
</div>
)}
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
const jobs = base.getTableByIdIfExists(T.jobs) || base.tables[0];
const vendT = base.getTableByIdIfExists(T.vendors);
const mktT = base.getTableByIdIfExists(T.markets);
const budT = base.getTableByIdIfExists(T.budgets);
if (!jobs) return <div style={{padding: 24}}>This page needs the Job Name table.</div>;
return <Main jobs={jobs} vendT={vendT} mktT={mktT} budT={budT} />;
}

initializeBlock({interface: () => <App />});
