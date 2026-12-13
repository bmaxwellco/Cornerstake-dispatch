import re
pre=open('conv_co.py').read().split("# A\n")[0]
pre=pre.replace("const ST_LEGAL = 'fldfMpIikHUjw6uQY';\n","").replace("let BRAND_LEGAL = '';\n","").replace("ST_LEGAL, ","").replace("BRAND_LEGAL = sStr(ST_LEGAL) || BRAND_NAME;\n","")
pre=pre.replace(r'''m=re.search(r"// ── LUX [^\n]*\nconst ORANGE''',r'''m=re.search(r"(?:// ── LUX [^\n]*\n)?const ORANGE''')
assert 'LEGAL' not in pre and '(?:// ── LUX' in pre
exec(pre)
FOOT_NAME="textTransform: 'uppercase' }}>LUX Builders</div>"
def weights(s):
    out=[];i=0;k="fontFamily: HEAD_FONT, fontSize:"
    while True:
        j=s.find(k,i)
        if j<0: out.append(s[i:]);break
        end=s.find("}",j); a=s.rfind("{",0,j)
        seg=s[a:end]
        out.append(s[i:j]); out.append(k if 'fontWeight' in seg else "fontFamily: HEAD_FONT, fontWeight: 600, fontSize:"); i=j+len(k)
    return "".join(out)
def foot(s,old):
    s=one(s,FOOT_NAME,"textTransform: 'uppercase' }}>Cornerstake HQ</div>")
    s=one(s,old,"{BRAND_NAME ? `Prepared for ${BRAND_NAME} · ` : ''}Internal document")
    s=weights(s)
    s=s.replace("getElementById('lux-fonts')","getElementById('cs-fonts')").replace("st.id = 'lux-fonts'","st.id = 'cs-fonts'")
    s=s.replace("background: ORANGE, color: '#fff',","background: ORANGE, color: INK,")
    return s
# Review & Spec Sheets, Rendering Pipeline
for k in ['rss','rp']:
    s=foot(common(open(k+'.lux.tsx').read(),72),"Licensed General Contractor {'·'} Confidential document")
    s=one(s,"marginBottom: 6 }}>{EYEBROW_TEXT}</div>","marginBottom: 6 }}>{EYEBROW_TEXT}{BRAND_NAME ? ` · ${BRAND_NAME}` : ''}</div>")
    open(k+'.master.tsx','w').write(s)
