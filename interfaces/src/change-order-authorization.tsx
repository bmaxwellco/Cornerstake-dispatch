import { useSyncExternalStore as useSyncExternalStoreMB } from 'react';
import React, { useState, useMemo, useEffect } from 'react';
import {
initializeBlock,
useBase,
useRecords,
expandRecord,
} from '@airtable/blocks/interface/ui';

// ── Table IDs ────────────────────────────────────────────────────────
const CO_TABLE_ID = 'tblFgmRAyNyMr2GaP';

// ── Change Order fields ───────────────────────────────────────────────
const CO_NUMBER = 'fldRAYqMAeWvA0RCZ';
const CO_JOB_NAME = 'fld56WRwkPkIFhdX1';
const CO_AMOUNT = 'fldfMqPvVK7K4GM6F';
const CO_OWNER_PRICE = 'fldSxU5I0gJRAp6DR';
const CO_DATE = 'fldZxL4eajUEZSvCU';
const CO_NOTES = 'fldcjmIY7AJoGWYQb';
const CO_BILL = 'fldicV7vquMp97x6F';
const CO_PAID = 'fldCTSsKQ55PkeUXq';
const CO_CONTRACTED = 'fldQZBVziWjTb7Ccq';
const CO_TYPE = 'fldHeRR83C0sxLis8';
const CO_STATUS = 'fldm36XhD92NGWDeM';
const CO_SIGNED_ON = 'fldc99dRv6Swv0XUi';
// E-sign (Dropbox Sign) fields, added 11/2/26
const CO_SEND = 'fldpUPVLfTwcvaeto';
const CO_BATCH = 'fldQOP0kGSOPgeaS3';
const CO_SIG = 'fldNVQhG3ex4rqLfK';
const CO_SIG_NOTES = 'fldJokXxSfO45sNCP';
const MAX_ESIGN = 16;

// Standalone "Change Orders" form
let CO_FORM_URL = ''; // set from base.id
const CO_FORM_PAGE = 'pagetyREENDgsHrat'; // standalone Change Orders form; same ID in every copied base
const GOOD = '#2F6B3A';

// ── Cornerstake master: converted 12/12/26 from Lux Builders' page. Builder name, logo and accent come from Settings > Live.
const SETTINGS_TABLE = 'tbl0dq2LqgK5LPSG7';
const ST_SET = 'fldWcJeMtQ4B8NYu7';
const ST_BUILDER = 'fldHT0mJv3tp0M1EY';
const ST_LEGAL = 'fldfMpIikHUjw6uQY';
const ST_LOGO = 'flddlfui9NH3MqJbJ';
const ST_ACCENT = 'fldWaJfwMt7pHxfuL';
const DEFAULT_ACCENT = '#0E9F8E';
let BRAND_NAME = '';
let BRAND_LEGAL = '';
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
const TH: React.CSSProperties = {
padding: '12px 12px', fontSize: 12, fontWeight: 700, letterSpacing: '0.2em',
textTransform: 'uppercase', color: MUTED, borderBottom: `1.5px solid ${RULE_STRONG}`, whiteSpace: 'nowrap',
};
const TD: React.CSSProperties = {
padding: '14px 12px', borderBottom: `1px solid ${RULE}`, fontSize: 16, color: INK, verticalAlign: 'top',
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

function Meta({ label, value, color = INK }: { label: string; value: React.ReactNode; color?: string }): React.ReactElement {
return (
<div>
<div style={{ ...EYEBROW, fontSize: 12, marginBottom: 8 }}>{label}</div>
<div style={{ fontFamily: HEAD_FONT, fontWeight: 500, fontSize: 22, color, whiteSpace: 'nowrap' }}>{value}</div>
</div>
);
}

function Chip({ children, variant = 'outline' }: { children: React.ReactNode; variant?: 'outline' | 'solid' | 'open' }): React.ReactElement {
const styles: Record<string, React.CSSProperties> = {
outline: { background: 'transparent', color: INK, border: `1.5px solid ${INK}` },
solid: { background: INK, color: '#fff', border: `1.5px solid ${INK}` },
open: { background: 'transparent', color: ATTN, border: `1.5px dashed ${ATTN}`, fontWeight: 600 },
};
return (
<span style={{ display: 'inline-block', padding: '3px 14px', borderRadius: 999, fontSize: 14, lineHeight: 1.5, whiteSpace: 'nowrap', ...styles[variant] }}>{children}</span>
);
}

// ── Formatters ─────────────────────────────────────────────────────────
function fmt(val: number | null | undefined): string {
if (val == null || Number.isNaN(val as number)) return '$0';
return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 2 }).format(val as number);
}

