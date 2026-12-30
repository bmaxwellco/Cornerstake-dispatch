#!/usr/bin/env python3
"""Render a job's scope PDFs (Exhibit A scopes, supplier quantity sheets, the internal purchase sheet
and the Scope Book) from data.json made by prep.py.

Usage:
    python3 build.py data.json OUTDIR

Writes into OUTDIR:
  Exhibit A - <line> - <job> - <date>.pdf          one per Exhibit A line (sub-facing, unstamped)
  Supplier Sheet - <line> - <job> - <date>.pdf     one per supplier sheet line
  <Builder> Purchased Finishes - <job> - <date>.pdf  the internal purchase sheet (Lux Purchased Finishes line)
  Scope Book - <job> - <date>.pdf                  internal: cover, every scope and sheet, stamps, bookmarks
  manifest.json                                    what was made, per budget line, plus checks
Every line's PDF is rendered on every run (the book needs them all). The task decides which ones to
upload and attach, using each line's needs_pdf and contracted flags in data.json.

The look comes from data.json brand (prep.py fills it from Settings > Live): logo (local file), primary and
accent colors, heading and body fonts (any Google font, fetched from npm @fontsource), document footer and
"Prepared by Cornerstake HQ". Anything left out falls back to plain black and white in Inter Tight with the
builder's name as the header (methods/scopes.md).
Needs: pip install weasyprint pypdf ; npm.
"""
import html, json, os, re, subprocess, sys, tarfile, io

from weasyprint import HTML
from pypdf import PdfReader, PdfWriter

HERE = os.path.dirname(os.path.abspath(__file__))
FONTS = os.environ.get('CS_FONT_DIR', os.path.join(os.path.expanduser('~'), '.cache', 'cs-fonts'))
INK, MUTED, RULE, PANEL, ORANGE = '#14171A', '#5B6168', '#D9DBD6', '#F1F2EE', '#D9822B'


def ensure_font(name):
    """Fetch a Google font from npm (@fontsource/<slug>, allowed through the proxy). Returns its slug or None."""
    slug = re.sub(r'[^a-z0-9]+', '-', (name or '').lower()).strip('-')
    if not slug:
        return None
    os.makedirs(FONTS, exist_ok=True)
    if not any(d.startswith(f'fontsource-{slug}-') and os.path.isdir(os.path.join(FONTS, d, 'package')) for d in os.listdir(FONTS)):
        try:
            tgz = subprocess.run(['npm', 'pack', f'@fontsource/{slug}', '--silent'], cwd=FONTS, check=True,
                                 capture_output=True, text=True).stdout.strip().splitlines()[-1]
        except Exception:
            return None
        dest = os.path.join(FONTS, tgz[:-4])
        os.makedirs(dest, exist_ok=True)
        with tarfile.open(os.path.join(FONTS, tgz)) as t:
            t.extractall(dest, filter='data')
    return slug


def font_url(slug, weight):
    """file:// URL of the nearest available latin weight of a fetched font."""
    for d in os.listdir(FONTS):
        files = os.path.join(FONTS, d, 'package', 'files')
        if d.startswith(f'fontsource-{slug}-') and os.path.isdir(files):
            have = {}
            for fn in os.listdir(files):
                m = re.match(rf'{re.escape(slug)}-latin-(\d+)-normal\.woff2?$', fn)
                if m:
                    have.setdefault(int(m.group(1)), fn)
            if have:
                w = min(have, key=lambda x: (abs(x - weight), -x))
                return 'file://' + os.path.join(files, have[w])
    raise SystemExit(f'font missing: {slug} {weight}')


def e(s):
    return html.escape(str(s if s is not None else ''))


def safe(s):
    """File-name safe: letters, digits, spaces and . _ - only."""
    s = s.replace('&', 'and').replace('/', '-')
    s = re.sub(r'[^\w .\-]', '', s, flags=re.UNICODE)
    return re.sub(r'\s+', ' ', s).strip()


def num(v):
    if v is None or v == '':
        return ''
    try:
        v = float(v)
    except Exception:
        return e(v)
    return f'{v:,.0f}' if abs(v - round(v)) < 0.005 else f'{v:,.2f}'.rstrip('0').rstrip('.')


