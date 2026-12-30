import { useSyncExternalStore as useSyncExternalStoreMB } from 'react';
import React, { useState, useMemo, useEffect } from 'react';
import {
initializeBlock,
useBase,
useRecords,
expandRecord,
} from '@airtable/blocks/interface/ui';
type Table = ReturnType<typeof useBase>['tables'][number];
type AtRecord = NonNullable<ReturnType<typeof useRecords>>[number];

const TABLE_ID = 'tblvUqxhBS6JYmRU1';
const SCHED_TABLE_ID = 'tblgujMDrwW0l1cKo';
const F_S_JOB = 'fldTEf5l02lMT2R0b';
const BUDGET_TABLE_ID = 'tbllh928KBntp8uFZ';
const F_B_PRIMARY = 'fld9Zdk3FQTxrM227';
const F_B_JOB = 'fld0mVf12vQmQqKUU';
const F_B_DESC = 'fldMWbqrQtnveW4zU';
const F_B_ESTCOMPLETE = 'fld4tDQn6FoWhqZDA';
const F_J_START = 'fldiExiRE3oa1QoCc';
const F_J_PROJ_CO = 'fldnu8uGUtFFWnZ38';
const F_J_ACTUAL_CO = 'fldLzhR0yFxygnd3x';
const F_B_BIDVAR = 'fld9jeX1CcRMiBOxq';
const F_B_STATUS = 'fld16PZ16p0CKHDKT';
const F_B_PHASE = 'fldQX21J8BGqZZljo';
const F_B_CONTRACTED = 'fldeFeKny6e4fWS8Z';
const FS_TABLE_ID = 'tblo23G67GbSnBfW5'; // Finish Schedule
const F_FS_JOB = 'fldD3NDZibeVlHr7g';
const F_FS_STATUS = 'fldLqG6zzOK4Ah3pR';
const F_FS_NEEDS = 'fldV3wk411vCPyVOc';
const FS_ORDER: { name: string; color: string }[] = [
{ name: 'Not Started', color: '#DCDDD8' },
{ name: 'Options Sent', color: '#F3D77A' },
{ name: 'Selected', color: '#8FB8E8' },
{ name: 'Owner Approved', color: '#7CC38F' },
{ name: 'Ordered', color: '#4FA7A0' },
{ name: 'Delivered', color: '#2E7D4F' },
];
// Links to other pages: page IDs come from Settings > Interface Page IDs (a link with no page listed is hidden)
const NAV_DEFS: { label: string; title: string }[] = [
{ label: 'Budgets', title: 'Internal Job Update' },
{ label: 'Bid variance', title: 'Bid Variance & Close-Out' },
{ label: 'Change orders', title: 'Change Orders - All' },
{ label: 'Finish selections', title: 'Finish Selections' },
{ label: 'Spec sheets', title: 'Review & Spec Sheets' },
{ label: 'Project schedule', title: 'Project Schedules' },
];
let NAV_LINKS: { label: string; title: string; url: string }[] = [];

// Settings table: the row named Live holds the builder's name and look
const SETTINGS_TABLE_ID = 'tbl0dq2LqgK5LPSG7';
const S_SET = 'fldWcJeMtQ4B8NYu7';
const S_BUILDER = 'fldHT0mJv3tp0M1EY';
const S_LOGO = 'flddlfui9NH3MqJbJ';
const S_ACCENT = 'fldWaJfwMt7pHxfuL';
const S_PAGES = 'fldTcmzmfibsXKyXA';
const OPEN_JOB_KEY = 'csOpenJobId';
const PHASE_ORDER = ['Precon', 'Phase 1', 'Phase 2', 'Finish Materials', 'Finish Labor'];
const EXCLUDED_BID_PHASE = 'Do Not Send Email';
const F_S_PERSON = 'fld8TQ2banV1aH068'; // Responsible Person (same people as Project Schedules)
const F_NAME = 'fldreXXwWHylHOUEA';
const F_MARKET = 'fldhHrGQKeEEKk0Zv';
const F_STATUS = 'fldQJB69iG4WhALOC';
const F_TYPE = 'fldUIo8rHmkyRcuL6';
const F_BEDS = 'fldmbS0Kj45VumNFE';
const F_BATHS = 'fldq8TuuZakT4Kt8b';
const F_ABOVE_SF = 'fldkp0NrcAa63bWYy';
const F_GROSS_SF = 'flddWQvvAFco8GIwU';
const F_GARAGE_SF = 'fldj0US0CflNNqAi4';
const F_GARAGE = 'fld1F8JxRnAOMCOib';
const F_LOT_SF = 'fldxlXyO8LvSXtWRW';
const F_BASEMENT = 'fldVh0yFVB2r7nw0X';
const F_FIN_BSMT = 'fldtPsH4z4CHUX0KF';
const F_ARCH_URL = 'fldT1jYGYJsKynLX5';
const F_DOCS_URL = 'fldypVvhwMwn4E7UQ';
const F_ARCH_FILES = 'fldevwtQU3dG2QoN9';
const F_RENDERINGS = 'fldnBxw2bzpKL5JXI';
const F_PLAN_SET = 'fldghfRHUmMYebLX2';
const F_TAKEOFF = 'fldzu1MIHEzIf4VRW';
const F_TAKEOFF_STATUS = 'fldfH2dT1Yny3Bk7L';
const F_TAKEOFF_PASS = 'fldjj4Az2VLOks1ys';
// Finish Schedule Status (Job Name, added 12/29/26): field ID differs per base, found by name at load
let F_JOB_FS_STATUS = '';
const F_TAKEOFF_SUBS = 'fld8vbdT1wZ2cpWwE';
const F_SCOPE_BOOK = 'fldIBxiSplNCjdXRL'; // Scope Book (all Exhibit A scopes + supplier quantity sheets)
const F_SPEC_BOOK = 'fldxHNXriwplZ9Hyz'; // Spec Book
const F_RENDER_STATUS = 'fldJO6pZBofjMYzqB'; // Selections Status (rendering status; Approved to Render starts the AI renderings)
const F_SCOPE_BOOK_STATUS = 'fldYkGl2C6EzIXnaY'; // Scope Book Status (calculated from the budget lines' Scope Status)

const EYEBROW_TEXT = 'Renderings & Specs';
let BUILDER_NAME = '';
const PAGE_TITLE = 'House plans & specs · Schedule view';

const DEFAULT_ACCENT = '#0E9F8E';
let ACCENT = DEFAULT_ACCENT;
const INK = '#14171A';
const MUTED = '#5B6168';
const RULE = '#DCDDD8';
const RULE_STRONG = '#B7BAB3';
const PANEL = '#F6F6F3';
const ATTN = '#B45309';
const ATTN_TINT = '#FBF0E4';

const HEAD_FONT = "'Inter Tight', 'Inter', 'Segoe UI', system-ui, sans-serif";
const BODY_FONT = "'Inter Tight', 'Inter', 'Segoe UI', system-ui, sans-serif";

const EYEBROW: React.CSSProperties = {
fontSize: 12, fontWeight: 600, letterSpacing: '0.22em', textTransform: 'uppercase', color: MUTED,
};
const INPUT: React.CSSProperties = {
border: `1.5px solid ${RULE_STRONG}`, background: '#fff', padding: '8px 10px', fontSize: 16,
fontFamily: BODY_FONT, color: INK, borderRadius: 4, boxSizing: 'border-box',
};
const BTN: React.CSSProperties = {
display: 'inline-block', padding: '8px 14px', fontSize: 12, fontWeight: 700, fontFamily: BODY_FONT, letterSpacing: '0.16em',
textTransform: 'uppercase', whiteSpace: 'nowrap', cursor: 'pointer', borderRadius: 4,
background: '#fff', color: INK, border: `1.5px solid ${INK}`, textDecoration: 'none',
};

type Attachment = {
id: string; url: string; filename: string; type?: string;
thumbnails?: { small?: { url: string }; large?: { url: string } };
};

type Visual = { src: string; full: string; label: string };

