import { useSyncExternalStore as useSyncExternalStoreMB } from 'react';
import React, { useMemo, useState, useEffect } from 'react';
import { initializeBlock, useBase, useRecords, expandRecord } from '@airtable/blocks/interface/ui';

// Sales Package page (Client Work), Cornerstake master. Converted 12/12/26 from Lux Builders' page.
// Pick a job, set the estimated start / build length, edit client-facing line names, notes and
// allowances, check the 6 sales renderings, then press Build Sales Package. The button sets
// Sales Package Status = Requested; an Airtable automation sends the job to the Cornerstake Claude
// task, which builds the PDF and attaches it here; a second automation emails it to
// Settings > Sales Package Email. Builder name, logo and accent come from Settings > Live.

// ── Tables ────────────────────────────────────────────────────────────
const EST_TABLE = 'tblhBvgVQhQ1gLHLi';
const JOB_TABLE = 'tblvUqxhBS6JYmRU1';
const REN_TABLE = 'tblxXsxX6o4lnlZC2';

// Estimates
const E_JOB = 'fldWGhtO8bjUH3X0d';
const E_DESC = 'fldIgxEeW9Q35zhFd';
const E_PRICE = 'fldA9swhxmm0788cR';
const E_QTY = 'fld9RL22KpoS0Kg83';
const E_AMT = 'fldF4XIWGPsBKqk0n';
const E_CAT = 'fld9BWx4dBSGf8G3e';
const E_UNIT = 'fldfS2ClFxuY12gsn';
const E_SORT = 'fldcl2oXXfBcJFgFO';
const E_CNAME = 'fldte1nPY7VViXmis';
const E_CNOTE = 'fld0LssD5m7xSvIvT';
const E_ALLOW = 'fldS05N9ZnI0IY7kT';

// Job Name
const J_NAME = 'fldreXXwWHylHOUEA';
const J_STATUS = 'fldQJB69iG4WhALOC';
const J_CONTRACT = 'fld9CbJqseYlwg3eL';
const J_EST_TOTAL = 'fldEuyqNRWGfM1HFU';
const J_INTERIOR = 'fldW7ZgKW80bz5Aib';
const J_OVERRIDE = 'fldwo9u4rriXr68X1';
const J_EST_START = 'fldYGyXN6QEyz8nYy';
const J_MONTHS = 'fldv5sBUFD8PF6r6g';
const J_START_USED = 'fldLsK79Co5U8p3K1';
const J_PKG = 'fldjX9PsIaGCcI1rv';
const J_PKG_STATUS = 'fldw5WQzg1hW7mqbn';
const J_PKG_NOTES = 'fldD6DiiFykOmufVm';
const J_PKG_REQ = 'fldaqEGCAdhhKJLy2';
const J_PKG_DATE = 'fldOPeHC1TFFlDkQf';
const J_CLIENT = 'fldyPCznTORjjlfCh';
const J_FEEDBACK = 'fldj192CIFG6IcCMf';
const J_FEEDBACK_HIST = 'fldQoXGnSPNWbdjRG';

// Renderings
const R_NAME = 'fldn4h20DPoRWcQc3';
const R_JOB = 'fldKChA0kgaBezrpi';
const R_IMAGE = 'fldLZlXwatP4SzYNA';
const R_SHOT = 'fldLEkgVH4UyiF07C';
const R_SALES = 'fldxgpd8n3BoBxJbw';
const R_VIEW = 'fldQrTRqNRc32TZpO';
const R_ROOMS = 'fldRWB5NppGLLesFM';
let SALES_RENDERINGS_URL = ''; // built from base.id and Settings > Interface Page IDs ("Sales Renderings")
const SALES_RENDERINGS_PAGE = 'pagrpNzvE38KiqXl2'; // plain list page; same ID in every copied base

const SLOTS: { label: string; re: RegExp; view: string; rooms: string[] }[] = [
{ label: 'Front', re: /front/i, view: 'Front', rooms: ['Exterior'] },
{ label: 'Rear', re: /rear|back/i, view: 'Rear', rooms: ['Exterior'] },
{ label: 'Kitchen', re: /kitchen/i, view: 'Kitchen', rooms: ['Kitchen'] },
{ label: 'Great Room', re: /great|living|fireplace|family/i, view: 'Fireplace', rooms: ['Great Room'] },
{ label: 'Primary Bath', re: /primary bath|master bath/i, view: 'Primary Bath', rooms: ['Primary Bath'] },
{ label: 'Primary Bed', re: /primary bed|master bed/i, view: 'Primary Bed', rooms: ['Primary Bed'] },
];

