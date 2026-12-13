import { useSyncExternalStore as useSyncExternalStoreMB } from 'react';
import React, { useState, useMemo, useEffect } from 'react';
import {
initializeBlock,
useBase,
useRecords,
expandRecord,
} from '@airtable/blocks/interface/ui';

const TABLE_ID = 'tblxXsxX6o4lnlZC2';
const F_NAME = 'fldwIPjs71cgTDkXr';
const F_VIEW_NAME = 'fldn4h20DPoRWcQc3';
const F_STATUS = 'fldpGYQdC0424bC0g';
const JOB_TABLE_ID = 'tblvUqxhBS6JYmRU1';
const F_JOB_NAME = 'fldreXXwWHylHOUEA';
const F_JOB_SELECTION = 'fldJO6pZBofjMYzqB';
const F_RECEIVED = 'fldHyZIgabobcAcaO';
const F_IMAGE = 'fldLZlXwatP4SzYNA';
const F_SOURCE = 'fldLEkgVH4UyiF07C';
const F_PROMPT = 'fldcXGbySN2qRPxQA';
const F_JOB = 'fldKChA0kgaBezrpi';
const F_JOB_STAT = 'fldMmq3dqQluIHz6h';
const F_ROOMS = 'fldRWB5NppGLLesFM';
const F_ENVIZ_URL = 'flddp4FUswyEJBFsq';
const F_ENVIZ_MODEL = 'fld0tYSCbdQPwxHpf';
const F_NOTES = 'fldN6ponbnmGbXv69';
const F_SNAPSHOT = 'fldEorYRS3YuTKVc1';
const F_FINISH = 'fldgJhVdPrGHOpAWb';
const F_SPEC = 'fldEkEbq1wEZBHS37';

const EYEBROW_TEXT = 'Renderings & Specs';
const PAGE_TITLE = 'Rendering pipeline';
const SHOW_SPEC = false;
const TABS: { status: string; label: string }[] = [{ status: "Not Started", label: "New" }, { status: "Enviz Ready", label: "Enviz ready" }, { status: "In Process", label: "In process" }];
const EMPTY_TEXT = 'Nothing waiting on a rendering right now.';

// ── Cornerstake master: converted 12/12/26 from Lux Builders' page. Builder name, logo and accent come from Settings > Live.
const SETTINGS_TABLE = 'tbl0dq2LqgK5LPSG7';
const ST_SET = 'fldWcJeMtQ4B8NYu7';
const ST_BUILDER = 'fldHT0mJv3tp0M1EY';
const ST_LOGO = 'flddlfui9NH3MqJbJ';
const ST_ACCENT = 'fldWaJfwMt7pHxfuL';
const DEFAULT_ACCENT = '#0E9F8E';
let BRAND_NAME = '';
let BRAND_LOGO = '';
let ORANGE = DEFAULT_ACCENT; // accent; name kept from the Lux source
const INK = '#14171A';
const MUTED = '#5B6168';
const RULE = '#DCDDD8';
const RULE_STRONG = '#B7BAB3';
const PANEL = '#F6F6F3';
const ATTN = '#B45309';

const HEAD_FONT = "'Inter Tight', Inter, 'Segoe UI', system-ui, sans-serif";
const BODY_FONT = "'Inter Tight', Inter, 'Segoe UI', system-ui, sans-serif";

const EYEBROW: React.CSSProperties = {
fontSize: 12, fontWeight: 600, letterSpacing: '0.22em', textTransform: 'uppercase', color: MUTED,
};
const INPUT: React.CSSProperties = {
border: `1.5px solid ${RULE_STRONG}`, background: '#fff', padding: '8px 10px', fontSize: 16,
fontFamily: BODY_FONT, color: INK, borderRadius: 4, boxSizing: 'border-box',
};
const BTN: React.CSSProperties = {
padding: '8px 14px', fontSize: 12, fontWeight: 700, fontFamily: BODY_FONT, letterSpacing: '0.16em',
textTransform: 'uppercase', whiteSpace: 'nowrap', cursor: 'pointer', borderRadius: 4,
background: '#fff', color: INK, border: `1.5px solid ${INK}`,
};