function isImg(a: Attachment): boolean {
return (a.type ?? '').startsWith('image/');
}
function imgSrc(a: Attachment): string {
if (isImg(a)) return a.thumbnails?.large?.url ?? a.url;
return a.thumbnails?.large?.url ?? a.thumbnails?.small?.url ?? '';
}

type Timeline = { start: number; schedCO: number | null; projCO: number | null };

function dayList(v: unknown): number[] {
const arr = Array.isArray(v) ? v : [v];
const out: number[] = [];
arr.forEach(x => { const n = dayNum(typeof x === 'string' ? x : (x && typeof x === 'object' && 'value' in (x as object) ? (x as { value: unknown }).value : null)); if (n !== null) out.push(n); });
return out;
}

function dayNum(v: unknown): number | null {
if (typeof v !== 'string') return null;
const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(v);
if (!m) return null;
return Math.round(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3])) / 86400000);
}
function dayLabel(n: number): string {
return new Date(n * 86400000).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' });
}
function money(n: number): string {
const abs = Math.abs(Math.round(n)).toLocaleString('en-US');
return n < 0 ? `-$${abs}` : `$${abs}`;
}

type Row = {
id: string;
name: string;
status: string;
type: string;
beds: number | null;
baths: number | null;
aboveSf: number | null;
grossSf: number | null;
garageSf: number | null;
hasGarage: boolean;
lotSf: number | null;
hasBasement: boolean;
finBasement: boolean;
archUrl: string;
docsUrl: string;
archFiles: Attachment[];
renderFiles: Attachment[];
takeoffFiles: Attachment[];
takeoffSubsFiles: Attachment[];
scopeBookFiles: Attachment[];
specBookFiles: Attachment[];
planSet: string;
takeoffStatus: string;
takeoffPass: string;
fsStatus: string;
attention: string[];
renderStatus: string;
scopeBookStatus: string;
selections: { total: number; needs: number; counts: Record<string, number> };
planCover: Visual | null;
renderVisual: Visual | null;
people: string[];
bidVariance: number;
contingency: number;
bidsByPhase: [string, { got: number; total: number }][];
timeline: Timeline | null;
};

type NamedVal = { id?: string; name?: string };
function namesOf(v: unknown): string[] {
if (!Array.isArray(v)) return [];
return (v as NamedVal[]).map(x => (x && x.name ? String(x.name) : '')).filter(Boolean);
}

const FONT_CSS = `@import url('https://fonts.googleapis.com/css2?family=Inter+Tight:wght@400;500;600;700&display=swap');`;
function injectFonts() {
if (document.getElementById('cs-fonts')) return;
const st = document.createElement('style');
st.id = 'cs-fonts';
st.textContent = FONT_CSS;
document.head.appendChild(st);
}

function getCell(r: AtRecord, id: string): unknown {
try { return r.getCellValue(id); } catch { return null; }
}
function flattenAttachments(v: unknown): Attachment[] {
// Lookup fields return one entry per linked record ({ linkedRecordId, value }); plain attachment fields return files directly.
const out: Attachment[] = [];
const walk = (x: unknown): void => {
if (!x) return;
if (Array.isArray(x)) { x.forEach(walk); return; }
if (typeof x === 'object') {
const o = x as Record<string, unknown>;
if (typeof o.url === 'string' && o.url) { out.push(o as unknown as Attachment); return; }
if ('value' in o) walk(o.value);
}
};
walk(v);
return out;
}
function getStr(r: AtRecord, id: string): string {
try { return r.getCellValueAsString(id); } catch { return ''; }
}

function selName(v: unknown): string {
if (v && typeof v === 'object' && 'name' in (v as Record<string, unknown>)) return String((v as { name: string }).name);
return '';
}

function num(v: unknown): number | null {
if (v === null || v === undefined || v === '') return null;
const n = typeof v === 'number' ? v : Number(v);
return Number.isFinite(n) ? n : null;
}

function fmtSf(n: number | null): string {
if (n === null || n === 0) return '—';
return `${n.toLocaleString('en-US', { maximumFractionDigits: 0 })} SF`;
}

function isHttp(u: string): boolean {
return /^https?:/i.test(u);
}
function CsMark({ size = 72 }: { size?: number }): React.ReactElement {
return (
<svg width={size} height={size} viewBox="0 0 40 40" aria-label="Cornerstake HQ" style={{ flexShrink: 0, display: 'block' }}>
<rect x="7" y="7" width="26" height="26" fill="none" stroke={RULE_STRONG} strokeWidth="1.5" strokeDasharray="3 3" />
<rect x="3" y="3" width="8" height="8" fill={INK} />
<rect x="29" y="3" width="8" height="8" fill={INK} />
<rect x="29" y="29" width="8" height="8" fill={INK} />
<rect x="3" y="29" width="8" height="8" fill={DEFAULT_ACCENT} />
</svg>
);
}

function StatusPill({ name, choices, save, disabled }: { name: string; choices: { id: string; name: string }[]; save: SaveFn; disabled: boolean }): React.ReactElement {
// Cornerstake: anyone who can edit the job can change its status, after confirming.
const [pending, setPending] = useState<string | null>(null);
if (disabled) {
if (!name) return <span style={{ color: MUTED }}>{'—'}</span>;
return (
<span style={{
display: 'inline-block', padding: '3px 12px', borderRadius: 999, fontSize: 13, whiteSpace: 'nowrap',
fontFamily: BODY_FONT, color: ATTN, border: `1.5px dashed ${ATTN}`, fontWeight: 600,
}}>{name}</span>
);
}
const confirmSave = () => {
const c = choices.find(x => x.name === pending);
void save(F_STATUS, c ? { id: c.id } : null);
setPending(null);
};
return (
<span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', maxWidth: '100%' }}>
<select value={name} title="Change job status"
onChange={e => setPending(e.target.value)}
style={{
padding: '3px 10px', borderRadius: 999, fontSize: 13, fontFamily: BODY_FONT, color: ATTN,
border: `1.5px dashed ${ATTN}`, fontWeight: 600, background: '#fff', cursor: 'pointer', maxWidth: '100%',
}}>
<option value="">{'—'}</option>
{choices.map(c => <option key={c.id} value={c.name}>{c.name}</option>)}
</select>
{pending !== null && (
<span role="alertdialog" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, flexWrap: 'wrap', padding: '4px 10px', background: PANEL, border: `1.5px solid ${RULE_STRONG}`, fontSize: 13, fontFamily: BODY_FONT }}>
<span>{pending ? `Change status to "${pending}"?` : 'Clear the status?'}</span>
<button type="button" onClick={confirmSave}
style={{ padding: '3px 12px', borderRadius: 999, border: `1.5px solid ${ACCENT}`, background: ACCENT, color: '#fff', fontWeight: 600, cursor: 'pointer', fontFamily: BODY_FONT, fontSize: 13 }}>Confirm</button>
<button type="button" onClick={() => setPending(null)}
style={{ padding: '3px 12px', borderRadius: 999, border: `1.5px solid ${INK}`, background: '#fff', color: INK, fontWeight: 600, cursor: 'pointer', fontFamily: BODY_FONT, fontSize: 13 }}>Cancel</button>
</span>
)}
</span>
);
}
function VisualBox({ visual, width, height }: { visual: Visual | null; width: number | string; height: number }): React.ReactElement {
if (!visual) {
return (
<div style={{ width, height, boxSizing: 'border-box', border: `1.5px dashed ${RULE_STRONG}`, color: MUTED, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, textAlign: 'center', padding: 8 }}>
No image yet
</div>
);
}
return (
<div style={{ width, height, flexShrink: 0, border: `1.5px solid ${RULE_STRONG}`, background: PANEL, boxSizing: 'border-box', overflow: 'hidden' }}>
<img loading="lazy" decoding="async" src={visual.src} alt={visual.label} style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
</div>
);
}

type SaveFn = (fieldId: string, value: unknown) => Promise<void>;
function choicesOf(table: Table | null, fieldId: string): { id: string; name: string }[] {
const f = table?.getFieldIfExists(fieldId);
const cfg = (f as unknown as { config?: { options?: { choices?: { id: string; name: string }[] } } } | null)?.config;
return cfg?.options?.choices ?? [];
}