// ── Settings + look ───────────────────────────────────────────────────
const SETTINGS_TABLE = 'tbl0dq2LqgK5LPSG7';
const ST_SET = 'fldWcJeMtQ4B8NYu7';
const ST_BUILDER = 'fldHT0mJv3tp0M1EY';
const ST_LOGO = 'flddlfui9NH3MqJbJ';
const ST_ACCENT = 'fldWaJfwMt7pHxfuL';
const ST_EMAIL = 'fldnCo7S3ovZYvIPT'; // Sales Package Email
const ST_PAGES = 'fldTcmzmfibsXKyXA'; // Interface Page IDs (JSON)
const DEFAULT_ACCENT = '#0E9F8E';
let BRAND_NAME = '';
let BRAND_LOGO = '';
let MAIL_TO = '';
let ORANGE = DEFAULT_ACCENT; // accent; name kept from the Lux source
const INK = '#14171A';
const MUTED = '#5B6168';
const RULE = '#DCDDD8';
const RULE_STRONG = '#B7BAB3';
const PANEL = '#F6F6F3';
const ATTN = '#B45309';
const HEAD_FONT = "'Inter Tight', Inter, 'Segoe UI', system-ui, sans-serif";
const BODY_FONT = "'Inter Tight', Inter, 'Segoe UI', system-ui, sans-serif";
const EYEBROW: React.CSSProperties = { fontSize: 12, fontWeight: 600, letterSpacing: '0.22em', textTransform: 'uppercase', color: MUTED };
const TH: React.CSSProperties = { padding: '8px 10px', fontSize: 11, fontWeight: 700, letterSpacing: '0.16em', textTransform: 'uppercase', color: MUTED, borderBottom: `1.5px solid ${RULE_STRONG}`, textAlign: 'left', whiteSpace: 'nowrap' };
const TD: React.CSSProperties = { padding: '8px 10px', borderBottom: `1px solid ${RULE}`, fontSize: 14, color: INK, verticalAlign: 'top' };
const INPUT: React.CSSProperties = { width: '100%', boxSizing: 'border-box', padding: '6px 8px', border: `1px solid ${RULE_STRONG}`, borderRadius: 6, fontFamily: BODY_FONT, fontSize: 14, color: INK, background: '#fff' };
const BTN: React.CSSProperties = { padding: '11px 20px', borderRadius: 8, fontSize: 13, fontWeight: 700, fontFamily: BODY_FONT, background: INK, color: '#fff', border: `1.5px solid ${INK}`, cursor: 'pointer', letterSpacing: '0.16em', textTransform: 'uppercase', whiteSpace: 'nowrap' };

type Attachment = { id: string; url: string; filename: string; type?: string; thumbnails?: { small?: { url: string }; large?: { url: string } } };

function LuxMark({ size = 64 }: { size?: number }): React.ReactElement {
if (BRAND_LOGO) return <img src={BRAND_LOGO} alt={BRAND_NAME || 'Logo'} style={{ height: size, maxWidth: size * 3, objectFit: 'contain', display: 'block', flexShrink: 0 }} />;
return (
<svg width={size} height={size} viewBox="0 0 40 40" aria-label="Cornerstake HQ" style={{ flexShrink: 0 }}>
<rect x="7" y="7" width="26" height="26" fill="none" stroke="#B7BAB3" strokeWidth="1.5" strokeDasharray="3 3" />
<rect x="3" y="3" width="8" height="8" fill="#14171A" /><rect x="29" y="3" width="8" height="8" fill="#14171A" /><rect x="29" y="29" width="8" height="8" fill="#14171A" />
<rect x="3" y="29" width="8" height="8" fill={DEFAULT_ACCENT} />
</svg>
);
}

function Section({ title, sub, children, actions }: { title: string; sub?: string; children: React.ReactNode; actions?: React.ReactNode }): React.ReactElement {
return (
<div style={{ marginBottom: 32 }}>
<div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap', paddingBottom: 10, borderBottom: `3px solid ${INK}` }}>
<div style={{ display: 'flex', alignItems: 'baseline', gap: 12, flexWrap: 'wrap', minWidth: 0 }}>
<span style={{ width: 10, height: 10, background: ORANGE, display: 'inline-block', alignSelf: 'center' }} />
<h2 style={{ margin: 0, fontFamily: HEAD_FONT, fontWeight: 600, fontSize: 22, color: INK }}>{title}</h2>
{sub && <span style={{ fontSize: 14, color: MUTED }}>{sub}</span>}
</div>
{actions}
</div>
{children}
</div>
);
}

function Kpi({ label, children, tone }: { label: string; children: React.ReactNode; tone?: 'primary' | 'warn' }): React.ReactElement {
return (
<div style={{ background: PANEL, padding: '12px 14px 14px', flex: '1 1 170px', minWidth: 0, borderTop: `3px solid ${tone === 'primary' ? ORANGE : tone === 'warn' ? ATTN : INK}` }}>
<div style={{ ...EYEBROW, fontSize: 11, marginBottom: 8 }}>{label}</div>
<div style={{ fontFamily: HEAD_FONT, fontWeight: 500, fontSize: 19, color: INK, lineHeight: 1.2 }}>{children}</div>
</div>
);
}

function money(v: unknown): string {
const n = typeof v === 'number' ? v : parseFloat(String(v ?? '0'));
if (!isFinite(n)) return '$0';
return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(n);
}
function num(v: unknown): number {
const n = typeof v === 'number' ? v : parseFloat(String(v ?? '').replace(/[$,]/g, ''));
return isFinite(n) ? n : 0;
}
function fmtDate(s: string | null | undefined): string {
if (!s) return '—';
const d = new Date(s.slice(0, 10) + 'T00:00:00');
return isNaN(d.getTime()) ? s : d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}
function fmtDateTime(s: string | null | undefined): string {
if (!s) return '—';
const d = new Date(s);
return isNaN(d.getTime()) ? s : d.toLocaleString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' });
}
function addMonths(s: string | null | undefined, m: number): string {
if (!s || !m) return '—';
const d = new Date((s.length <= 10 ? s : s.slice(0, 10)) + 'T00:00:00');
if (isNaN(d.getTime())) return '—';
d.setMonth(d.getMonth() + m);
return d.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
}
function selName(v: unknown): string {
return v && typeof v === 'object' && 'name' in (v as object) ? String((v as { name: string }).name) : '';
}
function linksTo(v: unknown, id: string): boolean {
return Array.isArray(v) && v.some((l: { id: string }) => l && l.id === id);
}

