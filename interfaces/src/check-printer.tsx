import { useSyncExternalStore as useSyncExternalStoreMB } from 'react';
import React, {useState, useCallback, useEffect} from 'react';
import {
initializeBlock,
useBase,
useRecords,
useCustomProperties,
} from '@airtable/blocks/interface/ui';
import {type Base, type Field, type Record as AirtableRecord} from '@airtable/blocks/interface/models';

function numberToWords(num: number): string {
const ones = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight',
'Nine', 'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen',
'Seventeen', 'Eighteen', 'Nineteen'];
const tens = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];
if (num === 0) return 'Zero';
function convertHundreds(n: number): string {
let result = '';
if (n >= 100) {
result += ones[Math.floor(n / 100)] + ' Hundred ';
n %= 100;
}
if (n >= 20) {
result += tens[Math.floor(n / 10)];
if (n % 10 > 0) result += '-' + ones[n % 10];
result += ' ';
} else if (n > 0) {
result += ones[n] + ' ';
}
return result;
}
const dollars = Math.floor(Math.abs(num));
const cents = Math.round((Math.abs(num) - dollars) * 100);
let result = '';
if (dollars >= 1000000) result += convertHundreds(Math.floor(dollars / 1000000)) + 'Million ';
if (dollars >= 1000) result += convertHundreds(Math.floor((dollars % 1000000) / 1000)) + 'Thousand ';
result += convertHundreds(dollars % 1000);
return result.trim() + ' and ' + cents.toString().padStart(2, '0') + '/100';
}

function formatDate(val: unknown): string {
if (!val || typeof val !== 'string') return '';
const d = new Date(val);
if (isNaN(d.getTime())) return String(val);
return (d.getUTCMonth() + 1).toString().padStart(2, '0') + '/' +
d.getUTCDate().toString().padStart(2, '0') + '/' +
d.getUTCFullYear();
}

function fmtAmount(amount: number): string {
return new Intl.NumberFormat('en-US', {style: 'currency', currency: 'USD'}).format(amount);
}

function getCellStr(record: AirtableRecord, field: Field | undefined): string {
if (!field) return '';
const val = record.getCellValue(field);
if (val === null || val === undefined) return '';
if (typeof val === 'string') return val;
if (typeof val === 'number') return val.toString();
if (typeof val === 'boolean') return val ? 'Yes' : 'No';
if (Array.isArray(val)) {
return val.map((v: unknown) => {
if (typeof v === 'string') return v;
if (v && typeof v === 'object') {
const o = v as Record<string, unknown>;
return String(o.value ?? o.name ?? o.text ?? '');
}
return String(v ?? '');
}).filter(Boolean).join(', ');
}
if (typeof val === 'object') {
const o = val as Record<string, unknown>;
if (o.valuesByForeignRowId && typeof o.valuesByForeignRowId === 'object') {
return Object.values(o.valuesByForeignRowId).map(v => {
if (Array.isArray(v)) return v.map((i: unknown) => {
if (i && typeof i === 'object') {
const io = i as Record<string, unknown>;
return String(io.name ?? io.value ?? '');
}
return String(i ?? '');
}).join(', ');
return String(v ?? '');
}).filter(Boolean).join(', ');
}
return String(o.name ?? o.value ?? o.text ?? '');
}
return String(val);
}

// Cornerstake master (12/12/26): same as Lux Builders' page, which has no branding. The table is named by ID and the
// field pickers default to the fields Lux's page used, so a copied base works without opening the properties panel.
const CHECK_TABLE = 'tbluzVOV4rKdyiOuZ';
function getCustomProperties(base: Base) {
const table = base.getTableByIdIfExists(CHECK_TABLE) || base.tables[0];
const pick = (id: string) => table.getFieldIfExists(id) || undefined;
return [
{key: 'payeeField', label: 'Payee name', type: 'field' as const, table, defaultValue: pick('fldfB52ABzy33CkPo')},
{key: 'dateField', label: 'Check date', type: 'field' as const, table, defaultValue: pick('fldOQk1zGX6568DW4')},
{key: 'amountField', label: 'Amount', type: 'field' as const, table, defaultValue: pick('fld45ZMQrojbbWUqP')},
{key: 'checkNumField', label: 'Check number', type: 'field' as const, table},
{key: 'memoField', label: 'Memo', type: 'field' as const, table, defaultValue: pick('fldBcdLXI9kZiX4Ok')},
{key: 'invoiceField', label: 'Invoice number', type: 'field' as const, table, defaultValue: pick('fldTSwA3j5iOovnfl')},
];
}

