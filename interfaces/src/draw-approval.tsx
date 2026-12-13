import { useSyncExternalStore as useSyncExternalStoreMB } from 'react';
import React, { useState, useMemo, useEffect } from 'react';
import {
initializeBlock,
useBase,
useRecords,
} from '@airtable/blocks/interface/ui';

// ── Table IDs ─────────────────────────────────────────────────────────
const DRAWS_TABLE_ID = 'tblQOVRvIFmycP2Si';
const CR_TABLE_ID = 'tbluzVOV4rKdyiOuZ';

// ── Draw fields ───────────────────────────────────────────────────────
const D_NUM = 'fldwZxchpCQJyLQrt';
const D_JOB = 'fld1Shq1fol90YQlT';
const D_DATE = 'fldrVyJEn57FXPMy0';
const D_TOTAL = 'fldE7PwgBLkcvPFOe';
const D_MISS_REC = 'fld9cFBfhTUVyW6He';
const D_MISS_LN = 'fldUkAanvCfmWBKAl';
const D_BANK = 'fldy4AUzzGhaxhBew';
const D_CR_ATT = 'fldunqBoKCoCod3aa';
const D_STATUS = 'fldW0z4Kgh7MGQsFV';
const D_SUBMIT = 'fldray4E8BlUWmmNv';
const D_NO_LENDER = 'fld5p8gmJPMpbvhGd';
const D_FUNDED_D = 'fld8V25FdzSx913d2';
const D_CR = 'fldzjIm9rSMUPCEVg';
const D_APPROVAL = 'fld9gOJlK6zkPQhO8';
const D_FUNDED = 'fld0FdYYnP4JFdQir';
const D_VARIANCE = 'fldX6Vmpzw01Gm1bF';
const D_NOTES = 'fldM6qMeyziak5eSi';

// ── Check Register fields ─────────────────────────────────────────────
const CR_DATE = 'fldOQk1zGX6568DW4';
const CR_AMOUNT = 'fld45ZMQrojbbWUqP';
const CR_CHECK_N = 'fldhvDZSEX0uxxAOG';
const CR_PAY_TO = 'fldmzOr06NKLmE6fC';
const CR_INVOICE = 'fldTSwA3j5iOovnfl';
const CR_SUB_NAME = 'fldfB52ABzy33CkPo';
const CR_BUDGET = 'fldAn8FAS69tbVFOd';
const CR_DRAW_NUM = 'fldXIzc0hadz4PeRf';
const CR_DRAW_LINK = 'fldFjpgv2fhtTLQy4';
const CR_APPROVED = 'fldhsOFuFcmjFe6ze';
const CR_RECEIPT = 'fldLwybPf2OhgV3Xq';
const CR_DESC = 'fldBcdLXI9kZiX4Ok';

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
const GOOD = '#2F6B3A';

const HEAD_FONT = "'Inter Tight', Inter, 'Segoe UI', system-ui, sans-serif";
const BODY_FONT = "'Inter Tight', Inter, 'Segoe UI', system-ui, sans-serif";
const PAGE_X = 40;

const EYEBROW: React.CSSProperties = {
fontSize: 12, fontWeight: 600, letterSpacing: '0.22em', textTransform: 'uppercase', color: MUTED,
};
const TH: React.CSSProperties = {
padding: '10px 12px', fontSize: 12, fontWeight: 700, letterSpacing: '0.18em',
textTransform: 'uppercase', color: MUTED, borderBottom: `1.5px solid ${RULE_STRONG}`, whiteSpace: 'nowrap', textAlign: 'left',
};
const TD: React.CSSProperties = {
padding: '11px 12px', borderBottom: `1px solid ${RULE}`, fontSize: 15, color: INK, verticalAlign: 'middle',
};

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

function Chip({ children, variant = 'outline' }: { children: React.ReactNode; variant?: 'outline' | 'solid' | 'open' }): React.ReactElement {
const styles: Record<string, React.CSSProperties> = {
outline: { background: 'transparent', color: INK, border: `1.5px solid ${INK}` },
solid: { background: INK, color: '#fff', border: `1.5px solid ${INK}` },
open: { background: 'transparent', color: ATTN, border: `1.5px dashed ${ATTN}`, fontWeight: 600 },
};
return (
<span style={{ display: 'inline-block', padding: '3px 14px', borderRadius: 999, fontSize: 14, lineHeight: 1.5, whiteSpace: 'nowrap', fontFamily: BODY_FONT, ...styles[variant] }}>{children}</span>
);
}

