"""Build a sales package (client proposal) PDF from a data file, in the builder's look or Cornerstake HQ's.

Usage:
    python3 build.py data.json "out/Sales Package - <job>.pdf"

Layout is the landscape look book ("Option B", 12/7/26).
The task (tasks/sales_package.md) gathers the Airtable data, writes the client copy and
downloads the renderings, then saves data.json in the shape below. This script only lays it out.

data.json
{
  "brand": {"builder": "<Settings > Builder Name>",          # required
            "logo"?: "/abs/logo.png", "accent"?: "#RRGGBB", "accent_deep"?: "#RRGGBB"},
            # logo and colors are the builder's own when supplied; left out, the Cornerstake HQ look is used
  "job": {"name", "client", "type", "location", "date", "prepared_by",
          "finished_sf"?, "glance"?, "start_label", "movein_label", "build_months"},
  "overview": ["paragraph", ...],
  "groups": [{"key", "title"}, ...],                 # client budget sections, in order
  "lines":  [{"group", "name", "qty", "unit", "price", "amt", "note", "allow"}, ...],
  "scope":  [{"title", "group", "paras": [...]}, ...],   # one per group, same order
  "timeline": [["when", "milestone", "detail"], ...],
  "assumptions": [...], "next_steps": [...],
  "images": [{"slot": "front|rear|kitchen|great_room|primary_bath|primary_bed|other",
              "path": "/abs/path.jpg", "caption": "..."}],
  "options": {                                     # all optional; set from team feedback
    "show_unit_prices": true, "show_qty": true,    # budget table columns
    "hide": ["mosaic", "feature", "collage", "summary", "allowances", "budget", "back"],
    "cover_eyebrow": "Construction proposal", "back_note": "extra line on the back cover"
  }
}
Needs: pip install weasyprint ; fonts come from npm (@fontsource) on first run.
"""
import html, json, os, subprocess, sys, tarfile

from weasyprint import HTML

HERE = os.path.dirname(os.path.abspath(__file__))
FONTS = os.environ.get('CS_FONT_DIR', os.path.join(os.path.expanduser('~'), '.cache', 'cs-fonts'))
CS_LOGO = os.path.join(HERE, '..', '..', 'assets', 'cornerstake-hq_logo_horizontal_full-color.png')


def ensure_fonts():
    """Fetch Inter Tight (Cornerstake HQ brand face) from the npm registry (allowed through the proxy)."""
    os.makedirs(FONTS, exist_ok=True)
    for pkg in ('@fontsource/inter-tight',):
        short = pkg.split('/')[1]
        if any(d.startswith(f'fontsource-{short}-') and os.path.isdir(os.path.join(FONTS, d)) for d in os.listdir(FONTS)):
            continue
        tgz = subprocess.run(['npm', 'pack', pkg, '--silent'], cwd=FONTS, check=True, capture_output=True, text=True).stdout.strip().splitlines()[-1]
        dest = os.path.join(FONTS, tgz[:-4])
        os.makedirs(dest, exist_ok=True)
        with tarfile.open(os.path.join(FONTS, tgz)) as t:
            t.extractall(dest, filter='data')


def font_file(short, name):
    for d in os.listdir(FONTS):
        if d.startswith(f'fontsource-{short}-'):
            p = os.path.join(FONTS, d, 'package', 'files', name)
            if os.path.exists(p):
                return 'file://' + p
    raise SystemExit(f'font missing: {short} {name}')


def e(s):
    return html.escape(str(s if s is not None else ''))


def money(v):
    v = round(v or 0)
    return f'(${-v:,.0f})' if v < 0 else f'${v:,.0f}'


def qty(v):
    v = v or 0
    return f'{v:,.0f}' if abs(v - round(v)) < 0.05 else f'{v:,.1f}'


def price(v):
    v = v or 0
    return f'${v:,.2f}' if v < 100 and abs(v - round(v)) > 0.004 else f'${round(v):,.0f}'