class Doc:
    def __init__(self, data):
        self.D = data
        B = data.get('brand') or {}
        self.builder = B['builder']
        # methods/scopes.md: documents carry the builder's name and look; until the builder's look is set up
        # (Settings > Brand Logo / Brand Accent Color), plain black and white with the builder's name in the header.
        own = bool(B.get('logo') and os.path.exists(B['logo']))
        self.logo = ('file://' + os.path.abspath(B['logo'])) if own else None
        self.acc = B.get('accent') or INK
        self.primary = B.get('primary') or INK
        self.footer = (B.get('footer') or '').strip()
        self.prepared = bool(B.get('prepared_by_cornerstake'))
        self.body_font = ensure_font(B.get('body_font')) or ensure_font('Inter Tight')
        self.head_font = ensure_font(B.get('heading_font')) or self.body_font
        self.job = data['job']
        self.date = self.job['date']
        y, m, d = self.date.split('-')
        self.date_label = f'{int(m)}/{int(d)}/{y[2:]}'

    def css(self, footer_left):
        faces = ''.join(f"@font-face {{ font-family: '{fam}'; src: url('{font_url(slug, w)}'); font-weight: {w}; }}\n"
                        for fam, slug in (('CS', self.body_font), ('HD', self.head_font)) for w in (400, 500, 600, 700))
        if self.footer and footer_left.startswith(self.builder + ' · '):
            footer_left = footer_left[len(self.builder) + 3:]
        left = ' · '.join(x for x in (self.footer, footer_left) if x)
        right = ('"Prepared by Cornerstake HQ · Page " counter(page) " of " counter(pages)' if self.prepared
                 else '"Page " counter(page) " of " counter(pages)')
        return faces + f"""
@page {{ size: letter; margin: 0.62in 0.6in 0.7in 0.6in;
  @bottom-left {{ content: "{e(left)}"; font: 400 7pt 'CS'; color: {MUTED}; width: 75%; }}
  @bottom-right {{ content: {right}; font: 400 7pt 'CS'; color: {MUTED}; }} }}
* {{ box-sizing: border-box; }}
body {{ font: 400 9.6pt/1.42 'CS'; color: {INK}; margin: 0; }}
.top {{ display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 2.5pt solid {self.acc};
  padding-bottom: 9pt; margin-bottom: 10pt; }}
.top img {{ height: 30pt; }}
.top .r {{ text-align: right; }}
.word {{ font: 700 15pt/1 'HD'; color: {self.primary}; letter-spacing: -.01em; padding-top: 4pt; white-space: nowrap; }}
.eyebrow {{ font: 600 7.6pt 'CS'; letter-spacing: .12em; text-transform: uppercase; color: {self.acc}; }}
h1 {{ font: 500 21pt/1.12 'HD'; margin: 3pt 0 2pt; letter-spacing: -.01em; color: {self.primary}; }}
.sub {{ color: {MUTED}; font-size: 9pt; }}
.meta {{ width: 100%; border: 0.7pt solid {RULE}; margin: 0 0 10pt; font-size: 9pt; }}
.meta td {{ width: 25%; padding: 5pt 8pt; border: 0; border-right: 0.7pt solid {RULE}; }}
.meta td:last-child {{ border-right: 0; }}
.meta b {{ display: block; font: 600 6.8pt 'CS'; letter-spacing: .08em; text-transform: uppercase; color: {MUTED}; }}
.note {{ background: {PANEL}; border-radius: 4pt; padding: 6pt 9pt; font-size: 8.4pt; color: #33383D; margin-bottom: 10pt; }}
h2 {{ font: 600 11pt 'HD'; color: {self.primary}; margin: 12pt 0 4pt; padding-bottom: 2pt; border-bottom: 0.7pt solid {RULE};
  page-break-after: avoid; }}
h3 {{ font: 600 8pt 'CS'; letter-spacing: .08em; text-transform: uppercase; color: {self.acc}; margin: 8pt 0 3pt;
  page-break-after: avoid; }}
ul {{ margin: 0; padding-left: 13pt; }} li {{ margin: 0 0 2.6pt; }}
li::marker {{ color: {self.acc}; }}
p {{ margin: 0 0 4pt; }}
table {{ width: 100%; border-collapse: collapse; font-size: 8.4pt; }}
th {{ text-align: left; font: 600 6.9pt 'CS'; letter-spacing: .07em; text-transform: uppercase; color: {MUTED};
  border-bottom: 1pt solid {INK}; padding: 4pt 5pt; }}
td {{ border-bottom: 0.5pt solid {RULE}; padding: 3.6pt 5pt; vertical-align: top; }}
td.n, th.n {{ text-align: right; white-space: nowrap; }}
tr.room td {{ background: {PANEL}; font-weight: 600; font-size: 7.8pt; letter-spacing: .04em; }}
.orange {{ color: {ORANGE}; font-weight: 600; }}
.sign {{ margin-top: 16pt; display: flex; gap: 24pt; font-size: 8pt; color: {MUTED}; page-break-inside: avoid; }}
.sign div {{ flex: 1; border-top: 0.7pt solid {INK}; padding-top: 3pt; }}
.banner {{ background: {self.primary}; color: #fff; border-radius: 4pt; padding: 6pt 9pt; font-weight: 600; margin-bottom: 10pt; }}
.kf {{ display: flex; gap: 8pt; margin: 8pt 0 12pt; }}
.kf div {{ flex: 1; background: {PANEL}; border-radius: 5pt; padding: 8pt 10pt; }}
.kf b {{ display: block; font: 600 20pt/1 'HD'; color: {self.acc}; }}
.kf span {{ font-size: 7.8pt; color: {MUTED}; }}
.two {{ columns: 2; column-gap: 18pt; }}
.small {{ font-size: 8pt; }}
"""

    def head(self, eyebrow, title, sub):
        mark = f'<img src="{self.logo}">' if self.logo else f'<div class="word">{e(self.builder)}</div>'
        return f"""<div class="top">{mark}<div class="r"><div class="eyebrow">{e(eyebrow)}</div>
<div class="sub">{e(self.builder)} · {e(self.date_label)}</div></div></div>
<h1>{e(title)}</h1><div class="sub" style="margin-bottom:9pt">{e(sub)}</div>"""

    def pdf(self, body, footer, path):
        doc = f'<!DOCTYPE html><html><head><meta charset="utf-8"><style>{self.css(footer)}</style></head><body>{body}</body></html>'
        HTML(string=doc, base_url=HERE).write_pdf(path)
        return len(PdfReader(path).pages)

    # ---------- Exhibit A ----------
    def exhibit(self, L, path):
        lib = L.get('library') or {}
        J = self.job
        qty_note = ('Quantities are for reference only: the Subcontractor verifies them, and the plans govern. '
                    + ('They come from the plan takeoff, which is still pending review. ' if J.get('takeoff_status') != 'Approved' else ''))
        b = [self.head('Exhibit A · Scope of work', L['description'], f"{J['name']} · Site-Specific Subcontract Agreement")]
        b.append(f"""<table class="meta"><tr><td><b>Job</b>{e(J['name'])}</td><td><b>Contract type</b>{e(L.get('contract_type') or '-')}</td>
<td><b>Bid phase</b>{e(L.get('bid_phase') or '-')}</td><td><b>Scope date</b>{e(self.date_label)}</td></tr></table>""")
        b.append(f"""<div class="note">This Exhibit A sets out the trade scope for this budget line on this job. Order of precedence: the Agreement,
then this Exhibit A, then the Finish Schedule (finishes), then the stamped plans, then the Subcontractor's proposal (pricing reference only,
if attached). {e(qty_note)}Changes go through the Agreement's change order process.</div>""")
        if lib.get('purpose'):
            b.append(f"<h2>Purpose</h2><p>{e(lib['purpose'])}</p>")
        if lib.get('includes'):
            b.append('<h2>Work included</h2><ul>' + ''.join(f'<li>{e(x)}</li>' for x in lib['includes']) + '</ul>')
        if L.get('specifics'):
            b.append('<h2>This job</h2>')
            for blk in L['specifics']:
                if blk.get('head'):
                    b.append(f"<h3>{e(blk['head'].capitalize())}</h3>")
                b.append('<ul>' + ''.join(f'<li>{e(x)}</li>' for x in blk['items']) + '</ul>')
        if lib.get('excludes'):
            b.append('<h2>Excluded / by others</h2><ul>' + ''.join(f'<li>{e(x)}</li>' for x in lib['excludes']) + '</ul>')
        if lib.get('standards'):
            b.append(f"<h2>{e(self.builder)} standards</h2><ul>" + ''.join(f'<li>{e(x)}</li>' for x in lib['standards']) + '</ul>')
        if lib.get('submittals'):
            b.append('<h2>Submittals and closeout</h2><ul>' + ''.join(f'<li>{e(x)}</li>' for x in lib['submittals']) + '</ul>')
        if lib.get('qty_basis'):
            b.append(f"<h2>Quantity basis</h2><p>{e(lib['qty_basis'])}</p>")
        b.append('<div class="sign"><div>Subcontractor initials</div><div>Date</div><div>' + e(self.builder) + ' initials</div></div>')
        footer = f"{self.builder} · Exhibit A · {L['description']} · {J['name']}"
        return self.pdf(''.join(b), footer, path)

    # ---------- supplier sheets ----------
    def sheet(self, L, path):
        J = self.job
        internal = L.get('scope_type') == 'Internal purchase'
        title = f'{self.builder} purchased finishes' if internal else L['description']
        b = [self.head('Internal purchase sheet' if internal else 'Supplier quantity sheet', title, J['name'])]
        if internal:
            b.append(f'<div class="banner">Internal purchase · for {e(self.builder)} interior design · not for vendors, no bid invites</div>')
        b.append(f"""<div class="note">Net quantities come from the plans and the Finish Schedule. <b>Order</b> adds 10% waste on bulk units
(SF, LF, SY); EA, sets and lots are exact. {'Quote only the selections listed. ' if not internal else ''}The supplier verifies every quantity
against the plans before ordering{'; quantities are from the plan takeoff, still pending review' if J.get('takeoff_status') != 'Approved' else ''}.
Rows in orange still need a selection or a quantity.</div>""")
        rows = L.get('rows') or []
        todo = [r for r in rows if r.get('net') in (None, '')]
        t = ['<table><thead><tr><th style="width:30%">Item</th><th>Selection</th><th class="n">Net</th><th>Unit</th><th class="n">Order</th></tr></thead><tbody>']
        room = None
        for r in rows:
            if r['room'] != room:
                room = r['room']
                t.append(f'<tr class="room"><td colspan="5">{e(room or "Unassigned room")}</td></tr>')
            sel = e(r['selection']) if r['selection'] else '<span class="orange">Not selected yet</span>'
            net = num(r.get('net')) or '<span class="orange">-</span>'
            order = num(r.get('order')) if r.get('net') not in (None, '') else '<span class="orange">take off</span>'
            t.append(f"<tr><td>{e(r['item'])}</td><td>{sel}</td><td class='n'>{net}</td><td>{e(r['unit'])}</td><td class='n'>{order}</td></tr>")
        t.append('</tbody></table>')
        b.append(''.join(t))
        if todo:
            b.append('<h2>Supplier to take off</h2><ul>' + ''.join(f"<li>{e(r['room'])}: {e(r['item'])}</li>" for r in todo) + '</ul>')
        b.append(f"<h2>Not on this sheet</h2><ul><li>Anything not listed above, and items carried on other budget lines or bought by {e(self.builder.rstrip('.'))}.</li>"
                 "<li>Installation, unless this line's contract type includes it.</li></ul>")
        footer = f"{self.builder} · {'Internal purchase sheet' if internal else 'Supplier sheet'} · {L['description'] if not internal else 'Purchased finishes'} · {J['name']}"
        return self.pdf(''.join(b), footer, path)

    # ---------- Scope Book ----------
    def cover(self, ex, sh, pages, path):
        J, D = self.job, self.D
        n_app = sum(1 for l in ex if l['scope_status'] == 'Approved')
        n_con = sum(1 for l in ex + sh if l['contracted'])
        n_draft = len(ex) - n_app - sum(1 for l in ex if l['contracted'] and l['scope_status'] != 'Approved')
        b = [self.head(f'Scope Book · {self.builder} internal', f"Scope Book · {J['name']}",
                       f"Rendered {self.date_label} from the scope text in Airtable (scope request done {J.get('scope_request_done') or '-'})")]
        b.append(f"""<div class="kf"><div><b>{len(ex)}</b><span>Exhibit A scopes</span></div><div><b>{n_app}</b><span>approved</span></div>
<div><b>{n_draft}</b><span>drafts, need review</span></div><div><b>{len(sh)}</b><span>supplier and purchase sheets</span></div>
<div><b>{n_con}</b><span>contracted (record)</span></div></div>""")
        tk = f"{J.get('takeoff_pass') or '-'} takeoff, {J.get('takeoff_status') or 'status unknown'}"
        b.append(f"""<h2>How this book works</h2><ul class="small">
<li>Every scope here is built from Airtable: the line's Scope Library record plus its Exhibit A job specifics. Plan quantities are from the {e(tk)}; plan set: {e(J.get('plan_set') or '-')}.</li>
<li>Pages stamped <span class="orange">DRAFT · NEEDS REVIEW · NOT FOR BIDDING</span> are drafts. Nothing goes to bidders until the line's Scope Status is Approved; approving a line copies its Exhibit A Draft into Scope of Work.</li>
<li>Pages stamped CONTRACTED are a record of the plan scope for a line already under contract; differences go through a change order. They are never bid.</li>
<li>Supplier sheets list net quantities plus 10% waste on bulk units (SF, LF, SY); EA, sets and lots are exact. The Finish Schedule governs selections (Selections Status: {e(J.get('selections_status') or '-')}).</li>
<li>Open items never print on the sub-facing Exhibit A pages: they are listed below for {e(self.builder)} to settle.</li>
<li>The purchased finishes sheet is internal: it goes to interior design, never to vendors.</li></ul>""")
        t = ['<h2>Contents</h2><table><thead><tr><th>#</th><th>Budget line</th><th>Bid phase</th><th>Task status</th><th>Contract type</th><th>Scope status</th><th class="n">Page</th></tr></thead><tbody>']
        for i, l in enumerate(ex + sh, 1):
            st = 'Contracted' if l['contracted'] else (l['scope_status'] if l['scope_status'] in ('Approved',) else 'Draft')
            kind = '' if l['kind'] == 'exhibit' else (' (purchase sheet)' if l['scope_type'] == 'Internal purchase' else ' (supplier sheet)')
            t.append(f"<tr><td>{i}</td><td>{e(l['description'])}{kind}</td><td>{e(l['bid_phase'])}</td><td>{e(l['task_status'])}</td>"
                     f"<td>{e(l['contract_type'])}</td><td>{e(st)}</td><td class='n'>{pages.get(l['id'], '')}</td></tr>")
        t.append('</tbody></table>')
        b.append(''.join(t))
        nib = D.get('not_in_book') or []
        if nib:
            groups = {}
            for n in nib:
                groups.setdefault(n['reason'], []).append(n['line'].strip())
            b.append('<h2>Not in this book</h2><ul class="small">' + ''.join(
                f"<li><b>{e(r)}:</b> {e(', '.join(sorted(v)))}.</li>" for r, v in sorted(groups.items(), key=lambda x: -len(x[1]))) + '</ul>')
        if D.get('flags'):
            b.append(f"<h2>Quantity and setup flags for {e(self.builder)}</h2><ul class='small'>" +
                     ''.join(f'<li>{e(x)}</li>' for x in D['flags']) + '</ul>')
        oi = [(l['description'], l.get('open_items') or []) for l in ex + sh if l.get('open_items')]
        if oi:
            b.append(f"<h2>Open items by line (internal, not on the sub pages)</h2>")
            for name, items in oi:
                b.append(f"<h3>{e(name)}</h3><ul class='small'>" + ''.join(f'<li>{e(x)}</li>' for x in items) + '</ul>')
        return self.pdf(''.join(b), f"{self.builder} · Scope Book · {J['name']} · internal", path)

    def stamp(self, text, dark):
        """One-page overlay with a pill at the top right."""
        bg, fg = ('#14171A', '#FFFFFF') if dark else (ORANGE, '#FFFFFF')
        f = font_url(self.body_font, 700)
        doc = f"""<html><head><style>@font-face {{font-family:'CS';src:url('{f}');font-weight:700;}}
@page {{ size: letter; margin: 0; }} body {{ margin: 0; }}
.p {{ position: absolute; top: 0.2in; right: 0.6in; background: {bg}; color: {fg}; font: 700 7.4pt 'CS'; letter-spacing: .1em;
padding: 4pt 10pt; border-radius: 10pt; }}</style></head><body><div class="p">{e(text)}</div></body></html>"""
        buf = io.BytesIO()
        HTML(string=doc).write_pdf(buf)
        buf.seek(0)
        return PdfReader(buf).pages[0]


