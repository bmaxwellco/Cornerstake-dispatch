import re
pre=open('conv_n5.py').read().split("# Review & Spec Sheets, Rendering Pipeline")[0]
exec(pre)   # MARK, SET, READ (no legal), one(), weights()
SETC=SET.split("let ORANGE")[0]   # settings constants + BRAND lets, without the palette
B=" ? ` · ${BRAND_NAME}` : ''}"
def light(s,size):
    s=one(s,"const ORANGE = '#F58F2D';\n",SETC+"let ORANGE = DEFAULT_ACCENT; // accent; name kept from the Lux source\n")
    for a,b in [("const ORANGE_SOFT = '#FBD9B5';","const ORANGE_SOFT = '#BFE5E0';"),("const INK = '#1B1B1B';","const INK = '#14171A';"),("const MUTED = '#6B6B6B';","const MUTED = '#5B6168';"),
                ("const RULE = '#D8D6D0';","const RULE = '#DCDDD8';"),("const RULE_STRONG = '#B9B7B0';","const RULE_STRONG = '#B7BAB3';"),("const PANEL = '#F1F0EC';","const PANEL = '#F6F6F3';"),("const ATTN = '#A24F0A';","const ATTN = '#B45309';")]:
        if 'ORANGE_SOFT' in a and a not in s: continue
        s=one(s,a,b)
    s=re.sub(r"// -+ LUX brand -+\n|// ── LUX spec-sheet look: palette & type ─+\n|// ── LUX mark[^\n]*\n","",s)
    s=one(s,"""const HEAD_FONT = "'Jost', 'Futura', 'Century Gothic', 'Avenir Next', 'Segoe UI', sans-serif";""","""const HEAD_FONT = "'Inter Tight', Inter, 'Segoe UI', system-ui, sans-serif";""")
    s=one(s,"""const BODY_FONT = "'Source Sans 3', 'Source Sans Pro', 'Noto Sans', 'Segoe UI', sans-serif";""","""const BODY_FONT = "'Inter Tight', Inter, 'Segoe UI', system-ui, sans-serif";""")
    s=s.replace("family=Jost:wght@400;500;600;700&family=Source+Sans+3:wght@400;500;600;700&display=swap","family=Inter+Tight:wght@400;500;600;700&display=swap")
    i=s.index("function LuxMark("); j=s.index("\n}\n",i)+3
    s=s[:i]+(MARK%size).rstrip('\n')+'\n'+s[j:]
    s=one(s,"const base = useBase();\n",READ)
    s=re.sub(r"fontFamily: HEAD_FONT, fontWeight: 400","fontFamily: HEAD_FONT, fontWeight: 600",s)
    s=re.sub(r"fontFamily: HEAD_FONT, fontSize: ([^,}]+), fontWeight: 400","fontFamily: HEAD_FONT, fontSize: \\1, fontWeight: 600",s)
    s=s.replace("#1B1B1B","#14171A").replace("'#FEF3E6'","'#E7F5F3'")
    return s
def chk(k):
    t=open(k+'.master.tsx').read(); print(k,len(t),t.count('\n'))
    for i,l in enumerate(t.split('\n'),1):
        if re.search(r"LUX|Lux(?! source| Builders' page)|\blux\b|F58F2D|245,143,45|Jost|Source Sans|appge|A24F0A|F1F0EC|Licensed|Austin|Ben\b",l) and not re.search(r"lux-(print|px|stack)|luxMgmt|lux:|c\.lux|\.lux\b",l): print('  ',i,l[:170])
