import re
s=open('sp.lux.tsx').read()
def rep(a,b,n=1):
    global s
    assert s.count(a)==n,(a,s.count(a)); s=s.replace(a,b)
i=s.index("// LUX Sales Package page"); j=s.index("// ── Tables")
s=s[:i]+"""// Sales Package page (Client Work), Cornerstake master. Converted 12/12/26 from Lux Builders' page.
// Pick a job, set the estimated start / build length, edit client-facing line names, notes and
// allowances, check the 6 sales renderings, then press Build Sales Package. The button sets
// Sales Package Status = Requested; an Airtable automation sends the job to the Cornerstake Claude
// task, which builds the PDF and attaches it here; a second automation emails it to
// Settings > Sales Package Email. Builder name, logo and accent come from Settings > Live.

"""+s[j:]
rep("const SALES_RENDERINGS_URL = 'https://airtable.com/appgeEgUo2KI8qGNd/pagrpNzvE38KiqXl2';",
"let SALES_RENDERINGS_URL = ''; // built from base.id and Settings > Interface Page IDs (\"Sales Renderings\")\nconst SALES_RENDERINGS_PAGE = 'pagrpNzvE38KiqXl2'; // plain list page; same ID in every copied base")
rep("// ── LUX look ──────────────────────────────────────────────────────────\nconst ORANGE = '#F58F2D';\nconst INK = '#1B1B1B';\nconst MUTED = '#6B6B6B';\nconst RULE = '#D8D6D0';\nconst RULE_STRONG = '#B9B7B0';\nconst PANEL = '#F1F0EC';\nconst ATTN = '#A24F0A';",
"""// ── Settings + look ───────────────────────────────────────────────────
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
const ATTN = '#B45309';""")
rep("""const HEAD_FONT = "'Jost', 'Futura', 'Century Gothic', 'Segoe UI', sans-serif";""","""const HEAD_FONT = "'Inter Tight', Inter, 'Segoe UI', system-ui, sans-serif";""")
rep("""const BODY_FONT = "'Source Sans 3', 'Source Sans Pro', 'Segoe UI', sans-serif";""","""const BODY_FONT = "'Inter Tight', Inter, 'Segoe UI', system-ui, sans-serif";""")
i=s.index("function LuxMark("); j=s.index("function Section(")
s=s[:i]+"""function LuxMark({ size = 64 }: { size?: number }): React.ReactElement {
if (BRAND_LOGO) return <img src={BRAND_LOGO} alt={BRAND_NAME || 'Logo'} style={{ height: size, maxWidth: size * 3, objectFit: 'contain', display: 'block', flexShrink: 0 }} />;
return (
<svg width={size} height={size} viewBox="0 0 40 40" aria-label="Cornerstake HQ" style={{ flexShrink: 0 }}>
<rect x="7" y="7" width="26" height="26" fill="none" stroke="#B7BAB3" strokeWidth="1.5" strokeDasharray="3 3" />
<rect x="3" y="3" width="8" height="8" fill="#14171A" /><rect x="29" y="3" width="8" height="8" fill="#14171A" /><rect x="29" y="29" width="8" height="8" fill="#14171A" />
<rect x="3" y="29" width="8" height="8" fill={DEFAULT_ACCENT} />
</svg>
);
}

"""+s[j:]
rep("const base = useBase();\n","""const base = useBase();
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
""")
rep("lands here and is emailed to Austin, Isabella and Ben.');","lands here and is ' + mailNote + '.');",2)
rep("Claude builds the PDF, attaches it here, saves it to Dropbox and emails Austin, Isabella and Ben.</div>","Claude builds the PDF, attaches it here and saves it to Dropbox; it is then {mailNote}.</div>")
rep("Sales Package · LUX Builders</div>","Sales Package{BRAND_NAME ? ` · ${BRAND_NAME}` : ''}</div>")
rep("textTransform: 'uppercase' }}>LUX Builders</div>","textTransform: 'uppercase' }}>Cornerstake HQ</div>")
rep("internal Notes never do.</div>","internal Notes never do.{BRAND_NAME ? ` Prepared for ${BRAND_NAME}.` : ''}</div>")
s=s.replace("family=Jost:wght@400;500&family=Source+Sans+3:wght@400;600;700&display=swap","family=Inter+Tight:wght@400;500;600;700&display=swap")
s=s.replace("'#FBF1E8'","'#E9EAE6'")
s=s.replace("fontFamily: HEAD_FONT, fontWeight: 400","fontFamily: HEAD_FONT, fontWeight: 600")
s=s.replace("fontFamily: HEAD_FONT, fontSize:","fontFamily: HEAD_FONT, fontWeight: 600, fontSize:")
open('sp.master.tsx','w').write(s); print(len(s))
for i,l in enumerate(s.split('\n'),1):
    if re.search(r'LUX|\blux\b|Lux |F58F2D|Jost|Austin|appge|background: [^,}]*ORANGE',l): print(i,l[:520]); print()