// ── Formatters ────────────────────────────────────────────────────────
function fmt(val: number | null | undefined): string {
if (val == null || Number.isNaN(val as number)) return '$0';
return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(val as number);
}
function fmtCents(val: number): string {
return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(val);
}
function parseNum(val: unknown): number {
if (val == null) return 0;
if (typeof val === 'number') return val;
const n = parseFloat(String(val).replace(/[$,]/g, ''));
return Number.isNaN(n) ? 0 : n;
}
function fmtDate(dateStr: string | null | undefined): string {
if (!dateStr) return '—';
const d = new Date(dateStr.length <= 10 ? dateStr + 'T00:00:00' : dateStr);
if (Number.isNaN(d.getTime())) return dateStr;
return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

type Attachment = { id: string; url: string; filename: string; size?: number; type?: string };
type LabeledAttachment = Attachment & { label?: string };

// ── Status vocab ──────────────────────────────────────────────────────
const STAGES = ['In Process', 'Ready for Review'] as const;
const STAGE_LABEL: Record<string, string> = { 'In Process': 'In Process', 'Ready for Review': 'Needs Approval' };
const APPROVAL_OPTIONS = ['New', 'Revised', 'Need Changes', 'Approved'];
const APPROVAL_LABEL: Record<string, string> = { 'Need Changes': 'Needs Revisions' };

// ── Full-size attachment viewer ───────────────────────────────────────
function FullAttachment({ att }: { att: LabeledAttachment }): React.ReactElement {
const [tall, setTall] = useState(false);
const isImg = att.type?.startsWith('image/') || /\.(jpg|jpeg|png|gif|webp)$/i.test(att.filename);
const isPdf = att.type === 'application/pdf' || att.filename.toLowerCase().endsWith('.pdf');
const linkStyle: React.CSSProperties = {
...EYEBROW, fontSize: 11, color: INK, fontWeight: 700, textDecoration: 'underline', cursor: 'pointer', background: 'none', border: 'none', padding: 0, fontFamily: BODY_FONT,
};
return (
<div style={{ marginTop: 22 }}>
<div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 16, flexWrap: 'wrap', padding: '8px 0 10px' }}>
<div style={{ minWidth: 0 }}>
{att.label && <div style={{ ...EYEBROW, fontSize: 11, color: ATTN, marginBottom: 3 }}>{att.label}</div>}
<div style={{ fontSize: 15, fontWeight: 600, wordBreak: 'break-word' }}>{att.filename}</div>
</div>
<div style={{ display: 'flex', gap: 18, alignItems: 'center' }}>
{isPdf && <button type="button" style={linkStyle} onClick={() => setTall(t => !t)}>{tall ? 'Standard height' : 'Extra tall'}</button>}
<a href={att.url} target="_blank" rel="noopener noreferrer" style={linkStyle}>Open in new tab</a>
</div>
</div>
<div style={{ border: `1.5px solid ${RULE_STRONG}`, background: '#fff' }}>
{isImg ? (
<img src={att.url} alt={att.filename} style={{ width: '100%', height: 'auto', display: 'block' }} />
) : isPdf ? (
<iframe
title={att.filename}
src={att.url}
style={{ width: '100%', height: tall ? 2600 : 1300, border: 'none', display: 'block' }}
/>
) : (
<div style={{ padding: 28, color: MUTED, fontSize: 15 }}>
This file type can't be previewed here. <a href={att.url} target="_blank" rel="noopener noreferrer" style={{ color: INK, fontWeight: 600 }}>Open {att.filename}</a>
</div>
)}
</div>
</div>
);
}

function FullAttachmentList({ attachments, label }: { attachments: LabeledAttachment[]; label: string }): React.ReactElement {
if (!attachments.length) {
return <div style={{ padding: '16px 0', color: MUTED, fontSize: 15, borderBottom: `1px solid ${RULE}` }}>No {label} attached</div>;
}
return <div>{attachments.map(a => <FullAttachment key={(a.label ?? '') + a.id} att={a} />)}</div>;
}

// ── SectionCard / KpiCard ─────────────────────────────────────────────
function SectionCard({ title, sub, children, actions }: { title: string; sub?: string; children: React.ReactNode; actions?: React.ReactNode }): React.ReactElement {
const isMobile = useIsMobile();
return (
<div style={{ marginBottom: isMobile ? 28 : 44 }}>
<div style={{
display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap',
paddingBottom: 12, borderBottom: `3px solid ${INK}`,
}}>
<div style={{ display: 'flex', alignItems: 'baseline', gap: 14, flexWrap: 'wrap', minWidth: 0 }}>
<span style={{ width: 10, height: 10, background: ORANGE, display: 'inline-block', flexShrink: 0, alignSelf: 'center' }} />
<h2 style={{ margin: 0, fontFamily: HEAD_FONT, fontWeight: 600, fontSize: isMobile ? 20 : 24, letterSpacing: '-0.01em', color: INK }}>{title}</h2>
{sub && <span style={{ fontSize: 15, color: MUTED }}>{sub}</span>}
</div>
{actions && <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>{actions}</div>}
</div>
<div>{children}</div>
</div>
);
}