// Text/number input that saves on blur (and on Enter for single-line).
function SaveInput({ value, onSave, multiline, type = 'text', placeholder, disabled }: { value: string; onSave: (v: string) => void; multiline?: boolean; type?: string; placeholder?: string; disabled?: boolean }): React.ReactElement {
const [v, setV] = useState(value);
useEffect(() => { setV(value); }, [value]);
const commit = () => { if (v !== value) onSave(v); };
if (multiline) {
return <textarea value={v} disabled={disabled} placeholder={placeholder} rows={2} onChange={e => setV(e.target.value)} onBlur={commit} style={{ ...INPUT, resize: 'vertical', minHeight: 38 }} />;
}
return <input type={type} value={v} disabled={disabled} placeholder={placeholder} onChange={e => setV(e.target.value)} onBlur={commit} onKeyDown={e => { if (e.key === 'Enter') (e.target as HTMLInputElement).blur(); }} style={INPUT} />;
}

function SalesPackage(): React.ReactElement {
const isMobile = useIsMobile();
const base = useBase();
const sTable = base.getTableByIdIfExists(SETTINGS_TABLE);
const sIds = [ST_SET, ST_BUILDER, ST_LOGO, ST_ACCENT, ST_EMAIL, ST_PAGES].filter(id => !!(sTable && sTable.getFieldIfExists(id)));
const sRecs: any[] = (useRecords(sTable as any, { fields: sIds } as any) as any) || [];
const sHas = (id: string) => sIds.indexOf(id) >= 0;
const sLive = sRecs.find(r => String(sHas(ST_SET) ? r.getCellValueAsString(ST_SET) : r.name).trim() === 'Live');
const sStr = (id: string) => (sLive && sHas(id) ? String(sLive.getCellValueAsString(id) || '').trim() : '');
const sLogos: any[] = sLive && sHas(ST_LOGO) ? ((sLive.getCellValue(ST_LOGO) as any[]) || []) : [];
BRAND_NAME = sStr(ST_BUILDER);
BRAND_LOGO = sLogos.length ? String(sLogos[0].url || '') : '';
MAIL_TO = sStr(ST_EMAIL);
ORANGE = /^#[0-9a-fA-F]{6}$/.test(sStr(ST_ACCENT)) ? sStr(ST_ACCENT) : DEFAULT_ACCENT;
let sPages: { [k: string]: string } = {};
try { sPages = JSON.parse(sStr(ST_PAGES) || '{}') || {}; } catch { sPages = {}; }
SALES_RENDERINGS_URL = `https://airtable.com/${base.id}/${/^pag[A-Za-z0-9]{14}$/.test(sPages['Sales Renderings'] || '') ? sPages['Sales Renderings'] : SALES_RENDERINGS_PAGE}`;
const mailNote = MAIL_TO ? `emailed to ${MAIL_TO}` : 'emailed once Settings > Sales Package Email is filled in';
const estTable = base.getTableByIdIfExists(EST_TABLE)!;
const jobTable = base.getTableByIdIfExists(JOB_TABLE);
const renTable = base.getTableByIdIfExists(REN_TABLE);

const estRecs = useRecords(estTable, { fields: [E_JOB, E_DESC, E_PRICE, E_QTY, E_AMT, E_CAT, E_UNIT, E_SORT, E_CNAME, E_CNOTE, E_ALLOW] });
const jobRecs = useRecords(jobTable ?? estTable, { fields: jobTable ? [J_NAME, J_STATUS, J_CONTRACT, J_EST_TOTAL, J_INTERIOR, J_OVERRIDE, J_EST_START, J_MONTHS, J_START_USED, J_PKG, J_PKG_STATUS, J_PKG_NOTES, J_PKG_REQ, J_PKG_DATE, J_CLIENT, J_FEEDBACK, J_FEEDBACK_HIST] : [] });
const renRecs = useRecords(renTable ?? estTable, { fields: renTable ? [R_NAME, R_JOB, R_IMAGE, R_SHOT, R_SALES, R_VIEW, R_ROOMS] : [] });
const jobs = jobTable ? jobRecs : [];
const rens = renTable ? renRecs : [];

const [jobId, setJobId] = useState<string>('');
const [msg, setMsg] = useState<string>('');
const [adding, setAdding] = useState<boolean>(false);
const [fb, setFb] = useState<string>('');
const [showHist, setShowHist] = useState<boolean>(false);
useEffect(() => { setFb(''); setShowHist(false); }, [jobId]);

const jobOptions = useMemo(() => {
const withEst = new Set<string>();
for (const r of estRecs) for (const l of (r.getCellValue(E_JOB) as { id: string }[] | null) ?? []) withEst.add(l.id);
const list = jobs.filter(j => withEst.has(j.id) && j.getCellValueAsString(J_NAME) && j.getCellValueAsString(J_NAME) !== 'Template');
const est = list.filter(j => selName(j.getCellValue(J_STATUS)) === 'Estimating');
const other = list.filter(j => selName(j.getCellValue(J_STATUS)) !== 'Estimating' && !['Complete', 'Lost'].includes(selName(j.getCellValue(J_STATUS))));
const byName = (a: typeof list[number], b: typeof list[number]) => a.getCellValueAsString(J_NAME).localeCompare(b.getCellValueAsString(J_NAME));
return { est: est.sort(byName), other: other.sort(byName) };
}, [jobs, estRecs]);

const job = jobs.find(j => j.id === jobId) ?? null;
const lines = useMemo(() => {
if (!jobId) return [];
return estRecs.filter(r => linksTo(r.getCellValue(E_JOB), jobId) && num(r.getCellValue(E_AMT)) !== 0)
.sort((a, b) => {
const ca = selName(a.getCellValue(E_CAT)), cb = selName(b.getCellValue(E_CAT));
const na = parseInt(ca, 10), nb = parseInt(cb, 10);
if (ca !== cb) return (isNaN(na) ? 99 : na) - (isNaN(nb) ? 99 : nb) || ca.localeCompare(cb);
return num(a.getCellValue(E_SORT)) - num(b.getCellValue(E_SORT)) || num(b.getCellValue(E_AMT)) - num(a.getCellValue(E_AMT));
});
}, [estRecs, jobId]);

const groups = useMemo(() => {
const out: { cat: string; rows: typeof lines }[] = [];
for (const r of lines) {
const cat = selName(r.getCellValue(E_CAT)) || 'Other';
if (!out.length || out[out.length - 1].cat !== cat) out.push({ cat, rows: [] });
out[out.length - 1].rows.push(r);
}
return out;
}, [lines]);

const total = lines.reduce((s, r) => s + num(r.getCellValue(E_AMT)), 0);
const allowTotal = lines.filter(r => r.getCellValue(E_ALLOW)).reduce((s, r) => s + num(r.getCellValue(E_AMT)), 0);
const missingNotes = lines.filter(r => !r.getCellValueAsString(E_CNOTE).trim()).length;

const allJobRens = useMemo(() => rens.filter(r => linksTo(r.getCellValue(R_JOB), jobId)), [rens, jobId]);
const jobRens = useMemo(() => allJobRens.filter(r => r.getCellValue(R_SALES)), [allJobRens]);
const slotRows = SLOTS.map(s => ({ ...s, rec: jobRens.find(r => s.re.test(r.getCellValueAsString(R_NAME))) ?? null }));

const status = job ? selName(job.getCellValue(J_PKG_STATUS)) : '';
const busy = status === 'Requested' || status === 'Building';
const pkg = (job?.getCellValue(J_PKG) as Attachment[] | null) ?? [];
const startUsed = job ? (job.getCellValue(J_START_USED) as string | null) : null;
const months = job ? num(job.getCellValue(J_MONTHS)) : 0;
const canEditJob = !!(jobTable && job && jobTable.hasPermissionToUpdateRecords([{ id: job.id }]));
const canEditEst = estTable.hasPermissionToUpdateRecords();

const saveJob = async (fields: Record<string, unknown>) => {
if (!jobTable || !job) return;
try { await jobTable.updateRecordAsync(job.id, fields); } catch (e) { setMsg('Could not save: ' + (e as Error).message); }
};
const saveLine = async (id: string, fields: Record<string, unknown>) => {
try { await estTable.updateRecordAsync(id, fields); } catch (e) { setMsg('Could not save: ' + (e as Error).message); }
};
const build = async () => {
if (!canEditJob || busy) return;
setMsg('');
await saveJob({ [J_PKG_STATUS]: { name: 'Requested' }, [J_PKG_REQ]: new Date().toISOString() });
setMsg('Requested. Claude starts within a minute or two; the PDF lands here and is ' + mailNote + '.');
};

const pendingFb = job ? job.getCellValueAsString(J_FEEDBACK).trim() : '';
const fbHist = job ? job.getCellValueAsString(J_FEEDBACK_HIST).trim() : '';
const sendFeedback = async () => {
const text = fb.trim();
if (!canEditJob || busy || !text || !job) return;
const stamp = new Date().toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
const combined = (pendingFb ? pendingFb + '\n\n' : '') + `[${stamp}] ${text}`;
await saveJob({ [J_FEEDBACK]: combined, [J_PKG_STATUS]: { name: 'Requested' }, [J_PKG_REQ]: new Date().toISOString() });
setFb('');
setMsg('Feedback sent. Claude applies it and rebuilds the package in a few minutes; the new PDF lands here and is ' + mailNote + '.');
};

const missingSlots = slotRows.filter(s => !s.rec);
const canAddViews = !!(renTable && renTable.hasPermissionToCreateRecords() && renTable.hasPermissionToUpdateRecords());
const addViews = async () => {
if (!renTable || !job || adding) return;
setAdding(true);
setMsg('');
try {
const ticks: { id: string; fields: Record<string, unknown> }[] = [];
const creates: { fields: Record<string, unknown> }[] = [];
for (const s of missingSlots) {
const existing = allJobRens.find(r => s.re.test(r.getCellValueAsString(R_NAME)));
if (existing) ticks.push({ id: existing.id, fields: { [R_SALES]: true } });
else creates.push({ fields: { [R_NAME]: s.label, [R_JOB]: [{ id: job.id }], [R_VIEW]: { name: s.view }, [R_ROOMS]: s.rooms.map(n => ({ name: n })), [R_SALES]: true } });
}
if (ticks.length) await renTable.updateRecordsAsync(ticks);
if (creates.length) await renTable.createRecordsAsync(creates);
setMsg(`Sales views ready: ${creates.length} added${ticks.length ? `, ${ticks.length} existing rendering${ticks.length > 1 ? 's' : ''} marked as sales views` : ''}. Press Drop screenshots to add the Enviz screenshots or photos.`);
} catch (e) {
setMsg('Could not add the sales views: ' + (e as Error).message);
}
setAdding(false);
};

const statusColor = status === 'Ready' ? INK : status === 'Failed' ? ATTN : ORANGE;
const pad = isMobile ? '14px 12px' : '28px 36px';

return (
<div style={{ fontFamily: BODY_FONT, color: INK, background: '#fff', minHeight: '100%' }}>
<div style={{ padding: isMobile ? '16px 12px 0' : '30px 36px 0' }}>
<div style={{ display: 'flex', alignItems: 'center', gap: isMobile ? 12 : 24, flexWrap: 'wrap', paddingBottom: 18 }}>
<LuxMark size={isMobile ? 50 : 66} />
<div style={{ flex: '1 1 260px', minWidth: 0 }}>
<div style={{ ...EYEBROW, marginBottom: 4 }}>Sales Package{BRAND_NAME ? ` · ${BRAND_NAME}` : ''}</div>
<div style={{ fontFamily: HEAD_FONT, fontWeight: 600, fontSize: isMobile ? 26 : 36, lineHeight: 1.1, overflowWrap: 'anywhere' }}>{job ? job.getCellValueAsString(J_NAME) : 'Select a job'}</div>
{job && <div style={{ color: MUTED, fontSize: 14, marginTop: 4 }}>{[job.getCellValueAsString(J_CLIENT), selName(job.getCellValue(J_CONTRACT)), selName(job.getCellValue(J_STATUS))].filter(Boolean).join(' · ')}</div>}
</div>
{job && (
<div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
{status && <span style={{ padding: '4px 14px', borderRadius: 999, fontSize: 13, fontWeight: 700, border: `1.5px solid ${statusColor}`, color: statusColor }}>{status}</span>}
<button type="button" onClick={build} disabled={!canEditJob || busy || lines.length === 0} style={{ ...BTN, background: busy ? PANEL : ORANGE, borderColor: busy ? RULE_STRONG : ORANGE, color: busy ? MUTED : INK, cursor: busy ? 'not-allowed' : 'pointer' }}>
{busy ? 'Building…' : pkg.length ? 'Rebuild Sales Package' : 'Build Sales Package'}
</button>
</div>
)}
</div>
<div style={{ height: 4, background: INK }} />
</div>

<div style={{ padding: isMobile ? '12px' : '16px 36px', background: PANEL, borderBottom: `1px solid ${RULE}` }}>
<label style={{ ...EYEBROW, display: 'block', marginBottom: 6 }}>Job</label>
<select value={jobId} onChange={e => { setJobId(e.target.value); setMsg(''); }} style={{ ...INPUT, maxWidth: 440, fontSize: 16, padding: '9px 12px', borderColor: INK }}>
<option value="">Choose a job…</option>
{jobOptions.est.length > 0 && <optgroup label="Estimating">{jobOptions.est.map(j => <option key={j.id} value={j.id}>{j.getCellValueAsString(J_NAME)}</option>)}</optgroup>}
{jobOptions.other.length > 0 && <optgroup label="Other jobs">{jobOptions.other.map(j => <option key={j.id} value={j.id}>{j.getCellValueAsString(J_NAME)}</option>)}</optgroup>}
</select>
</div>

{msg && <div style={{ margin: isMobile ? '12px 12px 0' : '16px 36px 0', padding: '10px 14px', background: '#E9EAE6', borderLeft: `5px solid ${ORANGE}`, fontSize: 14 }}>{msg}</div>}

{!job ? (
<div style={{ padding: pad }}>
<div style={{ fontFamily: HEAD_FONT, fontWeight: 600, fontSize: 24 }}>Pick a job to build its sales package</div>
<div style={{ color: MUTED, marginTop: 6, fontSize: 15 }}>Set the start and build length, check the six sales renderings and the client notes on each line, then press Build Sales Package. Claude builds the PDF, attaches it here and saves it to Dropbox; it is then {mailNote}.</div>
</div>
) : (
<div style={{ padding: pad }}>
<Section title="Package" sub={job.getCellValue(J_PKG_DATE) ? `Last built ${fmtDateTime(job.getCellValue(J_PKG_DATE) as string)}` : 'Not built yet'}>
<div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginTop: 14 }}>
<Kpi label="Proposal total" tone="primary">{money(total)}</Kpi>
<Kpi label="Allowances">{money(allowTotal)}</Kpi>
<Kpi label="Construction start">{fmtDate(startUsed)}</Kpi>
<Kpi label="Build length">{months ? `${months} months` : '—'}</Kpi>
<Kpi label="Est. move-in">{addMonths(startUsed, months)}</Kpi>
</div>
<div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : 'repeat(3, minmax(0, 1fr))', gap: 14, marginTop: 16 }}>
<div>
<label style={{ ...EYEBROW, display: 'block', marginBottom: 6 }}>Est. construction start</label>
<SaveInput type="date" value={(job.getCellValue(J_EST_START) as string | null) ?? ''} disabled={!canEditJob} onSave={v => saveJob({ [J_EST_START]: v || null })} />
<div style={{ fontSize: 12, color: MUTED, marginTop: 4 }}>Blank uses the schedule start, else the target start.</div>
</div>
<div>
<label style={{ ...EYEBROW, display: 'block', marginBottom: 6 }}>Build months override</label>
<SaveInput type="number" value={job.getCellValue(J_OVERRIDE) != null ? String(job.getCellValue(J_OVERRIDE)) : ''} disabled={!canEditJob} placeholder="Rule-based" onSave={v => saveJob({ [J_OVERRIDE]: v === '' ? null : Number(v) })} />
<div style={{ fontSize: 12, color: MUTED, marginTop: 4 }}>Rule: over $1M = 13, interior remodel only = 10, otherwise 6.</div>
</div>
<div>
<label style={{ ...EYEBROW, display: 'block', marginBottom: 6 }}>Interior remodel only</label>
<label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 15, paddingTop: 6 }}>
<input type="checkbox" checked={!!job.getCellValue(J_INTERIOR)} disabled={!canEditJob} onChange={e => saveJob({ [J_INTERIOR]: e.target.checked })} style={{ width: 18, height: 18, accentColor: ORANGE }} />
No addition or exterior work
</label>
</div>
</div>
<div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', alignItems: 'center', marginTop: 18 }}>
{pkg.length ? pkg.map(a => (
<a key={a.id} href={a.url} target="_blank" rel="noopener noreferrer" style={{ display: 'inline-flex', alignItems: 'center', gap: 10, padding: '10px 14px', border: `1.5px solid ${INK}`, textDecoration: 'none', color: INK, fontWeight: 600 }}>
<span style={{ background: ORANGE, color: INK, fontSize: 11, fontWeight: 700, padding: '3px 6px', letterSpacing: '0.1em' }}>PDF</span>{a.filename}
</a>
)) : <span style={{ color: MUTED }}>No package yet.</span>}
{jobTable?.hasPermissionToExpandRecords() && <button type="button" onClick={() => expandRecord(job)} style={{ ...BTN, background: '#fff', color: INK, padding: '8px 14px' }}>Open job</button>}
</div>
{job.getCellValueAsString(J_PKG_NOTES) && (
<div style={{ marginTop: 16, background: PANEL, borderLeft: `5px solid ${INK}`, padding: '12px 16px', fontSize: 14, whiteSpace: 'pre-wrap', maxHeight: 220, overflowY: 'auto' }}>{job.getCellValueAsString(J_PKG_NOTES)}</div>
)}
</Section>

