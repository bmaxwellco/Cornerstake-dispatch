import re
src=open('conv_ops5.py').read().split("# Bid Variance & Close-Out")[0]
exec(src)   # MARK, SET, SETC, READ, one(), common(), light(), chk(); dark() and DMARK are defined further down in conv_ops5.py
exec("DMARK='''"+open('conv_ops5.py').read().split("DMARK='''")[1].split("'''")[0]+"'''")
exec("def dark"+open('conv_ops5.py').read().split("\ndef dark")[1].split("\ns=dark(")[0])
def darkpost(s,p):
    s=s.replace("useState('DEN')","useState('all')").replace("turns orange","is highlighted").replace("turn orange","are highlighted")
    s=re.sub(r"\.%s-logo\{[^\n]*\n\.%s-logo div\{[^\n]*\n"%(p,p),"",s)
    s=s.replace(".%s-title{font:500 28px"%p,".%s-title{font:600 28px"%p).replace("#191919","#171B1F").replace("#202020","#20252A").replace("#141414","#14171A")
    return s
# Sales Gaps
s=darkpost(dark(open('sg.lux.tsx').read(),'sg','Sales Readiness','Internal · Sales'),'sg')
s=one(s,"it.owner === 'CEO' ? 'Austin · CEO' : 'Isabella · Sales Assistant'","it.owner === 'CEO' ? 'CEO' : 'Sales Assistant'")
open('sg.master.tsx','w').write(s); chk('sg')
# Precon Weekly Review
s=darkpost(dark(open('pwr.lux.tsx').read(),'pw','Planning, Bidding & Estimating jobs','Internal · Precon'),'pw')
open('pwr.master.tsx','w').write(s); chk('pwr')
# Precon Gaps
s=darkpost(dark(open('pg.lux.tsx').read(),'pg','Precon command center','Internal · Precon · Ben & Austin'),'pg')
s=one(s,"label: 'LUX Management'","label: 'Management'")
s=one(s,"!/^LUX/i.test(vName(v))","!(BRAND_NAME && vName(v).toLowerCase().indexOf(BRAND_NAME.toLowerCase()) === 0)")
s=s.replace("(Lux margin)","(builder margin)")
open('pg.master.tsx','w').write(s); chk('pg')
# Change Orders - All (same family as Change Orders - Home Owners)
s=common(open('coa2.lux.tsx').read(),56)
s=one(s,"rgba(245,143,45,0.25)","rgba(20,23,26,0.15)")
s=one(s,"Amount (Lux cost)","Amount (builder cost)")
s=one(s,"\nLux initiated\n","\nBuilder initiated\n")
s=one(s,"{ label: 'Lux init.', width: 64 }","{ label: 'Bldr init.', width: 64 }")
s=one(s,"<div style={{ ...EYEBROW, marginBottom: 6 }}>Client Work</div>","<div style={{ ...EYEBROW, marginBottom: 6 }}>Operations{BRAND_NAME ? ` · ${BRAND_NAME}` : ''}</div>")
s=one(s,"""<div style={{ marginTop: 10, fontSize: 13, color: MUTED }}>You have view-only access to change orders.</div>
)}
""","""<div style={{ marginTop: 10, fontSize: 13, color: MUTED }}>You have view-only access to change orders.</div>
)}
<div style={{ marginTop: 28, paddingTop: 12, borderTop: `1px solid ${RULE}`, display: 'flex', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap', fontSize: 13, color: MUTED }}>
<div style={{ fontWeight: 700, letterSpacing: '0.26em', textTransform: 'uppercase', color: INK }}>Cornerstake HQ</div>
<div>{BRAND_NAME ? `Prepared for ${BRAND_NAME} · ` : ''}Internal · Operations</div>
</div>
""")
open('coa2.master.tsx','w').write(s); chk('coa2')
# Weekly Job Meeting (its own lighter style: lowercase palette, one FONT, a "sheet" on a grey page)
s=open('wjm.lux.tsx').read()
s=one(s,"const MARKET = 'Denver';","const MARKET = 'All'; // Lux started on Denver")
s=one(s,"Array.from(new Set([MARKET, ...Array.from(counts.keys())])).sort()","Array.from(counts.keys()).sort()")
s=one(s,"const INK = '#1b1b1b';","const INK = '#14171A';"); s=one(s,"const MUTED = '#6b6b6b';","const MUTED = '#5B6168';")
s=one(s,"const ORANGE = '#f58f2d';\n",SETC+"let ORANGE = DEFAULT_ACCENT; // accent; name kept from the Lux source\n")
s=one(s,"const RULE = '#e5e4e0';","const RULE = '#DCDDD8';"); s=one(s,"const PANEL = '#f1f0ec';","const PANEL = '#F6F6F3';")
s=one(s,"""const FONT = "Jost, Futura, 'Century Gothic', Arial, sans-serif";""","""const FONT = "'Inter Tight', Inter, 'Segoe UI', system-ui, sans-serif";""")
s=one(s,"family=Jost:wght@400;500;600&display=swap","family=Inter+Tight:wght@400;500;600;700&display=swap")
s=s.replace("'#e9e8e4'","'#E9EAE6'")
m=re.search(r"<div\nstyle=\{\{\nwidth: 52,\nheight: 52,\nbackground: ORANGE,.*?\n>\nLUX\n</div>\n",s,re.S); assert m and m.end()-m.start()<400
s=s[:m.start()]+"<LuxMark size={52} />\n"+s[m.end():]
s=one(s,"\nfunction App(): React.ReactElement {\n","\n"+(MARK%52)+"function App(): React.ReactElement {\n")
s=one(s,"Lux Builders · Alaro Capital · {market === 'All'","{BRAND_NAME ? BRAND_NAME + ' · ' : ''}{market === 'All'")
s=one(s,"\nLive from Airtable · Lux Builders\n","\nLive from Airtable · Cornerstake HQ{BRAND_NAME ? ` · Prepared for ${BRAND_NAME}` : ''}\n")
s=one(s,"const base = useBase();\n",READ)
open('wjm.master.tsx','w').write(s); chk('wjm')