function useSaver(table: Table | null, record: AtRecord | null) {
const [err, setErr] = useState('');
const canEdit = Boolean(table && record && table.hasPermissionToUpdateRecords());
const save: SaveFn = async (fieldId, value) => {
if (!table || !record) return;
try {
setErr('');
await table.updateRecordAsync(record, { [fieldId]: value });
} catch (e) {
setErr(e instanceof Error ? e.message : 'Could not save that change.');
}
};
const off = (id: string) => !canEdit || !table?.getFieldIfExists(id);
return { err, canEdit, save, off };
}

type Saver = ReturnType<typeof useSaver>;

const STATUS_BUTTONS: { label: string; match: string[] }[] = [
{ label: 'All jobs', match: [] },
{ label: 'Estimating', match: ['Estimating'] },
{ label: 'Planning', match: ['Planning'] },
{ label: 'Bidding', match: ['Bidding'] },
{ label: 'Under construction', match: ['Under Construction'] },
{ label: 'Punch list', match: ['Punch List - complete'] },
{ label: 'Complete', match: ['Complete'] },
{ label: 'On hold', match: ['On Hold'] },
];

function Chip({ label, active, onClick, count }: { label: string; active: boolean; onClick: () => void; count?: number }): React.ReactElement {
return (
<button type="button" onClick={onClick} aria-pressed={active}
style={{ padding: '7px 16px', fontSize: 14, fontFamily: BODY_FONT, fontWeight: 600, borderRadius: 999, cursor: 'pointer', background: active ? INK : '#fff', color: active ? '#fff' : INK, border: `1.5px solid ${active ? INK : RULE_STRONG}` }}>
{label}{count !== undefined && <span style={{ marginLeft: 8, opacity: 0.65 }}>{count}</span>}
</button>
);
}

function DocIcon({ label, files, open, onToggle, url }: { label: string; files: Attachment[]; open: boolean; onToggle: () => void; url?: string }): React.ReactElement {
const has = url !== undefined ? isHttp(url) : files.length > 0;
const click = () => {
if (!has) return;
if (url !== undefined) { window.open(url, '_blank', 'noopener,noreferrer'); return; }
if (files.length === 1) window.open(files[0].url, '_blank', 'noopener,noreferrer');
else onToggle();
};
return (
<button type="button" onClick={click} disabled={!has} title={url !== undefined ? (has ? `Open ${label} link` : `${label}: no link`) : has ? `${label} (${files.length})` : `${label}: none uploaded`}
aria-expanded={files.length > 1 ? open : undefined}
style={{ position: 'relative', width: 74, padding: '8px 4px 6px', background: open ? PANEL : '#fff', border: `1.5px solid ${has ? INK : RULE}`, borderRadius: 6,
cursor: has ? 'pointer' : 'default', opacity: has ? 1 : 0.45, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, fontFamily: BODY_FONT, color: INK }}>
<svg width="24" height="28" viewBox="0 0 24 28" aria-hidden="true">
<path d="M3 1h12l6 6v20H3z" fill="none" stroke={has ? ACCENT : RULE_STRONG} strokeWidth="2" strokeLinejoin="round" />
<path d="M15 1v6h6" fill="none" stroke={has ? ACCENT : RULE_STRONG} strokeWidth="2" strokeLinejoin="round" />
</svg>
<span style={{ fontSize: 10, fontWeight: 700, letterSpacing: '0.06em', textTransform: 'uppercase', lineHeight: 1.1, textAlign: 'center' }}>{label}</span>
{files.length > 1 && (
<span style={{ position: 'absolute', top: -7, right: -7, background: ACCENT, color: '#fff', borderRadius: 999, fontSize: 11, fontWeight: 700, minWidth: 18, height: 18, lineHeight: '18px', textAlign: 'center' }}>{files.length}</span>
)}
</button>
);
}

function MiniSelect({ label, fieldId, value, choices, save, disabled }: {
label: string; fieldId: string; value: string; choices: { id: string; name: string }[]; save: SaveFn; disabled: boolean;
}): React.ReactElement {
return (
<label style={{ display: 'flex', flexDirection: 'column', gap: 3, minWidth: 0, flex: '1 1 150px' }}>
<span style={{ ...EYEBROW, fontSize: 10 }}>{label}</span>
<select value={value} disabled={disabled}
onChange={e => { const c = choices.find(x => x.name === e.target.value); void save(fieldId, c ? { id: c.id } : null); }}
style={{ ...INPUT, borderRadius: 999, padding: '5px 12px', fontSize: 14, width: '100%', cursor: disabled ? 'not-allowed' : 'pointer' }}>
<option value="">{'—'}</option>
{choices.map(c => <option key={c.id} value={c.name}>{c.name}</option>)}
</select>
</label>
);
}

function SelectionsProgress({ sel }: { sel: Row['selections'] }): React.ReactElement {
if (!sel.total) return <div style={{ fontSize: 13, color: MUTED }}>No finish selections yet</div>;
const done = (sel.counts['Owner Approved'] ?? 0) + (sel.counts['Ordered'] ?? 0) + (sel.counts['Delivered'] ?? 0);
return (
<div>
<div style={{ display: 'flex', alignItems: 'baseline', gap: 10, flexWrap: 'wrap', marginBottom: 6 }}>
<span style={{ fontSize: 14, fontWeight: 700 }}>{done} of {sel.total} approved</span>
{sel.needs > 0 && <span style={{ fontSize: 12, fontWeight: 600, color: ATTN }}>{sel.needs} need a decision</span>}
</div>
<div style={{ display: 'flex', height: 10, borderRadius: 999, overflow: 'hidden', background: PANEL }} role="img" aria-label="Finish selections by status">
{FS_ORDER.map(o => (sel.counts[o.name] ? <div key={o.name} title={`${o.name}: ${sel.counts[o.name]}`} style={{ flex: sel.counts[o.name], background: o.color }} /> : null))}
</div>
<div style={{ display: 'flex', gap: '2px 12px', flexWrap: 'wrap', marginTop: 6 }}>
{FS_ORDER.filter(o => sel.counts[o.name]).map(o => (
<span key={o.name} style={{ fontSize: 12, color: MUTED, display: 'inline-flex', alignItems: 'center', gap: 4 }}>
<span style={{ width: 8, height: 8, borderRadius: 999, background: o.color, display: 'inline-block' }} />{o.name} {sel.counts[o.name]}
</span>
))}
</div>
</div>
);
}

function FsReader({ table, fields, onRecords }: { table: Table; fields: string[]; onRecords: (r: AtRecord[] | null) => void }): null {
const recs = useRecords(table, { fields });
useEffect(() => { onRecords(recs ? [...recs] : null); }, [recs]); // eslint-disable-line react-hooks/exhaustive-deps
return null;
}

function LinkBtn({ label, url }: { label: string; url: string }): React.ReactElement {
if (!isHttp(url)) {
return <span style={{ ...BTN, borderRadius: 999, padding: '5px 14px', opacity: 0.35, cursor: 'default', borderColor: RULE_STRONG }}>{label}</span>;
}
return <a href={url} target="_blank" rel="noopener noreferrer" style={{ ...BTN, borderRadius: 999, padding: '5px 14px' }}>{label}</a>;
}

const ACTIVE_STAGES = ['Planning', 'Bidding', 'Under Construction', 'Punch List - complete'];
function attentionFor(row: Row): string[] {
if (!ACTIVE_STAGES.includes(row.status)) return [];
const out: string[] = [];
if (!row.takeoffStatus) out.push('No takeoff status');
else if (row.takeoffStatus === 'Requested' || row.takeoffStatus === 'Needs Review') out.push(`Takeoff ${row.takeoffStatus.toLowerCase()}`);
if (row.renderStatus !== 'Not Applicable') {
if (!row.renderStatus || row.renderStatus === 'New') out.push('Rendering not started');
else if (row.renderStatus === 'Approved to Render' && row.renderFiles.length === 0) out.push('Renderings pending');
}
if (row.archFiles.length === 0) out.push('No plan files');
if (row.people.length === 0) out.push('No responsible person');
return out;
}