function KpiCard({ label, value, tone = 'default', small }: { label: string; value: string; tone?: 'default' | 'primary' | 'warn'; small?: boolean }): React.ReactElement {
const isMobile = useIsMobile();
const bar = tone === 'primary' ? ORANGE : tone === 'warn' ? ATTN : INK;
return (
<div style={{ background: PANEL, padding: isMobile ? '12px 12px 14px' : '16px 18px 18px', flex: '1 1 150px', minWidth: isMobile ? 0 : 130, borderTop: `3px solid ${bar}` }}>
<div style={{ ...EYEBROW, fontSize: 11, marginBottom: 10 }}>{label}</div>
<div style={{ fontFamily: HEAD_FONT, fontWeight: 500, fontSize: isMobile ? (small ? 15 : 20) : (small ? 18 : 26), color: tone === 'warn' ? ATTN : INK, lineHeight: 1.15, whiteSpace: 'nowrap' }}>{value}</div>
</div>
);
}

const BTN: React.CSSProperties = {
padding: '9px 16px', borderRadius: 8, fontSize: 12, fontWeight: 700, fontFamily: BODY_FONT,
background: INK, color: '#fff', border: `1.5px solid ${INK}`, cursor: 'pointer',
letterSpacing: '0.18em', textTransform: 'uppercase', whiteSpace: 'nowrap',
};
const BTN_GHOST: React.CSSProperties = { ...BTN, background: '#fff', color: INK };

function Segmented({ options, value, onPick, disabled, labelFor }: {
options: string[]; value: string; onPick: (v: string) => void; disabled?: boolean; labelFor?: (v: string) => string;
}): React.ReactElement {
return (
<div style={{ display: 'inline-flex', flexWrap: 'wrap', gap: 8 }}>
{options.map(o => {
const active = o === value;
return (
<button
key={o}
type="button"
disabled={disabled}
onClick={() => { if (!active) onPick(o); }}
style={{
padding: '9px 18px', fontSize: 14, fontFamily: BODY_FONT, fontWeight: 600, borderRadius: 999,
cursor: disabled ? 'not-allowed' : active ? 'default' : 'pointer',
background: active ? (o === 'Approved' ? GOOD : INK) : '#fff',
color: active ? '#fff' : INK,
border: `1.5px solid ${active ? (o === 'Approved' ? GOOD : INK) : RULE_STRONG}`,
opacity: disabled ? 0.6 : 1,
}}
>
{labelFor ? labelFor(o) : o}
</button>
);
})}
</div>
);
}

// ── Main component ────────────────────────────────────────────────────
function DrawApproval(): React.ReactElement {
const isMobile = useIsMobile();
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
const drawsTable = base.getTableByIdIfExists(DRAWS_TABLE_ID);
const crTable = base.getTableByIdIfExists(CR_TABLE_ID);

const drawRecords = useRecords(drawsTable, { fields: [D_NUM, D_JOB, D_DATE, D_TOTAL, D_MISS_REC, D_MISS_LN, D_BANK, D_CR_ATT, D_STATUS, D_SUBMIT, D_NO_LENDER, D_FUNDED_D, D_CR, D_APPROVAL, D_FUNDED, D_VARIANCE, D_NOTES] });
const crRecords = useRecords(crTable, { fields: [CR_SUB_NAME, CR_DATE, CR_AMOUNT, CR_CHECK_N, CR_PAY_TO, CR_BUDGET, CR_INVOICE, CR_DRAW_NUM, CR_DRAW_LINK, CR_APPROVED, CR_RECEIPT, CR_DESC] });

const [selectedDrawId, setSelectedDrawId] = useState<string>('');
const [message, setMessage] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);
const [busy, setBusy] = useState(false);
const [confirmKickId, setConfirmKickId] = useState<string>('');
const [notesDraft, setNotesDraft] = useState<string | null>(null);

useEffect(() => {
const existing = document.getElementById('draw-approval-styles');
if (existing) existing.remove();
const style = document.createElement('style');
style.id = 'draw-approval-styles';
style.textContent = "@import url('https://fonts.googleapis.com/css2?family=Inter+Tight:wght@400;500;600;700&display=swap');";
document.head.appendChild(style);
return () => { const el = document.getElementById('draw-approval-styles'); if (el) el.remove(); };
}, []);

const statusOf = (r: { getCellValue: (f: string) => unknown }): string => (r.getCellValue(D_STATUS) as { name: string } | null)?.name ?? '';
const jobNameOf = (r: { getCellValue: (f: string) => unknown }): string => {
const links = r.getCellValue(D_JOB) as Array<{ id: string; name: string }> | null;
return links?.map(l => l.name).join(', ') ?? '';
};

