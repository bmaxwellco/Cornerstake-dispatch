import re
pre=open('conv_n5.py').read().split("# Review & Spec Sheets, Rendering Pipeline")[0]
exec(pre)   # MARK, SET, READ, one()
exec("def chk"+open('conv_ops5.py').read().split("\ndef chk")[1].split("\n# Bid Variance")[0])
SETC=SET.split("let ORANGE")[0]
PMARK='''function Mark({size = 28}: any) {
if (BRAND_LOGO) return <img src={BRAND_LOGO} alt={BRAND_NAME || 'Logo'} style={{height: size, maxWidth: size * 3, objectFit: 'contain', display: 'block', flex: '0 0 auto'}} />;
return (
<svg width={size} height={size} viewBox="0 0 40 40" aria-label="Cornerstake HQ" style={{flex: '0 0 auto'}}>
<rect x="7" y="7" width="26" height="26" fill="none" stroke="#B7BAB3" strokeWidth="1.5" strokeDasharray="3 3" />
<rect x="3" y="3" width="8" height="8" fill="#14171A" /><rect x="29" y="3" width="8" height="8" fill="#14171A" /><rect x="29" y="29" width="8" height="8" fill="#14171A" />
<rect x="3" y="29" width="8" height="8" fill={DEFAULT_ACCENT} />
</svg>
);
}
'''
# Portals pages share one "design kit": a colour object C (accent = C.teal), FONT/DISPLAY, Mark, Shell, Kpi, Bar, Chip.
# These pages face the builder's clients and lenders, so the header and footer carry the builder's name
# (Cornerstake HQ only when Settings has no builder name).
def portal(s,table):
    s=one(s,"// ---------- LUX Builders design kit ----------\n// LUX Builders look: white paper, near-black ink, one orange accent, rust for money at risk.\n",
      "// ---------- design kit (Cornerstake look; accent from Settings) ----------\n"+SETC+"let ORANGE = DEFAULT_ACCENT; // accent; copied into C.teal on each render\n")
    s=one(s,"teal: '#F58F2D', deep: '#1B1B1B', ink: '#1B1B1B', paper: '#FFFFFF', concrete: '#F1F0EC',\nsteel: '#6B6B6B', line: '#D8D6D0', bad: '#A24F0A', mint: '#F1F0EC', hair: '#E5E4E0', charcoal: '#3A3A3A',",
      "teal: DEFAULT_ACCENT, deep: '#14171A', ink: '#14171A', paper: '#FFFFFF', concrete: '#F6F6F3',\nsteel: '#5B6168', line: '#DCDDD8', bad: '#B45309', mint: '#F6F6F3', hair: '#E9EAE6', charcoal: '#3A3A3A',")
    s=one(s,"""const FONT = "'Source Sans 3', 'Segoe UI', Arial, sans-serif";""","""const FONT = "'Inter Tight', Inter, 'Segoe UI', system-ui, sans-serif";""")
    s=one(s,"""const DISPLAY = "'Jost', Futura, 'Century Gothic', Arial, sans-serif";""","""const DISPLAY = "'Inter Tight', Inter, 'Segoe UI', system-ui, sans-serif";""")
    s=one(s,"family=Jost:wght@400;500&family=Source+Sans+3:wght@400;600;700&display=swap","family=Inter+Tight:wght@400;500;600;700&display=swap")
    i=s.index("function Mark("); j=s.index("\n}\n",i)+3
    s=s[:i]+PMARK+s[j:]
    s=one(s,"<span style={EYEBROW}>{subtitle || 'LUX Builders'}</span>","<span style={EYEBROW}>{subtitle || BRAND_NAME || 'Cornerstake HQ'}</span>")
    s=one(s,"<span style={{fontFamily: DISPLAY, fontWeight: 400, fontSize: 30, lineHeight: 1.1}}>{title}</span>","<span style={{fontFamily: DISPLAY, fontWeight: 600, fontSize: 30, lineHeight: 1.1}}>{title}</span>")
    s=one(s,"<b style={{color: C.ink, letterSpacing: '0.3em'}}>LUX BUILDERS</b>","<b style={{color: C.ink, letterSpacing: '0.3em'}}>{(BRAND_NAME || 'Cornerstake HQ').toUpperCase()}</b>")
    s=one(s,"<span>Prepared by LUX Builders · Confidential Client Report</span>","<span>Prepared by {BRAND_NAME || 'Cornerstake HQ'} · Confidential Client Report</span>")
    s=s.replace("// LUX pills: status = orange fill","// Pills: status = accent fill")
    s=s.replace("'#FAD3AE'","'#BFE5E0'")
    s=one(s,"const base = useBase();\n",READ.rstrip('\n')+"\nC.teal = ORANGE;\n")
    m=re.search(r"const (\w+) = base\.tables\[0\];",s); assert m
    s=one(s,m.group(0),"const %s = base.getTableByIdIfExists('%s') || base.tables[0];"%(m.group(1),table))
    s=re.sub(r"fontFamily: DISPLAY, fontWeight: 400","fontFamily: DISPLAY, fontWeight: 600",s)
    s=re.sub(r"fontFamily: DISPLAY, fontSize: (\d+), fontWeight: 400","fontFamily: DISPLAY, fontSize: \\1, fontWeight: 600",s)
    s=s.replace("background: C.teal, color: '#fff'","background: C.teal, color: C.ink")   # text on the accent is ink
    return s
# Portfolio
s=portal(open('pf.lux.tsx').read(),'tblvUqxhBS6JYmRU1')
s=one(s,"subtitle={'LUX Builders · ' + rows.length","subtitle={(BRAND_NAME ? BRAND_NAME + ' · ' : '') + rows.length")
open('pf.master.tsx','w').write(s); chk('pf')
# Client Project
s=portal(open('cp.lux.tsx').read(),'tblvUqxhBS6JYmRU1')
assert s.count('subtitle="Client project report · LUX Builders"')==2
s=s.replace('subtitle="Client project report · LUX Builders"',"subtitle={'Client project report' + (BRAND_NAME ? ' · ' + BRAND_NAME : '')}")
s=one(s,"kept current by LUX Builders.","kept current by {BRAND_NAME || 'your builder'}.")
open('cp.master.tsx','w').write(s); chk('cp')
# Lender Draw Review
s=portal(open('ldr.lux.tsx').read(),'tblQOVRvIFmycP2Si')
s=one(s,"LUX Builders prepares each draw packet","{BRAND_NAME || 'The builder'} prepares each draw packet")
open('ldr.master.tsx','w').write(s); chk('ldr')