type Attachment = {
id: string; url: string; filename: string; type?: string;
thumbnails?: { small?: { url: string }; large?: { url: string } };
};
type LinkVal = { id: string; name: string };

type Row = {
id: string;
name: string;
status: string;
received: string;
job: string;
jobIds: string[];
image: Attachment[];
source: Attachment[];
prompt: string;
rooms: string[];
notes: string;
snapshot: string;
enviz: string[];
model: string[];
finishCount: number;
spec: Attachment[];
};

const FONT_CSS = `@import url('https://fonts.googleapis.com/css2?family=Inter+Tight:wght@400;500;600;700&display=swap');`;
function injectFonts() {
if (document.getElementById('cs-fonts')) return;
const st = document.createElement('style');
st.id = 'cs-fonts';
st.textContent = FONT_CSS;
document.head.appendChild(st);
}

function selName(v: unknown): string {
if (v && typeof v === 'object' && 'name' in (v as Record<string, unknown>)) return String((v as { name: string }).name);
return '';
}

function splitList(s: string): string[] {
return s.split(',').map(x => x.trim()).filter(Boolean);
}

function Tag({ children }: { children: React.ReactNode }): React.ReactElement {
return (
<span style={{ display: 'inline-block', padding: '2px 10px', fontSize: 12, background: PANEL, color: INK, border: `1px solid ${RULE}`, borderRadius: 3 }}>{children}</span>
);
}