// Queue: only In Process or Needs approval (Ready for Review)
const queue = useMemo(() => {
if (!drawRecords) return [];
return drawRecords
.filter(r => (STAGES as readonly string[]).includes(statusOf(r)))
.sort((a, b) => {
const sa = statusOf(a) === 'Ready for Review' ? 0 : 1;
const sb = statusOf(b) === 'Ready for Review' ? 0 : 1;
if (sa !== sb) return sa - sb;
const ja = jobNameOf(a).localeCompare(jobNameOf(b));
if (ja !== 0) return ja;
return parseInt(String(a.getCellValue(D_NUM) ?? '0'), 10) - parseInt(String(b.getCellValue(D_NUM) ?? '0'), 10);
});
}, [drawRecords]);

useEffect(() => {
if (queue.length && !queue.some(r => r.id === selectedDrawId)) setSelectedDrawId(queue[0].id);
}, [queue, selectedDrawId]);

useEffect(() => { setNotesDraft(null); setConfirmKickId(''); }, [selectedDrawId]);

const selectedDraw = useMemo(() => queue.find(r => r.id === selectedDrawId) ?? null, [queue, selectedDrawId]);

const drawCRItems = useMemo(() => {
if (!selectedDraw || !crRecords) return [];
const links = selectedDraw.getCellValue(D_CR) as Array<{ id: string }> | null;
if (!Array.isArray(links)) return [];
const ids = new Set(links.map(l => l.id));
return crRecords.filter(r => ids.has(r.id));
}, [selectedDraw, crRecords]);

const canEditDraw = !!drawsTable && drawsTable.hasPermissionToUpdateRecords();
const canEditCR = !!crTable && crTable.hasPermissionToUpdateRecords();

const flash = (kind: 'ok' | 'err', text: string) => {
setMessage({ kind, text });
window.setTimeout(() => setMessage(m => (m && m.text === text ? null : m)), 5000);
};

const saveDrawField = async (fieldId: string, value: unknown, okText: string) => {
if (!drawsTable || !selectedDraw) return;
if (!canEditDraw) { flash('err', "You don't have permission to edit draws."); return; }
setBusy(true);
try {
await drawsTable.updateRecordAsync(selectedDraw, { [fieldId]: value } as never);
flash('ok', okText);
} catch (e) {
flash('err', 'That change could not be saved. Please try again.');
} finally {
setBusy(false);
}
};

const toggleLine = async (id: string, checked: boolean) => {
if (!crTable) return;
const rec = crRecords?.find(r => r.id === id);
if (!rec) return;
if (!canEditCR) { flash('err', "You don't have permission to edit the check register."); return; }
try {
await crTable.updateRecordAsync(rec, { [CR_APPROVED]: checked } as never);
} catch (e) {
flash('err', 'That line could not be updated. Please try again.');
}
};

const setAllLines = async (checked: boolean) => {
if (!crTable) return;
if (!canEditCR) { flash('err', "You don't have permission to edit the check register."); return; }
setBusy(true);
try {
const targets = drawCRItems.filter(r => !!r.getCellValue(CR_APPROVED) !== checked);
for (let i = 0; i < targets.length; i += 50) {
await crTable.updateRecordsAsync(targets.slice(i, i + 50).map(r => ({ id: r.id, fields: { [CR_APPROVED]: checked } })) as never);
}
flash('ok', checked ? 'All lines approved.' : 'All line approvals cleared.');
} catch (e) {
flash('err', 'Some lines could not be updated. Please try again.');
} finally {
setBusy(false);
}
};

const kickBack = async (id: string) => {
if (!crTable) return;
const rec = crRecords?.find(r => r.id === id);
if (!rec) return;
if (!canEditCR) { flash('err', "You don't have permission to edit the check register."); return; }
setBusy(true);
try {
await crTable.updateRecordAsync(rec, {
[CR_DRAW_NUM]: { name: 'Not Drawn Yet' },
[CR_DRAW_LINK]: [],
[CR_APPROVED]: false,
} as never);
setConfirmKickId('');
flash('ok', 'Line moved back to Not Drawn Yet and removed from this draw.');
} catch (e) {
flash('err', 'That line could not be kicked back. Please try again.');
} finally {
setBusy(false);
}
};

// ── Derived values ──────────────────────────────────────────────────
const drawTotal = parseNum(selectedDraw?.getCellValue(D_TOTAL));
const funded = parseNum(selectedDraw?.getCellValue(D_FUNDED));
const variance = parseNum(selectedDraw?.getCellValue(D_VARIANCE));
const missReceipts = parseNum(selectedDraw?.getCellValue(D_MISS_REC));
const missLiens = parseNum(selectedDraw?.getCellValue(D_MISS_LN));
const drawNum = String(selectedDraw?.getCellValue(D_NUM) ?? '');
const drawDate = selectedDraw?.getCellValue(D_DATE) as string | null;
const submitDate = selectedDraw?.getCellValue(D_SUBMIT) as string | null;
const fundedDate = selectedDraw?.getCellValue(D_FUNDED_D) as string | null;
const noLender = !!selectedDraw?.getCellValue(D_NO_LENDER);
const statusVal = selectedDraw ? statusOf(selectedDraw) : '';
const approvalVal = (selectedDraw?.getCellValue(D_APPROVAL) as { name: string } | null)?.name ?? '';
const notes = String(selectedDraw?.getCellValue(D_NOTES) ?? '');
const jobName = selectedDraw ? jobNameOf(selectedDraw) : '';