function TimelineBar({ tl }: { tl: Timeline }): React.ReactElement {
const today = Math.floor(Date.now() / 86400000);
const lastCO = Math.max(tl.schedCO ?? -Infinity, tl.projCO ?? -Infinity);
const end = Math.max(lastCO, today);
const span = Math.max(1, end - tl.start);
const pos = (d: number) => Math.min(100, Math.max(0, ((d - tl.start) / span) * 100));
const todayPos = pos(today);
const variance = tl.schedCO !== null && tl.projCO !== null ? tl.schedCO - tl.projCO : null;
const varColor = variance === null ? INK : variance <= 0 ? '#2E7D32' : variance <= 10 ? '#C98A12' : '#C62828';
const mark = (d: number, color: string, label: string) => (
<div title={`${label}: ${dayLabel(d)}`} style={{ position: 'absolute', left: `${pos(d)}%`, top: -4, bottom: -4, width: 0, borderLeft: `3px solid ${color}` }} />
);
const item = (label: string, value: string, color?: string) => (
<div>
<div style={{ ...EYEBROW, fontSize: 10 }}>{label}</div>
<div style={{ fontSize: 13, fontWeight: 600, color: color ?? INK }}>{value}</div>
</div>
);
return (
<div style={{ marginTop: 14 }}>
<div style={{ ...EYEBROW, fontSize: 10, marginBottom: 8 }}>Project timeline</div>
<div style={{ position: 'relative', height: 14, background: PANEL, border: `1px solid ${RULE}`, margin: '0 0 10px' }}>
<div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: `${todayPos}%`, background: ACCENT }} />
{tl.schedCO !== null && mark(tl.schedCO, varColor, 'Scheduled CO')}
{tl.projCO !== null && mark(tl.projCO, ATTN, 'Projected CO')}
<div title="Today" style={{ position: 'absolute', left: `${todayPos}%`, top: -4, bottom: -4, width: 0, borderLeft: `3px dotted ${INK}` }} />
</div>
<div style={{ display: 'flex', gap: '6px 28px', flexWrap: 'wrap' }}>
{item('Construction start', dayLabel(tl.start))}
{item(`Today · ${Math.round(todayPos)}%`, dayLabel(today))}
{item('Scheduled CO', tl.schedCO !== null ? dayLabel(tl.schedCO) : '—', varColor)}
{item('Projected CO', tl.projCO !== null ? dayLabel(tl.projCO) : '—')}
</div>
{variance !== null && (
<div style={{ fontSize: 12, color: MUTED, marginTop: 6 }}>
Scheduled CO is <span style={{ color: varColor, fontWeight: 600 }}>{variance === 0 ? 'on the projected date' : `${Math.abs(variance)} day${Math.abs(variance) !== 1 ? 's' : ''} ${variance > 0 ? 'after' : 'before'} the projected CO`}</span>
</div>
)}
</div>
);
}

function TotalBox({ label, value }: { label: string; value: number }): React.ReactElement {
return (
<div style={{ background: PANEL, borderTop: `3px solid ${ACCENT}`, padding: '6px 12px', minWidth: 112, boxSizing: 'border-box' }}>
<div style={{ ...EYEBROW, fontSize: 10, marginBottom: 2 }}>{label}</div>
<div style={{ fontFamily: HEAD_FONT, fontSize: 18, fontWeight: 600, color: value < 0 ? ATTN : INK }}>{money(value)}</div>
</div>
);
}