function fmtDate(v: string): string {
if (!v) return '';
const d = new Date(v.length <= 10 ? v + 'T00:00:00' : v);
if (Number.isNaN(d.getTime())) return v;
return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

function LuxMark({ size = 72 }: { size?: number }): React.ReactElement {
if (BRAND_LOGO) return <img src={BRAND_LOGO} alt={BRAND_NAME || 'Logo'} style={{ height: size, maxWidth: size * 3, objectFit: 'contain', display: 'block', flexShrink: 0 }} />;
return (
<svg width={size} height={size} viewBox="0 0 40 40" aria-label="Cornerstake HQ" style={{ flexShrink: 0 }}>
<rect x="7" y="7" width="26" height="26" fill="none" stroke="#B7BAB3" strokeWidth="1.5" strokeDasharray="3 3" />
<rect x="3" y="3" width="8" height="8" fill="#14171A" /><rect x="29" y="3" width="8" height="8" fill="#14171A" /><rect x="29" y="29" width="8" height="8" fill="#14171A" />
<rect x="3" y="29" width="8" height="8" fill={DEFAULT_ACCENT} />
</svg>
);
}

function StatusPill({ name, choices, onChange }: { name: string; choices?: { id: string; name: string }[]; onChange?: (choiceId: string) => void }): React.ReactElement {
if (choices && choices.length && onChange) {
const cur = choices.find(c => c.name === name);
return (
<select
value={cur?.id ?? ''}
onChange={e => { if (e.target.value) onChange(e.target.value); }}
title="Change status"
style={{
padding: '3px 10px', borderRadius: 999, fontSize: 13, fontFamily: BODY_FONT, color: ATTN,
border: `1.5px dashed ${ATTN}`, fontWeight: 600, background: 'transparent', cursor: 'pointer', maxWidth: '100%',
}}
>
{!cur && <option value="">{'— Set status —'}</option>}
{choices.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
</select>
);
}
if (!name) return <span style={{ color: MUTED }}>{'—'}</span>;
return (
<span style={{
display: 'inline-block', padding: '3px 12px', borderRadius: 999, fontSize: 13, whiteSpace: 'nowrap',
fontFamily: BODY_FONT, color: ATTN, border: `1.5px dashed ${ATTN}`, fontWeight: 600,
}}>{name}</span>
);
}

function thumbOf(a: Attachment | undefined): string {
if (!a) return '';
if ((a.type ?? '').startsWith('image/')) return a.thumbnails?.small?.url ?? a.thumbnails?.large?.url ?? a.url;
return a.thumbnails?.small?.url ?? a.thumbnails?.large?.url ?? '';
}

function Thumb({ files, label, onOpen, big }: { files: Attachment[]; label: string; onOpen: () => void; big?: boolean }): React.ReactElement {
const first = files[0];
const src = big && first && (first.type ?? '').startsWith('image/') ? first.url : thumbOf(first);
const w: number | string = big ? 'min(640px, 100%)' : 150;
const h: number | string = big ? 'auto' : 100;
return (
<div style={{ width: w, flexShrink: big ? 1 : 0, flex: big ? '1 1 420px' : undefined, maxWidth: big ? 640 : undefined, minWidth: 0 }}>
<div style={{ ...EYEBROW, fontSize: 10, marginBottom: 6 }}>{label}</div>
{first ? (
<button
type="button"
onClick={onOpen}
title={`View ${label.toLowerCase()}`}
style={{ position: 'relative', width: '100%', height: h, minHeight: big ? 200 : undefined, padding: 0, border: `1.5px solid ${RULE_STRONG}`, background: PANEL, cursor: 'pointer', display: 'block' }}
>
{src ? (
<img src={src} alt={first.filename} loading="lazy" decoding="async" style={{ width: '100%', height: big ? 'auto' : '100%', objectFit: big ? 'contain' : 'cover', display: 'block' }} />
) : (
<span style={{ fontFamily: HEAD_FONT, fontWeight: 600, fontSize: 16, letterSpacing: '0.16em', color: INK }}>FILE</span>
)}
{files.length > 1 && (
<span style={{
position: 'absolute', top: 6, right: 6, minWidth: 22, height: 22, borderRadius: 11, background: ORANGE, color: INK,
fontSize: 12, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '0 5px', boxSizing: 'border-box',
}}>{files.length}</span>
)}
</button>
) : (
<div style={{
width: '100%', height: big ? 200 : 100, boxSizing: 'border-box', border: `1.5px dashed ${RULE_STRONG}`, color: MUTED,
display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, textAlign: 'center', padding: 8,
}}>None yet</div>
)}
</div>
);
}

function Viewer({ title, files, onClose }: { title: string; files: Attachment[]; onClose: () => void }): React.ReactElement {
const isMobile = useIsMobile();
useEffect(() => {
const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
window.addEventListener('keydown', onKey);
return () => window.removeEventListener('keydown', onKey);
}, [onClose]);
return (
<div onClick={onClose} style={{ position: 'fixed', inset: 0, background: 'rgba(27,27,27,0.7)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: isMobile ? 8 : 24 }}>
<div onClick={e => e.stopPropagation()} style={{ background: '#fff', width: 'min(960px, 100%)', maxHeight: '100%', display: 'flex', flexDirection: 'column', fontFamily: BODY_FONT, borderTop: `6px solid ${ORANGE}` }}>
<div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16, padding: isMobile ? '12px 14px' : '16px 24px', borderBottom: `3px solid ${INK}` }}>
<div>
<div style={EYEBROW}>Rendering</div>
<div style={{ fontFamily: HEAD_FONT, fontWeight: 600, fontSize: isMobile ? 18 : 24, marginTop: 4 }}>{title}</div>
</div>
<button type="button" onClick={onClose} style={{ ...INPUT, cursor: 'pointer', fontSize: 14, padding: '6px 14px' }}>Close</button>
</div>
<div style={{ overflowY: 'auto', padding: isMobile ? 12 : 24, display: 'flex', flexDirection: 'column', gap: 28 }}>
{files.map(f => {
const isImage = (f.type ?? '').startsWith('image/');
const src = isImage ? f.url : (f.thumbnails?.large?.url ?? f.thumbnails?.small?.url ?? '');
return (
<div key={f.id}>
<div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 16, marginBottom: 10, flexWrap: 'wrap' }}>
<div style={{ fontWeight: 600, fontSize: 15, wordBreak: 'break-word' }}>{f.filename}</div>
<a href={f.url} target="_blank" rel="noopener noreferrer" style={{ color: INK, fontSize: 14, textDecoration: 'underline', textDecorationColor: ORANGE, textUnderlineOffset: 3 }}>
Open full file
</a>
</div>
{src ? (
<img src={src} alt={f.filename} loading="lazy" decoding="async" style={{ display: 'block', maxWidth: '100%', margin: '0 auto', border: `1px solid ${RULE}` }} />
) : (
<div style={{ background: PANEL, color: MUTED, padding: 32, textAlign: 'center', fontSize: 14 }}>No preview available. Use Open full file.</div>
)}
</div>
);
})}
</div>
</div>
</div>
);
}

