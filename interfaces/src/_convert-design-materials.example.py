import re
exec(open('conv_co.py').read().split("# A\n")[0].replace("const ST_LEGAL = 'fldfMpIikHUjw6uQY';","const ST_OWNER = 'fldUA9Vuwy8WIxvg2'; // Materials Budget Owner (vendor name)").replace("let BRAND_LEGAL = '';","let OWNER_NAME = '';").replace("ST_LEGAL, ","ST_OWNER, ").replace("BRAND_LEGAL = sStr(ST_LEGAL) || BRAND_NAME;","OWNER_NAME = sStr(ST_OWNER);").replace(r"// ── LUX [^\n]*\n",r"// ── [^\n]*LUX[^\n]*\n"))
def foot(s):
    s=one(s,"textTransform: 'uppercase' }}>LUX Builders</div>","textTransform: 'uppercase' }}>Cornerstake HQ</div>")
    s=one(s,"Licensed General Contractor · Confidential client document","{BRAND_NAME ? `Prepared for ${BRAND_NAME} · ` : ''}Internal document")
    s=s.replace("fontFamily: HEAD_FONT, fontSize:","fontFamily: HEAD_FONT, fontWeight: 600, fontSize:")
    s=s.replace("getElementById('lux-fonts')","getElementById('cs-fonts')").replace("st.id = 'lux-fonts'","st.id = 'cs-fonts'")
    return s
# Bid Room - Materials
s=foot(common(open('brm.lux.tsx').read(),72))
s=one(s,"const BUDGET_OWNER_ID = 'recb2iqSD34FIhdIp'; // Vendors record: Jamie Voigt\nconst BUDGET_OWNER_NAME = 'Jamie Voigt';\n","// Budget owner: Settings > Materials Budget Owner (vendor name). Blank = every line.\n")
s=one(s,"isOwner: vendors.some(v => v.id === BUDGET_OWNER_ID),","isOwner: !OWNER_NAME || vendors.some(v => String((v as any).name || '').trim().toLowerCase() === OWNER_NAME.toLowerCase()),")
s=one(s,"{BUDGET_OWNER_NAME}’s budget lines","{OWNER_NAME ? `${OWNER_NAME}’s budget lines` : 'Budget lines'}")
s=one(s,"marginBottom: 6 }}>Bidding &amp; Vendor Management</div>","marginBottom: 6 }}>Bidding &amp; Vendor Management{BRAND_NAME ? ` · ${BRAND_NAME}` : ''}</div>")
s=one(s,"// currency: Lux Counter Offer $ (countered to sub)","// currency: counter offer $ (countered to sub)")
s=s.replace("background: ORANGE, color: '#fff',","background: ORANGE, color: INK,")
open('brm.master.tsx','w').write(s)
# Finish Selections
s=foot(common(open('fs.lux.tsx').read(),72))
s=one(s,"const JAMIE_VENDOR_ID = 'recb2iqSD34FIhdIp'; // Jamie Voigt (Vendors)\n","")
s=one(s,"// Approved: sum of Actual Bid Over/Under on the budget lines where Jamie is a bidding subcontractor","// Approved: sum of Actual Bid Over/Under on the budget lines where the Materials Budget Owner (Settings) is a bidding subcontractor; every line when blank")
s=one(s,"if (!subs?.some(v => v.id === JAMIE_VENDOR_ID)) return;","if (OWNER_NAME && !subs?.some(v => String((v as any).name || '').trim().toLowerCase() === OWNER_NAME.toLowerCase())) return;")
s=one(s,"marginBottom: 6 }}>Design &amp; Materials</div>","marginBottom: 6 }}>Design &amp; Materials{BRAND_NAME ? ` · ${BRAND_NAME}` : ''}</div>")
s=s.replace("background: ORANGE, color: '#fff',","background: ORANGE, color: INK,")
open('fs.master.tsx','w').write(s)
for f in ['brm.master.tsx','fs.master.tsx']:
    t=open(f).read(); print(f,len(t))
    for i,l in enumerate(t.split('\n'),1):
        if re.search(r"LUX|Lux(?! source| Builders' page)|F58F2D|Jost|appge|Jamie|JAMIE|BUDGET_OWNER|recb2",l): print(' ',i,l[:200])