interface CheckData {
id: string;
payee: string;
date: string;
amount: number;
checkNum: string;
memo: string;
invoice: string;
primaryName: string;
}

interface CheckLayoutProps {
check: CheckData;
isLast: boolean;
}

function VoucherSection({check}: {
check: CheckData;
}) {
return (
<div style={{padding: '0.18in 0.35in 0.12in 0.35in', boxSizing: 'border-box', height: '3.667in', display: 'flex', flexDirection: 'column', justifyContent: 'flex-start'}}>
<div style={{display: 'flex', justifyContent: 'flex-end', marginBottom: '6px', paddingBottom: '5px', borderBottom: '1px solid #bbb'}}>
<div style={{fontSize: '9pt', fontFamily: 'Arial, sans-serif', textAlign: 'right'}}>
<div><strong>Date:</strong> {check.date || '—'}</div>
<div style={{marginTop: '4px', fontWeight: 'bold'}}>{fmtAmount(check.amount)}</div>
</div>
</div>
<table style={{width: '100%', borderCollapse: 'collapse', fontSize: '8.5pt', fontFamily: 'Arial, sans-serif'}}>
<thead>
<tr style={{backgroundColor: '#e8e8e8'}}>
<th style={{padding: '3px 6px', textAlign: 'left', border: '1px solid #ccc', width: '30%'}}>Payee</th>
<th style={{padding: '3px 6px', textAlign: 'left', border: '1px solid #ccc', width: '18%'}}>Invoice #</th>
<th style={{padding: '3px 6px', textAlign: 'left', border: '1px solid #ccc'}}>Description / Memo</th>
<th style={{padding: '3px 6px', textAlign: 'right', border: '1px solid #ccc', width: '16%'}}>Amount</th>
</tr>
</thead>
<tbody>
<tr>
<td style={{padding: '4px 6px', border: '1px solid #ccc', verticalAlign: 'top'}}>{check.payee || '—'}</td>
<td style={{padding: '4px 6px', border: '1px solid #ccc', verticalAlign: 'top'}}>{check.invoice || '—'}</td>
<td style={{padding: '4px 6px', border: '1px solid #ccc', verticalAlign: 'top'}}>{check.memo || '—'}</td>
<td style={{padding: '4px 6px', border: '1px solid #ccc', textAlign: 'right', verticalAlign: 'top'}}>{fmtAmount(check.amount)}</td>
</tr>
</tbody>
<tfoot>
<tr style={{backgroundColor: '#f0f0f0'}}>
<td colSpan={3} style={{padding: '3px 6px', textAlign: 'right', border: '1px solid #ccc', fontWeight: 'bold', fontSize: '8.5pt'}}>Total Amount:</td>
<td style={{padding: '3px 6px', textAlign: 'right', border: '1px solid #ccc', fontWeight: 'bold'}}>{fmtAmount(check.amount)}</td>
</tr>
</tfoot>
</table>
</div>
);
}

function CheckSection({check}: {
check: CheckData;
}) {
const amountWords = numberToWords(check.amount);
const amountFormatted = fmtAmount(check.amount);
return (
<div style={{width: '8.5in', height: '3.667in', boxSizing: 'border-box', position: 'relative', fontFamily: 'Arial, sans-serif', overflow: 'hidden'}}>
<div style={{position: 'absolute', top: '0.47in', right: '0.45in', width: '1.6in', textAlign: 'center', fontSize: '10pt'}}>
{check.date}
</div>
<div style={{position: 'absolute', top: '0.9in', left: '1.8in', width: '4.4in', fontSize: '11pt', fontWeight: 'bold', whiteSpace: 'nowrap', overflow: 'hidden'}}>
{check.payee}
</div>
<div style={{position: 'absolute', top: '0.88in', right: '0.38in', width: '1.55in', textAlign: 'center', fontSize: '11pt', fontWeight: 'bold'}}>
{amountFormatted}
</div>
<div style={{position: 'absolute', top: '1.27in', left: '0.38in', width: '7.0in', fontSize: '10pt'}}>
{amountWords}
</div>
<div style={{position: 'absolute', top: '2.42in', left: '0.5in', width: '3.5in', fontSize: '9pt'}}>
{check.memo || check.invoice || ''}
</div>
</div>
);
}