function JobCard({ row, table, record, isMobile }: { row: Row; table: Table | null; record: AtRecord | null; isMobile: boolean }): React.ReactElement {
const saver = useSaver(table, record);
const { save, off, err } = saver;
const [openKey, setOpenKey] = useState('');
const docs: { key: string; label: string; files: Attachment[] }[] = [
{ key: 'plans', label: 'Plans', files: row.archFiles },
{ key: 'rend', label: 'Renders', files: row.renderFiles },
{ key: 'take', label: 'Takeoff', files: row.takeoffFiles },
{ key: 'subs', label: 'Takeoff subs', files: row.takeoffSubsFiles },
{ key: 'scope', label: 'Scope book', files: row.scopeBookFiles },
{ key: 'spec', label: 'Spec book', files: row.specBookFiles },
];
const scopeStatuses = Array.from(new Set(row.scopeBookStatus.split(/\s*[,;\n]\s*/).map(x => x.trim()).filter(Boolean)));
const openDoc = docs.find(d => d.key === openKey);
const basement = !row.hasBasement && !row.finBasement ? 'None' : row.finBasement ? 'Finished' : 'Unfinished';
const specs: [string, string][] = [
['Beds / baths', `${row.beds ?? '—'} / ${row.baths ?? '—'}`],
['Above grade', fmtSf(row.aboveSf)],
['Gross', fmtSf(row.grossSf)],
['Garage', row.garageSf ? fmtSf(row.garageSf) : row.hasGarage ? 'Yes' : '—'],
['Basement', basement],
['Lot', fmtSf(row.lotSf)],
];
const visual = row.planCover ?? row.renderVisual;

return (
<div style={{ border: `1.5px solid ${RULE}`, borderTop: `4px solid ${ACCENT}`, padding: isMobile ? 12 : 16, marginBottom: 16, background: '#fff' }}>
<div style={{ display: 'flex', gap: isMobile ? 12 : 20, flexWrap: 'wrap', alignItems: 'flex-start' }}>
{/* Big plan sheet icon */}
<div style={{ flex: isMobile ? '1 1 100%' : '0 0 190px', width: isMobile ? '100%' : 190 }}>
{visual ? (
<a href={visual.full} target="_blank" rel="noopener noreferrer" title="Open plan sheet" style={{ display: 'block' }}>
<VisualBox visual={visual} width="100%" height={isMobile ? 200 : 170} />
</a>
) : <VisualBox visual={null} width="100%" height={isMobile ? 200 : 170} />}
<div style={{ ...EYEBROW, fontSize: 10, marginTop: 5 }}>{visual ? visual.label : 'Plan sheet'}</div>
{NAV_LINKS.map((l, idx) => (
<a key={l.label} href={l.url}
onClick={l.title === 'Internal Job Update' ? () => { try { window.localStorage.setItem(OPEN_JOB_KEY, row.id); } catch { /* storage unavailable */ } } : undefined}
target="_blank" rel="noopener noreferrer" title={`Opens ${l.title} in a new tab`}
style={{ display: 'block', textAlign: 'center', marginTop: idx === 0 ? 8 : 6, padding: '7px 16px', fontSize: 14, fontFamily: BODY_FONT, fontWeight: 600, borderRadius: 999, textDecoration: 'none',
background: idx === 0 ? ACCENT : '#fff', color: idx === 0 ? '#fff' : INK, border: `1.5px solid ${idx === 0 ? ACCENT : INK}` }}>
{l.label}
</a>
))}
</div>

{/* Main */}
<div style={{ flex: '1 1 320px', minWidth: 0 }}>
<div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap', marginBottom: 10 }}>
<h3 style={{ margin: 0, fontFamily: HEAD_FONT, fontWeight: 600, fontSize: isMobile ? 20 : 24, overflowWrap: 'anywhere' }}>{row.name || 'Untitled property'}</h3>
<StatusPill name={row.status} choices={choicesOf(table, F_STATUS)} save={save} disabled={off(F_STATUS)} />
{row.type && <span style={{ fontSize: 13, color: MUTED }}>{row.type}</span>}
<span style={{ flex: 1 }} />
<button type="button" onClick={() => { if (record) expandRecord(record); }}
style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer', fontFamily: BODY_FONT, fontSize: 13, color: INK, textDecoration: 'underline', textDecorationColor: ACCENT, textUnderlineOffset: 3 }}>Open record</button>
</div>

<div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 6 }}>
{docs.map(d => (
<DocIcon key={d.key} label={d.label} files={d.files} open={openKey === d.key} onToggle={() => setOpenKey(openKey === d.key ? '' : d.key)} />
))}
<DocIcon label="Project docs" files={[]} url={row.docsUrl} open={false} onToggle={() => undefined} />
<span style={{ flex: 1 }} />
<TotalBox label="Bid variance" value={row.bidVariance} />
<TotalBox label="Contingency" value={row.contingency} />
</div>
{openDoc && openDoc.files.length > 1 && (
<div style={{ background: PANEL, padding: '8px 12px', marginBottom: 8, display: 'flex', flexDirection: 'column', gap: 4 }}>
{openDoc.files.map(a => (
<a key={a.id} href={a.url} target="_blank" rel="noopener noreferrer" title={a.filename}
style={{ color: INK, fontSize: 14, textDecoration: 'underline', textDecorationColor: ACCENT, textUnderlineOffset: 3, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{a.filename}</a>
))}
</div>
)}

<div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr 1fr' : 'repeat(auto-fill, minmax(150px, 1fr))', gap: 10, margin: '10px 0', padding: 12, background: PANEL, alignItems: 'start' }}>
<MiniSelect label="Takeoff status" fieldId={F_TAKEOFF_STATUS} value={row.takeoffStatus} choices={choicesOf(table, F_TAKEOFF_STATUS)} save={save} disabled={off(F_TAKEOFF_STATUS)} />
<MiniSelect label="Takeoff pass" fieldId={F_TAKEOFF_PASS} value={row.takeoffPass} choices={choicesOf(table, F_TAKEOFF_PASS)} save={save} disabled={off(F_TAKEOFF_PASS)} />
{F_JOB_FS_STATUS && <MiniSelect label="Finish schedule" fieldId={F_JOB_FS_STATUS} value={row.fsStatus} choices={choicesOf(table, F_JOB_FS_STATUS)} save={save} disabled={off(F_JOB_FS_STATUS)} />}
<MiniSelect label="Plan set" fieldId={F_PLAN_SET} value={row.planSet} choices={choicesOf(table, F_PLAN_SET)} save={save} disabled={off(F_PLAN_SET)} />
<MiniSelect label="Selections status" fieldId={F_RENDER_STATUS} value={row.renderStatus} choices={choicesOf(table, F_RENDER_STATUS)} save={save} disabled={off(F_RENDER_STATUS)} />
<div style={{ display: 'flex', flexDirection: 'column', gap: 3, minWidth: 0, gridColumn: isMobile ? '1 / -1' : 'auto' }}>
<span style={{ ...EYEBROW, fontSize: 10 }}>Scope status</span>
<div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', minHeight: 30, alignItems: 'center' }}>
{scopeStatuses.length ? scopeStatuses.map(n => (
<span key={n} style={{ display: 'inline-block', padding: '2px 12px', borderRadius: 999, fontSize: 13, lineHeight: 1.5, whiteSpace: 'nowrap', fontFamily: BODY_FONT, border: `1.5px solid ${RULE_STRONG}`, fontWeight: 600, background: '#fff' }}>{n}</span>
)) : <span style={{ fontSize: 13, color: MUTED }}>{'—'}</span>}
</div>
</div>
<div style={{ gridColumn: '1 / -1', borderTop: `1px solid ${RULE}`, paddingTop: 10 }}>
<div style={{ ...EYEBROW, fontSize: 10, marginBottom: 4 }}>Finish selections</div>
<SelectionsProgress sel={row.selections} />
</div>
</div>
{row.attention.length > 0 && (
<div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center', marginBottom: 10 }}>
<span style={{ ...EYEBROW, fontSize: 10, color: ATTN }}>Needs attention</span>
{row.attention.map(a => (
<span key={a} style={{ display: 'inline-block', padding: '2px 12px', borderRadius: 999, fontSize: 12, fontWeight: 600, fontFamily: BODY_FONT, color: ATTN, background: ATTN_TINT, border: `1.5px solid ${ATTN}` }}>{a}</span>
))}
</div>
)}
{err && <div style={{ background: '#FBE9E7', color: '#8A1C0E', padding: '6px 10px', fontSize: 13, marginBottom: 8 }}>{err}</div>}

<div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
<LinkBtn label="Plans folder" url={row.archUrl} />
<LinkBtn label="Project folder" url={row.docsUrl} />
</div>
{row.timeline && <TimelineBar tl={row.timeline} />}
</div>

{/* Specs + people */}
<div style={{ flex: isMobile ? '1 1 100%' : '0 1 250px', minWidth: 0, display: 'grid', gridTemplateColumns: isMobile ? '1fr 1fr' : '1fr', gap: isMobile ? 16 : 14 }}>
<div>
<div style={{ ...EYEBROW, fontSize: 10, marginBottom: 4 }}>Specs</div>
{specs.map(([k, v]) => (
<div key={k} style={{ display: 'flex', justifyContent: 'space-between', gap: 8, fontSize: 13, padding: '2px 0', borderBottom: `1px solid ${RULE}` }}>
<span style={{ color: MUTED }}>{k}</span><span style={{ fontWeight: 600, textAlign: 'right' }}>{v}</span>
</div>
))}
</div>
<div>
<div style={{ ...EYEBROW, fontSize: 10, marginBottom: 4 }}>Contracted bids by phase (count)</div>
{row.bidsByPhase.length ? row.bidsByPhase.map(([k, v]) => (
<div key={k} style={{ display: 'flex', justifyContent: 'space-between', gap: 8, fontSize: 13, padding: '2px 0', borderBottom: `1px solid ${RULE}` }}>
<span style={{ color: MUTED }}>{k}</span><span style={{ fontWeight: 600, textAlign: 'right' }}>{v.got} of {v.total}</span>
</div>
)) : <span style={{ fontSize: 13, color: MUTED }}>{'—'}</span>}
</div>
<div>
<div style={{ ...EYEBROW, fontSize: 10, marginBottom: 4 }}>People</div>
{row.people.length ? (
<div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
{row.people.map(n => (
<span key={n} style={{ display: 'inline-block', padding: '2px 12px', borderRadius: 999, fontSize: 13, lineHeight: 1.5, whiteSpace: 'nowrap', fontFamily: BODY_FONT, border: `1.5px solid ${RULE_STRONG}` }}>{n}</span>
))}
</div>
) : <span style={{ fontSize: 13, color: MUTED }}>{'—'}</span>}
</div>
</div>
</div>
</div>
);
}

const marketsOf = (r: AtRecord): string[] => {
const v = getCell(r, F_MARKET) as { name?: string }[] | null;
return Array.isArray(v) ? v.map(x => String(x?.name ?? '')).filter(Boolean) : [];
};

