import re,sys
MARK='''function LuxMark({ size = %d }: { size?: number }): React.ReactElement {
if (BRAND_LOGO) return <img src={BRAND_LOGO} alt={BRAND_NAME || 'Logo'} style={{ height: size, maxWidth: size * 3, objectFit: 'contain', display: 'block', flexShrink: 0 }} />;
return (
<svg width={size} height={size} viewBox="0 0 40 40" aria-label="Cornerstake HQ" style={{ flexShrink: 0 }}>
<rect x="7" y="7" width="26" height="26" fill="none" stroke="#B7BAB3" strokeWidth="1.5" strokeDasharray="3 3" />
<rect x="3" y="3" width="8" height="8" fill="#14171A" /><rect x="29" y="3" width="8" height="8" fill="#14171A" /><rect x="29" y="29" width="8" height="8" fill="#14171A" />
<rect x="3" y="29" width="8" height="8" fill={DEFAULT_ACCENT} />
</svg>
);
}

'''
SET='''// ── Cornerstake master: converted 12/12/26 from Lux Builders' page. Builder name, logo and accent come from Settings > Live.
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
const RULE_STRONG = '#B7BAB3';'''
READ='''const base = useBase();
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
'''
def common(s, size):
    m=re.search(r"// ── LUX [^\n]*\nconst ORANGE = '#F58F2D';\nconst INK = '#1B1B1B';\nconst MUTED = '#6B6B6B';\nconst RULE = '#D8D6D0';\nconst RULE_STRONG = '#B9B7B0';",s); assert m
    s=s[:m.start()]+SET+s[m.end():]
    s=s.replace("const PANEL = '#F1F0EC';","const PANEL = '#F6F6F3';"); s=s.replace("const ATTN = '#A24F0A';","const ATTN = '#B45309';")
    a="""const HEAD_FONT = "'Jost', 'Futura', 'Century Gothic', 'Avenir Next', 'Segoe UI', sans-serif";"""; assert a in s
    s=s.replace(a,"""const HEAD_FONT = "'Inter Tight', Inter, 'Segoe UI', system-ui, sans-serif";""")
    a="""const BODY_FONT = "'Source Sans 3', 'Source Sans Pro', 'Noto Sans', 'Segoe UI', sans-serif";"""; assert a in s
    s=s.replace(a,"""const BODY_FONT = "'Inter Tight', Inter, 'Segoe UI', system-ui, sans-serif";""")
    a="family=Jost:wght@400;500;600;700&family=Source+Sans+3:wght@400;500;600;700&display=swap"; assert a in s
    s=s.replace(a,"family=Inter+Tight:wght@400;500;600;700&display=swap")
    i=s.index("function LuxMark("); j=s.index("\n}\n",i)+3  # end of the mark function only; keep whatever follows it
    s=s[:i]+(MARK%size).rstrip('\n')+'\n'+s[j:]
    assert s.count("const base = useBase();\n")==1; s=s.replace("const base = useBase();\n",READ)
    s=s.replace("background: ORANGE, borderColor: ORANGE","background: ORANGE, borderColor: ORANGE, color: INK")
    s=s.replace("fontFamily: HEAD_FONT, fontWeight: 400","fontFamily: HEAD_FONT, fontWeight: 600")
    s=s.replace("#1B1B1B","#14171A")
    return s
def one(s,a,b,n=1):
    assert s.count(a)==n,(a,s.count(a)); return s.replace(a,b)
# A
s=common(open('coa.lux.tsx').read(),72)
s=one(s,"const CO_FORM_URL = 'https://airtable.com/appgeEgUo2KI8qGNd/pagetyREENDgsHrat/form';","let CO_FORM_URL = ''; // set from base.id\nconst CO_FORM_PAGE = 'pagetyREENDgsHrat'; // standalone Change Orders form; same ID in every copied base")
s=one(s,"ORANGE = /^#[0-9a-fA-F]{6}$/.test(sStr(ST_ACCENT)) ? sStr(ST_ACCENT) : DEFAULT_ACCENT;\n","ORANGE = /^#[0-9a-fA-F]{6}$/.test(sStr(ST_ACCENT)) ? sStr(ST_ACCENT) : DEFAULT_ACCENT;\nCO_FORM_URL = `https://airtable.com/${base.id}/${CO_FORM_PAGE}/form`;\n")
s=one(s,"{selectedJob ? `${selectedJob} · ` : ''}LUX Builders","{[selectedJob, BRAND_NAME].filter(Boolean).join(' · ') || 'Client Work'}")
s=one(s,"sigBlock('LUX Builders — Authorized Representative',","sigBlock(`${BRAND_LEGAL || 'Contractor'} — Authorized Representative`,")
s=one(s,"textTransform: 'uppercase' }}>LUX Builders</div>","textTransform: 'uppercase' }}>{BRAND_NAME || 'Cornerstake HQ'}</div>")
s=one(s,"Licensed General Contractor · Confidential client document","Confidential client document")
open('coa.master.tsx','w').write(s)
# B
s=common(open('coh.lux.tsx').read(),56)
s=one(s,"rgba(245,143,45,0.25)","rgba(20,23,26,0.15)")
s=one(s,"Amount (Lux cost)","Amount (builder cost)")
s=one(s,"\nLux initiated\n","\nBuilder initiated\n")
s=one(s,"{ label: 'Lux init.', width: 64 }","{ label: 'Bldr init.', width: 64 }")
s=one(s,"<div style={{ ...EYEBROW, marginBottom: 6 }}>Client Work</div>","<div style={{ ...EYEBROW, marginBottom: 6 }}>Client Work{BRAND_NAME ? ` · ${BRAND_NAME}` : ''}</div>")
s=one(s,"""<div style={{ marginTop: 10, fontSize: 13, color: MUTED }}>You have view-only access to change orders.</div>
)}
""","""<div style={{ marginTop: 10, fontSize: 13, color: MUTED }}>You have view-only access to change orders.</div>
)}
<div style={{ marginTop: 28, paddingTop: 12, borderTop: `1px solid ${RULE}`, display: 'flex', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap', fontSize: 13, color: MUTED }}>
<div style={{ fontWeight: 700, letterSpacing: '0.26em', textTransform: 'uppercase', color: INK }}>Cornerstake HQ</div>
<div>{BRAND_NAME ? `Prepared for ${BRAND_NAME} · ` : ''}Internal · Client Work</div>
</div>
""")
open('coh.master.tsx','w').write(s)
for f in ['coa.master.tsx','coh.master.tsx']:
    t=open(f).read(); print(f,len(t))
    for i,l in enumerate(t.split('\n'),1):
        if re.search(r"LUX|Lux(?! source| Builders' page)|\blux\b(?![-,;)\]}: ])|F58F2D|Jost|appge",l) and 'lux-' not in l: print(' ',i,l[:170])