<Section title="Claude feedback" sub={pkg.length ? 'Tell Claude what to change in this package' : 'Notes for the first build'}>
<div style={{ marginTop: 12 }}>
<textarea value={fb} onChange={e => setFb(e.target.value)} disabled={!canEditJob || busy} rows={4} placeholder={'e.g. "Shorten the overview to one paragraph", "Call the kitchen allowance Kitchen selections", "Start date is April 1", "Leave out the rear rendering", "Don\'t show unit prices"'} style={{ ...INPUT, resize: 'vertical', minHeight: 90, fontSize: 15, padding: '10px 12px' }} />
<div style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap', marginTop: 10 }}>
<button type="button" onClick={sendFeedback} disabled={!canEditJob || busy || !fb.trim()} style={{ ...BTN, background: busy || !fb.trim() ? PANEL : ORANGE, borderColor: busy || !fb.trim() ? RULE_STRONG : ORANGE, color: busy || !fb.trim() ? MUTED : INK, cursor: busy || !fb.trim() ? 'not-allowed' : 'pointer' }}>{busy ? 'Building…' : 'Send to Claude & rebuild'}</button>
<span style={{ fontSize: 12, color: MUTED }}>Claude follows every note on every rebuild, so changes stick. Estimate amounts only change in the estimate itself.</span>
</div>
{pendingFb && <div style={{ marginTop: 12, background: '#E9EAE6', borderLeft: `5px solid ${ORANGE}`, padding: '10px 14px', fontSize: 14, whiteSpace: 'pre-wrap' }}><div style={{ ...EYEBROW, fontSize: 11, marginBottom: 4 }}>Waiting for the next build</div>{pendingFb}</div>}
{fbHist && (
<div style={{ marginTop: 12 }}>
<button type="button" onClick={() => setShowHist(!showHist)} style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer', ...EYEBROW, fontSize: 11, color: INK }}>{showHist ? '▾' : '▸'} Feedback already applied</button>
{showHist && <div style={{ marginTop: 6, background: PANEL, borderLeft: `5px solid ${INK}`, padding: '10px 14px', fontSize: 14, whiteSpace: 'pre-wrap', maxHeight: 220, overflowY: 'auto' }}>{fbHist}</div>}
</div>
)}
</div>
</Section>