function ScheduleBoard(): React.ReactElement {
const isMobile = useIsMobile();
useEffect(() => { injectFonts(); }, []);
const base = useBase();
const table = base.getTableByIdIfExists(TABLE_ID);
F_JOB_FS_STATUS = table?.getFieldByNameIfExists('Finish Schedule Status')?.id ?? '';
// Builder name, logo, accent and page links from Settings > Live. Empty settings keep the Cornerstake look.
const settingsTable = base.getTableByIdIfExists(SETTINGS_TABLE_ID);
const settingsFields = [S_SET, S_BUILDER, S_LOGO, S_ACCENT, S_PAGES].filter(id => !!settingsTable?.getFieldIfExists(id));
const settingsRecords = useRecords(settingsTable, { fields: settingsFields } as any);
const brand = useMemo(() => {
const has = (id: string) => settingsFields.includes(id);
const live = (settingsRecords ?? []).find(r => (has(S_SET) ? r.getCellValueAsString(S_SET) : r.name).trim() === 'Live');
const name = live && has(S_BUILDER) ? live.getCellValueAsString(S_BUILDER).trim() : '';
const logos = live && has(S_LOGO) ? ((live.getCellValue(S_LOGO) as { url: string }[] | null) ?? []) : [];
const accent = live && has(S_ACCENT) ? live.getCellValueAsString(S_ACCENT).trim() : '';
let pages: Record<string, string> = {};
try { pages = JSON.parse(live && has(S_PAGES) ? live.getCellValueAsString(S_PAGES) || '{}' : '{}') || {}; } catch { pages = {}; }
return { name, logoUrl: logos.length ? logos[0].url : '', accent: /^#[0-9a-fA-F]{6}$/.test(accent) ? accent : '', pages };
}, [settingsRecords, settingsFields.join(',')]); // eslint-disable-line react-hooks/exhaustive-deps
BUILDER_NAME = brand.name;
ACCENT = brand.accent || DEFAULT_ACCENT;
NAV_LINKS = NAV_DEFS.filter(d => /^pag[A-Za-z0-9]{14}$/.test(String(brand.pages[d.title] ?? ''))).map(d => ({ ...d, url: `https://airtable.com/${base.id}/${brand.pages[d.title]}` }));
const wantedFields = [F_NAME, F_STATUS, F_TYPE, F_BEDS, F_BATHS, F_ABOVE_SF, F_GROSS_SF, F_GARAGE_SF, F_GARAGE, F_LOT_SF,
F_BASEMENT, F_FIN_BSMT, F_ARCH_URL, F_DOCS_URL, F_ARCH_FILES, F_RENDERINGS,
F_PLAN_SET, F_TAKEOFF, F_TAKEOFF_SUBS, F_TAKEOFF_STATUS, F_TAKEOFF_PASS, ...(F_JOB_FS_STATUS ? [F_JOB_FS_STATUS] : []), F_SCOPE_BOOK, F_SPEC_BOOK, F_RENDER_STATUS, F_SCOPE_BOOK_STATUS,
F_J_START, F_J_PROJ_CO, F_J_ACTUAL_CO, F_MARKET];
const availableFields = useMemo(() => wantedFields.filter(id => table?.getFieldIfExists(id)), [table]); // eslint-disable-line react-hooks/exhaustive-deps
const missingFields = wantedFields.length - availableFields.length;
const records = useRecords(table, { fields: availableFields });

const schedTable = base.getTableByIdIfExists(SCHED_TABLE_ID);
const schedFields = useMemo(() => [F_S_JOB, F_S_PERSON].filter(id => schedTable?.getFieldIfExists(id)), [schedTable]);
const schedRecords = useRecords(schedTable, { fields: schedFields });
const peopleByJob = useMemo(() => {
const m = new Map<string, string[]>();
(schedRecords ?? []).forEach(sr => {
const names = getStr(sr, F_S_PERSON).split(/\s*[,;]\s*/).map(x => x.trim()).filter(Boolean);
if (!names.length) return;
const links = (getCell(sr, F_S_JOB) as { id: string }[] | null) ?? [];
links.forEach(l => {
const cur = m.get(l.id) ?? [];
names.forEach(n => { if (!cur.includes(n)) cur.push(n); });
m.set(l.id, cur);
});
});
m.forEach((v, k) => m.set(k, [...v].sort((a, b) => a.localeCompare(b))));
return m;
}, [schedRecords]);

const fsTable = base.getTableByIdIfExists(FS_TABLE_ID);
const fsFields = useMemo(() => [F_FS_JOB, F_FS_STATUS, F_FS_NEEDS].filter(id => fsTable?.getFieldIfExists(id)), [fsTable]);
const [fsRecords, setFsRecords] = useState<AtRecord[] | null>(null);
const selByJob = useMemo(() => {
const m = new Map<string, { total: number; needs: number; counts: Record<string, number> }>();
(fsRecords ?? []).forEach(fr => {
const st = selName(getCell(fr, F_FS_STATUS)) || 'Not Started';
if (st === 'N/A') return;
const needs = Boolean(getCell(fr, F_FS_NEEDS));
const links = (getCell(fr, F_FS_JOB) as { id: string }[] | null) ?? [];
links.forEach(l => {
const cur = m.get(l.id) ?? { total: 0, needs: 0, counts: {} };
cur.total += 1;
if (needs) cur.needs += 1;
cur.counts[st] = (cur.counts[st] ?? 0) + 1;
m.set(l.id, cur);
});
});
return m;
}, [fsRecords]);

const budgetTable = base.getTableByIdIfExists(BUDGET_TABLE_ID);
const budgetFields = useMemo(() => [F_B_PRIMARY, F_B_JOB, F_B_DESC, F_B_ESTCOMPLETE, F_B_BIDVAR, F_B_PHASE, F_B_CONTRACTED, F_B_STATUS].filter(id => budgetTable?.getFieldIfExists(id)), [budgetTable]);
const budgetRecords = useRecords(budgetTable, { fields: budgetFields });
const budgetByJob = useMemo(() => {
const m = new Map<string, { bidVariance: number; contingency: number; phases: Map<string, { got: number; total: number }> }>();
(budgetRecords ?? []).forEach(br => {
const links = (getCell(br, F_B_JOB) as { id: string }[] | null) ?? [];
if (!links.length) return;
if (selName(getCell(br, F_B_STATUS)) === 'Not Applicable') return;
const bv = num(getCell(br, F_B_BIDVAR)) ?? 0;
const isCont = selName(getCell(br, F_B_DESC)) === 'Contingencies';
const fc = isCont ? (num(getCell(br, F_B_ESTCOMPLETE)) ?? 0) : 0;
const phase = selName(getCell(br, F_B_PHASE));
const contracted = num(getCell(br, F_B_CONTRACTED)) ?? 0;
links.forEach(l => {
const cur = m.get(l.id) ?? { bidVariance: 0, contingency: 0, phases: new Map<string, { got: number; total: number }>() };
cur.bidVariance += bv;
cur.contingency += fc;
if (phase !== EXCLUDED_BID_PHASE && phase) {
const c = cur.phases.get(phase) ?? { got: 0, total: 0 };
c.total += 1;
if (contracted > 0 || selName(getCell(br, F_B_STATUS)).startsWith('Complete')) c.got += 1;
cur.phases.set(phase, c);
}
m.set(l.id, cur);
});
});
return m;
}, [budgetRecords]);

const [statusIdx, setStatusIdx] = useState<number | null>(null);
const [attnOnly, setAttnOnly] = useState(false);
const [market, setMarket] = useState('All');
const [person, setPerson] = useState('');
const [jobId, setJobId] = useState('');
const [adding, setAdding] = useState(false);
const [newName, setNewName] = useState('');
const [addBusy, setAddBusy] = useState(false);
const [addErr, setAddErr] = useState('');
const canCreate = Boolean(table && table.hasPermissionToCreateRecords());
const addJob = async () => {
const nm = newName.trim();
if (!table || !nm || addBusy) return;
setAddBusy(true); setAddErr('');
try {
const id = await table.createRecordAsync({ [F_NAME]: nm });
setStatusIdx(null); setPerson(''); setAttnOnly(false);
setMarket('All'); setJobId(id); setNewName(''); setAdding(false);
} catch (e) {
setAddErr(e instanceof Error ? e.message : 'Could not create the job.');
} finally { setAddBusy(false); }
};

const rows: Row[] = useMemo(() => {
return (records ?? []).filter(r => selName(getCell(r, F_STATUS)) !== 'Template').filter(r => market === 'All' || marketsOf(r).includes(market)).map(r => {
const rend = flattenAttachments(getCell(r, F_RENDERINGS));
const plans = ((getCell(r, F_ARCH_FILES) as Attachment[] | null) ?? []).filter(a => a && a.url);
const pc = plans.find(a => imgSrc(a));
const rv = rend.find(a => imgSrc(a));
return {
id: r.id,
name: getStr(r, F_NAME),
status: selName(getCell(r, F_STATUS)),
type: selName(getCell(r, F_TYPE)),
beds: num(getCell(r, F_BEDS)),
baths: num(getCell(r, F_BATHS)),
aboveSf: num(getCell(r, F_ABOVE_SF)),
grossSf: num(getCell(r, F_GROSS_SF)),
garageSf: num(getCell(r, F_GARAGE_SF)),
hasGarage: Boolean(getCell(r, F_GARAGE)),
lotSf: num(getCell(r, F_LOT_SF)),
hasBasement: Boolean(getCell(r, F_BASEMENT)),
finBasement: Boolean(getCell(r, F_FIN_BSMT)),
archUrl: getStr(r, F_ARCH_URL).trim(),
docsUrl: getStr(r, F_DOCS_URL).trim(),
archFiles: plans,
renderFiles: rend,
takeoffFiles: ((getCell(r, F_TAKEOFF) as Attachment[] | null) ?? []).filter(a => a && a.url),
takeoffSubsFiles: ((getCell(r, F_TAKEOFF_SUBS) as Attachment[] | null) ?? []).filter(a => a && a.url),
scopeBookFiles: ((getCell(r, F_SCOPE_BOOK) as Attachment[] | null) ?? []).filter(a => a && a.url),
specBookFiles: ((getCell(r, F_SPEC_BOOK) as Attachment[] | null) ?? []).filter(a => a && a.url),
planSet: selName(getCell(r, F_PLAN_SET)),
takeoffStatus: selName(getCell(r, F_TAKEOFF_STATUS)),
takeoffPass: selName(getCell(r, F_TAKEOFF_PASS)),
fsStatus: F_JOB_FS_STATUS ? selName(getCell(r, F_JOB_FS_STATUS)) : '',
attention: [],
renderStatus: selName(getCell(r, F_RENDER_STATUS)),
scopeBookStatus: getStr(r, F_SCOPE_BOOK_STATUS),
selections: selByJob.get(r.id) ?? { total: 0, needs: 0, counts: {} },
planCover: pc ? { src: imgSrc(pc), full: pc.url, label: 'Plan sheet' } : null,
renderVisual: rv ? { src: imgSrc(rv), full: rv.url, label: 'Rendering' } : null,
people: peopleByJob.get(r.id) ?? [],
bidVariance: budgetByJob.get(r.id)?.bidVariance ?? 0,
contingency: budgetByJob.get(r.id)?.contingency ?? 0,
bidsByPhase: Array.from((budgetByJob.get(r.id)?.phases ?? new Map<string, { got: number; total: number }>()).entries()).sort((a, b) => {
const ia = PHASE_ORDER.indexOf(a[0]); const ib = PHASE_ORDER.indexOf(b[0]);
return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib) || a[0].localeCompare(b[0]);
}),
timeline: (() => {
const st = dayList(getCell(r, F_J_START));
const sc = dayList(getCell(r, F_J_ACTUAL_CO));
const pj = dayList(getCell(r, F_J_PROJ_CO));
if (st.length === 0 || (sc.length === 0 && pj.length === 0)) return null;
return { start: Math.min(...st), schedCO: sc.length ? Math.max(...sc) : null, projCO: pj.length ? Math.max(...pj) : null };
})(),
};
}).sort((a, b) => a.name.localeCompare(b.name)).map(row => ({ ...row, attention: attentionFor(row) }));
}, [records, peopleByJob, budgetByJob, selByJob, market]);

const marketOptions = useMemo(() => {
const counts = new Map<string, number>();
(records ?? []).forEach(r => {
if (selName(getCell(r, F_STATUS)) === 'Template') return;
marketsOf(r).forEach(n => counts.set(n, (counts.get(n) ?? 0) + 1));
});
return Array.from(counts.keys()).sort().map(n => ({ name: n, count: counts.get(n) ?? 0 }));
}, [records]);

const statusCounts = STATUS_BUTTONS.map(s => rows.filter(r => s.match.length === 0 || s.match.includes(r.status)).length);

const people = useMemo(() => {
const m = new Map<string, number>();
rows.forEach(r => {
r.people.forEach(n => m.set(n, (m.get(n) ?? 0) + 1));
});
return Array.from(m.entries()).sort((a, b) => a[0].localeCompare(b[0]));
}, [rows]);

const [limit, setLimit] = useState(15);
const recordById = useMemo(() => { const m = new Map<string, AtRecord>(); (records ?? []).forEach(x => m.set(x.id, x)); return m; }, [records]);
const filtering = statusIdx !== null || person !== '' || jobId !== '' || attnOnly;
const attnCount = rows.filter(r => r.attention.length > 0).length;
const shown = !filtering ? [] : rows.filter(r => {
if (jobId) return r.id === jobId;
if (statusIdx !== null) {
const m = STATUS_BUTTONS[statusIdx].match;
if (m.length && !m.includes(r.status)) return false;
}
if (person && !r.people.includes(person)) return false;
if (attnOnly && r.attention.length === 0) return false;
return true;
});

const PAGE_X = isMobile ? 12 : 32;
const reset = () => { setLimit(15); setStatusIdx(null); setPerson(''); setJobId(''); setAttnOnly(false); };

return (
<div style={{ fontFamily: BODY_FONT, color: INK, background: '#fff', minHeight: '100%', display: 'flex', flexDirection: 'column' }}>
{fsTable && fsFields.length > 0 && <FsReader table={fsTable} fields={fsFields} onRecords={setFsRecords} />}
<div style={{ padding: `${isMobile ? 16 : 28}px ${PAGE_X}px 0` }}>
<div style={{ display: 'flex', alignItems: 'center', gap: isMobile ? 14 : 24, flexWrap: 'wrap', paddingBottom: isMobile ? 14 : 20 }}>
{brand.logoUrl ? <img src={brand.logoUrl} alt={brand.name || 'Logo'} style={{ height: isMobile ? 48 : 64, maxWidth: isMobile ? 140 : 220, objectFit: 'contain', flexShrink: 0, display: 'block' }} /> : <CsMark size={isMobile ? 48 : 64} />}
<div style={{ flex: '1 1 260px', minWidth: 0 }}>
<div style={{ ...EYEBROW, fontSize: isMobile ? 11 : 13, marginBottom: 4 }}>{EYEBROW_TEXT}{BUILDER_NAME ? ` · ${BUILDER_NAME}` : ''}</div>
<div style={{ fontFamily: HEAD_FONT, fontWeight: 600, fontSize: isMobile ? 24 : 34, lineHeight: 1.1, letterSpacing: '-0.02em' }}>{PAGE_TITLE}</div>
</div>
<div style={{ marginLeft: 'auto', alignSelf: 'flex-start' }}>
<label style={{ ...EYEBROW, display: 'block', marginBottom: 4, fontSize: 11 }} htmlFor="market-pick">Market</label>
<select id="market-pick" value={market} onChange={e => { setJobId(''); setMarket(e.target.value); }} style={{ ...INPUT, minWidth: 0, width: 'auto', padding: '6px 10px', fontSize: 14, cursor: 'pointer' }}>
{marketOptions.map(m => <option key={m.name} value={m.name}>{m.name} ({m.count})</option>)}
<option value="All">All markets</option>
</select>
</div>
</div>
<div style={{ height: 4, background: INK }} />
</div>

{table && missingFields > 0 && (
<div style={{ background: ATTN_TINT, color: ATTN, padding: '10px 14px', margin: `16px ${PAGE_X}px 0`, fontSize: 14 }}>
Some fields aren't available to this page yet, so a few values may be blank. Reload the page; if this stays, check the element's visible fields.
</div>
)}
{!table && (
<div style={{ background: '#FBE9E7', color: '#8A1C0E', padding: '10px 14px', margin: `16px ${PAGE_X}px 0`, fontSize: 14 }}>The Job Name table isn't available to this page.</div>
)}

{/* FILTERS */}
<div style={{ padding: `16px ${PAGE_X}px`, background: PANEL, borderBottom: `1px solid ${RULE}`, display: 'flex', flexDirection: 'column', gap: 14 }}>
<div>
<label style={{ ...EYEBROW, display: 'block', marginBottom: 6 }} htmlFor="job-pick">Job</label>
<div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
<select id="job-pick" value={jobId} onChange={e => setJobId(e.target.value)} style={{ ...INPUT, flex: '1 1 220px', minWidth: 0, maxWidth: 480, fontWeight: 600, cursor: 'pointer' }}>
<option value="">Pick a single job…</option>
{rows.map(r => <option key={r.id} value={r.id}>{r.name || 'Untitled'}{r.status ? ` — ${r.status}` : ''}</option>)}
</select>
<button type="button" disabled={!canCreate} onClick={() => { setAdding(v => !v); setAddErr(''); }}
title={canCreate ? 'Add a new job' : "You don't have permission to add jobs"}
style={{ background: ACCENT, color: '#fff', border: `1.5px solid ${ACCENT}`, padding: '10px 18px', fontWeight: 700, fontFamily: BODY_FONT, fontSize: 15, cursor: canCreate ? 'pointer' : 'not-allowed', opacity: canCreate ? 1 : 0.5, whiteSpace: 'nowrap', minHeight: 44 }}>+ Add New Job</button>
</div>
{adding && (
<div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap', marginTop: 10 }}>
<input autoFocus value={newName} onChange={e => setNewName(e.target.value)} placeholder="New job name (e.g. 123 Main St)"
onKeyDown={e => { if (e.key === 'Enter') addJob(); if (e.key === 'Escape') setAdding(false); }}
style={{ ...INPUT, flex: '1 1 220px', maxWidth: 480 }} />
<button type="button" disabled={!newName.trim() || addBusy} onClick={addJob}
style={{ background: ACCENT, color: '#fff', border: `1.5px solid ${ACCENT}`, padding: '10px 18px', fontWeight: 700, fontFamily: BODY_FONT, cursor: 'pointer', opacity: !newName.trim() || addBusy ? 0.6 : 1, minHeight: 44 }}>{addBusy ? 'Adding…' : 'Create'}</button>
<button type="button" onClick={() => setAdding(false)}
style={{ background: '#fff', color: INK, border: `1.5px solid ${INK}`, padding: '10px 18px', fontFamily: BODY_FONT, cursor: 'pointer', minHeight: 44 }}>Cancel</button>
{addErr && <span style={{ color: '#8A1C0E', fontSize: 13 }}>{addErr}</span>}
</div>
)}
</div>
<div>
<div style={{ ...EYEBROW, marginBottom: 6 }}>Stage</div>
<div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
{STATUS_BUTTONS.map((s, i) => (
<Chip key={s.label} label={s.label} count={statusCounts[i]} active={statusIdx === i && !jobId}
onClick={() => { setJobId(''); setStatusIdx(statusIdx === i ? null : i); }} />
))}
<Chip label="Needs attention" count={attnCount} active={attnOnly && !jobId}
onClick={() => { setJobId(''); setAttnOnly(!attnOnly); }} />
</div>
</div>
<div>
<div style={{ ...EYEBROW, marginBottom: 6 }}>People</div>
<div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
{people.length === 0 && <span style={{ fontSize: 14, color: MUTED }}>No people assigned yet.</span>}
{people.map(([n, c]) => (
<Chip key={n} label={n} count={c} active={person === n && !jobId}
onClick={() => { setJobId(''); setPerson(person === n ? '' : n); }} />
))}
</div>
</div>
{filtering && (
<div>
<button type="button" onClick={reset} style={{ ...BTN, borderRadius: 999, padding: '6px 14px', borderColor: RULE_STRONG }}>Clear filters</button>
</div>
)}
</div>

{/* JOBS */}
<div style={{ flex: 1, padding: `${isMobile ? 16 : 24}px ${PAGE_X}px 8px` }}>
{!filtering ? (
<div style={{ padding: `${isMobile ? 24 : 56}px 0`, display: 'flex', flexDirection: 'column', gap: 10 }}>
<div style={EYEBROW}>No jobs showing</div>
<div style={{ fontFamily: HEAD_FONT, fontWeight: 600, fontSize: isMobile ? 22 : 28 }}>Choose a stage, a person or a job above</div>
<div style={{ fontSize: 16, color: MUTED }}>Matching jobs will list here with their plans, takeoff, specs and team.</div>
</div>
) : shown.length === 0 ? (
<div style={{ padding: '32px 0', fontSize: 16, color: MUTED }}>No jobs match those filters.</div>
) : (
<>
<div style={{ ...EYEBROW, marginBottom: 12 }}>{shown.length} {shown.length === 1 ? 'job' : 'jobs'}</div>
{shown.slice(0, limit).map(row => (
<JobCard key={row.id} row={row} table={table} isMobile={isMobile}
record={recordById.get(row.id) ?? null} />
))}
{shown.length > limit && (
<div style={{ textAlign: 'center', padding: '8px 0 16px' }}>
<Chip label={`Show more (${shown.length - limit} left)`} active={false} onClick={() => setLimit(limit + 15)} />
</div>
)}
</>
)}
</div>

<div style={{ padding: `0 ${PAGE_X}px`, marginTop: 16 }}>
<div style={{ padding: '18px 0 20px', fontSize: 14, color: MUTED }}>
<span style={{ fontWeight: 700, letterSpacing: '0.26em', textTransform: 'uppercase', color: INK, marginRight: 16 }}>Cornerstake HQ</span>
{BUILDER_NAME ? `Prepared for ${BUILDER_NAME} · Confidential document` : 'Confidential document'}
</div>
</div>
<div style={{ height: 14, background: ACCENT }} />
</div>
);
}