function CopyPromptButton({ text }: { text: string }): React.ReactElement {
const [state, setState] = useState<'idle' | 'copied' | 'failed'>('idle');
async function copy() {
try {
await navigator.clipboard.writeText(text);
setState('copied');
} catch {
try {
const ta = document.createElement('textarea');
ta.value = text;
ta.style.position = 'fixed';
ta.style.opacity = '0';
document.body.appendChild(ta);
ta.select();
const ok = document.execCommand('copy');
document.body.removeChild(ta);
setState(ok ? 'copied' : 'failed');
} catch {
setState('failed');
}
}
setTimeout(() => setState('idle'), 1800);
}
return (
<button
type="button"
onClick={copy}
disabled={!text}
style={{ ...BTN, background: INK, color: '#fff', opacity: text ? 1 : 0.4, cursor: text ? 'pointer' : 'not-allowed' }}
>
{state === 'copied' ? 'Copied' : state === 'failed' ? 'Copy failed' : 'Copy prompt'}
</button>
);
}

function RenderingCard({ row, onView, onOpen, statusChoices, onStatusChange }: {
row: Row;
statusChoices?: { id: string; name: string }[];
onStatusChange?: (choiceId: string) => void;
onView: (title: string, files: Attachment[]) => void;
onOpen: () => void;
}): React.ReactElement {
const isMobile = useIsMobile();
const [showSnap, setShowSnap] = useState(false);
const linkStyle: React.CSSProperties = { color: INK, fontSize: 14, textDecoration: 'underline', textDecorationColor: ORANGE, textUnderlineOffset: 3 };
return (
<div style={{ display: 'flex', gap: isMobile ? 14 : 24, alignItems: 'flex-start', flexWrap: 'wrap', padding: '18px 0', borderBottom: `1px solid ${RULE}`, contentVisibility: 'auto', containIntrinsicSize: 'auto 180px' }}>
<div style={{ flex: '1 1 280px', minWidth: isMobile ? '100%' : 240 }}>
<div style={{ fontFamily: HEAD_FONT, fontWeight: 600, fontSize: 22, lineHeight: 1.2, marginBottom: 10 }}>{row.name || 'Untitled rendering'}</div>
<div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap', marginBottom: 10 }}>
<StatusPill name={row.status} choices={statusChoices} onChange={onStatusChange} />
<span style={{ fontSize: 14, color: row.received ? INK : MUTED }}>
{row.received ? `Received ${fmtDate(row.received)}` : 'Not received yet'}
</span>
{SHOW_SPEC && row.finishCount > 0 && (
<span style={{ fontSize: 14, color: MUTED }}>{row.finishCount} finish {row.finishCount === 1 ? 'selection' : 'selections'}</span>
)}
</div>
{row.rooms.length > 0 && (
<div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 10 }}>
{row.rooms.map(t => <Tag key={t}>{t}</Tag>)}
</div>
)}
{row.notes && (
<div style={{ fontSize: 14, lineHeight: 1.5, color: INK, background: PANEL, borderLeft: `4px solid ${ORANGE}`, padding: '8px 12px', marginBottom: 10, whiteSpace: 'pre-wrap' }}>
{row.notes.length > 220 ? row.notes.slice(0, 218) + '…' : row.notes}
</div>
)}
{(row.enviz.length > 0 || row.model.length > 0) && (
<div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', marginBottom: 10 }}>
{row.enviz.filter(u => /^https?:/i.test(u)).slice(0, 2).map((u, i) => (
<a key={u} href={u} target="_blank" rel="noopener noreferrer" style={linkStyle}>Enviz view{row.enviz.length > 1 ? ` ${i + 1}` : ''}</a>
))}
{row.model.filter(u => /^https?:/i.test(u)).slice(0, 1).map(u => (
<a key={u} href={u} target="_blank" rel="noopener noreferrer" style={linkStyle}>Enviz model</a>
))}
</div>
)}
{row.snapshot && (
<div style={{ marginBottom: 10 }}>
<button type="button" onClick={() => setShowSnap(s => !s)} style={{ ...linkStyle, background: 'none', border: 'none', padding: 0, cursor: 'pointer', fontFamily: BODY_FONT }}>
{showSnap ? 'Hide finish snapshot' : 'Show finish snapshot'}
</button>
{showSnap && (
<div style={{ fontSize: 14, lineHeight: 1.5, whiteSpace: 'pre-wrap', marginTop: 8, color: INK }}>{row.snapshot}</div>
)}
</div>
)}
<div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
<CopyPromptButton text={row.prompt} />
<button type="button" style={BTN} onClick={onOpen}>Open record</button>
</div>
</div>
<Thumb files={row.source} label="Source screenshot" onOpen={() => onView(`${row.name} — source screenshot`, row.source)} />
<Thumb big files={row.image} label="Rendering" onOpen={() => onView(`${row.name} — rendering`, row.image)} />
{SHOW_SPEC && <Thumb files={row.spec} label="Spec sheet" onOpen={() => onView(`${row.name} — spec sheet`, row.spec)} />}
</div>
);
}