<Section title="Sales renderings" actions={<div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>{missingSlots.length > 0 && canAddViews && <button type="button" onClick={addViews} disabled={adding} style={{ ...BTN, background: ORANGE, borderColor: ORANGE, color: INK, padding: '9px 16px', cursor: adding ? 'wait' : 'pointer' }}>{adding ? 'Adding…' : `Add ${missingSlots.length === 6 ? 'the 6' : missingSlots.length} sales view${missingSlots.length > 1 ? 's' : ''}`}</button>}<a href={SALES_RENDERINGS_URL} target="_blank" rel="noopener noreferrer" style={{ ...BTN, background: INK, color: '#fff', padding: '9px 16px', textDecoration: 'none' }}>Drop screenshots</a></div>} sub={`${slotRows.filter(s => s.rec && ((s.rec.getCellValue(R_IMAGE) as Attachment[] | null) ?? []).length).length} of 6 rendered`}>
<div style={{ display: 'grid', gridTemplateColumns: isMobile ? 'repeat(2, minmax(0, 1fr))' : 'repeat(6, minmax(0, 1fr))', gap: 12, marginTop: 14 }}>
{slotRows.map(s => {
const imgs = (s.rec?.getCellValue(R_IMAGE) as Attachment[] | null) ?? [];
const shots = (s.rec?.getCellValue(R_SHOT) as Attachment[] | null) ?? [];
const thumb = imgs[0]?.thumbnails?.large?.url || imgs[0]?.thumbnails?.small?.url;
const state = !s.rec ? 'Not added yet' : imgs.length ? `${imgs.length} render${imgs.length > 1 ? 's' : ''}` : shots.length ? 'Ready to render' : 'Needs a screenshot';
const warn = !!s.rec && !imgs.length && !shots.length;
return (
<div key={s.label} onClick={() => { if (s.rec && renTable?.hasPermissionToExpandRecords()) expandRecord(s.rec); else window.open(SALES_RENDERINGS_URL, '_blank', 'noopener'); }} style={{ cursor: 'pointer', border: `1px solid ${RULE}`, background: '#fff' }}>
{thumb ? <img src={thumb} alt={s.label} style={{ width: '100%', height: 96, objectFit: 'cover', display: 'block' }} /> : <div style={{ height: 96, background: PANEL, display: 'flex', alignItems: 'center', justifyContent: 'center', color: MUTED, fontSize: 12 }}>No image</div>}
<div style={{ padding: '8px 10px' }}>
<div style={{ fontWeight: 700, fontSize: 14 }}>{s.label}</div>
<div style={{ fontSize: 12, color: warn ? ATTN : MUTED }}>{state}</div>
</div>
</div>
);
})}
</div>
<div style={{ fontSize: 13, color: MUTED, marginTop: 10 }}>Press Add sales views to set up the six views for this job, then Drop screenshots (or click a view) to open Sales Renderings, pick this job, and drag an Enviz screenshot or a photo of the room into Source Screenshot (Enviz). Views with a screenshot are rendered with AI when you build; views with neither a screenshot nor a render are left out of the package.</div>
</Section>