const MOBILE_BASE_CSS = `@media (max-width: 700px){
input,select,textarea{font-size:16px !important;}
button{touch-action:manipulation;}
table[data-mobile-cards],table[data-mobile-cards] tbody,table[data-mobile-cards] tr,table[data-mobile-cards] td{display:block !important;width:100% !important;min-width:0 !important;max-width:100% !important;box-sizing:border-box !important;}
table[data-mobile-cards] thead,table[data-mobile-cards] colgroup,table[data-mobile-cards] tfoot{display:none !important;}
table[data-mobile-cards] tr{border:1px solid rgba(128,128,128,0.35) !important;border-radius:8px;margin:0 0 10px !important;padding:4px 12px !important;}
table[data-mobile-cards] tr:has(> td[colspan]){border:0 !important;padding:0 !important;}
table[data-mobile-cards] td{display:flex !important;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:4px 12px;text-align:right !important;border:0 !important;border-bottom:1px solid rgba(128,128,128,0.18) !important;padding:8px 0 !important;min-height:0 !important;height:auto !important;white-space:normal !important;}
table[data-mobile-cards] tr > td:last-child{border-bottom:0 !important;}
table[data-mobile-cards] td[data-label]::before{content:attr(data-label);flex:0 0 38%;max-width:45%;text-align:left;font-size:11px;font-weight:600;letter-spacing:0.04em;text-transform:uppercase;opacity:0.65;}
table[data-mobile-cards] td[colspan]{display:block !important;text-align:left !important;border-bottom:1px solid rgba(128,128,128,0.5) !important;}
}`;