# Bid Variance & Close-Out
s=light(open('bv.lux.tsx').read(),72)
s=one(s,"marginBottom: 6}}>Operations - Lux Builders</div>","marginBottom: 6}}>Operations{BRAND_NAME"+B+"</div>")
open('bv.master.tsx','w').write(s); chk('bv')
# Internal Job Update
s=light(open('iju.lux.tsx').read(),72)
s=one(s,"marginBottom: 6 }}>\nInternal Job Update\n</div>","marginBottom: 6 }}>\nInternal Job Update{BRAND_NAME"+B+"\n</div>")
s=one(s,"textTransform: 'uppercase', color: INK }}>LUX Builders</div>","textTransform: 'uppercase', color: INK }}>Cornerstake HQ</div>")
s=one(s,"Prepared by LUX Builders · Confidential Internal Job Update","{BRAND_NAME ? `Prepared for ${BRAND_NAME} · ` : ''}Confidential Internal Job Update")
open('iju.master.tsx','w').write(s); chk('iju')
# Project Timeliness Tracker
s=light(open('ptt.lux.tsx').read(),72)
s=one(s,"marginBottom: 6 }}>Operations - Lux Builders</div>","marginBottom: 6 }}>Operations{BRAND_NAME"+B+"</div>")
s=one(s,"textTransform: 'uppercase' }}>LUX Builders</div>","textTransform: 'uppercase' }}>Cornerstake HQ</div>")
s=one(s,"Licensed General Contractor · Confidential document","{BRAND_NAME ? `Prepared for ${BRAND_NAME} · ` : ''}Internal document")
s=one(s,"' · Lux initiated'","' · Builder initiated'")
s=s.replace("lux-ops-styles","cs-ops-styles")
open('ptt.master.tsx','w').write(s); chk('ptt')
# Dark pages: Construction Gaps (.pg) and Site Prep & Demo (.sp). Kept dark, on Lot Black, accent from Settings.
DMARK='''// Cornerstake master: converted 12/12/26 from Lux Builders' page. Builder name, logo and accent come from Settings > Live.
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

'''
def dark(s,p,eye,footmid):
    s=one(s,"family=Jost:wght@400;500;600&family=Source+Sans+3:wght@400;600;700&display=swap","family=Inter+Tight:wght@400;500;600;700&display=swap")
    s=one(s,"--orange:#F58F2D;--bg:#141414;--panel:#1C1C1C;--panel2:#222;--line:#2C2C2C;--border:#383838;--ink:#EDEBE6;--muted:#8E8C86;","--orange:#0E9F8E;--bg:#14171A;--panel:#1B1F23;--panel2:#22272C;--line:#2B3137;--border:#3A4149;--ink:#F6F6F3;--muted:#9AA0A6;")
    s=one(s,"--display:Jost,Futura,'Century Gothic',Arial,sans-serif;--text:'Source Sans 3','Segoe UI',Arial,sans-serif;","--display:'Inter Tight',Inter,'Segoe UI',system-ui,sans-serif;--text:'Inter Tight',Inter,'Segoe UI',system-ui,sans-serif;")
    s=s.replace("#1B1B1B","#14171A").replace("#2E2E2E","#2B3137").replace("rgba(245,143,45,","rgba(14,159,142,")
    s=one(s,"\nconst CSS = `\n","\n"+DMARK+"const CSS = `\n")
    s=one(s,'<div className="%s">\n'%p,'<div className="%s" style={{[\'--orange\' as any]: ORANGE} as any}>\n'%p)
    s=one(s,'<div className="%s-logo"><div>LUX</div></div>'%p,'<CsMark size={44} />')
    s=one(s,'<div className="%s-eye or">LUX · %s</div>'%(p,eye),'<div className="%s-eye or">{BRAND_NAME ? BRAND_NAME + \' · \' : \'\'}%s</div>'%(p,eye))
    s=one(s,"<b>LUX BUILDERS</b><span>%s</span>"%footmid,"<b>CORNERSTAKE HQ</b><span>{BRAND_NAME ? 'Prepared for ' + BRAND_NAME + ' · ' : ''}Internal</span>")
    rd=READ.replace("ORANGE = /^#","ORANGE = /^#")
    s=one(s,"function App() {\nconst base = useBase();\n","function App() {\n"+READ)
    return s
s=dark(open('cg.lux.tsx').read(),'pg','Jobs in construction','Internal · Construction · Ben & Austin')
s=one(s,"// Construction Gaps - Ben & Austin's page for jobs","// Construction Gaps - the construction team's page for jobs")
s=one(s,"label: 'LUX Management'","label: 'Management'")
s=s.replace("(Lux margin)","(builder margin)")
open('cg.master.tsx','w').write(s); chk('cg')
s=dark(open('spd.lux.tsx').read(),'sp','Site Prep, Demo & Utilities','Internal · Site Prep')
open('spd.master.tsx','w').write(s); chk('spd')