function CheckPage({check, isLast}: CheckLayoutProps) {
return (
<div style={{width: '8.5in', height: '11in', boxSizing: 'border-box', pageBreakAfter: isLast ? 'auto' : 'always', overflow: 'hidden'}}>
<div className="section-divider" style={{height: '3.667in', boxSizing: 'border-box'}}>
<CheckSection check={check} />
</div>
<div className="section-divider" style={{height: '3.667in', boxSizing: 'border-box'}}>
<VoucherSection check={check} />
</div>
<div style={{height: '3.666in', boxSizing: 'border-box'}}>
<VoucherSection check={check} />
</div>
</div>
);
}

function App(): React.ReactElement {
const isMobile = useIsMobile();
const base = useBase();
const table = base.getTableByIdIfExists(CHECK_TABLE) || base.tables[0];
const records = useRecords(table);
const {customPropertyValueByKey} = useCustomProperties(getCustomProperties);
const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

const payeeField = customPropertyValueByKey.payeeField as Field | undefined;
const dateField = customPropertyValueByKey.dateField as Field | undefined;
const amountField = customPropertyValueByKey.amountField as Field | undefined;
const checkNumField = customPropertyValueByKey.checkNumField as Field | undefined;
const memoField = customPropertyValueByKey.memoField as Field | undefined;
const invoiceField = customPropertyValueByKey.invoiceField as Field | undefined;

useEffect(() => {
const style = document.createElement('style');
style.id = 'check-print-style';
style.textContent = `
@media print {
.no-print { display: none !important; }
.print-area { display: block !important; }
.section-divider { border: none !important; }
body, html { margin: 0 !important; padding: 0 !important; }
@page { size: 8.5in 11in; margin: 0; }
}
@media screen {
.section-divider { border-bottom: 1px dashed #bbb; }
}
.print-area { display: none; }
`;
document.head.appendChild(style);
return () => { const el = document.getElementById('check-print-style'); if (el) el.remove(); };
}, []);

const getCheckData = useCallback((record: AirtableRecord): CheckData => {
const amountRaw = amountField ? record.getCellValue(amountField) : null;
const amount = typeof amountRaw === 'number' ? amountRaw : 0;
const dateRaw = dateField ? record.getCellValue(dateField) : null;
return {
id: record.id,
payee: getCellStr(record, payeeField),
date: formatDate(dateRaw),
amount,
checkNum: getCellStr(record, checkNumField),
memo: getCellStr(record, memoField),
invoice: getCellStr(record, invoiceField),
primaryName: record.name || '',
};
}, [payeeField, dateField, amountField, checkNumField, memoField, invoiceField]);

const toggleSelect = useCallback((id: string) => {
setSelectedIds(prev => {
const next = new Set(prev);
if (next.has(id)) next.delete(id); else next.add(id);
return next;
});
}, []);

const toggleAll = useCallback(() => {
setSelectedIds(prev => prev.size === records.length ? new Set() : new Set(records.map(r => r.id)));
}, [records]);

const selectedRecords = records.filter(r => selectedIds.has(r.id));
const isConfigured = !!(payeeField && amountField);

if (!isConfigured) {
return (
<div style={{display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', padding: '32px', textAlign: 'center', fontFamily: 'Arial, sans-serif'}}>
<div>
<div style={{fontSize: '20px', fontWeight: 'bold', marginBottom: '8px'}}>🖨 Check Printer</div>
<div style={{color: '#666', fontSize: '14px'}}>Open the properties panel and configure at least the <strong>Payee name</strong> and <strong>Amount</strong> fields to get started.</div>
</div>
</div>
);
}

return (
<div style={{height: '100%', display: 'flex', flexDirection: 'column', fontFamily: 'Arial, sans-serif'}}>
<div className="no-print" style={{padding: '10px 14px', borderBottom: '1px solid #e0e0e0', backgroundColor: '#fff', flexShrink: 0, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px', flexWrap: 'wrap'}}>
<div>
<span style={{fontWeight: 'bold', fontSize: '14px', marginRight: '10px'}}>🖨 Check Printer</span>
<span style={{fontSize: '12px', color: '#666'}}>Select records below, then click Print</span>
</div>
<div style={{display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap'}}>
{isMobile && records.length > 0 && (
<label style={{fontSize: '13px', display: 'flex', alignItems: 'center', gap: '6px'}}>
<input type="checkbox" checked={selectedIds.size === records.length} onChange={toggleAll} />
Select all
</label>
)}
{selectedIds.size > 0 && (
<span style={{fontSize: '12px', color: '#555'}}>{selectedIds.size} check{selectedIds.size !== 1 ? 's' : ''} selected</span>
)}
<button
onClick={() => window.print()}
disabled={selectedIds.size === 0}
style={{
padding: isMobile ? '10px 18px' : '6px 18px',
backgroundColor: selectedIds.size === 0 ? '#c8c8c8' : '#2563eb',
color: '#fff',
border: 'none',
borderRadius: '5px',
cursor: selectedIds.size === 0 ? 'not-allowed' : 'pointer',
fontWeight: 'bold',
fontSize: '13px',
}}
>
Print {selectedIds.size > 0 ? `(${selectedIds.size})` : ''}
</button>
</div>
</div>
<div className="no-print" style={{flex: 1, overflowY: 'auto'}}>
<table data-mobile-cards style={{width: '100%', borderCollapse: 'collapse', fontSize: '12px'}}>
<thead>
<tr style={{backgroundColor: '#f5f5f5', position: 'sticky', top: 0, zIndex: 1}}>
<th style={{padding: '7px 10px', textAlign: 'center', width: '36px', borderBottom: '2px solid #ddd'}}>
<input type="checkbox" checked={selectedIds.size === records.length && records.length > 0} onChange={toggleAll} style={{cursor: 'pointer'}} />
</th>
<th style={{padding: '7px 10px', textAlign: 'left', borderBottom: '2px solid #ddd'}}>Check #</th>
<th style={{padding: '7px 10px', textAlign: 'left', borderBottom: '2px solid #ddd'}}>Date</th>
<th style={{padding: '7px 10px', textAlign: 'left', borderBottom: '2px solid #ddd'}}>Payee</th>
<th style={{padding: '7px 10px', textAlign: 'right', borderBottom: '2px solid #ddd'}}>Amount</th>
<th style={{padding: '7px 10px', textAlign: 'left', borderBottom: '2px solid #ddd'}}>Invoice # / Memo</th>
</tr>
</thead>
<tbody>
{records.map(record => {
const data = getCheckData(record);
const selected = selectedIds.has(record.id);
return (
<tr key={record.id} onClick={() => toggleSelect(record.id)}
style={{backgroundColor: selected ? '#dbeafe' : 'transparent', cursor: 'pointer', borderBottom: '1px solid #ebebeb'}}>
<td style={{padding: '5px 10px', textAlign: 'center'}}>
<input type="checkbox" checked={selected} onChange={() => toggleSelect(record.id)} onClick={e => e.stopPropagation()} style={{cursor: 'pointer'}} />
</td>
<td style={{padding: '5px 10px'}}>{data.checkNum || <span style={{color: '#aaa'}}>—</span>}</td>
<td style={{padding: '5px 10px'}}>{data.date || <span style={{color: '#aaa'}}>—</span>}</td>
<td style={{padding: '5px 10px', fontWeight: selected ? '600' : 'normal'}}>{data.payee || <span style={{color: '#aaa'}}>—</span>}</td>
<td style={{padding: '5px 10px', textAlign: 'right', fontFamily: 'monospace'}}>{data.amount ? fmtAmount(data.amount) : <span style={{color: '#aaa'}}>—</span>}</td>
<td style={{padding: '5px 10px', color: '#555', maxWidth: isMobile ? 'none' : '220px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap'}}>{data.invoice || data.memo || <span style={{color: '#aaa'}}>—</span>}</td>
</tr>
);
})}
{records.length === 0 && (
<tr><td colSpan={6} style={{padding: '24px', textAlign: 'center', color: '#888'}}>No records in this view.</td></tr>
)}
</tbody>
</table>
</div>
<div className="print-area">
{selectedRecords.map((record, i) => (
<CheckPage
key={record.id}
check={getCheckData(record)}
isLast={i === selectedRecords.length - 1}
/>
))}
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

initializeBlock({interface: () => <App />});
