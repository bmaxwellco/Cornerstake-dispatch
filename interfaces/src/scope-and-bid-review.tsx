import React, {useEffect, useRef, useState} from 'react';
import {initializeBlock, useBase, useRecords, useColorScheme, useSession, expandRecord} from '@airtable/blocks/interface/ui';
// Scope & Bid Review (Cornerstake master). Converted 12/12/26 from Lux Builders' page; builder name, logo and accent come from Settings > Live.
const SETTINGS = {table: 'tbl0dq2LqgK5LPSG7', set: 'fldWcJeMtQ4B8NYu7', builder: 'fldHT0mJv3tp0M1EY', logo: 'flddlfui9NH3MqJbJ', accent: 'fldWaJfwMt7pHxfuL', market: 'fldTBdqpk0l5Qbtdb'};
const DEFAULT_ACCENT = '#0E9F8E';
let BRAND: {name: string; logo: string; accent: string; market: string} = {name: '', logo: '', accent: DEFAULT_ACCENT, market: ''};
const T = {budgets: 'tbllh928KBntp8uFZ', jobs: 'tblvUqxhBS6JYmRU1', bids: 'tblk6afflqt7BHCcJ', queue: 'tblFQYlamsx0YDtFA'};
const Q = {num: 'fld32f07fnm3Z8gWB', type: 'fldmnxoUwqIqEA1uP', job: 'fldNyrY0q80wsBbez', line: 'fldEtxzSm1keIlbTn', note: 'fldT1b5uCceKbMfFo',
applies: 'fld5qHPqtDjDapwWj', by: 'fldEoKZSWf8K2X3hR', on: 'fld50UrLgMcIaxcdm', status: 'fldg7fQAbMbMCqKTC', reply: 'fldgGITy7D3Af5Op1',
changes: 'fldIyGavHufEh5l9o', done: 'fldO0VZJCeAc04o9m'};
const APPLIES = ['This job only', 'All jobs - Lux standard', 'Not sure'];
const B = {
name: 'fld9Zdk3FQTxrM227', order: 'fldwfJcdy89zfpFCr', process: 'fldFA0EtayoeiBH1R', desc: 'fldMWbqrQtnveW4zU', job: 'fld0mVf12vQmQqKUU',
phase: 'fldQX21J8BGqZZljo', est: 'fld4tDQn6FoWhqZDA', total: 'fld3hgFpkoO2H1seo', variance: 'fld9jeX1CcRMiBOxq', contracted: 'fldeFeKny6e4fWS8Z', ou: 'fldbycnRhDlwm6ifZ', task: 'fld16PZ16p0CKHDKT', status: 'fldXVlzXXiFrJzrgZ', draft: 'fldqb21vjuLYnjcEk',
sow: 'fldcZSfvTsWZuq8Ig', specifics: 'fldxvpXZ82pNtukyX', open: 'fldAL3nEElF5YFl5Q', sheet: 'fldDouQO8V1ZDLC2u',
};
const J = {market: 'fldhHrGQKeEEKk0Zv', name: 'fldreXXwWHylHOUEA', addr: 'flds63rwN7qaS9HMu', status: 'fldQJB69iG4WhALOC', book: 'fldIBxiSplNCjdXRL', bookDate: 'fldGFIPILRuOAV74v',
takeoffStatus: 'fldfH2dT1Yny3Bk7L', takeoffPass: 'fldjj4Az2VLOks1ys', planSet: 'fldghfRHUmMYebLX2', selections: 'fldJO6pZBofjMYzqB', scopeBook: 'fldYkGl2C6EzIXnaY', scopeStatus: 'fldf9JbznqPCGpus9',
plans: 'fldevwtQU3dG2QoN9', renders: 'fldnBxw2bzpKL5JXI', takeoff: 'fldzu1MIHEzIf4VRW', takeoffSubs: 'fld8vbdT1wZ2cpWwE', specBook: 'fldxHNXriwplZ9Hyz',
reply: 'fldX8Vu2lMSOAp2Hf', reqDone: 'fldarbnVDmVYHBF4b',
specLink: 'fldqpBpLM7kPZdJAn', archLink: 'fldT1jYGYJsKynLX5'};
const R = {
line: 'fldZbWs8DkW02ZSrE', sub: 'fldzbSl3uTKNdmCWW', vendor: 'fldpaq1YR3luQsGWE', status: 'fld2x9aqygrh2noNc',
num: 'fld8OexagFZbDlazR', noc: 'fldUaj5s9jEPrkMYA', amt: 'fld3L1f28yDbdTvjH', date: 'fldK4tG8a8wNBVK6i', counter: 'fldYPlh96TG6CosPC', over: 'fldCJ9xoLQf0YDfKC', file: 'fldqBFsjodNv2C6R7',
ready: 'fldxOqupJQDBwtzuc', sig: 'fldPxB9lwQT17NVlE', verdict: 'fldZCOBRU41rtBm6V', notes: 'fldmaLl1eJ2GVuq5W', checked: 'fldDvdmDR3BCG2kfb',
fb: 'fldK38av68pUqo2Xz',
email: 'fldTofy4N9TkjveSx', contact: 'fldox1naNDm8e1628',
};
const RQ = {type: 'Vendor Request Type', sent: 'Vendor Request Sent On', due: 'Vendor Request Due', status: 'Vendor Request Status', log: 'Vendor Request Log'};
const RQ_TYPES = ['Supplemental scope', 'Clarification', 'Missing info', 'Schedule check'];
const RQ_INFO: {[k: string]: {label: string; ph: string; subject: string; hint: string}} = {
'Supplemental scope': {label: 'Supplemental scope to price', subject: 'Supplemental Scope Request',
ph: 'One item per line, e.g.\nAdd 2 recessed cans in the primary closet\nExtend backsplash tile to the coffee bar wall (about 18 sf)',
hint: 'Asks for a separate add price. Their current bid is not reopened, so it is not a change order or a Rebid.'},
'Clarification': {label: 'Questions on the bid', subject: 'Bid Clarification', ph: 'One question per line',
hint: 'Questions about what the bid includes. Price only changes for an item their answer affects.'},
'Missing info': {label: 'What the bid is missing', subject: 'Information Needed on Your Bid',
ph: 'One item per line, e.g.\nLead time\nQuantities by room\nLabor and material split', hint: 'Asks for details the bid left out. No pricing change.'},
'Schedule check': {label: 'Schedule details', subject: 'Schedule Check',
ph: 'e.g.\nTarget start: week of Jan 12\nWork must be done before drywall', hint: 'Asks for their earliest start and how long the work takes.'},
};
const ALL_JOBS = '__all';
const HIDDEN_BID = ['Rejected', 'Canceled'];
const PENDING_BID = ['New', 'In Review', 'Countered to sub'];
const HIDDEN_PHASE = ['Do Not Send Email', 'Precon'];
const HIDDEN_TASK = ['Ongoing Job Cost', 'Not Applicable'];
const NA_SCOPE = 'N/A';
const HIDDEN_JOB = ['Complete', 'On Hold', 'Template'];
const LIVE_JOB = ['Under Construction', 'Punch List - complete'];
const FONTS = 'https://fonts.googleapis.com/css2?family=Inter+Tight:wght@400;500;600;700&display=swap';
function fieldsOf(table: any, ids: {[k: string]: string}): {[k: string]: any} {
const out: {[k: string]: any} = {};
Object.keys(ids).forEach((k) => { out[k] = table ? table.getFieldIfExists(ids[k]) : null; });
return out;
}
function str(rec: any, fld: any): string { try { return rec && fld ? (rec.getCellValueAsString(fld) || '') : ''; } catch (e) { return ''; } }
function val(rec: any, fld: any): any { try { return rec && fld ? rec.getCellValue(fld) : null; } catch (e) { return null; } }
function cleanJob(name: string): string {
return (name || '').replace(/\s*\(\d+\)\s*/g, ' ').replace(/\s+(HO|SD)\s*$/i, '').replace(/\s+/g, ' ').trim();
}
function toDate(v: any): Date {
if (typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v)) { const p = v.split('-').map(Number); return new Date(p[0], p[1] - 1, p[2]); }
return new Date(v);
}
function shortDate(v: any): string {
if (!v) return '';
const d = toDate(v);
return isNaN(d.getTime()) ? '' : d.toLocaleDateString('en-US', d.getFullYear() === new Date().getFullYear() ? {month: 'short', day: 'numeric'} : {month: 'short', day: 'numeric', year: 'numeric'});
}
function longDate(v: any): string {
if (!v) return '';
const d = toDate(v);
return isNaN(d.getTime()) ? '' : d.toLocaleDateString('en-US', {weekday: 'long', month: 'long', day: 'numeric'});
}
function isoDay(d: Date): string {
const p = (n: number) => (n < 10 ? '0' : '') + n;
return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate());
}
function isoPlus(days: number): string { const d = new Date(); d.setDate(d.getDate() + days); return isoDay(d); }
function statusColor(s: string): string {
if (s === 'Approved') return 'var(--green)';
if (s === 'Needs Review') return 'var(--amber)';
if (s === NA_SCOPE) return 'var(--charcoal)';
return 'var(--muted)';
}
function filesOf(rec: any, fld: any): {id: string; url: string; filename: string}[] {
const v = val(rec, fld);
if (!Array.isArray(v)) return [];
const out: {id: string; url: string; filename: string}[] = [];
v.forEach((a: any) => {
const x = a && typeof a === 'object' && 'linkedRecordId' in a && 'value' in a ? a.value : a;
(Array.isArray(x) ? x : [x]).forEach((f: any) => { if (f && f.url) out.push(f); });
});
return out;
}
function money(v: any): string {
return typeof v === 'number' && isFinite(v) ? v.toLocaleString('en-US', {style: 'currency', currency: 'USD', maximumFractionDigits: 0}) : '';
}
function bidColor(s: string): string {
if (s === 'Accepted') return 'var(--green)';
if (s === 'Needs Authorization') return 'var(--rust)';
if (s === 'New' || s === 'In Review' || s === 'Countered to sub') return 'var(--amber)';
if (s === 'Rebid') return 'var(--orange)';
return 'var(--muted)';
}
function queueColor(s: string): string {
if (s === 'Done') return 'var(--green)';
if (s === 'Needs answer' || s === 'Held') return 'var(--rust)';
if (s === 'Working') return 'var(--orange)';
return 'var(--amber)';
}
function verdictColor(v: string): string {
if (/Matches/i.test(v)) return 'var(--green)';
if (/Revise/i.test(v)) return 'var(--rust)';
if (/Review/i.test(v)) return 'var(--amber)';
return 'var(--muted)';
}
type Note = {k: 'status' | 'head' | 'bullet' | 'text'; t: string};
function parseNotes(text: string): Note[] {
const out: Note[] = [];
(text || '').split(/\r?\n/).forEach((raw) => {
const t = raw.trim();
if (!t) return;
if (/^status:/i.test(t)) out.push({k: 'status', t: t.replace(/^status:\s*/i, '')});
else if (/^[•*-]\s+/.test(t)) out.push({k: 'bullet', t: t.replace(/^[•*-]\s+/, '')});
else if (t.length < 60 && /[A-Z]/.test(t) && t === t.toUpperCase()) out.push({k: 'head', t});
else if (t.length < 40 && /:$/.test(t)) out.push({k: 'head', t: t.replace(/:$/, '')});
else out.push({k: 'text', t});
});
return out;
}
function Notes({text, empty}: {text: string; empty: string}) {
const items = parseNotes(text);
if (!items.length) return <div className="lx-muted">{empty}</div>;
return (
<div className="lx-notes">
{items.map((n, i) => {
if (n.k === 'status') return <div key={i} className="lx-note-status">{n.t}</div>;
if (n.k === 'head') return <div key={i} className="lx-eyebrow lx-note-head">{n.t}</div>;
if (n.k === 'bullet') return <div key={i} className="lx-bullet">{n.t}</div>;
return <div key={i} className="lx-note-text">{n.t}</div>;
})}
</div>
);
}
function FeedbackBox({rec, fld, table, canEdit, isRebid}: {rec: any; fld: any; table: any; canEdit: boolean; isRebid: boolean}) {
const saved = str(rec, fld);
const [text, setText] = useState(saved);
const [state, setState] = useState('');
const [dirty, setDirty] = useState(false);
useEffect(() => { if (!dirty) setText(saved); }, [saved, dirty]);
async function save() {
setState('saving');
try {
await table.updateRecordAsync(rec, {[fld.id]: text.trim() ? text : null});
setDirty(false); setState('saved');
setTimeout(() => setState((x) => (x === 'saved' ? '' : x)), 2500);
} catch (e: any) { setState('error:' + (e && e.message ? e.message : 'Could not save.')); }
}
return (
<div className="lx-fb">
<div className="lx-fb-head">
<span className="lx-eyebrow">Vendor feedback</span>
<span className="lx-fb-hint">{isRebid ? 'Goes to the vendor with the Rebid email at 7:00 AM.' : 'Sent to the vendor only if this bid is set to Rebid.'} No prices, other bids or budget.</span>
</div>
<textarea className="lx-fb-text" value={text} rows={Math.min(12, Math.max(4, text.split('\n').length + 1))}
disabled={!canEdit || state === 'saving'} placeholder="What the bid got right, and what needs correcting."
aria-label="Vendor feedback" onChange={(e) => { setText(e.target.value); setDirty(true); }} />
<div className="lx-fb-actions">
<button className="lx-fb-save" disabled={!canEdit || !dirty || state === 'saving'} onClick={save}>Save feedback</button>
{dirty && state !== 'saving' && <button className="lx-linkbtn" onClick={() => { setText(saved); setDirty(false); }}>Undo changes</button>}
{dirty && state === '' && <span className="lx-saving" style={{marginTop: 0}}>Not saved yet.</span>}
{state === 'saving' && <span className="lx-saving" style={{marginTop: 0}}>Saving...</span>}
{state === 'saved' && <span className="lx-saving" style={{marginTop: 0}}>Saved.</span>}
{state.indexOf('error:') === 0 && <span className="lx-error" style={{marginTop: 0}}>{state.slice(6)}</span>}
</div>
</div>
);
}
type RqCtx = {jobLabel: string; line: string; bidNum: string; amt: string; bidDate: string; accepted: boolean;
greet: string; sender: string; company: string; plans: string; spec: string};
function itemList(items: string): string {
return items.split(/\r?\n/).map((s) => s.trim().replace(/^[-•*]\s*/, '')).filter(Boolean).map((s) => '- ' + s).join('\n');
}
function buildEmail(type: string, items: string, due: string, c: RqCtx): {subject: string; body: string} {
const info = RQ_INFO[type] || RQ_INFO['Supplemental scope'];
const list = itemList(items) || '- (add details)';
const by = longDate(due) || 'the end of the week';
const bidRef = '#' + c.bidNum + (c.amt ? ' - ' + c.amt : '') + (c.bidDate ? ', submitted ' + c.bidDate : '') + (c.accepted ? ' (accepted)' : '');
const head = 'Project: ' + c.jobLabel + '\nScope line: ' + c.line + '\nYour current bid: ' + bidRef;
let intro = '';
let ask = '';
let close = '';
if (type === 'Supplemental scope') {
intro = 'We would like pricing for added scope on ' + c.jobLabel + '. This is a supplemental request for the items below only. '
+ 'Your current bid stays as submitted and is not reopened, so please do not reprice the original scope.';
ask = 'SUPPLEMENTAL SCOPE TO PRICE';
close = 'Please reply by ' + by + ' with:\n- A separate written quote for the supplemental items only\n'
+ '- Any change to schedule or lead time these items add\n- Anything you need from us to price them';
} else if (type === 'Clarification') {
intro = 'We are reviewing your bid for ' + c.line + ' on ' + c.jobLabel + ' and have a few questions.';
ask = 'QUESTIONS';
close = 'Please reply by ' + by + '. If an answer changes your price, note the change for that item only; the rest of your bid stays as submitted.';
} else if (type === 'Missing info') {
intro = 'We are reviewing your bid for ' + c.line + ' on ' + c.jobLabel + '. To finish our review we need the following.';
ask = 'PLEASE SEND';
close = 'Please reply by ' + by + '. No change to your pricing is needed.';
} else {
intro = 'We are planning the schedule for ' + c.line + ' on ' + c.jobLabel + ' and want to confirm your availability.';
ask = 'SCHEDULE';
close = 'Please reply by ' + by + ' with your earliest start date and how long the work will take.';
}
const links = [c.plans ? 'Plans: ' + c.plans : '', c.spec ? 'Spec book: ' + c.spec : ''].filter(Boolean).join('\n');
const sign = ['Thank you,', c.sender, c.company].filter(Boolean).join('\n');
const body = ['Hi ' + c.greet + ',', intro, head, ask + '\n' + list, close, links, sign].filter(Boolean).join('\n\n');
return {subject: info.subject + ' - ' + c.jobLabel + ' - ' + c.line, body};
}
function addrList(s: string): string {
return s.split(/[;,\s]+/).map((x) => x.trim()).filter(Boolean).join(',');
}
function RequestBox({bid, table, rqf, ctx, toDefault, canLog, onClose}: {bid: any; table: any; rqf: any; ctx: RqCtx; toDefault: string; canLog: boolean; onClose: () => void}) {
const [type, setType] = useState(RQ_TYPES[0]);
const [to, setTo] = useState(toDefault);
const [cc, setCc] = useState('');
const [due, setDue] = useState(isoPlus(7));
const [items, setItems] = useState('');
const [state, setState] = useState('');
const [logged, setLogged] = useState('');
const preRef = useRef<HTMLTextAreaElement | null>(null);
const info = RQ_INFO[type];
const mail = buildEmail(type, items, due, ctx);
const full = 'To: ' + to + (cc ? '\nCc: ' + cc : '') + '\nSubject: ' + mail.subject + '\n\n' + mail.body;
const enc = encodeURIComponent;
const toA = addrList(to);
const ccA = addrList(cc);
const outlook = 'https://outlook.office.com/mail/deeplink/compose?to=' + enc(toA) + (ccA ? '&cc=' + enc(ccA) : '')
+ '&subject=' + enc(mail.subject) + '&body=' + enc(mail.body);
const mailto = 'mailto:' + enc(toA).replace(/%40/g, '@').replace(/%2C/g, ',') + '?' + (ccA ? 'cc=' + enc(ccA) + '&' : '')
+ 'subject=' + enc(mail.subject) + '&body=' + enc(mail.body);
const ready = !!items.trim() && !!toA;
const ok = !!(rqf.type && rqf.sent && rqf.status && rqf.log);
async function logIt() {
const sig = [type, items.trim(), due, toA].join('|');
if (!canLog || !ok || sig === logged) return;
setState('saving');
try {
const entry = shortDate(isoDay(new Date())) + ' · ' + type + ' · ' + (ctx.sender || BRAND.name || 'Builder') + (due ? ' · reply by ' + shortDate(due) : '')
+ ' · to ' + toA + '\n' + itemList(items);
const prev = str(bid, rqf.log).trim();
const fields: {[k: string]: any} = {
[rqf.type.id]: {name: type}, [rqf.sent.id]: isoDay(new Date()), [rqf.status.id]: {name: 'Open'},
[rqf.log.id]: prev ? entry + '\n\n' + prev : entry,
};
if (rqf.due) fields[rqf.due.id] = due || null;
await table.updateRecordAsync(bid, fields);
setLogged(sig);
setState('logged');
} catch (e: any) { setState('error:' + (e && e.message ? e.message : 'Could not log the request.')); }
}
async function copy() {
let done = false;
try { if (navigator.clipboard) { await navigator.clipboard.writeText(full); done = true; } } catch (e) { done = false; }
if (!done && preRef.current) {
try { preRef.current.focus(); preRef.current.select(); done = document.execCommand('copy'); } catch (e) { done = false; }
}
setState(done ? 'copied' : 'copyfail');
logIt();
}
return (
<div className="lx-rq">
<div className="lx-fb-head">
<span className="lx-eyebrow">Email vendor</span>
<span className="lx-fb-hint">{info.hint}</span>
<button className="lx-linkbtn" style={{marginLeft: 'auto'}} onClick={onClose}>Close</button>
</div>
<div className="lx-rq-grid">
<label><div className="lx-eyebrow">Request</div>
<select className="lx-select lx-rq-in" value={type} onChange={(e) => setType(e.target.value)} aria-label="Request type">
{RQ_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
</select>
</label>
<label><div className="lx-eyebrow">To</div>
<input className="lx-rq-in" type="text" value={to} onChange={(e) => setTo(e.target.value)} placeholder="vendor@email.com" aria-label="To" />
</label>
<label><div className="lx-eyebrow">Cc</div>
<input className="lx-rq-in" type="text" value={cc} onChange={(e) => setCc(e.target.value)} placeholder="Optional" aria-label="Cc" />
</label>
<label><div className="lx-eyebrow">Reply by</div>
<input className="lx-rq-in" type="date" value={due} onChange={(e) => setDue(e.target.value)} aria-label="Reply by" />
</label>
</div>
{!toA && <div className="lx-error">No email on this vendor's record. Type one in, and add it to the vendor so it fills in next time.</div>}
<label style={{display: 'block', marginTop: 10}}><div className="lx-eyebrow">{info.label}</div>
<textarea className="lx-fb-text" rows={Math.min(10, Math.max(3, items.split('\n').length + 1))} value={items}
placeholder={info.ph} aria-label={info.label} onChange={(e) => setItems(e.target.value)} />
</label>
<div className="lx-eyebrow" style={{marginTop: 10}}>Email preview · {mail.subject}</div>
<textarea ref={preRef} className="lx-fb-text lx-rq-pre" readOnly value={mail.body} rows={Math.min(22, mail.body.split('\n').length + 1)} aria-label="Email preview" />
<div className="lx-fb-actions">
<a className={'lx-qsend lx-rq-go' + (ready ? '' : ' off')} href={ready ? outlook : undefined} target="_blank" rel="noopener noreferrer"
aria-disabled={!ready} onClick={(e) => { if (!ready) { e.preventDefault(); return; } logIt(); }}>Open in Outlook</a>
<a className={'lx-btn lx-rq-go' + (ready ? '' : ' off')} href={ready ? mailto : undefined} target="_blank" rel="noopener noreferrer"
aria-disabled={!ready} onClick={(e) => { if (!ready) { e.preventDefault(); return; } logIt(); }}>Open in email app</a>
<button className="lx-btn" disabled={!ready} onClick={copy}>Copy email</button>
{!items.trim() && <span className="lx-saving" style={{marginTop: 0}}>Add what you need from the vendor first.</span>}
{state === 'saving' && <span className="lx-saving" style={{marginTop: 0}}>Logging...</span>}
{state === 'logged' && <span className="lx-saving" style={{marginTop: 0}}>Logged on this bid as an open {type.toLowerCase()} request. Send it from your email.</span>}
{state === 'copied' && <span className="lx-saving" style={{marginTop: 0}}>Copied. Paste it into a new email.</span>}
{state === 'copyfail' && <span className="lx-saving" style={{marginTop: 0}}>Select the preview text and copy it.</span>}
{state.indexOf('error:') === 0 && <span className="lx-error" style={{marginTop: 0}}>{state.slice(6)}</span>}
{(!canLog || !ok) && <span className="lx-saving" style={{marginTop: 0}}>This request won't be logged on the bid (no edit access to the request fields).</span>}
</div>
</div>
);
}
function LineQueue({queue, qf, items, jobId, lineId, canCreate}: {queue: any; qf: any; items: any[]; jobId: string; lineId: string; canCreate: boolean}) {
const [text, setText] = useState('');
const [applies, setApplies] = useState(APPLIES[0]);
const [state, setState] = useState('');
async function add(type: string, note: string, appliesTo: string) {
setState('saving:' + type);
try {
const fields: {[k: string]: any} = {[qf.type.id]: {name: type}, [qf.status.id]: {name: 'Queued'}, [qf.line.id]: [{id: lineId}]};
if (jobId && qf.job) fields[qf.job.id] = [{id: jobId}];
if (note && qf.note) fields[qf.note.id] = note;
if (appliesTo && qf.applies) fields[qf.applies.id] = {name: appliesTo};
await queue.createRecordAsync(fields);
if (type === 'Note') setText('');
setState('sent:' + type);
setTimeout(() => setState((x) => (x.indexOf('sent:') === 0 ? '' : x)), 3000);
} catch (e: any) { setState('error:' + (e && e.message ? e.message : 'Could not send.')); }
}
const busyNow = state.indexOf('saving:') === 0;
const openReq = (type: string) => items.some((r) => str(r, qf.type) === type && ['Queued', 'Working'].indexOf(str(r, qf.status)) >= 0);
const sorted = items.slice().sort((a, b) => String(val(a, qf.on) || '').localeCompare(String(val(b, qf.on) || '')));
return (
<div className="lx-q">
<div className="lx-q-head">
<span className="lx-eyebrow">Claude requests &amp; notes · {items.length}</span>
<span className="lx-q-btns">
<button className="lx-qbtn" disabled={!canCreate || busyNow || openReq('Rough scope')} title={openReq('Rough scope') ? 'Already queued' : 'Queue a rough scope for this line'}
onClick={() => add('Rough scope', '', '')}>Rough scope</button>
<button className="lx-qbtn" disabled={!canCreate || busyNow || openReq('Final scope review')} title={openReq('Final scope review') ? 'Already queued' : 'Queue a final scope review for this line'}
onClick={() => add('Final scope review', '', '')}>Final review</button>
</span>
</div>
{sorted.length > 0 && (
<div className="lx-thread">
{sorted.map((r) => {
const s = str(r, qf.status) || 'Queued';
const who = str(r, qf.by) || BRAND.name || 'Builder';
const when = shortDate(val(r, qf.on));
const reply = str(r, qf.reply).trim();
const note = str(r, qf.note).trim();
const type = str(r, qf.type);
const ap = str(r, qf.applies);
return (
<div key={r.id} className="lx-qitem">
<div className="lx-qmeta">
<span className="lx-qpill" style={{borderColor: queueColor(s), color: queueColor(s)}}>{s}</span>
<b>{who}</b>{when && <span>{when}</span>}<span>{type}{ap && type === 'Note' ? ' · ' + ap : ''}</span>
</div>
{note && <div className="lx-qnote">{note}</div>}
{reply && <div className="lx-qreply"><span className="lx-eyebrow">Claude</span><Notes text={reply} empty="" /></div>}
</div>
);
})}
</div>
)}
<div className="lx-qform">
<textarea className="lx-fb-text" rows={2} value={text} disabled={!canCreate || busyNow} aria-label="Note for Claude"
placeholder="Note for Claude on this line (scope change, finish, quantity or question)" onChange={(e) => setText(e.target.value)} />
<div className="lx-fb-actions">
<label className="lx-qapplies"><span className="lx-eyebrow">Applies to</span>
<select className="lx-select lx-qsel" value={applies} disabled={!canCreate || busyNow} onChange={(e) => setApplies(e.target.value)}>
{APPLIES.map((a) => <option key={a} value={a}>{a}</option>)}
</select>
</label>
<button className="lx-qsend" disabled={!canCreate || busyNow || !text.trim()} onClick={() => add('Note', text.trim(), applies)}>Send to Claude</button>
{busyNow && <span className="lx-saving" style={{marginTop: 0}}>Sending...</span>}
{state.indexOf('sent:') === 0 && <span className="lx-saving" style={{marginTop: 0}}>Queued for the 5:52 AM run.</span>}
{state.indexOf('error:') === 0 && <span className="lx-error" style={{marginTop: 0}}>{state.slice(6)}</span>}
{!canCreate && <span className="lx-saving" style={{marginTop: 0}}>You can view requests but not add them.</span>}
</div>
</div>
</div>
);
}
const CSS = `
html, body { margin: 0; padding: 0; height: 100%; }
.lx { --orange:#0E9F8E; --ink:#14171A; --rust:#B45309; --charcoal:#3A3A3A; --gray:#5B6168; --muted:#9E9E9E;
--panel:#F6F6F3; --rule:#DCDDD8; --hair:#E5E4E0; --paper:#FFFFFF; --green:#4F8A5B; --amber:#E0A526; --onink:#FFFFFF;
--display: 'Inter Tight', Inter, 'Segoe UI', system-ui, sans-serif; --text: 'Inter Tight', Inter, 'Segoe UI', system-ui, sans-serif;
position: absolute; inset: 0; overflow-y: auto; background: var(--paper); color: var(--ink);
font: 400 14px/1.45 var(--text); -webkit-font-smoothing: antialiased; }
.lx.lx-dark { --ink:#EDEBE6; --rust:#E39A5B; --charcoal:#8F8D87; --gray:#A8A6A0; --muted:#77756F; --panel:#232220;
--rule:#3A3936; --hair:#2C2B29; --paper:#151515; --onink:#151515; }
.lx *, .lx *::before, .lx *::after { box-sizing: border-box; }
.lx a { color: var(--ink); text-decoration: underline; text-decoration-color: var(--orange); text-underline-offset: 3px; }
.lx-sheet { max-width: 1560px; margin: 0 auto; padding: 24px 24px 0; }
.lx-eyebrow { font: 600 11px/1.3 var(--text); letter-spacing: .22em; text-transform: uppercase; color: var(--gray); }
.lx-head { display: flex; flex-wrap: wrap; align-items: flex-end; gap: 16px 28px; border-bottom: 4px solid var(--ink); padding-bottom: 16px; }
.lx-brand { display: flex; align-items: center; gap: 16px; flex: 1 1 320px; min-width: 0; }
.lx-logo { height: 56px; flex: none; display: flex; align-items: center; }
.lx-logo img { height: 56px; max-width: 200px; object-fit: contain; display: block; }
.lx-title { font: 600 34px/1.1 var(--display); letter-spacing: -0.01em; margin: 4px 0 0; overflow-wrap: anywhere; }
.lx-headside { display: flex; flex-wrap: wrap; gap: 14px 24px; align-items: flex-end; }
.lx-pill { display: inline-block; background: var(--orange); color: #14171A; font: 700 12px var(--text); padding: 4px 13px; border-radius: 999px; margin-top: 5px; white-space: nowrap; }
.lx-jobselect, .lx-select { appearance: none; -webkit-appearance: none; color: var(--ink); background-color: var(--paper);
border: 1px solid var(--rule); border-radius: 4px; cursor: pointer;
background-image: linear-gradient(45deg, transparent 50%, var(--gray) 50%), linear-gradient(135deg, var(--gray) 50%, transparent 50%);
background-position: calc(100% - 16px) 52%, calc(100% - 11px) 52%; background-size: 5px 5px; background-repeat: no-repeat; }
.lx-jobselect { font: 400 17px var(--display); padding: 7px 34px 7px 10px; margin-top: 4px; max-width: 320px; }
.lx-jobselect:focus, .lx-select:focus, .lx-search:focus { outline: 2px solid var(--orange); outline-offset: 1px; }
.lx-kf { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 16px; padding: 12px 0 6px; }
.lx-kf-item { display: flex; align-items: center; gap: 11px; min-width: 0; }
.lx-circle { width: 22px; height: 22px; border-radius: 50%; flex: none; }
.lx-stick { position: sticky; top: 0; z-index: 30; background: var(--paper); padding-bottom: 6px; border-bottom: 1px solid var(--rule); }
.lx-kf-sub { font-size: 12.5px; color: var(--gray); margin-top: 2px; }
.lx-kf-fig { font: 600 22px/1.15 var(--text); font-variant-numeric: tabular-nums; }
.lx-tools { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; padding: 18px 0 4px; }
.lx-chip { border: 1px solid var(--rule); background: transparent; color: var(--gray); border-radius: 999px; padding: 5px 12px;
font: 600 12.5px var(--text); cursor: pointer; }
.lx-chip.on { border-color: var(--ink); color: var(--ink); background: var(--panel); }
.lx-chip b { font-weight: 700; margin-left: 4px; font-variant-numeric: tabular-nums; }
.lx-toolgroup { display: flex; flex-wrap: wrap; align-items: center; gap: 8px; width: 100%; }
.lx-toollabel { min-width: 92px; }
.lx-bidtop { display: flex; flex-wrap: wrap; align-items: center; gap: 4px 12px; width: 100%; }
.lx-amt { font-weight: 600; font-variant-numeric: tabular-nums; }
.lx-bidsel { width: 190px; font-size: 13.5px; padding: 5px 30px 5px 24px; margin-left: auto; }
.lx-bidselwrap { position: relative; margin-left: auto; }
.lx-bidselwrap .lx-dot { position: absolute; left: 9px; top: 50%; margin-top: -4px; pointer-events: none; }
.lx-bidselwrap .lx-bidsel { margin-left: 0; }
.lx-sum { margin-top: 12px; border-top: 2px solid var(--ink); padding-top: 6px; font-size: 13.5px; }
.lx-sum-row { display: flex; justify-content: space-between; gap: 10px; padding: 3px 0; border-bottom: 1px solid var(--hair); }
.lx-sum-row span:last-child { font-weight: 600; font-variant-numeric: tabular-nums; text-align: right; }
.lx-sum-key { font-weight: 700; }
.lx-neg { color: var(--rust); }
.lx-arrow { background: none; border: 0; color: var(--orange); cursor: pointer; font-size: 17px; line-height: 1; padding: 0 2px; width: 22px; flex: none; align-self: center; }
.lx-flagpill { display: inline-block; background: var(--orange); color: #14171A; font: 700 11px/1.6 var(--text); padding: 0 10px; border-radius: 999px; margin-left: 8px; vertical-align: middle; white-space: nowrap; }
.lx-collapsed { padding: 10px 0; opacity: .85; }
.lx-collapsed .lx-line { font-size: 16px; }
.lx-jobbar { display: grid; grid-template-columns: repeat(auto-fit, minmax(170px, 1fr)); gap: 14px 16px; padding: 14px 0 6px; margin-top: 10px; border-top: 1px solid var(--hair); }
.lx-jobfield { min-width: 0; display: block; }
.lx-jobfig { display: flex; align-items: center; gap: 11px; min-width: 0; }
.lx-readonly { margin-top: 6px; padding: 8px 0; font: 600 15px var(--text); }
.lx-docs { display: flex; flex-wrap: wrap; gap: 8px; padding: 14px 0 0; margin-top: 10px; border-top: 1px solid var(--hair); }
.lx-doc { position: relative; width: 78px; padding: 8px 4px 6px; background: var(--paper); color: var(--ink); border: 1.5px solid var(--ink); border-radius: 6px;
display: flex; flex-direction: column; align-items: center; gap: 4px; cursor: pointer; font-family: var(--text); }
.lx-doc.on { background: var(--panel); }
.lx-doc:disabled { border-color: var(--rule); opacity: .45; cursor: default; }
.lx-doc span.lx-doclabel { font: 700 10px/1.1 var(--text); letter-spacing: .06em; text-transform: uppercase; text-align: center; }
.lx-doc-count { position: absolute; top: -7px; right: -7px; background: var(--orange); color: #fff; border-radius: 999px; font: 700 11px/18px var(--text); min-width: 18px; height: 18px; text-align: center; }
.lx-doclist { background: var(--panel); padding: 8px 12px; margin-top: 8px; display: flex; flex-direction: column; gap: 4px; }
.lx-doclist a { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.lx-joblabel { color: var(--rust); }
.lx-search { margin-left: auto; min-width: 200px; flex: 0 1 260px; font: 400 14px var(--text); color: var(--ink); background: var(--paper);
border: 1px solid var(--rule); border-radius: 4px; padding: 7px 10px; }
.lx-h2 { display: flex; flex-wrap: wrap; align-items: baseline; justify-content: space-between; gap: 4px 12px; border-bottom: 2px solid var(--ink); padding-bottom: 6px; margin-top: 18px; }
.lx-h2 h2 { font: 600 24px/1.2 var(--display); letter-spacing: -0.01em; margin: 0; }
.lx-h2 span { color: var(--gray); font-size: 13px; }
.lx-how { color: var(--gray); font-size: 13px; padding: 8px 0 2px; max-width: 780px; }
.lx-row { display: grid; grid-template-columns: minmax(0, 1fr) 250px; gap: 28px; padding: 22px 0; border-bottom: 1px solid var(--hair); }
.lx-top { display: flex; gap: 12px; align-items: baseline; }
.lx-idx { color: var(--muted); font: 600 13px var(--text); min-width: 22px; font-variant-numeric: tabular-nums; }
.lx-line { font: 600 18px/1.25 var(--text); }
.lx-meta { margin-top: 3px; }
.lx-links { display: flex; flex-wrap: wrap; gap: 6px 18px; margin: 10px 0 12px 34px; font-size: 13.5px; }
.lx-linkbtn { background: none; border: 0; padding: 0; font: inherit; color: var(--gray); cursor: pointer; text-decoration: underline; text-underline-offset: 3px; }
.lx-body { margin-left: 34px; }
.lx-panel { background: var(--panel); padding: 12px 14px 13px; }
.lx-marker { display: flex; align-items: center; gap: 8px; font: 700 11px var(--text); letter-spacing: .22em; text-transform: uppercase; color: var(--ink); margin-bottom: 6px; }
.lx-sq { width: 8px; height: 8px; background: var(--orange); flex: none; }
.lx-notes { display: grid; gap: 3px; }
.lx-note-status { color: var(--gray); font-style: italic; margin-bottom: 4px; }
.lx-note-head { margin-top: 8px; }
.lx-note-head:first-child { margin-top: 0; }
.lx-bullet { position: relative; padding-left: 14px; }
.lx-bullet::before { content: ''; position: absolute; left: 2px; top: .62em; width: 5px; height: 5px; background: var(--ink); border-radius: 50%; }
.lx-muted { color: var(--muted); }
.lx-toggle { background: none; border: 0; padding: 0; margin-top: 10px; font: 600 13px var(--text); color: var(--gray); cursor: pointer; }
.lx-toggle::before { content: '+ '; }
.lx-toggle.open::before { content: '\\2013 '; }
.lx-specs { border-left: 2px solid var(--rule); padding: 4px 0 4px 14px; margin-top: 8px; }
.lx-bids { margin-top: 14px; }
.lx-bid { display: flex; flex-wrap: wrap; align-items: center; gap: 4px 10px; padding: 6px 0; border-top: 1px solid var(--hair); }
.lx-bid:first-of-type { border-top: 0; }
.lx-bid-name { font-weight: 600; }
.lx-verdict { display: inline-flex; align-items: center; gap: 6px; font-size: 13px; }
.lx-dot { width: 8px; height: 8px; border-radius: 50%; display: inline-block; flex: none; }
.lx-esign { color: var(--gray); font-size: 13px; }
.lx-bidnotes { width: 100%; background: var(--panel); padding: 10px 12px; margin: 4px 0 2px; font-size: 13px; }
.lx-fb { width: 100%; border-left: 2px solid var(--orange); padding: 8px 0 6px 12px; margin: 6px 0 2px; }
.lx-fb-head { display: flex; flex-wrap: wrap; align-items: baseline; gap: 2px 10px; margin-bottom: 6px; }
.lx-fb-hint { font-size: 12.5px; color: var(--gray); }
.lx-fb-text { width: 100%; box-sizing: border-box; font: 400 13.5px/1.45 var(--text); color: var(--ink); background: var(--paper); border: 1px solid var(--rule); padding: 8px 10px; resize: vertical; }
.lx-fb-text:focus { outline: 2px solid var(--orange); outline-offset: -1px; }
.lx-fb-actions { display: flex; flex-wrap: wrap; align-items: center; gap: 6px 14px; margin-top: 6px; }
.lx-fb-save { font: 600 13px var(--text); color: var(--onink); background: var(--ink); border: 0; padding: 6px 12px; cursor: pointer; }
.lx-fb-save:disabled { opacity: .45; cursor: default; }
.lx-rq { width: 100%; border-left: 2px solid var(--ink); background: var(--panel); padding: 10px 12px 10px 14px; margin: 6px 0 2px; }
.lx-rq-grid { display: grid; grid-template-columns: minmax(150px, 1fr) minmax(180px, 1.4fr) minmax(140px, 1fr) 150px; gap: 10px 12px; }
.lx-rq-grid label { min-width: 0; display: block; }
.lx-rq-in { width: 100%; margin-top: 4px; font: 400 13.5px var(--text); color: var(--ink); background-color: var(--paper); border: 1px solid var(--rule); border-radius: 4px; padding: 6px 9px; }
select.lx-rq-in { padding-right: 30px; font-weight: 600; }
.lx-rq-in:focus { outline: 2px solid var(--orange); outline-offset: 1px; }
.lx-rq-pre { margin-top: 4px; background: var(--paper); color: var(--charcoal); font-size: 13px; }
.lx-rq-go { text-decoration: none !important; display: inline-block; }
.lx-rq-go.off { opacity: .45; cursor: default; pointer-events: none; }
.lx-rqline { display: flex; flex-wrap: wrap; align-items: center; gap: 4px 10px; width: 100%; font-size: 13px; color: var(--gray); }
.lx-rqline b { color: var(--ink); font-weight: 600; }
.lx-q { margin-top: 14px; border-top: 1px solid var(--hair); padding-top: 10px; }
.lx-q-head { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 6px 12px; }
.lx-q-btns { display: flex; flex-wrap: wrap; gap: 6px; }
.lx-qbtn { border: 1px solid var(--orange); background: transparent; color: var(--ink); border-radius: 999px; padding: 3px 11px; font: 600 12px var(--text); cursor: pointer; }
.lx-qbtn:hover:not(:disabled) { background: var(--orange); color: #14171A; }
.lx-qbtn:disabled { opacity: .45; cursor: default; }
.lx-thread { display: grid; gap: 8px; margin-top: 8px; }
.lx-qitem { border-left: 2px solid var(--rule); padding: 2px 0 2px 10px; font-size: 13.5px; }
.lx-qmeta { display: flex; flex-wrap: wrap; align-items: center; gap: 4px 10px; color: var(--gray); font-size: 12.5px; }
.lx-qmeta b { color: var(--ink); font-weight: 600; }
.lx-qpill { border: 1px solid; border-radius: 999px; padding: 0 8px; font: 700 11px/1.6 var(--text); }
.lx-qnote { margin-top: 3px; white-space: pre-wrap; }
.lx-qreply { margin-top: 5px; background: var(--panel); padding: 7px 10px; }
.lx-qform { margin-top: 10px; }
.lx-qapplies { display: flex; align-items: center; gap: 8px; }
.lx-qsel { width: auto; min-width: 190px; font-size: 13px; padding: 5px 30px 5px 10px; margin: 0; }
.lx-qsend, .lx-primary { font: 700 13px var(--text); color: #14171A; background: var(--orange); border: 0; border-radius: 999px; padding: 6px 14px; cursor: pointer; }
.lx-qsend:disabled, .lx-primary:disabled { opacity: .45; cursor: default; }
.lx-req { display: flex; flex-wrap: wrap; align-items: center; gap: 8px 14px; padding: 10px 0 4px; }
.lx-reply { background: var(--panel); padding: 10px 14px; margin-top: 8px; font-size: 13px; }
.lx-reply-head { display: flex; flex-wrap: wrap; align-items: baseline; gap: 4px 12px; margin-bottom: 4px; }
.lx-side { min-width: 0; }
.lx-selwrap { position: relative; margin-top: 6px; }
.lx-selwrap .lx-dot { position: absolute; left: 11px; top: 50%; margin-top: -4px; pointer-events: none; }
.lx-select { width: 100%; font: 600 15px var(--text); padding: 8px 32px 8px 27px; }
.lx-select:disabled { cursor: default; opacity: .7; }
.lx-saving { font-size: 12.5px; color: var(--gray); margin-top: 6px; }
.lx-error { font-size: 12.5px; color: var(--rust); margin-top: 6px; }
.lx-flag { border: 1px solid var(--rust); color: var(--rust); padding: 8px 10px; margin-top: 10px; font-size: 13px; }
.lx-flag b { font-weight: 700; letter-spacing: .12em; text-transform: uppercase; font-size: 11px; display: block; margin-bottom: 2px; }
.lx-confirm { background: var(--panel); padding: 10px 12px; margin-top: 10px; font-size: 13px; }
.lx-btns { display: flex; flex-wrap: wrap; gap: 8px; margin-top: 9px; }
.lx-btn { border: 1px solid var(--ink); background: transparent; color: var(--ink); border-radius: 999px; padding: 5px 13px; font: 600 12.5px var(--text); cursor: pointer; }
.lx-btn:disabled { opacity: .45; cursor: default; }
.lx-btn.go { background: var(--orange); border-color: var(--orange); color: #14171A; font-weight: 700; }
.lx-contract { margin-top: 10px; font-size: 13px; color: var(--gray); }
.lx-empty { padding: 36px 0; color: var(--gray); }
.lx-foot { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 6px 16px; font-size: 12px; color: var(--gray); padding: 30px 0 12px; }
.lx-foot b { color: var(--ink); letter-spacing: .3em; }
.lx-bar { height: 8px; background: var(--orange); }
@media (max-width: 760px) {
.lx-row { grid-template-columns: 1fr; gap: 14px; }
.lx-kf { grid-template-columns: repeat(2, minmax(0, 1fr)); }
.lx-search { margin-left: 0; flex: 1 1 100%; }
.lx-rq-grid { grid-template-columns: 1fr 1fr; }
}
@media (max-width: 560px) {
.lx-sheet { padding: 16px 16px 0; }
.lx-title { font-size: 26px; }
.lx-links, .lx-body { margin-left: 0; }
.lx-jobselect { max-width: 100%; }
.lx-rq-grid { grid-template-columns: 1fr; }
}
`;
type Filter = 'all' | 'review' | 'approved' | 'draft' | 'contract' | 'na';
type BidFilter = 'all' | 'pending' | 'auth' | 'accepted' | 'nobids' | 'requests';
function Main({budgets, jobs, bids, queue, company}: {budgets: any; jobs: any; bids: any; queue: any; company: string}) {
const {colorScheme} = useColorScheme();
const session = useSession();
const me: any = session && session.currentUser;
const sender = me ? (me.name || me.email || '') : '';
const only = (table: any, ids: {[k: string]: string}) => Object.keys(ids).map((k) => (table ? table.getFieldIfExists(ids[k]) : null)).filter(Boolean).map((f: any) => f.id);
const bRecs: any[] = useRecords(budgets, {fields: only(budgets, B)}) as any;
const jRecs: any[] = useRecords(jobs, {fields: only(jobs, J)}) as any;
const rRecs: any[] = useRecords(bids, {fields: only(bids, R).concat(only(bids, RQ))}) as any;
const qRecs: any[] = (useRecords(queue, {fields: queue ? only(queue, Q) : []}) as any) || [];
const bf = fieldsOf(budgets, B);
const jf = fieldsOf(jobs, J);
const rf = fieldsOf(bids, R);
const rqf = fieldsOf(bids, RQ);
const qf = fieldsOf(queue, Q);
const queueOk = !!(queue && qf.type && qf.status && qf.line);
let canQueue = false;
try { canQueue = queueOk && queue.hasPermissionToCreateRecords(); } catch (e) { canQueue = false; }
const queueByLine: {[id: string]: any[]} = {};
if (queueOk) qRecs.forEach((r) => { ((val(r, qf.line) || []) as any[]).forEach((l: any) => { (queueByLine[l.id] = queueByLine[l.id] || []).push(r); }); });
const [jobPick, setJobPick] = useState<string>('');
const [market, setMarket] = useState<string>(BRAND.market || 'All');
const [filter, setFilter] = useState<Filter>('all');
const [bidFilter, setBidFilter] = useState<BidFilter>('all');
const [q, setQ] = useState('');
const [open, setOpen] = useState<{[k: string]: boolean}>({});
const [busy, setBusy] = useState<{[k: string]: string}>({});
const [docOpen, setDocOpen] = useState('');
const [confirm, setConfirm] = useState<{id: string; to: string} | null>(null);
useEffect(() => {
try {
if (!document.getElementById('lx-fonts')) {
const l = document.createElement('link');
l.id = 'lx-fonts'; l.rel = 'stylesheet'; l.href = FONTS;
document.head.appendChild(l);
}
} catch (e) { /* fonts fall back */ }
}, []);
if (!bf.status || !bf.job) {
return <div className="lx"><style>{CSS}</style><div className="lx-sheet"><div className="lx-empty">
This page needs the Budgets fields Scope Status and Job. Ask your Cornerstake contact to check the element's field settings.</div></div></div>;
}
const jobById: {[id: string]: any} = {};
jRecs.forEach((r) => { jobById[r.id] = r; });
const bidsByLine: {[id: string]: any[]} = {};
rRecs.forEach((r) => {
((val(r, rf.line) || []) as any[]).forEach((l: any) => { (bidsByLine[l.id] = bidsByLine[l.id] || []).push(r); });
});
const marketsOfJob = (jr: any): string[] => {
if (!jr || !jf.market) return [];
const v = val(jr, jf.market);
return Array.isArray(v) ? v.map((x: any) => String((x && x.name) || '')).filter(Boolean) : [];
};
const marketCounts: {[k: string]: number} = BRAND.market ? {[BRAND.market]: 0} : {};
jRecs.forEach((jr) => {
if (HIDDEN_JOB.indexOf(str(jr, jf.status)) >= 0) return;
marketsOfJob(jr).forEach((n) => { marketCounts[n] = (marketCounts[n] || 0) + 1; });
});
const marketNames = Object.keys(marketCounts).sort();
const rows = bRecs.map((rec) => {
const link = ((val(rec, bf.job) || []) as any[])[0] || null;
const st = str(rec, bf.status) || 'Draft';
const lineBids = bidsByLine[rec.id] || [];
const visibleBids = lineBids.filter((b) => HIDDEN_BID.indexOf(str(b, rf.status)) < 0);
const accepted = lineBids.filter((b) => str(b, rf.status) === 'Accepted');
const waiting = accepted.filter((b) => /^Waiting: Exhibit A/i.test(str(b, rf.ready)));
const name = str(rec, bf.desc) || (rec.name || '').split(' - ')[0];
return {rec, jobId: link ? link.id : '', jobName: link ? link.name : '', st, lineBids, visibleBids, accepted, waiting, name,
order: bf.process ? (Number(val(rec, bf.process)) || 999) : Number(val(rec, bf.order) || 999)};
}).filter((r) => HIDDEN_PHASE.indexOf(str(r.rec, bf.phase)) < 0 && HIDDEN_TASK.indexOf(str(r.rec, bf.task)) < 0)
.filter((r) => !r.jobId || HIDDEN_JOB.indexOf(str(jobById[r.jobId], jf.status)) < 0)
.filter((r) => market === 'All' || (!!r.jobId && marketsOfJob(jobById[r.jobId]).indexOf(market) >= 0))
.sort((a, b) => (a.order - b.order) || a.name.localeCompare(b.name));
const jobsList: {id: string; label: string; total: number; review: number}[] = [];
const seen: {[id: string]: any} = {};
rows.forEach((r) => {
if (!r.jobId) return;
if (!seen[r.jobId]) {
const jr = jobById[r.jobId];
const label = (jr && str(jr, jf.addr).trim()) || cleanJob(jr ? str(jr, jf.name) : r.jobName) || r.jobName;
seen[r.jobId] = {id: r.jobId, label, total: 0, review: 0};
jobsList.push(seen[r.jobId]);
}
seen[r.jobId].total += 1;
if (r.st === 'Needs Review') seen[r.jobId].review += 1;
});
jobsList.sort((a, b) => a.label.localeCompare(b.label));
const allJobs = jobPick === ALL_JOBS;
const jobId = allJobs ? ALL_JOBS : (seen[jobPick] ? jobPick : '');
const job = allJobs ? null : jobById[jobId];
const jobInfo = allJobs ? {id: ALL_JOBS, label: 'All jobs', total: rows.filter((r) => r.jobId).length, review: 0} : seen[jobId];
const jobStatus = job ? str(job, jf.status) : '';
const live = LIVE_JOB.indexOf(jobStatus) >= 0;
const book = job ? ((val(job, jf.book) || []) as any[])[0] : null;
const jobLabelOf = (id: string) => (seen[id] ? seen[id].label : '');
const jobRowsAll = allJobs
? rows.filter((r) => r.jobId).sort((a, b) => jobLabelOf(a.jobId).localeCompare(jobLabelOf(b.jobId)) || (a.order - b.order) || a.name.localeCompare(b.name))
: (jobId ? rows.filter((r) => r.jobId === jobId) : []);
const naRows = jobRowsAll.filter((r) => r.st === NA_SCOPE);
const jobRows = jobRowsAll.filter((r) => r.st !== NA_SCOPE);
const listRows = filter === 'na' ? naRows : jobRows;
const count = (fn: (r: any) => boolean) => jobRows.filter(fn).length;
const nReview = count((r) => r.st === 'Needs Review');
const nApproved = count((r) => r.st === 'Approved');
const nDraft = count((r) => r.st !== 'Needs Review' && r.st !== 'Approved');
const nContract = count((r) => r.st !== 'Approved' && r.waiting.length > 0);
const jobBudgetRecs = allJobs || !jobId ? [] : bRecs.filter((r) => { const l = ((val(r, bf.job) || []) as any[])[0]; return l && l.id === jobId && str(r, bf.task) !== 'Not Applicable'; });
const bidVarTotal = jobBudgetRecs.reduce((n, r) => n + (Number(val(r, bf.variance)) || 0), 0);
const contLeft = jobBudgetRecs.filter((r) => str(r, bf.desc).trim() === 'Contingencies').reduce((n, r) => n + (Number(val(r, bf.est)) || 0), 0);
const hasCont = jobBudgetRecs.some((r) => str(r, bf.desc).trim() === 'Contingencies');
const isOpenBid = (b: any) => { const s = str(b, rf.status); return PENDING_BID.indexOf(s) >= 0 || s === 'Needs Authorization'; };
const isOpenReq = (b: any) => !!rqf.status && str(b, rqf.status) === 'Open';
const accBids = jobRows.reduce((a: any[], r) => a.concat(r.accepted), []);
const nSigned = accBids.filter((b) => /^(Signed|No contract needed|Manual contract)/i.test(str(b, rf.ready))).length;
const nOut = accBids.filter((b) => /^Sent/i.test(str(b, rf.ready))).length;
const nAccepted = count((r) => r.accepted.length > 0);
const nOpenScopes = count((r) => r.visibleBids.some(isOpenBid));
const nNoBids = count((r) => r.visibleBids.length === 0);
const bidCount = (fn: (r: any) => boolean) => jobRows.filter(fn).length;
const hasStatus = (r: any, names: string[]) => r.visibleBids.some((b: any) => names.indexOf(str(b, rf.status)) >= 0);
const nbPending = bidCount((r) => hasStatus(r, PENDING_BID));
const nbAuth = bidCount((r) => hasStatus(r, ['Needs Authorization']));
const nbAccepted = bidCount((r) => hasStatus(r, ['Accepted']));
const nbNone = bidCount((r) => r.visibleBids.length === 0);
const nbReq = bidCount((r) => r.visibleBids.some(isOpenReq));
const needle = q.trim().toLowerCase();
const shown = listRows.map((r, i) => ({...r, idx: i + 1})).filter((r) => {
if (filter === 'review' && r.st !== 'Needs Review') return false;
if (filter === 'approved' && r.st !== 'Approved') return false;
if (filter === 'draft' && (r.st === 'Needs Review' || r.st === 'Approved')) return false;
if (filter === 'contract' && !(r.st !== 'Approved' && r.waiting.length > 0)) return false;
if (bidFilter === 'pending' && !hasStatus(r, PENDING_BID)) return false;
if (bidFilter === 'auth' && !hasStatus(r, ['Needs Authorization'])) return false;
if (bidFilter === 'accepted' && !hasStatus(r, ['Accepted'])) return false;
if (bidFilter === 'nobids' && r.visibleBids.length > 0) return false;
if (bidFilter === 'requests' && !r.visibleBids.some(isOpenReq)) return false;
if (needle) {
const hay = (r.name + ' ' + str(r.rec, bf.open) + ' ' + r.visibleBids.map((b: any) => str(b, rf.vendor) + ' ' + str(b, rf.sub)).join(' ')).toLowerCase();
if (hay.indexOf(needle) < 0) return false;
}
return true;
});
const choices: string[] = (bf.status.options && bf.status.options.choices
? bf.status.options.choices.map((c: any) => c.name) : ['Draft', 'Needs Review', 'Approved']);
const bidChoices: string[] = (rf.status && rf.status.options && rf.status.options.choices
? rf.status.options.choices.map((c: any) => c.name) : ['New', 'In Review', 'Needs Authorization', 'Countered to sub', 'Accepted', 'Rejected', 'Canceled']);
let canEditBids = true;
try { canEditBids = bids.hasPermissionToUpdateRecords(); } catch (e) { canEditBids = true; }
let canEdit = true;
try { canEdit = budgets.hasPermissionToUpdateRecords(); } catch (e) { canEdit = true; }
let canExpand = false;
try { canExpand = budgets.hasPermissionToExpandRecords(); } catch (e) { canExpand = false; }
let canExpandBids = false;
try { canExpandBids = bids.hasPermissionToExpandRecords(); } catch (e) { canExpandBids = false; }
const subName = (b: any) => (str(b, rf.vendor).trim() || str(b, rf.sub).trim() || 'Sub');
const todayIso = isoDay(new Date());
async function markAnswered(b: any) {
if (!rqf.status) return;
setBusy((x) => ({...x, [b.id + ':rq']: 'saving'}));
try {
await bids.updateRecordAsync(b, {[rqf.status.id]: {name: 'Answered'}});
setBusy((x) => { const n = {...x}; delete n[b.id + ':rq']; return n; });
} catch (e: any) {
setBusy((x) => ({...x, [b.id + ':rq']: 'error:' + (e && e.message ? e.message : 'Could not save.')}));
}
}
let canEditJob = true;
try { canEditJob = jobs.hasPermissionToUpdateRecords(); } catch (e) { canEditJob = true; }
async function writeJob(fld: any, to: string) {
const key = 'job:' + fld.id;
setBusy((x) => ({...x, [key]: 'saving'}));
try {
await jobs.updateRecordAsync(job, {[fld.id]: to ? {name: to} : null});
setBusy((x) => { const n = {...x}; delete n[key]; return n; });
} catch (e: any) {
setBusy((x) => ({...x, [key]: 'error:' + (e && e.message ? e.message : 'Could not save.')}));
}
}
const jobSelect = (label: string, fld: any) => {
if (!fld || !job) return null;
const cur = str(job, fld);
const names: string[] = fld.options && fld.options.choices ? fld.options.choices.map((c: any) => c.name) : [];
const st = busy['job:' + fld.id] || '';
return (
<label key={fld.id} className="lx-jobfield">
<div className="lx-eyebrow">{label}</div>
<div className="lx-selwrap">
<span className="lx-dot" style={{background: cur ? 'var(--orange)' : 'var(--muted)'}} />
<select className="lx-select" value={cur} disabled={!canEditJob || st === 'saving'} aria-label={label}
onChange={(e) => writeJob(fld, e.target.value)}>
<option value="">Not set</option>
{cur && names.indexOf(cur) < 0 && <option value={cur}>{cur}</option>}
{names.map((n) => <option key={n} value={n}>{n}</option>)}
</select>
</div>
{st === 'saving' && <div className="lx-saving">Saving...</div>}
{st.indexOf('error:') === 0 && <div className="lx-error">{st.slice(6)}</div>}
</label>
);
};
const toggle = (k: string, cur?: boolean) => setOpen((o) => ({...o, [k]: !(cur === undefined ? o[k] : cur)}));
async function write(rec: any, to: string) {
setConfirm(null);
setBusy((b) => ({...b, [rec.id]: 'saving'}));
try {
await budgets.updateRecordAsync(rec, {[bf.status.id]: {name: to}});
setBusy((b) => ({...b, [rec.id]: 'saved'}));
setTimeout(() => setBusy((b) => { const n = {...b}; if (n[rec.id] === 'saved') delete n[rec.id]; return n; }), 2500);
} catch (e: any) {
setBusy((b) => ({...b, [rec.id]: 'error:' + (e && e.message ? e.message : 'Could not save.')}));
}
}
async function writeBid(b: any, to: string) {
setBusy((x) => ({...x, [b.id]: 'saving'}));
try {
await bids.updateRecordAsync(b, {[rf.status.id]: {name: to}});
setBusy((x) => ({...x, [b.id]: 'saved'}));
setTimeout(() => setBusy((x) => { const n = {...x}; if (n[b.id] === 'saved') delete n[b.id]; return n; }), 2500);
} catch (e: any) {
setBusy((x) => ({...x, [b.id]: 'error:' + (e && e.message ? e.message : 'Could not save.')}));
}
}
function pick(r: any, to: string) {
if (to === r.st) return;
if ((to === 'Approved' && r.waiting.length > 0) || (r.st === 'Approved' && to !== 'Approved')) setConfirm({id: r.rec.id, to});
else write(r.rec, to);
}
function chooseMarket(m: string) { setMarket(m); setJobPick(''); setConfirm(null); setDocOpen(''); }
function chooseJob(id: string) { setJobPick(id); setConfirm(null); setDocOpen(''); }
const today = new Date().toLocaleDateString('en-US', {month: 'long', day: 'numeric', year: 'numeric'});
const chips: [Filter, string, number][] = [['all', 'All', jobRows.length], ['review', 'Needs review', nReview], ['approved', 'Approved', nApproved]];
const bidChips: [BidFilter, string, number][] = [['all', 'All', jobRows.length], ['pending', 'Pending bids', nbPending], ['auth', 'Needs authorization', nbAuth], ['accepted', 'Accepted', nbAccepted], ['nobids', 'No bids', nbNone]];
if (nbReq || bidFilter === 'requests') bidChips.push(['requests', 'Open vendor requests', nbReq]);
if (nDraft) chips.push(['draft', 'Draft', nDraft]);
if (nContract) chips.push(['contract', 'Approval sends a contract', nContract]);
if (naRows.length || filter === 'na') chips.push(['na', 'N/A', naRows.length]);
return (
<div className={'lx' + (colorScheme === 'dark' ? ' lx-dark' : '')} style={{'--orange': BRAND.accent} as any}>
<style>{CSS}</style>
<div className="lx-sheet">
<header className="lx-head">
<div className="lx-brand">
<div className="lx-logo">{BRAND.logo ? <img src={BRAND.logo} alt={BRAND.name || 'Logo'} /> : (
<svg width="56" height="56" viewBox="0 0 40 40" aria-label="Cornerstake HQ">
<rect x="7" y="7" width="26" height="26" fill="none" stroke="#B7BAB3" strokeWidth="1.5" strokeDasharray="3 3" />
<rect x="3" y="3" width="8" height="8" fill="#14171A" /><rect x="29" y="3" width="8" height="8" fill="#14171A" /><rect x="29" y="29" width="8" height="8" fill="#14171A" />
<rect x="3" y="29" width="8" height="8" fill={DEFAULT_ACCENT} />
</svg>)}</div>
<div style={{minWidth: 0}}>
<div className="lx-eyebrow">Scope &amp; bid review · Procurement{BRAND.name ? ` · ${BRAND.name}` : ''}</div>
<h1 className="lx-title">{jobInfo ? jobInfo.label : 'Select a job'}</h1>
</div>
</div>
<label style={{marginLeft: 'auto', alignSelf: 'flex-start', order: 3}}>
<div className="lx-eyebrow">Market</div>
<select className="lx-jobselect" style={{fontSize: 14, maxWidth: 200}} value={market} aria-label="Market" onChange={(e) => chooseMarket(e.target.value)}>
{marketNames.map((m) => (<option key={m} value={m}>{m} ({marketCounts[m]})</option>))}
<option value="All">All markets</option>
</select>
</label>
<div className="lx-headside">
{jobsList.length > 0 && (
<label>
<div className="lx-eyebrow">Job</div>
<select className="lx-jobselect" value={jobId} aria-label="Job" onChange={(e) => chooseJob(e.target.value)}>
<option value="">Select a job...</option>
<option value={ALL_JOBS}>All jobs</option>
{jobsList.map((j) => (
<option key={j.id} value={j.id}>{j.label}{j.review ? ` · ${j.review} to review` : ''}</option>
))}
</select>
</label>
)}
{jobStatus && <div><div className="lx-eyebrow">Job status</div><span className="lx-pill">{jobStatus}</span></div>}
{book && (
<div>
<div className="lx-eyebrow">Scope book</div>
<div style={{marginTop: 6}}><a href={book.url} target="_blank" rel="noopener noreferrer">
Open PDF{shortDate(val(job, jf.bookDate)) ? ` · ${shortDate(val(job, jf.bookDate))}` : ''}</a></div>
</div>
)}
</div>
</header>
<div className="lx-stick">
{jobInfo && (
<div className="lx-kf">
{([
['Approved', `${nApproved} of ${jobRows.length}`, `${nReview} needs review`, {background: 'var(--orange)'}],
['Accepted bids', `${nAccepted} of ${jobRows.length}`, `${nOpenScopes} open · ${nNoBids} no bids`, {background: 'var(--amber)'}],
['Approval sends a contract', String(nContract), `${nSigned} contracted · ${nOut} out for signature`, {background: 'var(--charcoal)'}],
] as [string, string, string, React.CSSProperties][]).map(([l, n, sub, s]) => (
<div key={l} className="lx-kf-item">
<span className="lx-circle" style={s} />
<div><div className="lx-eyebrow">{l}</div><div className="lx-kf-fig">{n}</div>{sub && <div className="lx-kf-sub">{sub}</div>}</div>
</div>
))}
</div>
)}
{job && !allJobs && (() => {
const docs: [string, string, any[]][] = [
['plans', 'Plans', filesOf(job, jf.plans)], ['rend', 'Renders', filesOf(job, jf.renders)],
['take', 'Takeoff', filesOf(job, jf.takeoff)], ['subs', 'Takeoff subs', filesOf(job, jf.takeoffSubs)],
['scope', 'Scope book', filesOf(job, jf.book)], ['spec', 'Spec book', filesOf(job, jf.specBook)],
];
const cur = docs.filter((d) => d[0] === docOpen)[0];
return (
<div>
<div className="lx-docs">
{docs.map(([k, label, files]) => {
const has = files.length > 0;
return (
<button key={k} type="button" className={'lx-doc' + (docOpen === k ? ' on' : '')} disabled={!has}
title={has ? label + ' (' + files.length + ')' : label + ': none uploaded'}
aria-expanded={files.length > 1 ? docOpen === k : undefined}
onClick={() => { if (files.length === 1) window.open(files[0].url, '_blank', 'noopener,noreferrer'); else setDocOpen(docOpen === k ? '' : k); }}>
<svg width="24" height="28" viewBox="0 0 24 28" aria-hidden="true">
<path d="M3 1h12l6 6v20H3z" fill="none" stroke={has ? BRAND.accent : '#BDBBB5'} strokeWidth="2" strokeLinejoin="round" />
<path d="M15 1v6h6" fill="none" stroke={has ? BRAND.accent : '#BDBBB5'} strokeWidth="2" strokeLinejoin="round" />
</svg>
<span className="lx-doclabel">{label}</span>
{files.length > 1 && <span className="lx-doc-count">{files.length}</span>}
</button>
);
})}
</div>
{cur && cur[2].length > 1 && (
<div className="lx-doclist">
{cur[2].map((a: any) => <a key={a.id} href={a.url} target="_blank" rel="noopener noreferrer" title={a.filename}>{a.filename}</a>)}
</div>
)}
</div>
);
})()}
</div>
<div>
{job && !allJobs && (
<div className="lx-jobbar">
{jobSelect('Takeoff status', jf.takeoffStatus)}
{jobSelect('Takeoff pass', jf.takeoffPass)}
{jobSelect('Plan set', jf.planSet)}
{jobSelect('Selections status', jf.selections)}
{jobSelect('Scope status', jf.scopeStatus)}
<div className="lx-jobfig">
<span className="lx-circle" style={{background: 'var(--orange)'}} />
<div><div className="lx-eyebrow">Scope book status</div><div className="lx-readonly" style={{marginTop: 2, padding: 0}}>{str(job, jf.scopeBook) || 'Not started'}</div></div>
</div>
<div className="lx-jobfig">
<span className="lx-circle" style={{background: 'var(--charcoal)'}} />
<div><div className="lx-eyebrow">Bid variance</div><div className="lx-kf-fig">{money(bidVarTotal) || '$0'}</div></div>
</div>
<div className="lx-jobfig">
<span className="lx-circle" style={{border: '2px dashed var(--rust)'}} />
<div><div className="lx-eyebrow">Contingency left</div><div className="lx-kf-fig">{hasCont ? (money(contLeft) || '$0') : 'None'}</div></div>
</div>
</div>
)}
{job && !allJobs && jf.scopeStatus && (() => {
const cur = str(job, jf.scopeStatus);
const st = busy['job:' + jf.scopeStatus.id] || '';
const reply = jf.reply ? str(job, jf.reply).trim() : '';
const done = jf.reqDone ? shortDate(val(job, jf.reqDone)) : '';
const pending = cur === 'Request Rough' || cur === 'Request Final' || cur === 'In Progress';
return (
<div>
<div className="lx-req">
<span className="lx-eyebrow">Ask Claude</span>
<button className="lx-primary" disabled={!canEditJob || st === 'saving' || cur === 'Request Rough'}
onClick={() => writeJob(jf.scopeStatus, 'Request Rough')}>Request rough scopes</button>
<button className="lx-primary" disabled={!canEditJob || st === 'saving' || cur === 'Request Final'}
onClick={() => writeJob(jf.scopeStatus, 'Request Final')}>Request final scope review</button>
<span className="lx-kf-sub" style={{marginTop: 0}}>
{pending ? `Scope status: ${cur}. Claude picks it up at 5:52 AM on weekdays.` : `Scope status: ${cur || 'Not set'}.`}
{done ? ` Last request done ${done}.` : ''}
</span>
</div>
{reply && (
<div className="lx-reply">
<div className="lx-reply-head">
<span className="lx-marker" style={{marginBottom: 0}}><span className="lx-sq" />Claude scope reply</span>
<button className="lx-linkbtn" onClick={() => toggle('job:reply')}>{open['job:reply'] ? 'Hide' : 'Show'}</button>
</div>
{open['job:reply'] ? <Notes text={reply} empty="" /> : <div className="lx-muted">{reply.split('\n')[0]}</div>}
</div>
)}
</div>
);
})()}
<div className="lx-tools">
<div className="lx-toolgroup">
<span className="lx-eyebrow lx-toollabel">Scope status</span>
{chips.map(([k, l, n]) => (
<button key={k} className={'lx-chip' + (filter === k ? ' on' : '')} onClick={() => setFilter(k)}>{l}<b>{n}</b></button>
))}
</div>
<div className="lx-toolgroup">
<span className="lx-eyebrow lx-toollabel">Bid status</span>
{bidChips.map(([k, l, n]) => (
<button key={k} className={'lx-chip' + (bidFilter === k ? ' on' : '')} onClick={() => setBidFilter(k)}>{l}<b>{n}</b></button>
))}
<input className="lx-search" type="search" placeholder="Search lines, notes or subs" value={q}
onChange={(e) => setQ(e.target.value)} aria-label="Search" />
</div>
</div>
</div>
<div className="lx-h2"><h2>Scopes and bids</h2><span>Build order · {shown.length} of {jobRows.length} shown</span></div>
<div className="lx-how">
Read the Exhibit A and Claude's open items, review each bid and Claude's bid check, then set Scope Status and Bid Status here.
Scope Approved copies the draft into Scope of Work, which goes out with bid requests and contracts. Rejected and canceled bids are hidden. Set Scope Status to N/A for a line that doesn't apply to this job; it drops off the list, and the N/A chip shows those lines so you can change one back.
{' '}Email vendor on a bid asks that vendor for a supplemental scope price, a clarification, missing info or a schedule check without reopening the bid; the request is logged on the bid until you mark it answered.
{!canEdit && ' You can view this page but not change Scope Status.'}{!canEditBids && ' You can view bids but not change Bid Status.'}
</div>
{shown.length === 0 && (
<div className="lx-empty">{!jobId ? 'Pick a job above to load its scopes and bids, or choose All jobs. Complete, On Hold and Template jobs are left out.' : jobRows.length ? 'Nothing matches. Pick another filter or clear the search.' : 'No Exhibit A drafts on this job yet.'}</div>
)}
{shown.map((r) => {
const rec = r.rec;
const draft = ((val(rec, bf.draft) || []) as any[])[0];
const sow = ((val(rec, bf.sow) || []) as any[])[0];
const sheet = ((val(rec, bf.sheet) || []) as any[])[0];
const meta = [str(rec, bf.phase), str(rec, bf.task)].filter(Boolean).join(' · ');
const state = busy[rec.id] || '';
const asking = confirm && confirm.id === rec.id ? confirm : null;
const waitingNames = r.waiting.map(subName).join(' and ');
const isComplete = str(rec, bf.task) === 'Complete';
const contractDone = r.accepted.length > 0 && r.accepted.every((b: any) => /^(Signed|No contract needed)/i.test(str(b, rf.ready)));
const onlyContractFlag = r.st === 'Approved' && !hasStatus(r, ['Needs Authorization']) && r.accepted.some((b: any) => !/^(Signed|No contract needed)/i.test(str(b, rf.ready)));
const startCollapsed = r.st === NA_SCOPE || isComplete || (r.st === 'Approved' && contractDone) || onlyContractFlag;
const collapsed = open[rec.id + ':c'] ? !startCollapsed : startCollapsed;
const flags: string[] = [];
if (r.st !== 'Approved' && r.st !== NA_SCOPE) flags.push('Needs scope approved');
if (hasStatus(r, ['Needs Authorization'])) flags.push('Needs bid approved');
if (r.accepted.some((b: any) => !/^(Signed|No contract needed)/i.test(str(b, rf.ready)))) flags.push('Needs contract signed');
if (r.visibleBids.some(isOpenReq)) flags.push('Vendor request open');
const arrow = (
<button className="lx-arrow" onClick={() => toggle(rec.id + ':c')} aria-label={collapsed ? 'Expand scope' : 'Collapse scope'}>
{collapsed ? '▸' : '▾'}
</button>
);
const flagEls = flags.map((f) => <span key={f} className="lx-flagpill">{f}</span>);
if (collapsed) {
return (
<div key={rec.id} className="lx-row lx-collapsed">
<div className="lx-top">
{arrow}
<span className="lx-idx" title="Build order step">{r.order < 999 ? r.order : ''}</span>
<div style={{minWidth: 0}}>
<div className="lx-line">{r.name}{flagEls}</div>
{(allJobs || meta) && <div className="lx-eyebrow lx-meta">{allJobs && <span className="lx-joblabel">{jobLabelOf(r.jobId)}</span>}{allJobs && meta ? ' · ' : ''}{meta}</div>}
</div>
</div>
<div className="lx-eyebrow" style={{alignSelf: 'center'}}>{isComplete ? 'Complete · ' : ''}Scope {r.st}</div>
</div>
);
}
const rowJob = jobById[r.jobId];
return (
<div key={rec.id} className="lx-row">
<div style={{minWidth: 0}}>
<div className="lx-top">
{arrow}
<span className="lx-idx" title="Build order step">{r.order < 999 ? r.order : ''}</span>
<div style={{minWidth: 0}}>
<div className="lx-line">{r.name}{flagEls}</div>
{(allJobs || meta) && <div className="lx-eyebrow lx-meta">{allJobs && <span className="lx-joblabel">{jobLabelOf(r.jobId)}</span>}{allJobs && meta ? ' · ' : ''}{meta}</div>}
</div>
</div>
<div className="lx-links">
{draft ? <a href={draft.url} target="_blank" rel="noopener noreferrer">Exhibit A draft</a> : <span className="lx-muted">No Exhibit A draft</span>}
{sow && <a href={sow.url} target="_blank" rel="noopener noreferrer">Published Scope of Work</a>}
{sheet && <a href={sheet.url} target="_blank" rel="noopener noreferrer">Supplier quantity sheet</a>}
{canExpand && <button className="lx-linkbtn" onClick={() => expandRecord(rec)}>Open budget line</button>}
</div>
<div className="lx-body">
<div className="lx-panel">
<div className="lx-marker"><span className="lx-sq" />Claude's open items</div>
<Notes text={str(rec, bf.open)} empty="No open items." />
</div>
{str(rec, bf.specifics).trim() && (
<>
<button className={'lx-toggle' + (open[rec.id + ':s'] ? ' open' : '')} onClick={() => toggle(rec.id + ':s')}>
{open[rec.id + ':s'] ? 'Hide job specifics' : 'Job specifics and plan quantities'}
</button>
{open[rec.id + ':s'] && <div className="lx-specs"><Notes text={str(rec, bf.specifics)} empty="" /></div>}
</>
)}
<div className="lx-bids">
<div className="lx-eyebrow" style={{marginBottom: 2}}>Bids on this scope · {r.visibleBids.length}</div>
{r.visibleBids.length === 0 && <div className="lx-muted">No open bids on this line.</div>}
{r.visibleBids.map((b: any) => {
const verdict = str(b, rf.verdict);
const notes = str(b, rf.notes).trim();
const ready = str(b, rf.ready);
const bst = str(b, rf.status);
const amt = val(b, rf.amt);
const counter = val(b, rf.counter);
const ou = val(b, rf.over);
const bidFiles = ((val(b, rf.file) || []) as any[]);
const k = b.id + ':n';
const kf = b.id + ':f';
const kr = b.id + ':rq';
const kl = b.id + ':rl';
const fbText = rf.fb ? str(b, rf.fb).trim() : '';
const fbOpen = open[kf] === undefined ? (bst === 'Rebid' || (/Revise/i.test(verdict) && !!fbText)) : open[kf];
const bs = busy[b.id] || '';
const rqType = str(b, rqf.type);
const rqSt = str(b, rqf.status);
const rqSent = val(b, rqf.sent);
const rqDue = val(b, rqf.due);
const rqLog = str(b, rqf.log).trim();
const overdue = rqSt === 'Open' && typeof rqDue === 'string' && rqDue < todayIso;
const rqBusy = busy[kr] || '';
const contact = str(b, rf.contact).split(',')[0].trim();
const ctx: RqCtx = {
jobLabel: jobLabelOf(r.jobId) || cleanJob(r.jobName), line: r.name, bidNum: str(b, rf.num), amt: money(amt),
bidDate: shortDate(val(b, rf.date)), accepted: bst === 'Accepted',
greet: contact ? contact.split(/\s+/)[0] : subName(b), sender, company,
plans: rowJob ? str(rowJob, jf.archLink).trim() : '', spec: rowJob ? str(rowJob, jf.specLink).trim() : '',
};
const rqColor = rqSt === 'Answered' ? 'var(--green)' : (overdue ? 'var(--rust)' : 'var(--orange)');
return (
<div key={b.id} className="lx-bid">
<div className="lx-bidtop">
<span className="lx-bid-name" title={str(b, rf.sub).trim() ? 'Bid entered by ' + str(b, rf.sub).trim() : undefined}>{subName(b)}</span>
{typeof amt === 'number' && <span className="lx-amt">{money(amt)}</span>}
{shortDate(val(b, rf.date)) && <span className="lx-esign">{shortDate(val(b, rf.date))}</span>}
{typeof counter === 'number' && counter > 0 && <span className="lx-esign">Counter {money(counter)}</span>}
{typeof ou === 'number' && Math.abs(ou) >= 1 && (
<span className="lx-esign">{ou > 0 ? '+' : '-'}{money(Math.abs(ou))} vs est.</span>
)}
{bidFiles.map((f: any, i: number) => <a key={f.id || i} href={f.url} target="_blank" rel="noopener noreferrer" title={f.filename}>{bidFiles.length > 1 ? 'Bid file ' + (i + 1) + (f.filename ? ' (' + (f.filename.length > 24 ? f.filename.slice(0, 22) + '…' : f.filename) + ')' : '') : 'Bid file'}</a>)}
{canExpandBids && <button className="lx-linkbtn" onClick={() => expandRecord(b)}>Open bid</button>}
<span className="lx-bidselwrap">
<span className="lx-dot" style={{background: bidColor(bst)}} />
<select className="lx-select lx-bidsel" value={bst} disabled={!canEditBids || bs === 'saving'}
aria-label={'Bid status for ' + subName(b)} onChange={(e) => writeBid(b, e.target.value)}>
{bidChoices.indexOf(bst) < 0 && <option value={bst}>{bst || 'No status'}</option>}
{bidChoices.map((c) => <option key={c} value={c}>{c}</option>)}
</select>
</span>
</div>
<div className="lx-bidtop">
{verdict
? <span className="lx-verdict"><span className="lx-dot" style={{background: verdictColor(verdict)}} />{verdict}</span>
: <span className="lx-muted" style={{fontSize: 13}}>No Claude check yet</span>}
{bst === 'Accepted' && ready && <span className="lx-esign">Contract: {ready}</span>}
{notes && (
<button className={'lx-toggle' + (open[k] ? ' open' : '')} style={{marginTop: 0}} onClick={() => toggle(k)}>
{open[k] ? "Hide Claude's bid notes" : "Claude's bid notes"}
</button>
)}
{rf.fb && (
<button className={'lx-toggle' + (fbOpen ? ' open' : '')} style={{marginTop: 0}} onClick={() => toggle(kf, fbOpen)}>
{fbOpen ? 'Hide vendor feedback' : (fbText ? 'Vendor feedback' : 'Add vendor feedback')}
</button>
)}
<button className="lx-qbtn" onClick={() => toggle(kr)} aria-expanded={!!open[kr]}>{open[kr] ? 'Close email' : 'Email vendor'}</button>
{bs === 'saving' && <span className="lx-saving" style={{marginTop: 0}}>Saving...</span>}
{bs === 'saved' && <span className="lx-saving" style={{marginTop: 0}}>Saved.</span>}
{bs.indexOf('error:') === 0 && <span className="lx-error" style={{marginTop: 0}}>{bs.slice(6)}</span>}
</div>
{rqType && rqSent && (
<div className="lx-rqline">
<span className="lx-qpill" style={{borderColor: rqColor, color: rqColor}}>{rqSt === 'Answered' ? 'Answered' : (overdue ? 'Overdue' : 'Open')}</span>
<span><b>{rqType}</b> requested {shortDate(rqSent)}{rqDue ? ' · reply by ' + shortDate(rqDue) : ''}</span>
{rqSt === 'Open' && canEditBids && rqf.status && (
<button className="lx-linkbtn" disabled={rqBusy === 'saving'} onClick={() => markAnswered(b)}>Mark answered</button>
)}
{rqLog && <button className="lx-linkbtn" onClick={() => toggle(kl)}>{open[kl] ? 'Hide request history' : 'Request history'}</button>}
{rqBusy === 'saving' && <span>Saving...</span>}
{rqBusy.indexOf('error:') === 0 && <span className="lx-error" style={{marginTop: 0}}>{rqBusy.slice(6)}</span>}
</div>
)}
{rqLog && open[kl] && <div className="lx-bidnotes" style={{whiteSpace: 'pre-wrap'}}>{rqLog}</div>}
{notes && open[k] && <div className="lx-bidnotes"><Notes text={notes} empty="" /></div>}
{rf.fb && fbOpen && <FeedbackBox rec={b} fld={rf.fb} table={bids} canEdit={canEditBids} isRebid={bst === 'Rebid'} />}
{open[kr] && (
<RequestBox bid={b} table={bids} rqf={rqf} ctx={ctx} canLog={canEditBids}
toDefault={str(b, rf.email).split(/[,;\s]+/).filter(Boolean).join(', ')} onClose={() => toggle(kr)} />
)}
</div>
);
})}
</div>
{queueOk && <LineQueue queue={queue} qf={qf} items={queueByLine[rec.id] || []} jobId={r.jobId} lineId={rec.id} canCreate={canQueue} />}
</div>
</div>
<div className="lx-side">
<div className="lx-eyebrow">Scope status</div>
<div className="lx-selwrap">
<span className="lx-dot" style={{background: statusColor(r.st)}} />
<select className="lx-select" value={r.st} disabled={!canEdit || state === 'saving'}
aria-label={'Scope status for ' + r.name} onChange={(e) => pick(r, e.target.value)}>
{choices.indexOf(r.st) < 0 && <option value={r.st}>{r.st}</option>}
{choices.map((c) => <option key={c} value={c}>{c}</option>)}
</select>
</div>
{state === 'saving' && <div className="lx-saving">Saving...</div>}
{state === 'saved' && <div className="lx-saving">Saved.</div>}
{state.indexOf('error:') === 0 && <div className="lx-error">{state.slice(6)}</div>}
{(() => {
const total = val(rec, bf.total);
const contracted = val(rec, bf.contracted);
if (typeof total !== 'number') return null;
const c = typeof contracted === 'number' ? contracted : 0;
const left = total - c;
const ou = val(rec, bf.ou);
const variance = val(rec, bf.variance);
const hasVar = typeof variance === 'number' && Math.abs(variance) >= 1;
return (
<div className="lx-sum">
<div className="lx-eyebrow" style={{marginBottom: 2}}>Budget summary</div>
<div className="lx-sum-row"><span>Total @ complete</span><span>{money(total)}</span></div>
<div className="lx-sum-row"><span>Contracted to date</span><span>{money(c)}</span></div>
{hasVar && <div className="lx-sum-row"><span>Bid variance</span><span>{money(variance)}</span></div>}
<div className="lx-sum-row lx-sum-key"><span>Left excl. bid variance</span><span className={left - (hasVar ? variance : 0) < 0 ? 'lx-neg' : ''}>{money(left - (hasVar ? variance : 0))}</span></div>
{c > 0 && typeof ou === 'number' && (
<div className="lx-sum-row"><span>Bid over/(under)</span><span className={ou > 0 ? 'lx-neg' : ''}>{money(ou)}</span></div>
)}
</div>
);
})()}
{asking && asking.to === 'Approved' && (
<div className="lx-confirm">
Approving publishes this Exhibit A and {live ? 'sends' : 'lines up'} {waitingNames}'s contract for e-signature
{live ? ' right away.' : '. It goes out when the job turns Under Construction.'}
<div className="lx-btns">
<button className="lx-btn go" onClick={() => write(rec, 'Approved')}>{live ? 'Approve and send' : 'Approve'}</button>
<button className="lx-btn" onClick={() => setConfirm(null)}>Cancel</button>
</div>
</div>
)}
{asking && asking.to !== 'Approved' && (
<div className="lx-confirm">
The published Scope of Work stays on this line and keeps going out with bid requests until it is removed.
A contract already sent is not recalled.
<div className="lx-btns">
<button className="lx-btn go" onClick={() => write(rec, asking.to)}>Change to {asking.to}</button>
<button className="lx-btn" onClick={() => setConfirm(null)}>Cancel</button>
</div>
</div>
)}
{!asking && r.st !== 'Approved' && r.st !== NA_SCOPE && r.waiting.length > 0 && (
<div className="lx-flag">
<b>Contract on approval</b>
{waitingNames}'s bid is accepted. Approving {live ? 'sends the contract for e-signature right away.' : 'lines up the contract; it goes out when the job turns Under Construction.'}
</div>
)}
{r.st === 'Approved' && r.accepted.length > 0 && (
<div className="lx-contract">
{r.accepted.map((b: any) => <div key={b.id}>{subName(b)}: {str(b, rf.ready) || 'no contract status'}</div>)}
</div>
)}
</div>
</div>
);
})}
<footer className="lx-foot">
<b>CORNERSTAKE HQ</b>
<span>{BRAND.name ? `Prepared for ${BRAND.name} · ` : ''}Internal · Procurement</span>
<span>{today}</span>
</footer>
</div>
<div className="lx-bar" />
</div>
);
}
function App() {
const base = useBase();
const sTable = base.getTableByIdIfExists(SETTINGS.table);
const sIds = [SETTINGS.set, SETTINGS.builder, SETTINGS.logo, SETTINGS.accent, SETTINGS.market].filter((id) => !!(sTable && sTable.getFieldIfExists(id)));
const sRecs: any[] = (useRecords(sTable as any, {fields: sIds} as any) as any) || [];
const sHas = (id: string) => sIds.indexOf(id) >= 0;
const live = sRecs.find((r) => String(sHas(SETTINGS.set) ? r.getCellValueAsString(SETTINGS.set) : r.name).trim() === 'Live');
const sStr = (id: string) => (live && sHas(id) ? String(live.getCellValueAsString(id) || '').trim() : '');
const sLogos: any[] = live && sHas(SETTINGS.logo) ? ((live.getCellValue(SETTINGS.logo) as any[]) || []) : [];
const sAccent = sStr(SETTINGS.accent);
BRAND = {name: sStr(SETTINGS.builder), logo: sLogos.length ? String(sLogos[0].url || '') : '', accent: /^#[0-9a-fA-F]{6}$/.test(sAccent) ? sAccent : DEFAULT_ACCENT, market: sStr(SETTINGS.market)};
const budgets = base.getTableByIdIfExists(T.budgets) || base.tables[0];
const jobs = base.getTableByIdIfExists(T.jobs);
const bids = base.getTableByIdIfExists(T.bids);
if (!budgets || !jobs || !bids) {
return <div style={{padding: 24, fontFamily: 'Arial, sans-serif'}}>This page needs the Budgets, Job Name and Bid Room tables. Ask your Cornerstake contact to check the element's table settings.</div>;
}
const queue = base.getTableByIdIfExists(T.queue);
const company = BRAND.name;
return <Main budgets={budgets} jobs={jobs} bids={bids} queue={queue} company={company} />;
}
initializeBlock({interface: () => <App />});