def text_of(path):
    return subprocess.run(['pdftotext', '-layout', path, '-'], capture_output=True, text=True).stdout


def main():
    data = json.load(open(sys.argv[1]))
    out = sys.argv[2]
    os.makedirs(out, exist_ok=True)
    d = Doc(data)
    J = data['job']
    jn, dt = safe(J['name']), J['date']
    ex = [l for l in data['lines'] if l['kind'] == 'exhibit']
    sh = [l for l in data['lines'] if l['kind'] == 'sheet']
    manifest = dict(job=J['name'], date=dt, files=[], checks=[])
    pieces = []
    for l in ex:
        fn = f"Exhibit A - {safe(l['description'])} - {jn} - {dt}.pdf"
        p = os.path.join(out, fn)
        n = d.exhibit(l, p)
        book_src = l['approved_pdf'] if l.get('approved_pdf') else p
        pieces.append((l, book_src))
        manifest['files'].append(dict(line_id=l['id'], line=l['description'], kind='exhibit', file=fn, pages=n,
                                      attach_to='Exhibit A Draft', attach=bool(l['needs_pdf']) and not l['contracted']))
    for l in sh:
        internal = l['scope_type'] == 'Internal purchase'
        fn = (f"{safe(d.builder)} Purchased Finishes - {jn} - {dt}.pdf" if internal
              else f"Supplier Sheet - {safe(l['description'])} - {jn} - {dt}.pdf")
        p = os.path.join(out, fn)
        n = d.sheet(l, p)
        pieces.append((l, p))
        manifest['files'].append(dict(line_id=l['id'], line=l['description'], kind='sheet', file=fn, pages=n,
                                      attach_to='Spec Sheet', attach=bool(l['needs_pdf']) and not l['contracted']))

    # sub-facing checks: no money, no Lux names, nothing internal
    bad = re.compile(r'\$\s?\d|\bLux\b|\bLUX\b|\bBen\b|\bJamie\b|\bAustin\b|default std|\bClaude\b')
    for f in manifest['files']:
        hits = sorted(set(m.group(0) for m in bad.finditer(text_of(os.path.join(out, f['file'])))))
        if hits:
            manifest['checks'].append(f"{f['file']}: found {', '.join(hits)}")

    # book: cover (re-flowed until its page count is stable), then pieces
    counts = [len(PdfReader(p).pages) for _, p in pieces]
    cover_path = os.path.join(out, '_cover.pdf')
    ncover, pages = 1, {}
    for _ in range(4):
        pages, at = {}, ncover + 1
        for (l, _p), c in zip(pieces, counts):
            pages[l['id']] = at
            at += c
        n = d.cover(ex, sh, pages, cover_path)
        if n == ncover:
            break
        ncover = n
    w = PdfWriter()
    for pg in PdfReader(cover_path).pages:
        w.add_page(pg)
    w.add_outline_item('Cover and contents', 0)
    draft_stamp = d.stamp('DRAFT · NEEDS REVIEW · NOT FOR BIDDING', False)
    con_stamp = d.stamp('CONTRACTED · RECORD OF PLAN SCOPE · NOT FOR BIDDING', True)
    parent_ex = parent_sh = None
    for (l, p) in pieces:
        start = len(w.pages)
        for pg in PdfReader(p).pages:
            if l['contracted']:
                pg.merge_page(con_stamp)
            elif l['scope_status'] != 'Approved':
                pg.merge_page(draft_stamp)
            w.add_page(pg)
        if l['kind'] == 'exhibit':
            parent_ex = parent_ex or w.add_outline_item('Exhibit A scopes', start)
            parent = parent_ex
        else:
            parent_sh = parent_sh or w.add_outline_item('Supplier and purchase sheets', start)
            parent = parent_sh
        tag = ' (contracted)' if l['contracted'] else ('' if l['scope_status'] == 'Approved' else ' (draft)')
        w.add_outline_item(l['description'] + tag, start, parent=parent)
    w.add_metadata({'/Title': f"Scope Book - {J['name']}", '/Author': d.builder})
    book = f"Scope Book - {jn} - {dt}.pdf"
    with open(os.path.join(out, book), 'wb') as f:
        w.write(f)
    os.remove(cover_path)
    total = len(PdfReader(os.path.join(out, book)).pages)
    # contents check: the page the contents names for each line must show that line's title
    R = PdfReader(os.path.join(out, book))
    for (l, p) in pieces:
        pg = pages[l['id']]
        title = l['description'] if not (l['kind'] == 'sheet' and l['scope_type'] == 'Internal purchase') else 'purchased finishes'
        txt = re.sub(r'\s+', ' ', R.pages[pg - 1].extract_text() or '')
        if title.lower() not in txt.lower():
            manifest['checks'].append(f"book page {pg} does not show {l['description']}")
        manifest.setdefault('book_pages', {})[l['description']] = pg
    manifest['files'].append(dict(kind='book', file=book, pages=total, cover_pages=ncover, attach_to='Job Name > Scope Book', attach=True))
    with open(os.path.join(out, 'manifest.json'), 'w') as f:
        json.dump(manifest, f, indent=1)
    print(json.dumps(dict(exhibits=len(ex), sheets=len(sh), book_pages=total, cover_pages=ncover,
                          to_attach=sum(1 for f in manifest['files'] if f.get('attach') and f['kind'] != 'book'),
                          checks=manifest['checks']), indent=1))


if __name__ == '__main__':
    main()
