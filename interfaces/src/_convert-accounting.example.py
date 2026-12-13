import re
src=open('conv_n5.py').read().split("# Review & Spec Sheets, Rendering Pipeline")[0]
exec(src)
def chk(k):
    t=open(k+'.master.tsx').read(); print(k,len(t),t.count('\n'))
    for i,l in enumerate(t.split('\n'),1):
        if re.search(r"LUX|Lux(?! source| Builders' page)|\blux\b|F58F2D|Jost|Source Sans|appge|A24F0A|F1F0EC|Licensed",l) and not re.search(r"lux-(print|px)",l): print('  ',i,l[:170])
OLDF="Licensed General Contractor · Confidential document"
# Draw Approval, Draw Status (page title in Lux: Draw Overview)
for k,eb in [('da','Draw Approval'),('ds','Draw Overview')]:
    s=foot(common(open(k+'.lux.tsx').read(),72),OLDF)
    s=one(s,"marginBottom: 6 }}>%s · LUX Builders</div>"%eb,"marginBottom: 6 }}>%s{BRAND_NAME ? ` · ${BRAND_NAME}` : ''}</div>"%eb)
    s=re.sub(r"fontFamily: HEAD_FONT, fontSize: ([^,}]+), fontWeight: 400","fontFamily: HEAD_FONT, fontSize: \\1, fontWeight: 600",s)
    open(k+'.master.tsx','w').write(s); chk(k)
# Check Register, Draw Builder: no Lux footer in the source
for k in ['cr','db']:
    raw=open(k+'.lux.tsx').read()
    if k=='cr': raw=raw.replace('const base = useBase();\n','const base = useBase() ;\n',1)  # first one is a sub-component; Settings is read in the main component
    s=common(raw,72).replace('const base = useBase() ;\n','const base = useBase();\n')
    s=weights(s)
    s=s.replace("getElementById('lux-fonts')","getElementById('cs-fonts')").replace("st.id = 'lux-fonts'","st.id = 'cs-fonts'")
    s=s.replace("background: ORANGE, color: '#fff',","background: ORANGE, color: INK,")
    s=re.sub(r"fontFamily: HEAD_FONT, fontSize: ([^,}]+), fontWeight: 400","fontFamily: HEAD_FONT, fontSize: \\1, fontWeight: 600",s)
    if k=='cr': s=one(s,"marginBottom: 6 }}>Check Register · LUX Builders</div>","marginBottom: 6 }}>Check Register{BRAND_NAME ? ` · ${BRAND_NAME}` : ''}</div>")
    if k=='db': s=one(s,"<div style={EYEBROW}>Accounting &amp; Draws</div>","<div style={EYEBROW}>Accounting &amp; Draws{BRAND_NAME ? ` · ${BRAND_NAME}` : ''}</div>")
    open(k+'.master.tsx','w').write(s); chk(k)
# Check Printer: no Lux branding in the source; keep as is, name the table and give the field pickers defaults
s=open('cp.lux.tsx').read()
s=one(s,"function getCustomProperties(base: Base) {\nconst table = base.tables[0];\nreturn [","// Cornerstake master (12/12/26): same as Lux Builders' page, which has no branding. The table is named by ID and the\n// field pickers default to the fields Lux's page used, so a copied base works without opening the properties panel.\nconst CHECK_TABLE = 'tbluzVOV4rKdyiOuZ';\nfunction getCustomProperties(base: Base) {\nconst table = base.getTableByIdIfExists(CHECK_TABLE) || base.tables[0];\nconst pick = (id: string) => table.getFieldIfExists(id) || undefined;\nreturn [")
for key,fid in [('payeeField','fldfB52ABzy33CkPo'),('dateField','fldOQk1zGX6568DW4'),('amountField','fld45ZMQrojbbWUqP'),('memoField','fldBcdLXI9kZiX4Ok'),('invoiceField','fldTSwA3j5iOovnfl')]:
    m=re.search(r"\{key: '%s', label: '[^']+', type: 'field' as const, table\}"%key,s); assert m,key
    s=s[:m.start()]+m.group(0)[:-1]+", defaultValue: pick('%s')}"%fid+s[m.end():]
s=one(s,"const base = useBase();\nconst table = base.tables[0];","const base = useBase();\nconst table = base.getTableByIdIfExists(CHECK_TABLE) || base.tables[0];")
open('cp.master.tsx','w').write(s); chk('cp')