# Project Schedules
s=foot(common(open('ps.lux.tsx').read(),72),"Licensed General Contractor · Confidential document")
s=one(s,"LUX SCHEDULE TASK LIST — TEMPLATE","SCHEDULE TASK LIST — TEMPLATE")
s=one(s,"eyebrow: 'Project Schedules - Lux Builders',","eyebrow: 'Project Schedules',")
s=one(s,"marginBottom: 6 }}>{CONFIG.eyebrow}</div>","marginBottom: 6 }}>{CONFIG.eyebrow}{BRAND_NAME ? ` · ${BRAND_NAME}` : ''}</div>")
s=s.replace("lux-schedule-styles","cs-schedule-styles").replace('name="lux-insp"','name="cs-insp"')
open('ps.master.tsx','w').write(s)
# Draw Manager
s=foot(common(open('dm.lux.tsx').read(),72),"Licensed General Contractor · Confidential document")
s=one(s,"// NOTE: page is pagyR4JW7Jo41X6US, block is blkasfZX9gkZxCBt5\n","")
s=one(s,"marginBottom: 6 }}>Draw Manager · LUX Builders</div>","marginBottom: 6 }}>Draw Manager{BRAND_NAME ? ` · ${BRAND_NAME}` : ''}</div>")
s=s.replace("Lux's","the builder's").replace("Lux cost","builder cost").replace("Lux line budget","builder line budget")
open('dm.master.tsx','w').write(s)
# Daily Reports (CSS-class page, own conversion)
s=open('dr.lux.tsx').read()
s=one(s,"/* ---------- LUX branding ---------- */","/* ---------- Cornerstake branding (converted 12/12/26 from Lux Builders' page) ---------- */")
s=one(s,"family=Jost:wght@400;500&family=Source+Sans+3:wght@400;600;700&display=swap","family=Inter+Tight:wght@400;500;600;700&display=swap")
s=one(s,"--orange:#F58F2D;--ink:#1B1B1B;--rust:#A24F0A;--charcoal:#3A3A3A;--gray:#6B6B6B;--muted:#9E9E9E;--panel:#F1F0EC;--rule:#D8D6D0;--hair:#E5E4E0;--paper:#FFFFFF;","--orange:#0E9F8E;--ink:#14171A;--rust:#B45309;--charcoal:#3A3F45;--gray:#5B6168;--muted:#8B9096;--panel:#F6F6F3;--rule:#DCDDD8;--hair:#E9EAE6;--paper:#FFFFFF;")
s=one(s,"font-family:'Source Sans 3','Segoe UI',Arial,sans-serif;","font-family:'Inter Tight',Inter,'Segoe UI',system-ui,sans-serif;")
s=one(s,"--paper:#1B1B1B}","--paper:#14171A}")
s=one(s,".lux .jost{font-family:Jost,Futura,'Century Gothic',Arial,sans-serif;font-weight:400}",".lux .jost{font-family:'Inter Tight',Inter,'Segoe UI',system-ui,sans-serif;font-weight:600;letter-spacing:-0.01em}")
s=one(s,".lux .logo{width:56px;height:56px;background:var(--orange);padding:4px;flex:none}\n","")
s=one(s,".lux .logo div{border:2px solid #fff;height:100%;color:#fff;font-weight:700;font-size:17px;display:grid;place-items:center;letter-spacing:.04em}\n","")
s=s.replace("#1B1B1B","#14171A").replace("rgba(27,27,27,","rgba(20,23,26,")
s=s.replace(".lux",".cs"); s=one(s,"const cls = `lux${","const cls = `cs${")
s=s.replace("getElementById('lux-fonts')","getElementById('cs-fonts')").replace("link.id = 'lux-fonts'","link.id = 'cs-fonts'")
DL="'tblDF2wZ0F3H6zN4E'"
s=one(s,"const table = b.tables[0];","const table = b.getTableByIdIfExists(DAILY_LOG_TABLE) || b.tables[0];")
s=one(s,"table: base.tables[0],","table: base.getTableByIdIfExists(DAILY_LOG_TABLE) || base.tables[0],")
setblk=SET.split("const INK =")[0]+"const DAILY_LOG_TABLE = "+DL+"; // named, because the page now also reads Settings\n\n"+(MARK%56)
s=one(s,"/* ---------- app ---------- */",setblk+"/* ---------- app ---------- */")
s=one(s,"const base = useBase();\n",READ)
s=one(s,"const {colorScheme} = useColorScheme();\n","const {colorScheme} = useColorScheme();\nconst accentVar = {'--orange': ORANGE} as React.CSSProperties;\n")
n=s.count("<div className={cls}>"); assert n==3,n
s=s.replace("<div className={cls}>","<div className={cls} style={accentVar}>")
s=one(s,'<div className="logo"><div>LUX</div></div>',"<LuxMark size={56} />")
s=one(s,'<div className="eyebrow">Daily reports</div>',"<div className=\"eyebrow\">Daily reports{BRAND_NAME ? ` · ${BRAND_NAME}` : ''}</div>")
s=one(s,"Internal · LUX only","Internal only")
s=one(s,"<b>LUX BUILDERS</b>","<b>CORNERSTAKE HQ</b>")
s=one(s,"<span>Prepared by LUX Builders · Internal</span>","<span>{BRAND_NAME ? `Prepared for ${BRAND_NAME} · ` : ''}Internal</span>")
s=one(s,"""pick('fldtuwwAZini72hAb', "Internal Lux Only notes - Subs won't see")""","""pick('fldtuwwAZini72hAb', "Internal only notes - Subs won't see")""")
open('dr.master.tsx','w').write(s)
for k in ['rss','rp','dr','ps','dm']:
    t=open(k+'.master.tsx').read(); print(k,len(t),t.count('\n'))
    for i,l in enumerate(t.split('\n'),1):
        if re.search(r"LUX|Lux(?! source| Builders' page)|\blux\b|F58F2D|Jost|Source Sans|appge|A24F0A|F1F0EC",l) and not re.search(r"lux-(print|px)",l): print('  ',i,l[:170])