<Section title="Estimate lines" sub={`${lines.length} lines${missingNotes ? ` · ${missingNotes} without a client note` : ''}`}>
<div style={{ overflowX: 'auto', marginTop: 8 }}>
<table data-mobile-cards style={{ width: '100%', borderCollapse: 'collapse', minWidth: isMobile ? 0 : 900 }}>
<thead>
<tr>
<th style={{ ...TH, width: '22%' }}>Client line name</th>
<th style={{ ...TH, textAlign: 'right' }}>Qty</th>
<th style={TH}>Unit</th>
<th style={{ ...TH, textAlign: 'right' }}>Unit price</th>
<th style={{ ...TH, textAlign: 'right' }}>Amount</th>
<th style={{ ...TH, textAlign: 'center' }}>Allowance</th>
<th style={{ ...TH, width: '34%' }}>Client note</th>
</tr>
</thead>
<tbody>
{groups.map(g => (
<React.Fragment key={g.cat}>
<tr>
<td colSpan={7} style={{ padding: '16px 10px 6px', borderBottom: `1.5px solid ${INK}`, fontFamily: HEAD_FONT, fontWeight: 600, fontSize: 16 }}>
{g.cat.replace(/^\d+-/, '')}
<span style={{ float: 'right', fontFamily: BODY_FONT, fontWeight: 700, fontSize: 14 }}>{money(g.rows.reduce((s, r) => s + num(r.getCellValue(E_AMT)), 0))}</span>
</td>
</tr>
{g.rows.map(r => (
<tr key={r.id}>
<td style={TD}>
<SaveInput value={r.getCellValueAsString(E_CNAME)} placeholder={r.getCellValueAsString(E_DESC)} disabled={!canEditEst} onSave={v => saveLine(r.id, { [E_CNAME]: v })} />
<div style={{ fontSize: 11, color: MUTED, marginTop: 3 }}>{r.getCellValueAsString(E_DESC)}</div>
</td>
<td style={{ ...TD, textAlign: 'right', fontVariantNumeric: 'tabular-nums' }}>{num(r.getCellValue(E_QTY)).toLocaleString('en-US', { maximumFractionDigits: 1 })}</td>
<td style={TD}>{r.getCellValueAsString(E_UNIT).trim() || '—'}</td>
<td style={{ ...TD, textAlign: 'right', fontVariantNumeric: 'tabular-nums' }}>{money(r.getCellValue(E_PRICE))}</td>
<td style={{ ...TD, textAlign: 'right', fontWeight: 600, fontVariantNumeric: 'tabular-nums' }}>{money(r.getCellValue(E_AMT))}</td>
<td style={{ ...TD, textAlign: 'center' }}>
<input type="checkbox" checked={!!r.getCellValue(E_ALLOW)} disabled={!canEditEst} onChange={e => saveLine(r.id, { [E_ALLOW]: e.target.checked })} style={{ width: 18, height: 18, accentColor: ORANGE }} aria-label="Allowance" />
</td>
<td style={TD}>
<SaveInput multiline value={r.getCellValueAsString(E_CNOTE)} placeholder="Claude writes one on build" disabled={!canEditEst} onSave={v => saveLine(r.id, { [E_CNOTE]: v })} />
</td>
</tr>
))}
</React.Fragment>
))}
</tbody>
<tfoot>
<tr>
<td colSpan={4} style={{ padding: '14px 10px', borderTop: `3px solid ${INK}`, fontWeight: 700, fontSize: 12, letterSpacing: '0.2em', textTransform: 'uppercase' }}>Total proposal</td>
<td style={{ padding: '14px 10px', borderTop: `3px solid ${INK}`, textAlign: 'right', fontWeight: 700, fontSize: 17 }}>{money(total)}</td>
<td colSpan={2} style={{ borderTop: `3px solid ${INK}` }} />
</tr>
</tfoot>
</table>
</div>
</Section>
</div>
)}