const bankAttachments = (selectedDraw?.getCellValue(D_BANK) as Attachment[] | null) ?? [];
const crAttachments = (selectedDraw?.getCellValue(D_CR_ATT) as Attachment[] | null) ?? [];

const crLabelById = useMemo(() => {
const m = new Map<string, string>();
for (const r of drawCRItems) {
const sub = (r.getCellValue(CR_SUB_NAME) as { value: string }[] | null)?.[0]?.value ?? 'Line item';
m.set(r.id, `${sub} · ${fmtCents(parseNum(r.getCellValue(CR_AMOUNT)))}`);
}
return m;
}, [drawCRItems]);

// Backup files are read straight from each Check Register entry linked to the selected draw
// (not from the draw's combined lookup field), so only this draw's invoices can appear.
const backupAttachments: LabeledAttachment[] = useMemo(() => {
const out: LabeledAttachment[] = [];
const seen = new Set<string>();
for (const r of drawCRItems) {
const files = r.getCellValue(CR_RECEIPT) as Attachment[] | null;
if (!Array.isArray(files)) continue;
for (const f of files) {
if (!f || typeof f.url !== 'string' || seen.has(r.id + ':' + f.id)) continue;
seen.add(r.id + ':' + f.id);
out.push({ ...f, label: crLabelById.get(r.id) });
}
}
return out;
}, [drawCRItems, crLabelById]);

const crTotal = drawCRItems.reduce((s, r) => s + parseNum(r.getCellValue(CR_AMOUNT)), 0);
const approvedCount = drawCRItems.filter(r => !!r.getCellValue(CR_APPROVED)).length;
const approvedTotal = drawCRItems.reduce((s, r) => s + (r.getCellValue(CR_APPROVED) ? parseNum(r.getCellValue(CR_AMOUNT)) : 0), 0);
const allApproved = drawCRItems.length > 0 && approvedCount === drawCRItems.length;

const subLabel: React.CSSProperties = { ...EYEBROW, color: INK, fontWeight: 700, marginBottom: 10 };