function labelMobileTables(): void {
document.querySelectorAll('table[data-mobile-cards]').forEach(table => {
const labels: string[] = [];
table.querySelectorAll('thead th').forEach(th => {
const span = (th as HTMLTableCellElement).colSpan || 1;
for (let i = 0; i < span; i++) labels.push((th.textContent ?? '').trim());
});
table.querySelectorAll('tbody tr').forEach(tr => {
let col = 0;
Array.from(tr.children).forEach(cell => {
const td = cell as HTMLTableCellElement;
const span = td.colSpan || 1;
const label = span === 1 ? labels[col] : '';
if (label) {
if (td.getAttribute('data-label') !== label) td.setAttribute('data-label', label);
} else if (td.hasAttribute('data-label')) {
td.removeAttribute('data-label');
}
col += span;
});
});
});
}

let mobileNow = typeof window !== 'undefined' && window.innerWidth <= 700;
const mobileSubscribers = new Set<() => void>();
let mobileReady = false;
let mobileFrame = 0;

function scheduleMobileLabels(): void {
if (!mobileNow) return;
cancelAnimationFrame(mobileFrame);
mobileFrame = requestAnimationFrame(labelMobileTables);
}

function initMobileSupport(): void {
if (mobileReady || typeof document === 'undefined') return;
mobileReady = true;
const st = document.createElement('style');
st.id = 'mobile-base-css';
st.textContent = MOBILE_BASE_CSS;
document.head.appendChild(st);
mobileNow = window.innerWidth <= 700;
window.addEventListener('resize', () => {
const next = window.innerWidth <= 700;
if (next !== mobileNow) {
mobileNow = next;
mobileSubscribers.forEach(fn => fn());
}
scheduleMobileLabels();
});
new MutationObserver(scheduleMobileLabels).observe(document.body, { childList: true, subtree: true });
scheduleMobileLabels();
}

function useIsMobile(): boolean {
return useSyncExternalStoreMB(
cb => {
initMobileSupport();
mobileSubscribers.add(cb);
return () => { mobileSubscribers.delete(cb); };
},
() => mobileNow,
() => false,
);
}

initializeBlock({ interface: () => <ScheduleBoard /> });