<div style={{ padding: isMobile ? '14px 12px' : '18px 36px', display: 'flex', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap' }}>
<div style={{ fontWeight: 700, fontSize: 13, letterSpacing: '0.26em', textTransform: 'uppercase' }}>Cornerstake HQ</div>
<div style={{ fontSize: 13, color: MUTED }}>Client-facing names and notes print in the sales package; internal Notes never do.{BRAND_NAME ? ` Prepared for ${BRAND_NAME}.` : ''}</div>
</div>
<div style={{ height: 12, background: ORANGE }} />
</div>
);
}

const MOBILE_BASE_CSS = `@media (max-width: 700px){
input,select,textarea{font-size:16px !important;}
table[data-mobile-cards],table[data-mobile-cards] tbody,table[data-mobile-cards] tr,table[data-mobile-cards] td{display:block !important;width:100% !important;min-width:0 !important;box-sizing:border-box !important;}
table[data-mobile-cards] thead{display:none !important;}
table[data-mobile-cards] tfoot{display:block !important;}
table[data-mobile-cards] tfoot tr{display:flex !important;justify-content:space-between;}
table[data-mobile-cards] tfoot td{width:auto !important;border:0 !important;}
table[data-mobile-cards] tr{border:1px solid rgba(128,128,128,0.35) !important;border-radius:8px;margin:0 0 10px !important;padding:4px 12px !important;}
table[data-mobile-cards] tr:has(> td[colspan]){border:0 !important;padding:0 !important;}
table[data-mobile-cards] td{display:flex !important;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:4px 12px;border:0 !important;border-bottom:1px solid rgba(128,128,128,0.18) !important;padding:8px 0 !important;}
table[data-mobile-cards] td[data-label]::before{content:attr(data-label);flex:0 0 100%;text-align:left;font-size:11px;font-weight:600;letter-spacing:0.04em;text-transform:uppercase;opacity:0.65;}
table[data-mobile-cards] td[colspan]{display:block !important;border-bottom:1px solid rgba(128,128,128,0.5) !important;}
}`;