return (
<div style={{ background: '#fff', minHeight: '100%', fontFamily: BODY_FONT, color: INK, display: 'flex', flexDirection: 'column' }}>

{/* HERO */}
<div style={{ padding: isMobile ? '16px 12px 0' : `36px ${PAGE_X}px 0` }}>
<div style={{ display: 'flex', alignItems: 'center', gap: isMobile ? 14 : 28, flexWrap: 'wrap', paddingBottom: isMobile ? 16 : 26 }}>
<LuxMark size={isMobile ? 52 : 76} />
<div style={{ flex: isMobile ? '1 1 0' : '1 1 320px', minWidth: 0 }}>
<div style={{ ...EYEBROW, fontSize: isMobile ? 11 : 14, letterSpacing: isMobile ? '0.14em' : '0.24em', marginBottom: 6 }}>Draw Approval{BRAND_NAME ? ` · ${BRAND_NAME}` : ''}</div>
<div style={{ fontFamily: HEAD_FONT, fontWeight: 600, fontSize: isMobile ? 26 : 40, lineHeight: 1.1, letterSpacing: '-0.02em', overflowWrap: 'anywhere' }}>
{jobName || 'Draws Awaiting Review'}
</div>
</div>
{selectedDraw && (
<div style={{ display: 'flex', gap: isMobile ? 20 : 32, alignItems: 'center', flexWrap: 'wrap', width: isMobile ? '100%' : undefined }}>
<div>
<div style={{ ...EYEBROW, marginBottom: 8 }}>Draw</div>
<div style={{ fontFamily: HEAD_FONT, fontWeight: 500, fontSize: 22 }}>#{drawNum}</div>
</div>
<div>
<div style={{ ...EYEBROW, marginBottom: 8 }}>Status</div>
<Chip variant={statusVal === 'In Process' ? 'open' : 'outline'}>{STAGE_LABEL[statusVal] ?? statusVal}</Chip>
</div>
</div>
)}
</div>
<div style={{ height: 4, background: INK }} />
</div>

{/* QUEUE */}
<div style={{ padding: isMobile ? '14px 12px' : `18px ${PAGE_X}px`, background: PANEL, borderBottom: `1px solid ${RULE}` }}>
<div style={{ ...EYEBROW, marginBottom: 12 }}>{queue.length} draw{queue.length !== 1 ? 's' : ''} in process or awaiting approval</div>
<div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
{queue.map(r => {
const active = r.id === selectedDrawId;
const st = statusOf(r);
return (
<button
key={r.id}
type="button"
onClick={() => setSelectedDrawId(r.id)}
style={{
textAlign: 'left', cursor: 'pointer', fontFamily: BODY_FONT,
background: active ? INK : '#fff', color: active ? '#fff' : INK,
border: `1.5px solid ${active ? INK : RULE_STRONG}`,
borderTop: `4px solid ${st === 'Ready for Review' ? ORANGE : active ? '#fff' : RULE_STRONG}`,
padding: '10px 16px', minWidth: isMobile ? 0 : 190, flex: isMobile ? '1 1 100%' : undefined,
}}
>
<div style={{ fontSize: 15, fontWeight: 700 }}>{jobNameOf(r) || 'Draw'}</div>
<div style={{ fontSize: 13, marginTop: 3, opacity: 0.85 }}>
Draw #{String(r.getCellValue(D_NUM) ?? '')} · {STAGE_LABEL[st] ?? st}
</div>
<div style={{ fontSize: 13, marginTop: 2, opacity: 0.85 }}>{fmt(parseNum(r.getCellValue(D_TOTAL)))}</div>
</button>
);
})}
</div>
</div>

{/* CONTENT */}
<div style={{ flex: 1 }}>
{!selectedDraw ? (
<div style={{ padding: isMobile ? '40px 12px' : `80px ${PAGE_X}px`, display: 'flex', flexDirection: 'column', gap: 10 }}>
<div style={EYEBROW}>All caught up</div>
<div style={{ fontFamily: HEAD_FONT, fontSize: isMobile ? 22 : 30, fontWeight: 600 }}>No draws are in process or waiting for approval</div>
<div style={{ fontSize: 17, color: MUTED }}>Draws will show up here once they're In Process or marked Needs Approval.</div>
</div>
) : (
<div style={{ padding: isMobile ? '16px 12px 16px' : `32px ${PAGE_X}px 24px` }}>

{/* KPI BAR */}
<div style={{ display: isMobile ? 'grid' : 'flex', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: isMobile ? 10 : 14, flexWrap: 'wrap', marginBottom: 28 }}>
<KpiCard label="Draw Total" value={fmt(drawTotal)} tone="primary" />
<KpiCard label="Funded" value={funded > 0 ? fmt(funded) : '—'} />
<KpiCard label="Variance" value={funded > 0 ? fmt(variance) : '—'} tone={funded > 0 && Math.abs(variance) >= 0.01 ? 'warn' : 'default'} />
<KpiCard label="Draw Date" value={fmtDate(drawDate)} small />
<KpiCard label="Submitted" value={fmtDate(submitDate)} small />
<KpiCard label="Funded Date" value={fmtDate(fundedDate)} small />
<KpiCard label="Missing Receipts" value={String(Math.round(missReceipts))} tone={missReceipts > 0 ? 'warn' : 'default'} />
<KpiCard label="Missing Liens" value={String(Math.round(missLiens))} tone={missLiens > 0 ? 'warn' : 'default'} />
</div>

{/* APPROVAL PANEL (editable) */}
<div style={{ background: PANEL, borderLeft: `6px solid ${ORANGE}`, padding: isMobile ? '14px 14px' : '22px 26px', marginBottom: isMobile ? 28 : 44, display: 'flex', flexDirection: 'column', gap: 24 }}>
<div style={{ display: 'flex', gap: isMobile ? 20 : 48, flexWrap: 'wrap' }}>
<div>
<div style={subLabel}>Draw Status</div>
<Segmented
options={[...STAGES]}
value={statusVal}
disabled={busy || !canEditDraw}
labelFor={(v) => STAGE_LABEL[v] ?? v}
onPick={(v) => saveDrawField(D_STATUS, { name: v }, v === 'Ready for Review' ? 'Draw moved to Needs Approval.' : 'Draw moved back to In Process.')}
/>
</div>
<div>
<div style={subLabel}>Owner Approval</div>
<Segmented
options={APPROVAL_OPTIONS}
value={approvalVal}
disabled={busy || !canEditDraw}
labelFor={(v) => APPROVAL_LABEL[v] ?? v}
onPick={(v) => saveDrawField(D_APPROVAL, { name: v }, `Owner approval set to ${APPROVAL_LABEL[v] ?? v}.`)}
/>
</div>
<div>
<label htmlFor="submit-date-input" style={{ ...subLabel, display: 'block' }}>Submittal Date</label>
<input
id="submit-date-input"
type="date"
value={submitDate ? submitDate.slice(0, 10) : ''}
disabled={busy || !canEditDraw}
onChange={e => {
const v = e.target.value;
saveDrawField(D_SUBMIT, v ? v : null, v ? 'Submittal date saved.' : 'Submittal date cleared.');
}}
style={{ padding: '7px 10px', fontSize: 15, fontFamily: BODY_FONT, border: `1.5px solid ${RULE_STRONG}`, borderRadius: 8, background: '#fff', color: INK, minHeight: 38, boxSizing: 'border-box' }}
/>
</div>
<div>
<div style={subLabel}>Lender Email</div>
<label style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: 15, fontWeight: 600, cursor: busy || !canEditDraw ? 'not-allowed' : 'pointer', minHeight: 38 }}>
<input
type="checkbox"
checked={noLender}
disabled={busy || !canEditDraw}
onChange={e => saveDrawField(D_NO_LENDER, e.target.checked, e.target.checked ? "Won't email the lender." : 'Lender will be emailed.')}
style={{ width: 20, height: 20, accentColor: ORANGE }}
/>
Don't email lender
</label>
</div>
</div>
<div>
<div style={subLabel}>Accounting Notes</div>
<textarea
value={notesDraft ?? notes}
onChange={e => setNotesDraft(e.target.value)}
onBlur={() => {
if (notesDraft !== null && notesDraft !== notes) {
saveDrawField(D_NOTES, notesDraft, 'Notes saved.').then(() => setNotesDraft(null));
} else {
setNotesDraft(null);
}
}}
disabled={!canEditDraw}
rows={3}
placeholder="Add notes for accounting…"
style={{ width: '100%', boxSizing: 'border-box', padding: '10px 14px', fontSize: 15, fontFamily: BODY_FONT, lineHeight: 1.5, border: `1.5px solid ${RULE_STRONG}`, borderRadius: 8, background: '#fff', color: INK, resize: 'vertical' }}
/>
</div>
{message && (
<div style={{ fontSize: 14, fontWeight: 600, color: message.kind === 'ok' ? GOOD : ATTN }}>{message.text}</div>
)}
</div>

{/* BANK DRAW SHEET */}
<SectionCard title="Bank Draw Sheet" sub={bankAttachments.length + ' file' + (bankAttachments.length !== 1 ? 's' : '')}>
<FullAttachmentList attachments={bankAttachments} label="bank draw sheet" />
</SectionCard>

{/* CHECK REGISTER (table with line approvals) */}
<SectionCard
title="Check Register"
sub={`${drawCRItems.length} items · Total: ${fmt(crTotal)} · Approved: ${approvedCount}/${drawCRItems.length} (${fmt(approvedTotal)})`}
actions={
drawCRItems.length > 0 ? (
<>
<button type="button" disabled={busy || allApproved} onClick={() => setAllLines(true)} style={{ ...BTN, opacity: busy || allApproved ? 0.5 : 1 }}>Approve all lines</button>
<button type="button" disabled={busy || approvedCount === 0} onClick={() => setAllLines(false)} style={{ ...BTN_GHOST, opacity: busy || approvedCount === 0 ? 0.5 : 1 }}>Clear all</button>
</>
) : undefined
}
>
{drawCRItems.length === 0 ? (
<div style={{ padding: '16px 0', color: MUTED, fontSize: 15, borderBottom: `1px solid ${RULE}` }}>No check register items linked to this draw</div>
) : (
<div style={{ overflowX: 'auto', margin: isMobile ? 0 : '0 -12px' }}>
<table data-mobile-cards style={{ width: '100%', borderCollapse: 'collapse' }}>
<thead>
<tr>
{['Approve', 'Subcontractor', 'Budget Line Item', 'Invoice #', 'Payment To', 'Amount', 'Check #', ''].map((h, i) => (
<th key={h + i} style={{ ...TH, textAlign: h === 'Amount' ? 'right' : h === 'Approve' ? 'center' : 'left' }}>{h}</th>
))}
</tr>
</thead>
<tbody>
{drawCRItems.map(item => {
const sub = (item.getCellValue(CR_SUB_NAME) as { value: string }[] | null)?.[0]?.value ?? '—';
const budLinks = item.getCellValue(CR_BUDGET) as { id: string; name: string }[] | null;
const budgetItem = budLinks?.[0]?.name ?? '—';
const invoiceRaw = item.getCellValue(CR_INVOICE) as { state: string; value: string | null } | null;
const invoiceNum = invoiceRaw?.value?.trim() || '—';
const payTo = (item.getCellValue(CR_PAY_TO) as { name: string } | null)?.name ?? '—';
const amount = parseNum(item.getCellValue(CR_AMOUNT));
const checkNum = item.getCellValue(CR_CHECK_N);
const approved = !!item.getCellValue(CR_APPROVED);
const confirming = confirmKickId === item.id;
return (
<tr key={item.id} style={{ background: approved ? '#F2F7F2' : undefined }}>
<td style={{ ...TD, textAlign: 'center', width: 70 }}>
<input
type="checkbox"
checked={approved}
disabled={!canEditCR || busy}
onChange={e => toggleLine(item.id, e.target.checked)}
style={{ width: 22, height: 22, accentColor: GOOD, cursor: canEditCR ? 'pointer' : 'not-allowed' }}
aria-label={`Approve ${sub}`}
/>
</td>
<td style={{ ...TD, fontWeight: 600 }}>
<span style={{ display: 'inline-block', width: 8, height: 8, background: ORANGE, marginRight: 10 }} />
{sub}
</td>
<td style={{ ...TD, maxWidth: 220, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }} title={budgetItem}>{budgetItem}</td>
<td style={{ ...TD, color: MUTED, maxWidth: 160, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }} title={invoiceNum}>{invoiceNum}</td>
<td style={{ ...TD, color: MUTED }}>{payTo}</td>
<td style={{ ...TD, fontWeight: 700, whiteSpace: 'nowrap', textAlign: 'right', fontVariantNumeric: 'tabular-nums' }}>{fmtCents(amount)}</td>
<td style={{ ...TD, color: MUTED }}>{checkNum ? String(checkNum) : '—'}</td>
<td style={{ ...TD, whiteSpace: 'nowrap', textAlign: 'right' }}>
{confirming ? (
<span style={{ display: 'inline-flex', gap: 8, alignItems: 'center' }}>
<span style={{ fontSize: 13, color: ATTN, fontWeight: 600 }}>Remove from draw?</span>
<button type="button" disabled={busy} onClick={() => kickBack(item.id)} style={{ ...BTN, background: ATTN, borderColor: ATTN, padding: '6px 12px' }}>Yes, kick back</button>
<button type="button" onClick={() => setConfirmKickId('')} style={{ ...BTN_GHOST, padding: '6px 12px' }}>Cancel</button>
</span>
) : (
<button
type="button"
disabled={!canEditCR || busy}
onClick={() => setConfirmKickId(item.id)}
style={{ ...BTN_GHOST, padding: '6px 12px', color: ATTN, borderColor: ATTN, opacity: !canEditCR || busy ? 0.5 : 1 }}
title="Move this line back to Not Drawn Yet and remove it from this draw"
>
Kick back
</button>
)}
</td>
</tr>
);
})}
</tbody>
<tfoot>
<tr>
<td colSpan={5} style={{ padding: '16px 12px', borderTop: `3px solid ${INK}`, fontWeight: 700, fontSize: 13, letterSpacing: '0.2em', textTransform: 'uppercase' }}>Total</td>
<td style={{ padding: '16px 12px', borderTop: `3px solid ${INK}`, textAlign: 'right', fontWeight: 700, fontSize: 18, fontVariantNumeric: 'tabular-nums' }}>{fmtCents(crTotal)}</td>
<td colSpan={2} style={{ borderTop: `3px solid ${INK}` }} />
</tr>
</tfoot>
</table>
</div>
)}
<div style={{ marginTop: 8 }}>
<FullAttachmentList attachments={crAttachments} label="check register file" />
</div>
</SectionCard>

{/* BACKUP */}
<SectionCard title="Backup (Receipts & Invoices)" sub={backupAttachments.length + ' file' + (backupAttachments.length !== 1 ? 's' : '')}>
<FullAttachmentList attachments={backupAttachments} label="backup" />
</SectionCard>
</div>
)}
</div>