function fmtDate(dateStr: string | null | undefined): string {
if (!dateStr) return '—';
const d = new Date(dateStr.length <= 10 ? dateStr + 'T00:00:00' : dateStr);
if (Number.isNaN(d.getTime())) return String(dateStr);
return d.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
}

function parseNum(val: unknown): number {
if (val == null) return 0;
if (typeof val === 'number') return val;
const n = parseFloat(String(val).replace(/[$,]/g, ''));
return Number.isNaN(n) ? 0 : n;
}

function getLookupStr(val: unknown): string {
if (!val) return '—';
if (typeof val === 'string') return val;
if (Array.isArray(val)) {
return val.map((v: unknown) => {
if (typeof v === 'object' && v !== null && 'name' in (v as Record<string, unknown>))
return (v as Record<string, unknown>)['name'];
return String(v);
}).filter(Boolean).join(', ') || '—';
}
return String(val);
}

// ── Print styles ──────────────────────────────────────────────────────
const PRINT_CSS = `
@import url('https://fonts.googleapis.com/css2?family=Inter+Tight:wght@400;500;600;700&display=swap');
@media print {
body { background: white !important; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
* { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
.no-print { display: none !important; }
.page-break { page-break-before: always; }
.avoid-break { page-break-inside: avoid; }
.lux-print { zoom: 0.66; }
.lux-px { padding-left: 6px !important; padding-right: 6px !important; padding-top: 10px !important; padding-bottom: 10px !important; }
.lux-stack { gap: 18px !important; }
.lux-print td, .lux-print th { padding-top: 5px !important; padding-bottom: 5px !important; }

}
@page { margin: 0.4in; size: letter; }
`;

function injectPrintStyles() {
if (document.getElementById('co-print-styles')) return;
const s = document.createElement('style');
s.id = 'co-print-styles';
s.textContent = PRINT_CSS;
document.head.appendChild(s);
}

// ── Helpers ────────────────────────────────────────────────────────────
type Tab = 'awaiting' | 'signed';
const TAB_LABEL: Record<Tab, string> = { awaiting: 'Awaiting Signature', signed: 'Signed' };