function labelMobileTables(): void {
document.querySelectorAll('table[data-mobile-cards]').forEach(table => {
const labels: string[] = [];
table.querySelectorAll('thead th').forEach(th => labels.push((th.textContent ?? '').trim()));
table.querySelectorAll('tbody tr').forEach(tr => {
const cells = Array.from(tr.children) as HTMLTableCellElement[];
if (cells.length === 1) return;
cells.forEach((td, i) => { if (labels[i] && td.getAttribute('data-label') !== labels[i]) td.setAttribute('data-label', labels[i]); });
});
});
}

let mobileNow = typeof window !== 'undefined' && window.innerWidth <= 700;
const mobileSubscribers = new Set<() => void>();
let mobileReady = false;
let mobileFrame = 0;
function scheduleMobileLabels(): void { if (!mobileNow) return; cancelAnimationFrame(mobileFrame); mobileFrame = requestAnimationFrame(labelMobileTables); }
function initMobileSupport(): void {
if (mobileReady || typeof document === 'undefined') return;
mobileReady = true;
const st = document.createElement('style');
st.textContent = MOBILE_BASE_CSS + "\n@import url('https://fonts.googleapis.com/css2?family=Inter+Tight:wght@400;500;600;700&display=swap');";
document.head.appendChild(st);
const fonts = document.createElement('link');
fonts.rel = 'stylesheet';
fonts.href = 'https://fonts.googleapis.com/css2?family=Inter+Tight:wght@400;500;600;700&display=swap';
document.head.appendChild(fonts);
window.addEventListener('resize', () => {
const next = window.innerWidth <= 700;
if (next !== mobileNow) { mobileNow = next; mobileSubscribers.forEach(fn => fn()); }
scheduleMobileLabels();
});
new MutationObserver(scheduleMobileLabels).observe(document.body, { childList: true, subtree: true });
scheduleMobileLabels();
}
function useIsMobile(): boolean {
return useSyncExternalStoreMB(cb => { initMobileSupport(); mobileSubscribers.add(cb); return () => { mobileSubscribers.delete(cb); }; }, () => mobileNow, () => false);
}

initializeBlock({ interface: () => <SalesPackage /> });