{/* Footer */}
<div>
<div style={{ padding: isMobile ? '16px 12px 18px' : `20px ${PAGE_X}px 22px`, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: isMobile ? 10 : 24, flexWrap: 'wrap' }}>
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
table[data-mobile-cards] thead,table[data-mobile-cards] colgroup{display:none !important;}
table[data-mobile-cards] tfoot{display:block !important;}
table[data-mobile-cards] tfoot tr{display:flex !important;flex-wrap:wrap;justify-content:space-between;align-items:baseline;gap:4px 12px;background:rgba(128,128,128,0.08);}
table[data-mobile-cards] tfoot td{width:auto !important;flex:0 1 auto;display:block !important;border:0 !important;text-align:right !important;}
table[data-mobile-cards] tfoot td[colspan]{text-align:left !important;}
table[data-mobile-cards] tfoot td:empty{display:none !important;}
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

// Print: portrait letter pages with a 1" margin on all sides.
if (typeof document !== 'undefined' && !document.getElementById('print-page-css')) {
const ps = document.createElement('style');
ps.id = 'print-page-css';
ps.textContent = '@page{size:letter portrait;margin:1in;}@media print{html,body{margin:0 !important;padding:0 !important;-webkit-print-color-adjust:exact;print-color-adjust:exact;}}';
document.head.appendChild(ps);
}

initializeBlock({ interface: () => <DrawApproval /> });