function todayIso(): string {
const d = new Date();
const p = (n: number) => String(n).padStart(2, '0');
return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

const BTN: React.CSSProperties = {
padding: '10px 18px', borderRadius: 8, fontSize: 13, fontWeight: 700, fontFamily: BODY_FONT,
background: INK, color: '#fff', border: `1.5px solid ${INK}`, cursor: 'pointer',
letterSpacing: '0.18em', textTransform: 'uppercase', textDecoration: 'none', display: 'inline-block',
};
const BTN_GHOST: React.CSSProperties = { ...BTN, background: '#fff', color: INK };

// ── Main component ─────────────────────────────────────────────────────
function ChangeOrderDashboard() {
const isMobile = useIsMobile();
const base = useBase();
const sTable = base.getTableByIdIfExists(SETTINGS_TABLE);
const sIds = [ST_SET, ST_BUILDER, ST_LEGAL, ST_LOGO, ST_ACCENT].filter(id => !!(sTable && sTable.getFieldIfExists(id)));
const sRecs: any[] = (useRecords(sTable as any, { fields: sIds } as any) as any) || [];
const sHas = (id: string) => sIds.indexOf(id) >= 0;
const sLive = sRecs.find(r => String(sHas(ST_SET) ? r.getCellValueAsString(ST_SET) : r.name).trim() === 'Live');
const sStr = (id: string) => (sLive && sHas(id) ? String(sLive.getCellValueAsString(id) || '').trim() : '');
const sLogos: any[] = sLive && sHas(ST_LOGO) ? ((sLive.getCellValue(ST_LOGO) as any[]) || []) : [];
BRAND_NAME = sStr(ST_BUILDER);
BRAND_LEGAL = sStr(ST_LEGAL) || BRAND_NAME;
BRAND_LOGO = sLogos.length ? String(sLogos[0].url || '') : '';
ORANGE = /^#[0-9a-fA-F]{6}$/.test(sStr(ST_ACCENT)) ? sStr(ST_ACCENT) : DEFAULT_ACCENT;
CO_FORM_URL = `https://airtable.com/${base.id}/${CO_FORM_PAGE}/form`;
const coTable = base.getTableById(CO_TABLE_ID);

const allCOs = useRecords(coTable, {
fields: [CO_NUMBER, CO_JOB_NAME, CO_AMOUNT, CO_OWNER_PRICE, CO_DATE, CO_NOTES, CO_BILL, CO_PAID, CO_CONTRACTED, CO_TYPE, CO_STATUS, CO_SIGNED_ON, CO_SEND, CO_BATCH, CO_SIG, CO_SIG_NOTES],
});

injectPrintStyles();

const [tab, setTab] = useState<Tab>('awaiting');
const [selectedJob, setSelectedJob] = useState<string>('');
const [busy, setBusy] = useState(false);
const [message, setMessage] = useState<{ kind: 'ok' | 'err'; text: string } | null>(null);
const [confirming, setConfirming] = useState(false);
const [confirmSend, setConfirmSend] = useState(false);

const canEdit = !!coTable && coTable.hasPermissionToUpdateRecords();

const statusOf = (r: { getCellValue: (f: string) => unknown }): string =>
(r.getCellValue(CO_STATUS) as { name: string } | null)?.name ?? '';
const jobOf = (r: { getCellValueAsString: (f: string) => string }): string =>
r.getCellValueAsString(CO_JOB_NAME) || 'Unknown Job';

// Billable COs that are still live (not rejected / void)
const liveCOs = useMemo(
() => allCOs.filter(r => r.getCellValue(CO_BILL) === true && !['Rejected', 'Void'].includes(statusOf(r))),
[allCOs],
);
const signedCOs = useMemo(() => liveCOs.filter(r => statusOf(r) === 'Approved'), [liveCOs]);
const awaitingCOs = useMemo(() => liveCOs.filter(r => statusOf(r) !== 'Approved'), [liveCOs]);
const tabCOs = tab === 'signed' ? signedCOs : awaitingCOs;

// One card per job for the active tab
const jobs = useMemo(() => {
const m = new Map<string, { name: string; count: number; total: number }>();
tabCOs.forEach(r => {
const name = jobOf(r);
const cur = m.get(name) ?? { name, count: 0, total: 0 };
cur.count += 1;
cur.total += parseNum(r.getCellValue(CO_OWNER_PRICE));
m.set(name, cur);
});
return Array.from(m.values()).sort((a, b) => a.name.localeCompare(b.name));
}, [tabCOs]);

useEffect(() => {
if (jobs.length && !jobs.some(j => j.name === selectedJob)) setSelectedJob(jobs[0].name);
if (!jobs.length && selectedJob) setSelectedJob('');
}, [jobs, selectedJob]);

useEffect(() => { setConfirming(false); setConfirmSend(false); }, [selectedJob, tab]);

const cos = useMemo(
() => tabCOs
.filter(r => jobOf(r) === selectedJob)
.sort((a, b) => parseNum(a.getCellValue(CO_NUMBER)) - parseNum(b.getCellValue(CO_NUMBER))),
[tabCOs, selectedJob],
);
const totalAmount = cos.reduce((s, r) => s + parseNum(r.getCellValue(CO_OWNER_PRICE)), 0);

const flash = (kind: 'ok' | 'err', text: string) => {
setMessage({ kind, text });
window.setTimeout(() => setMessage(m => (m && m.text === text ? null : m)), 6000);
};

const setSigned = async (signed: boolean) => {
if (!canEdit) { flash('err', "You don't have permission to edit change orders."); return; }
setBusy(true);
try {
const updates = cos.map(r => ({
id: r.id,
fields: signed
? { [CO_STATUS]: { name: 'Approved' }, [CO_SIGNED_ON]: todayIso() }
: { [CO_STATUS]: { name: 'Sent to Client' }, [CO_SIGNED_ON]: null },
}));
for (let i = 0; i < updates.length; i += 50) {
await coTable.updateRecordsAsync(updates.slice(i, i + 50) as never);
}
setConfirming(false);
flash('ok', signed
? `${updates.length} change order${updates.length !== 1 ? 's' : ''} marked as signed and moved to Signed.`
: `${updates.length} change order${updates.length !== 1 ? 's' : ''} moved back to Awaiting Signature.`);
} catch (e) {
flash('err', 'Those change orders could not be updated. Please try again.');
} finally {
setBusy(false);
}
};

// ── E-sign: Send for Signature (Dropbox Sign via 'CO e-sign – send authorization via Zapier') ──
const sigOf = (r: { getCellValue: (f: string) => unknown }): string =>
(r.getCellValue(CO_SIG) as { name: string } | null)?.name ?? '';
const sigStates = Array.from(new Set(cos.map(sigOf).filter(Boolean)));
const lastSigNote = (() => {
const n = cos.map(r => r.getCellValueAsString(CO_SIG_NOTES)).find(Boolean) || '';
const ls = n.trim().split('\n');
return ls[ls.length - 1] || '';
})();
const alreadySent = sigStates.includes('Sent') || sigStates.includes('Queued');

const sendForSignature = async () => {
if (!canEdit) { flash('err', "You don't have permission to edit change orders."); return; }
if (!cos.length) return;
if (cos.length > MAX_ESIGN) { flash('err', `Up to ${MAX_ESIGN} change orders fit on one authorization. Mark some as Void or send them in smaller groups.`); return; }
setBusy(true);
try {
const batch = 'CO-' + todayIso() + '-' + Date.now().toString(36);
const updates = cos.map(r => ({ id: r.id, fields: { [CO_BATCH]: batch, [CO_SIG]: { name: 'Queued' }, [CO_SEND]: false } }));
for (let i = 0; i < updates.length; i += 50) {
await coTable.updateRecordsAsync(updates.slice(i, i + 50) as never);
}
// One change order per batch starts the automation, which sends the whole batch as one request
await coTable.updateRecordAsync(cos[0], { [CO_SEND]: true } as never);
setConfirmSend(false);
flash('ok', `Sending ${cos.length} change order${cos.length !== 1 ? 's' : ''} to ${selectedJob} for e-signature. The status shows here in a minute.`);
} catch (e) {
flash('err', 'The change orders could not be queued for signature. Please try again.');
} finally {
setBusy(false);
}
};

const today = new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
const PAGE_X = isMobile ? 12 : 56;
const isSigned = tab === 'signed';
const signedDates = Array.from(new Set(cos.map(r => r.getCellValue(CO_SIGNED_ON) as string | null).filter(Boolean))) as string[];

const sigBlock = (title: string, lines: string[]) => (
<div>
<div style={{ ...EYEBROW, color: INK, fontWeight: 700, marginBottom: 20, display: 'flex', alignItems: 'center', gap: 10 }}>
<span style={{ width: 10, height: 10, background: ORANGE, display: 'inline-block', flexShrink: 0 }} />
{title}
</div>
{lines.map((l, i) => (
<div key={l}>
<div style={{ borderBottom: `${i === 0 ? 2 : 1}px solid ${i === 0 ? INK : RULE_STRONG}`, marginTop: i === 0 ? 0 : 24, marginBottom: 6, minHeight: i === 0 ? 44 : 32 }} />
<div style={{ fontSize: 13, color: MUTED }}>{l}</div>
</div>
))}
</div>
);

const tabBtn = (t: Tab, count: number) => {
const active = tab === t;
return (
<button
key={t}
type="button"
onClick={() => setTab(t)}
style={{
cursor: 'pointer', fontFamily: BODY_FONT, padding: '10px 20px', fontSize: 13, fontWeight: 700,
letterSpacing: '0.18em', textTransform: 'uppercase',
background: active ? INK : '#fff', color: active ? '#fff' : INK,
border: `1.5px solid ${active ? INK : RULE_STRONG}`,
}}
>
{TAB_LABEL[t]} ({count})
</button>
);
};

return (
<div className="lux-print" style={{ background: '#fff', minHeight: '100%', fontFamily: BODY_FONT, color: INK, display: 'flex', flexDirection: 'column' }}>

{/* HERO */}
<div className="lux-px" style={{ padding: `36px ${PAGE_X}px 0` }}>
<div style={{ display: 'flex', alignItems: 'center', gap: isMobile ? 14 : 28, flexWrap: 'wrap', paddingBottom: isMobile ? 16 : 26 }}>
<LuxMark size={isMobile ? 52 : 76} />
<div style={{ flex: isMobile ? '1 1 0' : '1 1 320px', minWidth: 0 }}>
<div style={{ ...EYEBROW, fontSize: isMobile ? 11 : 14, letterSpacing: isMobile ? '0.14em' : '0.24em', marginBottom: 6 }}>
{[selectedJob, BRAND_NAME].filter(Boolean).join(' · ') || 'Client Work'}
</div>
<div style={{ fontFamily: HEAD_FONT, fontWeight: 600, fontSize: isMobile ? 26 : 44, lineHeight: 1.1, letterSpacing: '-0.02em', overflowWrap: 'anywhere' }}>
Change Order Authorization
</div>
</div>
{selectedJob && (
<div style={{ display: 'flex', gap: 40, alignItems: 'center', flexWrap: 'wrap' }}>
<Meta label="Date Prepared" value={today} />
<Meta label="Change Orders" value={cos.length} />
<Meta label="Total Added to Budget" value={fmt(totalAmount)} color={ATTN} />
</div>
)}
<div className="no-print" style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
<a href={CO_FORM_URL} target="_blank" rel="noopener noreferrer" style={{ ...BTN, background: ORANGE, borderColor: ORANGE, color: INK }}>
+ New Change Order
</a>
</div>
</div>
<div style={{ height: 4, background: INK }} />
</div>

{/* TABS + QUEUE */}
<div className="no-print" style={{ padding: `18px ${PAGE_X}px`, background: PANEL, borderBottom: `1px solid ${RULE}` }}>
<div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', marginBottom: 14 }}>
{tabBtn('awaiting', awaitingCOs.length)}
{tabBtn('signed', signedCOs.length)}
<div style={{ flex: 1 }} />
<button type="button" onClick={() => window.print()} style={BTN_GHOST}>Print / Save as PDF</button>
</div>
<div style={{ ...EYEBROW, marginBottom: 12 }}>
{jobs.length} job{jobs.length !== 1 ? 's' : ''} · {isSigned ? 'signed change orders' : 'change orders awaiting signature'}
</div>
<div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
{jobs.map(j => {
const active = j.name === selectedJob;
return (
<button
key={j.name}
type="button"
onClick={() => setSelectedJob(j.name)}
style={{
textAlign: 'left', cursor: 'pointer', fontFamily: BODY_FONT,
background: active ? INK : '#fff', color: active ? '#fff' : INK,
border: `1.5px solid ${active ? INK : RULE_STRONG}`,
borderTop: `4px solid ${isSigned ? GOOD : ORANGE}`,
padding: '10px 16px', minWidth: isMobile ? 0 : 210, flex: isMobile ? '1 1 100%' : undefined,
}}
>
<div style={{ fontSize: 15, fontWeight: 700 }}>{j.name}</div>
<div style={{ fontSize: 13, marginTop: 3, opacity: 0.85 }}>
{j.count} change order{j.count !== 1 ? 's' : ''} · {isSigned ? 'Signed' : 'Needs signature'}
</div>
<div style={{ fontSize: 13, marginTop: 2, opacity: 0.85 }}>{fmt(j.total)}</div>
</button>
);
})}
</div>

{/* SIGNING PANEL */}
{selectedJob && (
<div style={{ marginTop: 18, background: '#fff', border: `1px solid ${RULE_STRONG}`, borderLeft: `6px solid ${isSigned ? GOOD : ORANGE}`, padding: isMobile ? '14px 14px' : '20px 26px', display: 'flex', flexDirection: 'column', gap: 14 }}>
<div style={{ ...EYEBROW, color: INK, fontWeight: 700 }}>
{isSigned ? 'Signed' : 'Signature status'} · {selectedJob}
</div>
<div style={{ fontSize: 15, color: INK }}>
{isSigned
? `These ${cos.length} change order${cos.length !== 1 ? 's were' : ' was'} marked as signed${signedDates.length ? ' on ' + signedDates.map(d => fmtDate(d)).join(', ') : ''}.`
: `Send these ${cos.length} change order${cos.length !== 1 ? 's' : ''} to the owner(s) of ${selectedJob} for e-signature. Once everyone has signed, the signed copy is attached, Client Status is set to Approved and they move to the Signed tab on their own. Signed on paper instead? Mark them as signed.`}
</div>
{!isSigned && sigStates.length > 0 && (
<div style={{ fontSize: 14, color: sigStates.includes('Error') || sigStates.includes('Declined') ? ATTN : INK }}>
<span style={{ ...EYEBROW, fontSize: 11, color: INK, fontWeight: 700, marginRight: 8 }}>E-signature</span>
{sigStates.join(' / ')}{lastSigNote ? ' · ' + lastSigNote.replace(/^\d{4}-\d{2}-\d{2}: /, '') : ''}
</div>
)}
<div style={{ display: 'flex', gap: 12, alignItems: 'center', flexWrap: 'wrap' }}>
{!isSigned && !confirming && (confirmSend ? (
<>
<span style={{ fontSize: 14, fontWeight: 600, color: ATTN }}>
{alreadySent ? 'Send a new signing request' : 'Send'} for {cos.length} change order{cos.length !== 1 ? 's' : ''} ({fmt(totalAmount)}) to {selectedJob}?
</span>
<button type="button" disabled={busy} onClick={sendForSignature} style={{ ...BTN, background: ORANGE, borderColor: ORANGE, color: INK }}>Yes, send</button>
<button type="button" onClick={() => setConfirmSend(false)} style={BTN_GHOST}>Cancel</button>
</>
) : (
<button type="button" disabled={busy || !canEdit || !cos.length} onClick={() => setConfirmSend(true)} style={{ ...BTN, background: ORANGE, borderColor: ORANGE, color: INK, opacity: busy || !canEdit ? 0.5 : 1 }}>
{alreadySent ? 'Resend for signature' : 'Send for signature'}
</button>
))}
{confirmSend && !isSigned ? null : isSigned ? (
<button type="button" disabled={busy || !canEdit} onClick={() => setSigned(false)} style={{ ...BTN_GHOST, opacity: busy || !canEdit ? 0.5 : 1 }}>
Move back to awaiting signature
</button>
) : confirming ? (
<>
<span style={{ fontSize: 14, fontWeight: 600, color: ATTN }}>Mark {cos.length} change order{cos.length !== 1 ? 's' : ''} as signed?</span>
<button type="button" disabled={busy} onClick={() => setSigned(true)} style={{ ...BTN, background: GOOD, borderColor: GOOD }}>Yes, mark signed</button>
<button type="button" onClick={() => setConfirming(false)} style={BTN_GHOST}>Cancel</button>
</>
) : (
<button type="button" disabled={busy || !canEdit} onClick={() => setConfirming(true)} style={{ ...BTN, background: GOOD, borderColor: GOOD, opacity: busy || !canEdit ? 0.5 : 1 }}>
Mark as signed
</button>
)}
{message && (
<span style={{ fontSize: 14, fontWeight: 600, color: message.kind === 'ok' ? GOOD : ATTN }}>{message.text}</span>
)}
</div>
<div style={{ borderTop: `1px solid ${RULE}`, paddingTop: 14, display: 'flex', flexDirection: 'column', gap: 10 }}>
<div style={{ fontSize: 14, color: MUTED }}>
Open a change order record to drag and drop the signed CO into its Attachments field.
</div>
<div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
{cos.map(r => (
<button
key={r.id}
type="button"
onClick={() => expandRecord(r)}
style={{ ...BTN_GHOST, padding: '8px 14px', fontSize: 12 }}
>
Open CO #{r.getCellValueAsString(CO_NUMBER)} ↗
</button>
))}
</div>
</div>
</div>
)}
</div>

{/* CONTENT */}
<div style={{ flex: 1 }}>
{!selectedJob ? (
<div style={{ padding: `80px ${PAGE_X}px`, display: 'flex', flexDirection: 'column', gap: 10 }}>
<div style={{ ...EYEBROW }}>{isSigned ? 'Nothing signed yet' : 'All caught up'}</div>
<div style={{ fontFamily: HEAD_FONT, fontSize: 30, fontWeight: 600 }}>
{isSigned ? 'No signed change orders yet' : 'No change orders are waiting for a signature'}
</div>
<div style={{ fontSize: 17, color: MUTED }}>
{isSigned
? 'Change orders move here once they are marked as signed.'
: 'Billable change orders will show up here until they are signed.'}
</div>
</div>
) : (
<div style={{ paddingBottom: 24 }}>

{/* CO table */}
<div className="lux-px" style={{ padding: `32px ${PAGE_X}px 0` }}>
<div style={{ overflowX: 'auto', margin: '0 -12px' }}>
<table data-mobile-cards style={{ width: '100%', borderCollapse: 'collapse' }}>
<thead>
<tr>
{['CO #', 'Date', 'Description / Notes', 'Contracted To', 'Status', 'Amount'].map((col, i) => (
<th key={col} style={{ ...TH, textAlign: i === 5 ? 'right' : 'left' }}>{col}</th>
))}
</tr>
</thead>
<tbody>
{cos.map(r => {
const paid = r.getCellValue(CO_PAID) === true;
const type = (r.getCellValue(CO_TYPE) as { name: string } | null)?.name;
return (
<tr key={r.id} className="avoid-break">
<td style={{ ...TD, fontWeight: 700 }}>
<span style={{ display: 'inline-block', width: 9, height: 9, background: ORANGE, marginRight: 10 }} />
#{r.getCellValueAsString(CO_NUMBER)}
</td>
<td style={{ ...TD, color: MUTED, whiteSpace: 'nowrap' }}>{fmtDate(r.getCellValueAsString(CO_DATE))}</td>
<td style={{ ...TD, maxWidth: 280, wordBreak: 'break-word' }}>
{type && <div style={{ ...EYEBROW, fontSize: 11, marginBottom: 4 }}>{type}</div>}
{r.getCellValueAsString(CO_NOTES) || <span style={{ color: MUTED }}>No description</span>}
</td>
<td style={{ ...TD, color: MUTED }}>{(r.getCellValueAsString(CO_CONTRACTED) || '—')}</td>
<td style={TD}>
<Chip variant={paid ? 'solid' : 'open'}>{paid ? 'Paid' : 'Pending'}</Chip>
</td>
<td style={{ ...TD, textAlign: 'right', fontWeight: 700, whiteSpace: 'nowrap', fontVariantNumeric: 'tabular-nums' }}>
{fmt(parseNum(r.getCellValue(CO_OWNER_PRICE)))}
</td>
</tr>
);
})}
</tbody>
<tfoot>
<tr>
<td colSpan={5} style={{ padding: '16px 12px', borderTop: `3px solid ${INK}`, fontWeight: 700, fontSize: 13, letterSpacing: '0.2em', textTransform: 'uppercase' }}>
Total Change Order Amount
</td>
<td style={{ padding: '16px 12px', borderTop: `3px solid ${INK}`, textAlign: 'right', fontWeight: 700, fontSize: 18, fontVariantNumeric: 'tabular-nums' }}>
{fmt(totalAmount)}
</td>
</tr>
</tfoot>
</table>
</div>
</div>

{/* Terms */}
<div className="avoid-break lux-px" style={{ padding: `32px ${PAGE_X}px 0` }}>
<div style={{ background: PANEL, padding: isMobile ? '16px 14px' : '22px 28px', borderLeft: `6px solid ${ORANGE}` }}>
<div style={{ ...EYEBROW, color: INK, fontWeight: 700, marginBottom: 12 }}>
Important notice — change order terms &amp; conditions
</div>
<p style={{ fontSize: 15, lineHeight: 1.65, margin: 0 }}>
The above change order(s) represent additions, deletions, or modifications to the original scope of work for the project identified above.
By signing below, the Owner acknowledges and agrees that: (1) the Contract Price is hereby <strong>increased by the total amount indicated above</strong>, which
represents an addition to the Owner's overall project budget; (2) any additional work required by this Change Order is authorized to proceed immediately upon
execution; (3) this Change Order constitutes a binding amendment to the original contract and supersedes all prior negotiations or agreements relating to
this additional scope; and (4) the Contractor reserves the right to adjust the project schedule as necessary to accommodate this additional scope of work.
</p>
<p style={{ fontSize: 15, lineHeight: 1.65, margin: '10px 0 0' }}>
<strong>Payment Terms:</strong> Payment for Change Order work is due within 30 days of invoice date unless otherwise agreed in writing.
Failure to authorize or pay for Change Orders in a timely manner may result in a work stoppage until resolved.
</p>
</div>
</div>

{/* Signatures */}
<div className="avoid-break lux-px" style={{ padding: `36px ${PAGE_X}px 8px` }}>
<div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(280px, 100%), 1fr))', gap: isMobile ? 24 : 48 }}>
{sigBlock('Owner / Homeowner Authorization', ['Owner Signature', 'Printed Name', 'Date'])}
{sigBlock(`${BRAND_LEGAL || 'Contractor'} — Authorized Representative`, ['Contractor Signature', 'Printed Name & Title', 'Date'])}
</div>
</div>
</div>
)}
</div>

{/* Footer */}
<div className="lux-px" style={{ padding: `20px ${PAGE_X}px 22px`, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 24, flexWrap: 'wrap' }}>
<div style={{ fontWeight: 700, fontSize: 14, letterSpacing: '0.26em', textTransform: 'uppercase' }}>{BRAND_NAME || 'Cornerstake HQ'}</div>
<div style={{ fontSize: 14, color: MUTED, flex: '1 1 300px', textAlign: 'center' }}>
Confidential client document
</div>
<div style={{ fontSize: 14, color: MUTED }}>{today}</div>
</div>
<div style={{ height: 14, background: ORANGE, flexShrink: 0 }} />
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

initializeBlock({ interface: () => <ChangeOrderDashboard /> });