def build(data, out_pdf):
    ensure_fonts()
    J = data['job']
    B = data.get('brand') or {}
    BUILDER = (B.get('builder') or '').strip()
    if not BUILDER:
        raise SystemExit('data.json needs brand.builder (Settings > Builder Name)')
    OWN = bool(B.get('logo') and os.path.exists(B['logo']))
    LOGO = B['logo'] if OWN else CS_LOGO
    ACC = B.get('accent') or '#0E9F8E'
    ACCD = B.get('accent_deep') or '#0A7A6D'
    INK, PANEL = '#14171A', '#E9EAE6'
    OPT = data.get('options') or {}
    HIDE = set(OPT.get('hide') or [])
    SHOW_PRICE = OPT.get('show_unit_prices', True) is not False
    SHOW_QTY = OPT.get('show_qty', True) is not False
    groups = data['groups']
    order = [g['key'] for g in groups]
    GNAME = {g['key']: g['title'] for g in groups}
    lines = [l for l in data['lines'] if l.get('group') in GNAME]
    lines.sort(key=lambda l: (order.index(l['group']), -(l.get('amt') or 0)))
    GT = {g: sum(l['amt'] or 0 for l in lines if l['group'] == g) for g in order}
    order = [g for g in order if any(l['group'] == g for l in lines)]
    TOTAL = sum(GT[g] for g in order)
    ALLOW = [l for l in lines if l.get('allow')]
    ALLOW_TOTAL = sum(l['amt'] or 0 for l in ALLOW)
    scope = [s for s in data.get('scope', []) if s.get('group') in order or not s.get('group')]

    # ---- images by slot
    imgs = [i for i in data.get('images', []) if i.get('path') and os.path.exists(i['path'])]
    def slot(*names):
        for n in names:
            for i in imgs:
                if i['slot'] == n:
                    return i
        return None
    interiors = [i for i in imgs if i['slot'] not in ('front', 'rear')]
    front = slot('front') or (imgs[0] if imgs else None)
    rear = slot('rear')
    def url(i):
        return 'file://' + os.path.abspath(i['path'])

    fc = f"""
@font-face {{ font-family: 'Jost'; font-weight: 400; src: url('{font_file('inter-tight', 'inter-tight-latin-600-normal.woff')}'); }}
@font-face {{ font-family: 'Jost'; font-weight: 500; src: url('{font_file('inter-tight', 'inter-tight-latin-600-normal.woff')}'); }}
@font-face {{ font-family: 'Source Sans 3'; font-weight: 400; src: url('{font_file('inter-tight', 'inter-tight-latin-400-normal.woff')}'); }}
@font-face {{ font-family: 'Source Sans 3'; font-weight: 600; src: url('{font_file('inter-tight', 'inter-tight-latin-600-normal.woff')}'); }}
@font-face {{ font-family: 'Source Sans 3'; font-weight: 700; src: url('{font_file('inter-tight', 'inter-tight-latin-700-normal.woff')}'); }}
"""
    label = f"Proposal for {J['name']}".replace("'", "\\'")
    css = fc + f"""
* {{ box-sizing: border-box; }}
html {{ font-family: 'Source Sans 3', Arial, sans-serif; font-size: 9.5pt; color: {INK}; line-height: 1.42; }}
body {{ margin: 0; }}
h1, h2, h3, .display {{ font-family: 'Jost', 'Century Gothic', Arial, sans-serif; font-weight: 400; margin: 0; }}
p {{ margin: 0 0 7pt; }}
.eyebrow {{ font-weight: 600; font-size: 6.8pt; letter-spacing: .25em; text-transform: uppercase; color: #6B6B6B; }}
.eyebrow.ink {{ color: {INK}; font-weight: 700; }}
.marker {{ display: flex; align-items: center; gap: 6pt; }}
.marker::before {{ content: ''; width: 6pt; height: 6pt; background: {ACC}; display: inline-block; }}
.logo {{ height: 22pt; width: auto; flex: none; }}
.logo.lg {{ height: 34pt; align-self: flex-start; }}
.img {{ background-size: cover; background-position: center; background-repeat: no-repeat; background-color: {PANEL}; }}
.chip {{ display: inline-block; background: rgba(255,255,255,.88); color: #3A3A3A; font-size: 6pt; font-weight: 600; letter-spacing: .2em; text-transform: uppercase; padding: 2pt 6pt; }}
.cap {{ font-size: 7.5pt; color: #6B6B6B; margin-top: 4pt; }}
.muted {{ color: #9E9E9E; }}
.num {{ font-variant-numeric: tabular-nums; text-align: right; white-space: nowrap; }}
.sechead {{ display: flex; justify-content: space-between; align-items: baseline; border-bottom: 1.2pt solid {INK}; padding-bottom: 4pt; margin-bottom: 9pt; }}
.sechead h2 {{ font-size: 15pt; }}
.pagehead {{ display: flex; align-items: center; gap: 10pt; border-bottom: 3pt solid {INK}; padding-bottom: 8pt; margin-bottom: 14pt; }}
.pagehead .t {{ font-family: 'Jost'; font-size: 18pt; line-height: 1.1; }}
.pagehead .r {{ margin-left: auto; text-align: right; }}
.pagehead .r .d {{ font-family: 'Jost'; font-size: 10.5pt; }}
.kf {{ display: flex; gap: 14pt; }}
.kf .k {{ flex: 1; display: flex; gap: 7pt; align-items: flex-start; }}
.kf .dot {{ width: 15pt; height: 15pt; border-radius: 50%; flex: none; margin-top: 1pt; }}
.kf .v {{ font-weight: 600; font-size: 13pt; line-height: 1.15; margin-top: 1pt; }}
.d-ink {{ background: {INK}; }} .d-or {{ background: {ACC}; }} .d-ch {{ background: #3A3A3A; }} .d-ow {{ border: 1.4pt dashed {ACCD}; }}
table.bt {{ width: 100%; border-collapse: collapse; }}
table.bt th {{ font-weight: 600; font-size: 6.3pt; letter-spacing: .2em; text-transform: uppercase; color: #6B6B6B; text-align: left; padding: 0 5pt 4pt 0; border-bottom: .8pt solid #D8D6D0; }}
table.bt th.num {{ text-align: right; }}
table.bt td {{ padding: 2.6pt 5pt 2.6pt 0; border-bottom: .5pt solid #E5E4E0; vertical-align: top; font-size: 8.4pt; }}
table.bt td.name {{ font-weight: 600; }}
table.bt td.note {{ color: #3A3A3A; font-size: 7.8pt; }}
table.bt tr.grp td {{ border-bottom: 1pt solid {INK}; padding-top: 8pt; font-family: 'Jost'; font-size: 10.5pt; page-break-after: avoid; }}
table.bt tr.grp td .gt {{ font-family: 'Source Sans 3'; font-weight: 600; font-size: 8.4pt; }}
table.bt tr {{ page-break-inside: avoid; }}
table.bt tr.tot td {{ border-top: 2.2pt solid {INK}; border-bottom: none; padding-top: 7pt; font-weight: 700; font-size: 10pt; }}
table.bt tr.tot td.lab {{ letter-spacing: .25em; font-size: 7.5pt; }}
.allow {{ display: inline-block; font-size: 5.6pt; font-weight: 700; letter-spacing: .15em; color: {ACCD}; border: .6pt solid {ACCD}; padding: 0 3pt; margin-left: 4pt; vertical-align: 1pt; }}
.bar {{ height: 4.5pt; background: {PANEL}; }}
.bar i {{ display: block; height: 100%; background: {ACC}; }}
.panel {{ background: {PANEL}; padding: 11pt 13pt; }}
.tl {{ display: block; }}
.tl .s {{ display: flex; page-break-inside: avoid; gap: 10pt; padding: 4pt 0; border-bottom: .5pt solid #E5E4E0; }}
.tl .s .w {{ width: 92pt; flex: none; font-weight: 600; font-size: 8.2pt; }}
.tl .s .m {{ font-family: 'Jost'; font-size: 10.5pt; line-height: 1.15; }}
.tl .s .x {{ color: #6B6B6B; font-size: 8pt; }}
.brk {{ page-break-before: always; }}
.sc {{ margin-bottom: 10pt; page-break-inside: avoid; break-inside: avoid; }}
.sch {{ display: flex; justify-content: space-between; align-items: baseline; border-bottom: .8pt solid #D8D6D0; padding-bottom: 2pt; margin-bottom: 5pt; }}
.sch h3 {{ font-size: 11.5pt; }}
.sch .sub {{ font-weight: 600; font-size: 8.4pt; }}
.ul {{ margin: 0; padding-left: 12pt; }} .ul li {{ margin-bottom: 4pt; }}
.pg {{ width: 11in; height: 8.5in; position: relative; }}
.ob {{ position: absolute; left: 0; right: 0; bottom: 0; height: 6pt; background: {ACC}; }}
.mosaic {{ display: grid; gap: 6pt; }}
.sc3 {{ columns: 3; column-gap: 18pt; }}
@page {{ size: letter landscape; margin: 0.5in 0.55in 0.62in;
  @bottom-left {{ content: '{e(BUILDER.upper())}'; font-family: 'Source Sans 3'; font-weight: 700; font-size: 6.5pt; letter-spacing: .3em; color: {INK}; vertical-align: middle; }}
  @bottom-center {{ content: 'Prepared by {e(BUILDER)}  \\00B7  {label}'; font-family: 'Source Sans 3'; font-size: 6.8pt; color: #6B6B6B; vertical-align: middle; }}
  @bottom-right {{ content: '{e(J["date"])}  \\00B7  Page ' counter(page) ' / ' counter(pages); font-family: 'Source Sans 3'; font-size: 6.8pt; color: #6B6B6B; vertical-align: middle; }}
}}
@page bleed {{ margin: 0; @bottom-left {{ content: none; }} @bottom-center {{ content: none; }} @bottom-right {{ content: none; }} }}
.bleed {{ page: bleed; }}
.obar {{ position: fixed; left: -2in; right: -2in; bottom: -0.62in; height: 5pt; background: {ACC}; }}
"""

    def logo(lg=False):
        return f'<img class="logo{" lg" if lg else ""}" src="file://{os.path.abspath(LOGO)}" alt="">'

    def pagehead(eyebrow, title, rl=None, rv=None):
        r = f'<div class="r"><div class="eyebrow">{e(rl)}</div><div class="d">{e(rv)}</div></div>' if rl else ''
        return f'<div class="pagehead">{logo()}<div><div class="eyebrow">{e(eyebrow)}</div><div class="t">{e(title)}</div></div>{r}</div>'

    def sechead(t):
        return f'<div class="sechead"><h2>{e(t)}</h2><span></span></div>'

    def keyfigs(items):
        return '<div class="kf">' + ''.join(f'<div class="k"><div class="dot {c}"></div><div><div class="eyebrow">{e(l)}</div><div class="v">{e(v)}</div></div></div>' for c, l, v in items) + '</div>'

    def tile(i, h, caption=None, w='100%'):
        cap = f'<div class="cap">{e(caption)}</div>' if caption else ''
        return f'<div style="width:{w}"><div class="img" style="position:relative;height:{h};background-image:url({url(i)})"><div style="position:absolute;left:6pt;bottom:6pt"><span class="chip">Rendering</span></div></div>{cap}</div>'

    def bullets(items):
        return '<ul class="ul">' + ''.join(f'<li>{e(x)}</li>' for x in items) + '</ul>'

    def scope_blocks(items):
        out = []
        for s in items:
            tot = f'<span class="sub">{money(GT[s["group"]])}</span>' if s.get('group') in GT else ''
            out.append(f'<div class="sc"><div class="sch"><h3>{e(s["title"])}</h3>{tot}</div>' + ''.join(f'<p>{e(p)}</p>' for p in s['paras']) + '</div>')
        return ''.join(out)

    def budget_table():
        # columns: name, [qty, unit], [unit price], amount, notes
        cw = [('24%', '<th>Line item</th>')]
        if SHOW_QTY:
            cw += [('7%', '<th class="num">Qty</th>'), ('5%', '<th>Unit</th>')]
        if SHOW_PRICE:
            cw += [('9%', '<th class="num">Unit price</th>')]
        cw += [('10%', '<th class="num">Amount</th>')]
        note_w = 100 - sum(int(w[:-1]) for w, _ in cw)
        cols = '<colgroup>' + ''.join(f'<col style="width:{w}">' for w, _ in cw) + f'<col style="width:{note_w}%"></colgroup>'
        head = '<thead><tr>' + ''.join(h for _, h in cw) + '<th style="padding-left:9pt">Notes</th></tr></thead>'
        span = len(cw) - 1
        body = []
        for g in order:
            body.append(f'<tr class="grp"><td colspan="{span}">{e(GNAME[g])}</td><td class="num"><span class="gt">{money(GT[g])}</span></td><td></td></tr>')
            for l in (x for x in lines if x['group'] == g):
                al = '<span class="allow">ALLOWANCE</span>' if l.get('allow') else ''
                mid = (f'<td class="num">{qty(l.get("qty"))}</td><td>{e(l.get("unit") or "")}</td>' if SHOW_QTY else '') + (f'<td class="num">{price(l.get("price"))}</td>' if SHOW_PRICE else '')
                body.append(f'<tr><td class="name">{e(l["name"])}{al}</td>{mid}<td class="num">{money(l.get("amt"))}</td><td class="note" style="padding-left:9pt">{e(l.get("note") or "")}</td></tr>')
        body.append(f'<tr class="tot"><td class="lab" colspan="{span}">TOTAL PROPOSAL</td><td class="num">{money(TOTAL)}</td><td></td></tr>')
        return f'<table class="bt">{cols}{head}<tbody>{"".join(body)}</tbody></table>'

    def summary_table():
        mx = max([GT[g] for g in order] + [1])
        rows = [f'<tr><td class="name">{e(GNAME[g])}</td><td class="num">{money(GT[g])}</td><td class="num muted" style="width:9%">{(GT[g] / TOTAL * 100 if TOTAL else 0):.1f}%</td><td style="width:30%;padding-left:8pt;vertical-align:middle"><div class="bar"><i style="width:{max(GT[g], 0) / mx * 100:.1f}%"></i></div></td></tr>' for g in order]
        rows.append(f'<tr class="tot"><td class="lab">TOTAL PROPOSAL</td><td class="num">{money(TOTAL)}</td><td class="num">100%</td><td></td></tr>')
        return f'<table class="bt"><thead><tr><th>Category</th><th class="num">Amount</th><th class="num">Share</th><th></th></tr></thead><tbody>{"".join(rows)}</tbody></table>'

    def timeline():
        return '<div class="tl">' + ''.join(f'<div class="s"><div class="w">{e(w)}</div><div><div class="m">{e(m)}</div><div class="x">{e(x)}</div></div></div>' for w, m, x in data.get('timeline', [])) + '</div>'

    keys = [('d-ink', 'Proposal total', money(TOTAL))]
    if J.get('finished_sf'):
        keys.append(('d-or', 'Finished space', f"{J['finished_sf']} SF"))
    else:
        keys.append(('d-or', 'Build length', f"About {J.get('build_months', '')} months"))
    keys += [('d-ch', 'Construction start', J.get('start_label', 'TBD')), ('d-ow', 'Move-in', J.get('movein_label', 'TBD'))]

    first = J['client'].split()[0] if J.get('client') else ''
    b = []
    # 1 cover
    right = f'<div class="img" style="flex:1;background-image:url({url(front)})"></div>' if front else '<div style="flex:1;background:{PANEL}"></div>'
    b.append(f'''<section class="bleed pg" style="display:flex">
<div style="width:4.1in;padding:44pt 34pt;display:flex;flex-direction:column">{logo(True)}
<div style="margin-top:auto"><div class="eyebrow">{e(OPT.get('cover_eyebrow') or 'Construction proposal')}</div><h1 style="font-size:46pt;line-height:1;margin:8pt 0 8pt">{e(J['name'])}</h1>
<div style="font-size:11pt;color:#3A3A3A">{e(J.get('type', ''))}<br>{e(J.get('location', ''))}</div>
<div style="border-top:3pt solid {INK};margin-top:22pt;padding-top:10pt;display:flex;flex-direction:column;gap:8pt">
<div><div class="eyebrow">Prepared for</div><div class="display" style="font-size:12pt">{e(J.get('client', ''))}</div></div>
<div><div class="eyebrow">Proposal total</div><div class="display" style="font-size:12pt">{money(TOTAL)}</div></div>
<div><div class="eyebrow">Date</div><div class="display" style="font-size:12pt">{e(J['date'])}</div></div></div></div></div>
{right}<div class="ob"></div></section>''')
    # 2 overview
    ov_img = rear or (interiors[0] if interiors else None) or front
    ov_right = f'<div style="flex:1.25">{tile(ov_img, "4.9in", ov_img.get("caption"))}</div>' if ov_img else ''
    glance = f'<div class="eyebrow" style="margin-top:8pt">{e(J["glance"])}</div>' if J.get('glance') else ''
    b.append(f'''<section>{pagehead('Project overview', J['name'], 'Prepared for', J.get('client', ''))}
<div style="display:flex;gap:20pt"><div style="flex:1">{keyfigs(keys[:2])}<div style="height:8pt"></div>{keyfigs(keys[2:])}<div style="height:14pt"></div>{''.join(f'<p>{e(p)}</p>' for p in data.get('overview', []))}{glance}</div>
{ov_right}</div></section>''')
    # 3 mosaic of interiors
    if len(interiors) >= 3 and 'mosaic' not in HIDE:
        big = slot('kitchen') or interiors[0]
        rest = [i for i in interiors if i is not big][:2]
        b.append(f'''<section class="bleed pg"><div class="mosaic" style="position:absolute;top:0;left:0;right:0;bottom:6pt;grid-template-columns:1.6fr 1fr;grid-template-rows:1fr 1fr;gap:5pt">
<div class="img" style="grid-row:span 2;background-image:url({url(big)})"></div><div class="img" style="background-image:url({url(rest[0])})"></div><div class="img" style="background-image:url({url(rest[1])})"></div></div>
<div style="position:absolute;left:22pt;bottom:24pt;background:#fff;padding:12pt 16pt;max-width:3.6in"><div class="eyebrow">Inside</div><div class="display" style="font-size:17pt">{e(' · '.join(i.get('caption') or i['slot'].replace('_', ' ').title() for i in [big] + rest))}</div><div class="cap">Renderings are design concepts.</div></div><div class="ob"></div></section>''')
    # 4-5 scope (split by text length)
    if scope:
        sizes = [len(' '.join(s['paras'])) + 120 for s in scope]
        half, run, cut = sum(sizes) * 0.56, 0, len(scope)
        for n, sz in enumerate(sizes):
            run += sz
            if run > half:
                cut = n + 1
                break
        b.append(f'<section>{pagehead("Scope of work", "What is included", "Proposal total", money(TOTAL))}<div class="sc3">{scope_blocks(scope[:cut])}</div></section>')
        if scope[cut:]:
            th = [i for i in (slot('primary_bed'), slot('primary_bath'), rear) if i] or interiors[:3]
            thumbs = ''.join(tile(i, '1.9in', w='33%') for i in th[:3])
            b.append(f'<section class="brk"><div class="sc3">{scope_blocks(scope[cut:])}</div><div style="display:flex;gap:6pt;margin-top:10pt">{thumbs}</div></section>')
    # 6 full-bleed feature room
    feat = slot('great_room', 'kitchen') or (interiors[0] if interiors else None)
    if feat and 'feature' not in HIDE:
        b.append(f'''<section class="bleed pg"><div class="img" style="position:absolute;top:0;left:0;right:0;bottom:6pt;background-image:url({url(feat)})"></div>
<div style="position:absolute;right:22pt;bottom:24pt;background:#fff;padding:12pt 16pt;max-width:3.4in"><div class="eyebrow">{e(feat['slot'].replace('_', ' '))}</div><div class="display" style="font-size:17pt">{e(feat.get('caption') or feat['slot'].replace('_', ' ').title())}</div></div><div class="ob"></div></section>''')
    # 7 summary + allowances
    allow_rows = ''.join(f'<tr><td class="name">{e(l["name"])}</td><td class="num">{money(l["amt"])}</td></tr>' for l in ALLOW)
    allow_panel = f'''<div class="panel"><div class="eyebrow ink marker">Allowances · {money(ALLOW_TOTAL)}</div><div style="margin-top:5pt;font-size:8.6pt">Selections you make with the {e(BUILDER)} design team. Marked <span class="allow">ALLOWANCE</span> in the detailed budget.</div></div><div style="height:10pt"></div><table class="bt">{allow_rows}</table>''' if ALLOW and 'allowances' not in HIDE else ''
    if 'summary' not in HIDE: b.append(f'''<section class="brk">{pagehead('Investment summary', 'Where the budget goes', 'Proposal total', money(TOTAL))}
<div style="display:flex;gap:22pt"><div style="flex:1.1">{summary_table()}</div><div style="flex:1">{allow_panel}</div></div></section>''')
    # 8 budget
    if 'budget' not in HIDE: b.append(f'<section class="brk">{pagehead("Detailed budget", "Line by line, as estimated", "Proposal total", money(TOTAL))}{budget_table()}</section>')
    # 9 collage of every interior
    if len(interiors) >= 3 and 'collage' not in HIDE:
        c = interiors[:5]
        if len(c) == 5:
            grid = 'grid-template-columns:1fr 1fr 1fr;grid-template-rows:2.7in 2.7in'
            cells = f'<div class="img" style="grid-column:span 2;background-image:url({url(c[0])})"></div>' + ''.join(f'<div class="img" style="background-image:url({url(i)})"></div>' for i in c[1:])
        else:
            grid = 'grid-template-columns:1fr 1fr;grid-template-rows:2.7in 2.7in' if len(c) == 4 else 'grid-template-columns:1fr 1fr 1fr;grid-template-rows:5.4in'
            cells = ''.join(f'<div class="img" style="background-image:url({url(i)})"></div>' for i in c)
        caps = ' · '.join(i.get('caption') or i['slot'].replace('_', ' ').title() for i in c)
        b.append(f'''<section class="brk">{pagehead('Design', 'Rooms & finishes')}
<div class="mosaic" style="{grid}">{cells}</div>
<div class="cap">{e(caps)}. Renderings are design concepts as of {e(J['date'])}.</div></section>''')
    # 10 timeline + assumptions + next steps
    b.append(f'''<section class="brk">{pagehead('Timeline & next steps', 'From signing to keys')}
<div style="display:flex;gap:22pt"><div style="flex:1.2">{timeline()}</div><div style="flex:1">{sechead('Assumptions')}{bullets(data.get('assumptions', []))}<div style="height:8pt"></div>{sechead('Next steps')}{bullets(data.get('next_steps', []))}</div></div></section>''')
    # 11 back cover
    back = rear or front
    back_note = f'<div style="color:#3A3A3A;margin-top:6pt">{e(OPT["back_note"])}</div>' if OPT.get('back_note') else ''
    left = f'<div class="img" style="flex:1.3;background-image:url({url(back)})"></div>' if back else '<div style="flex:1.3;background:{PANEL}"></div>'
    b.append(f'''<section class="bleed pg" style="display:flex">{left}
<div style="flex:1;padding:44pt 34pt;display:flex;flex-direction:column;justify-content:flex-end">{logo(True)}<div class="display" style="font-size:22pt;margin-top:14pt">Thank you{', ' + e(first) if first else ''}.</div>
<div style="color:#3A3A3A;margin-top:8pt">Questions about any line go to {e(J.get('prepared_by', BUILDER))} at {e(BUILDER)}.</div>{back_note}</div><div class="ob"></div></section>''') if 'back' not in HIDE else None

    doc = f'<!doctype html><html><head><meta charset="utf-8"><title>{e(J["name"])} - {e(BUILDER)} proposal</title><style>{css}</style></head><body><div class="obar"></div>{"".join(b)}</body></html>'
    os.makedirs(os.path.dirname(os.path.abspath(out_pdf)), exist_ok=True)
    HTML(string=doc, base_url=HERE).write_pdf(out_pdf)
    return {'total': round(TOTAL, 2), 'allowances': round(ALLOW_TOTAL, 2), 'lines': len(lines), 'images': len(imgs)}


if __name__ == '__main__':
    if len(sys.argv) != 3:
        raise SystemExit(__doc__)
    print(json.dumps(build(json.load(open(sys.argv[1])), sys.argv[2])))