function RenderingBoard(): React.ReactElement {
const isMobile = useIsMobile();
useEffect(() => { injectFonts(); }, []);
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
const table = base.getTableByIdIfExists(TABLE_ID);
const records = useRecords(table, { fields: [F_NAME, F_STATUS, F_RECEIVED, F_IMAGE, F_SOURCE, F_PROMPT, F_JOB, F_JOB_STAT, F_ROOMS, F_ENVIZ_URL, F_ENVIZ_MODEL, F_NOTES, F_SNAPSHOT, F_FINISH, F_SPEC] });

const jobTable = base.getTableByIdIfExists(JOB_TABLE_ID);
const jobRecords = useRecords(jobTable, { fields: [F_JOB_NAME, F_JOB_SELECTION] });
const selChoices = useMemo(() => {
const f = jobTable?.getFieldByIdIfExists(F_JOB_SELECTION);
const opts = f?.config?.options as { choices?: { id: string; name: string }[] } | undefined;
return opts?.choices ?? [];
}, [jobTable]);

const statusChoices = useMemo(() => {
const f = table?.getFieldByIdIfExists(F_STATUS);
const opts = f?.config?.options as { choices?: { id: string; name: string }[] } | undefined;
return opts?.choices;
}, [table]);

const roomChoices = useMemo(() => {
const f = table?.getFieldByIdIfExists(F_ROOMS);
const opts = f?.config?.options as { choices?: { id: string; name: string }[] } | undefined;
return opts?.choices ?? [];
}, [table]);

const [viewer, setViewer] = useState<{ title: string; files: Attachment[] } | null>(null);
const [jobFilter, setJobFilter] = useState<string>('');
const [tab, setTab] = useState<string>('');
const [collapsed, setCollapsed] = useState<Set<string>>(() => new Set());
const toggleJob = (job: string) => setCollapsed(prev => {
const next = new Set(prev);
if (next.has(job)) next.delete(job); else next.add(job);
return next;
});

const rows: Row[] = useMemo(() => {
return (records ?? []).map(r => {
const jobs = r.getCellValue(F_JOB) as LinkVal[] | null;
return {
id: r.id,
name: r.getCellValueAsString(F_NAME),
status: selName(r.getCellValue(F_STATUS)),
received: String(r.getCellValue(F_RECEIVED) ?? ''),
job: jobs && jobs.length ? jobs.map(j => j.name).join(', ') : 'No property',
jobIds: jobs ? jobs.map(j => j.id) : [],
image: (r.getCellValue(F_IMAGE) as Attachment[] | null) ?? [],
source: (r.getCellValue(F_SOURCE) as Attachment[] | null) ?? [],
prompt: r.getCellValueAsString(F_PROMPT),
rooms: ((r.getCellValue(F_ROOMS) as { name: string }[] | null) ?? []).map(x => x.name),
notes: r.getCellValueAsString(F_NOTES),
snapshot: r.getCellValueAsString(F_SNAPSHOT),
enviz: splitList(r.getCellValueAsString(F_ENVIZ_URL)),
model: splitList(r.getCellValueAsString(F_ENVIZ_MODEL)),
finishCount: ((r.getCellValue(F_FINISH) as LinkVal[] | null) ?? []).length,
spec: (r.getCellValue(F_SPEC) as Attachment[] | null) ?? [],
};
});
}, [records]);

const jobOptions = useMemo(() => Array.from(new Set(rows.map(r => r.job))).sort((a, b) => a.localeCompare(b)), [rows]);

const inJob = rows.filter(r => !!jobFilter && r.job === jobFilter);
const countFor = (status: string) => inJob.filter(r => r.status === status).length;
const visible = inJob.filter(r => !tab || r.status === tab);

const groups = useMemo(() => {
const map = new Map<string, Row[]>();
visible.forEach(r => {
if (!map.has(r.job)) map.set(r.job, []);
map.get(r.job)!.push(r);
});
return Array.from(map.entries())
.sort((a, b) => a[0].localeCompare(b[0]))
.map(([job, list]) => [job, list.sort((a, b) => a.name.localeCompare(b.name))] as [string, Row[]]);
}, [visible]);

const [adding, setAdding] = useState(false);
const [newName, setNewName] = useState('');
const [newRooms, setNewRooms] = useState<string[]>([]);
const [addError, setAddError] = useState('');
const jobIdsForFilter = rows.find(r => r.job === jobFilter && r.jobIds.length > 0)?.jobIds ?? [];
async function addView() {
if (!table) return;
if (newRooms.length === 0) { setAddError('Select at least one room shown.'); return; }
if (jobIdsForFilter.length === 0) { setAddError('Select a property first.'); return; }
const name = newName.trim() || newRooms.map(id => roomChoices.find(c => c.id === id)?.name ?? '').filter(Boolean).join(' + ');
try {
setAddError('');
const fields: Record<string, unknown> = { [F_VIEW_NAME]: name, [F_JOB]: jobIdsForFilter.map(id => ({ id })) };
const startChoice = statusChoices?.find(c => c.name === 'Not Started');
fields[F_ROOMS] = newRooms.map(id => ({ id }));
if (startChoice) fields[F_STATUS] = { id: startChoice.id };
await table.createRecordAsync(fields as never);
setNewName('');
setNewRooms([]);
setAdding(false);
setTab('');
} catch (e) {
setAddError("Couldn't add the rendering: " + (e instanceof Error ? e.message : 'you may not have permission to create records here.'));
}
}

const chip = (active: boolean): React.CSSProperties => ({
...INPUT, fontSize: 13, padding: '7px 14px', cursor: 'pointer', borderRadius: 999,
background: active ? INK : '#fff', color: active ? '#fff' : INK, borderColor: active ? INK : RULE_STRONG, fontWeight: 600,
});

return (
<div style={{ fontFamily: BODY_FONT, color: INK, background: '#fff', minHeight: '100%', padding: isMobile ? '14px 12px' : '24px 20px', boxSizing: 'border-box' }}>
<div style={{ display: 'flex', alignItems: 'center', gap: isMobile ? 14 : 28, flexWrap: 'wrap', paddingBottom: isMobile ? 16 : 26 }}>
<LuxMark size={isMobile ? 52 : 76} />
<div style={{ flex: isMobile ? '1 1 0' : '1 1 320px', minWidth: 0 }}>
<div style={{ ...EYEBROW, fontSize: isMobile ? 11 : 14, letterSpacing: isMobile ? '0.14em' : '0.24em', marginBottom: 6 }}>{EYEBROW_TEXT}{BRAND_NAME ? ` · ${BRAND_NAME}` : ''}</div>
<h1 style={{ margin: 0, fontFamily: HEAD_FONT, fontWeight: 600, fontSize: isMobile ? 26 : 44, lineHeight: 1.1, letterSpacing: '-0.02em', overflowWrap: 'anywhere' }}>
{PAGE_TITLE}
</h1>
</div>
<div style={{ width: isMobile ? '100%' : undefined }}>
<div style={{ ...EYEBROW, marginBottom: 6 }}>Property</div>
<select value={jobFilter} onChange={e => setJobFilter(e.target.value)} style={{ ...INPUT, minWidth: isMobile ? 0 : 280, width: isMobile ? '100%' : undefined }}>
<option value="">Select a property…</option>
{jobOptions.map(j => <option key={j} value={j}>{j}</option>)}
</select>
</div>
</div>
<div style={{ height: 4, background: INK, marginBottom: 20 }} />

{jobFilter && jobIdsForFilter.length > 0 && (() => {
const jobRec = (jobRecords ?? []).find(r => r.id === jobIdsForFilter[0]);
const cur = selName(jobRec?.getCellValue(F_JOB_SELECTION));
const curId = selChoices.find(c => c.name === cur)?.id ?? '';
const canEdit = !!jobTable && !!jobRec && jobTable.hasPermissionToUpdateRecord(jobRec, { [F_JOB_SELECTION]: undefined });
return (
<div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap', marginBottom: 20 }}>
<div style={EYEBROW}>Selection status</div>
<select
value={curId}
disabled={!canEdit}
onChange={e => {
if (!jobTable || !jobRec) return;
jobTable.updateRecordAsync(jobRec, { [F_JOB_SELECTION]: e.target.value ? { id: e.target.value } : null } as never).catch(() => {});
}}
style={{ ...INPUT, minWidth: isMobile ? 0 : 260, width: isMobile ? '100%' : undefined }}
>
<option value="">{'— Not set —'}</option>
{selChoices.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
</select>
</div>
);
})()}

{!table && (
<div style={{ background: '#FBE9E7', color: '#8A1C0E', padding: '10px 14px', marginBottom: 16, fontSize: 14 }}>
The Renderings table isn't available to this page.
</div>
)}

<div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12, marginBottom: 6 }}>
<div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
<button type="button" style={chip(tab === '')} onClick={() => setTab('')}>All ({inJob.length})</button>
{TABS.map(t => (
<button key={t.status} type="button" style={chip(tab === t.status)} onClick={() => setTab(t.status)}>{t.label} ({countFor(t.status)})</button>
))}
</div>
<div style={{ color: MUTED, fontSize: isMobile ? 13 : 14 }}>Properties in Planning or Under Construction</div>
</div>

{(
<div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap', marginTop: 14 }}>
{adding ? (
<>
<input
autoFocus
value={newName}
onChange={e => setNewName(e.target.value)}
onKeyDown={e => { if (e.key === 'Enter') addView(); if (e.key === 'Escape') { setAdding(false); setNewName(''); setNewRooms([]); } }}
aria-label="Room or rendering name" placeholder="Name (optional, defaults to the selected rooms)"
style={{ ...INPUT, minWidth: 240 }}
/>
<div style={{ flexBasis: '100%', display: 'flex', gap: 6, flexWrap: 'wrap', alignItems: 'center' }}>
<span style={{ fontSize: 13, color: MUTED, marginRight: 4 }}>Rooms shown (required):</span>
{roomChoices.map(c => {
const on = newRooms.includes(c.id);
return (
<button key={c.id} type="button" style={chip(on)} onClick={() => setNewRooms(prev => on ? prev.filter(x => x !== c.id) : [...prev, c.id])}>{c.name}</button>
);
})}
</div>
<button type="button" style={{ ...BTN, background: INK, color: '#fff', opacity: newRooms.length ? 1 : 0.4 }} disabled={newRooms.length === 0} onClick={addView}>Add</button>
<button type="button" style={BTN} onClick={() => { setAdding(false); setNewName(''); setNewRooms([]); setAddError(''); }}>Cancel</button>
</>
) : (
<button type="button" disabled={!jobFilter || jobIdsForFilter.length === 0} title={jobFilter ? undefined : 'Select a property first'} style={{ ...BTN, minHeight: 44, background: ORANGE, color: INK, borderColor: ORANGE, opacity: jobFilter && jobIdsForFilter.length ? 1 : 0.5, cursor: jobFilter ? 'pointer' : 'not-allowed' }} onClick={() => setAdding(true)}>+ Add room / rendering</button>
)}
{addError && <span style={{ color: '#8A1C0E', fontSize: 14 }}>{addError}</span>}
</div>
)}

{!jobFilter ? (
<div style={{ padding: '48px 0', color: MUTED, fontSize: 17, borderTop: `3px solid ${INK}`, marginTop: 14, textAlign: 'center' }}>
Select a property above to load its renderings.
</div>
) : groups.length === 0 ? (
<div style={{ padding: '48px 0', color: MUTED, fontSize: 17, borderTop: `3px solid ${INK}`, marginTop: 14, textAlign: 'center' }}>
{EMPTY_TEXT}
</div>
) : (
groups.map(([job, list]) => (
<div key={job} style={{ marginTop: 28 }}>
<button
type="button"
onClick={() => toggleJob(job)}
aria-expanded={!collapsed.has(job)}
title={collapsed.has(job) ? 'Expand' : 'Collapse'}
style={{ display: 'flex', alignItems: 'center', gap: 14, width: '100%', paddingTop: 0, paddingLeft: 0, paddingRight: 0, paddingBottom: 10, background: 'none', border: 'none', borderBottom: `3px solid ${INK}`, cursor: 'pointer', textAlign: 'left', color: INK, fontFamily: BODY_FONT }}
>
<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" style={{ flexShrink: 0, transform: collapsed.has(job) ? 'rotate(-90deg)' : 'rotate(0deg)', transition: 'transform 0.15s ease' }}>
<path d="M3 5.5 L8 11 L13 5.5 Z" fill={ORANGE} />
</svg>
<h2 style={{ margin: 0, fontFamily: HEAD_FONT, fontWeight: 600, fontSize: isMobile ? 19 : 24, letterSpacing: '-0.01em', minWidth: 0, overflowWrap: 'anywhere' }}>{job}</h2>
<span style={{ fontSize: 15, color: MUTED }}>{list.length} {list.length === 1 ? 'rendering' : 'renderings'}</span>
</button>
{!collapsed.has(job) && list.map(row => (
<RenderingCard
key={row.id}
row={row}
onView={(title, files) => setViewer({ title, files })}
statusChoices={statusChoices}
onStatusChange={choiceId => {
const rec = (records ?? []).find(x => x.id === row.id);
if (rec && table) table.updateRecordAsync(rec, { [F_STATUS]: { id: choiceId } }).catch(() => {});
}}
onOpen={() => {
const rec = (records ?? []).find(x => x.id === row.id);
if (rec) expandRecord(rec);
}}
/>
))}
</div>
))
)}

{viewer && <Viewer title={viewer.title} files={viewer.files} onClose={() => setViewer(null)} />}

<div style={{ marginTop: 40 }}>
<div style={{ padding: '20px 0 22px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 24, flexWrap: 'wrap' }}>
<div style={{ fontWeight: 700, fontSize: 14, letterSpacing: '0.26em', textTransform: 'uppercase' }}>Cornerstake HQ</div>
<div style={{ fontSize: 14, color: MUTED, flex: '1 1 300px', textAlign: 'center' }}>
{BRAND_NAME ? `Prepared for ${BRAND_NAME} · ` : ''}Internal document
</div>
</div>
<div style={{ height: 14, background: ORANGE }} />
</div>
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

initializeBlock({ interface: () => <RenderingBoard /> });
