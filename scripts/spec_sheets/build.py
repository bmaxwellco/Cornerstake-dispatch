#!/usr/bin/env python3
"""Render room spec sheets and the job's Spec Book from sheets.json made by prep.py.

Usage:
    python3 build.py sheets.json OUTDIR [--book] [--book-only]
    python3 build.py SHEETJSON_DIR OUTDIR --book-only --settings sheets_now.json --date YYYY-MM-DD [--book-status TEXT]

Writes into OUTDIR:
  SS-xx <Title> - <job> - Spec Sheet.pdf   one per sheet (landscape Letter: page 1 image + key finishes +
                                           trade chips, page 2+ specifications by trade)
  Spec Book - <job>.pdf                    with --book: cover (key figures, how to use, contents), trade
                                           index, open items, then every sheet in SS order with bookmarks
  manifest.json                            what was made, per Renderings row, plus checks
--book-only  build only the book from the sheet PDFs already in OUTDIR, named as build.py names them. The first
             argument may be a folder of per-sheet JSONs (prep.py --split, kept in _source/sheets/): they are
             merged in SS order. --settings takes brand and job from a fresh prep.py output (today's Settings
             look), --date sets the book date, --book-status prints a status line on the cover (the task uses
             "Approved for bidding").

The look comes from sheets.json brand (prep.py fills it from Settings > Live), the same system as the
scope PDFs: logo, primary and accent colors, heading and body fonts, document footer and
"Prepared by Cornerstake HQ". Without them: plain black and white, Inter Tight, builder name as header.
Open and missing items always print in orange. Never prints prices, Finish Schedule Notes or bidder names.
Needs: pip install weasyprint pypdf ; npm.
"""
import importlib.util, json, os, re, sys

from weasyprint import HTML
from pypdf import PdfReader, PdfWriter

HERE = os.path.dirname(os.path.abspath(__file__))
_spec = importlib.util.spec_from_file_location('scope_build', os.path.join(HERE, '..', 'scope_pdfs', 'build.py'))
SB = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(SB)
ensure_font, font_url, e, safe = SB.ensure_font, SB.font_url, SB.e, SB.safe
INK, MUTED, RULE, PANEL, ORANGE = SB.INK, SB.MUTED, SB.RULE, SB.PANEL, SB.ORANGE

BANNED = [r'\$\s?\d', r'\bLux\b', r'\bLUX\b', r'\bBen\b', r'\bJamie\b', r'\bAustin\b', r'default std', r'\bClaude\b',
          r'lighting plan']


class Look:
    def __init__(self, data):
        B = data.get('brand') or {}
        self.builder = B['builder']
        own = bool(B.get('logo') and os.path.exists(B['logo']))
        self.logo = ('file://' + os.path.abspath(B['logo'])) if own else None
        self.acc = B.get('accent') or INK
        self.primary = B.get('primary') or INK
        self.footer = (B.get('footer') or '').strip()
        self.prepared = bool(B.get('prepared_by_cornerstake'))
        self.body_font = ensure_font(B.get('body_font')) or ensure_font('Inter Tight')
        self.head_font = ensure_font(B.get('heading_font')) or self.body_font
        self.job = data['job']
        y, m, d = self.job['date'].split('-')
        self.date_label = f'{int(m)}/{int(d)}/{y[2:]}'

    def css(self, footer_left):
        faces = ''.join(f"@font-face {{ font-family: '{fam}'; src: url('{font_url(slug, w)}'); font-weight: {w}; }}\n"
                        for fam, slug in (('CS', self.body_font), ('HD', self.head_font)) for w in (400, 500, 600, 700))
        left = ' · '.join(x for x in (self.footer, footer_left) if x)
        right = ('"Prepared by Cornerstake HQ · Page " counter(page) " of " counter(pages)' if self.prepared
                 else '"Page " counter(page) " of " counter(pages)')
        A, P = self.acc, self.primary
        return faces + f"""
@page {{ size: letter landscape; margin: 0.45in 0.5in 0.55in 0.5in;
  @bottom-left {{ content: "{e(left)}"; font: 400 7pt 'CS'; color: {MUTED}; width: 78%; }}
  @bottom-right {{ content: {right}; font: 400 7pt 'CS'; color: {MUTED}; }} }}
* {{ box-sizing: border-box; }}
body {{ font: 400 8.6pt/1.35 'CS'; color: {INK}; margin: 0; }}
.hdr {{ display: flex; align-items: center; justify-content: space-between; border-bottom: 2px solid {A};
  padding-bottom: 6px; margin-bottom: 8px; }}
.hdr img {{ height: 30px; }}
.word {{ font: 700 15pt 'HD'; color: {P}; letter-spacing: .02em; }}
.hmeta {{ text-align: right; font-size: 7.6pt; color: {MUTED}; line-height: 1.35; }}
.hmeta b {{ color: {INK}; font-weight: 600; }}
.pill {{ display: inline-block; border: 1px solid {ORANGE}; color: {ORANGE}; border-radius: 9px; padding: 0 7px;
  font: 600 6.8pt 'CS'; letter-spacing: .04em; text-transform: uppercase; margin-left: 6px; }}
h1 {{ font: 600 19pt/1.1 'HD'; color: {P}; margin: 0 0 1px 0; }}
.cap {{ color: {MUTED}; font-size: 8.4pt; margin-bottom: 8px; white-space: nowrap; overflow: hidden; }}
.p1 {{ display: flex; gap: 16px; }}
.imgbox {{ flex: 0 0 64%; }}
.imgbox img {{ width: 100%; display: block; border: 1px solid {RULE}; }}
.side {{ flex: 1; }}
.lab {{ font: 600 7pt 'CS'; letter-spacing: .09em; text-transform: uppercase; color: {A}; margin: 0 0 4px 0; }}
.rooms {{ font: 500 9.5pt 'HD'; margin-bottom: 10px; }}
.key {{ display: flex; align-items: flex-start; gap: 7px; margin-bottom: 6px; }}
.sw {{ flex: 0 0 15px; height: 15px; border-radius: 50%; border: 1px solid {RULE}; margin-top: 1px; }}
.sw.none {{ background: {PANEL}; }}
.sw.tbd {{ border: 1.4px dashed {ORANGE}; background: #fff; }}
.key .kl {{ font-size: 7pt; color: {MUTED}; line-height: 1.2; }}
.key .kv {{ font-weight: 600; font-size: 8.4pt; line-height: 1.25; }}
.key .kv.tbd {{ color: {ORANGE}; }}
.chips {{ margin-top: 10px; }}
.chip {{ display: inline-block; font-size: 7pt; padding: 1px 7px; border-radius: 9px; margin: 0 3px 4px 0;
  border: 1px solid {P}; }}
.chip.on {{ background: {P}; color: #fff; }}
.chip.off {{ color: {P}; background: #fff; }}
.legend {{ font-size: 6.8pt; color: {MUTED}; margin-top: 2px; }}
.p2 {{ page-break-before: always; }}
h2 {{ font: 600 10pt 'HD'; color: {P}; margin: 10px 0 3px 0; padding-bottom: 2px; border-bottom: 1px solid {A}; }}
table {{ width: 100%; border-collapse: collapse; }}
thead {{ display: table-header-group; }}
th {{ text-align: left; font: 600 6.8pt 'CS'; letter-spacing: .07em; text-transform: uppercase; color: {MUTED};
  padding: 3px 5px; border-bottom: 1px solid {RULE}; }}
td {{ padding: 3px 5px; border-bottom: 1px solid {RULE}; vertical-align: top; font-size: 8pt; }}
tr {{ page-break-inside: avoid; }}
tr.last {{ break-after: avoid; page-break-after: avoid; }}
.tail {{ break-inside: avoid; page-break-inside: avoid; }}
td.it {{ width: 24%; font-weight: 600; }}
td.sel {{ width: 27%; }} td.nt {{ width: 25%; color: {MUTED}; }} td.fn {{ width: 13%; }} td.st {{ width: 11%; }}
td .rm {{ display: block; font-weight: 400; font-size: 6.8pt; color: {MUTED}; }}
.open {{ color: {ORANGE}; font-weight: 600; }}
.close {{ break-before: avoid; page-break-before: avoid; margin-top: 10px; padding: 6px 8px; background: {PANEL}; border-left: 3px solid {ORANGE}; font-size: 8pt; }}
.close b {{ color: {ORANGE}; letter-spacing: .06em; font-size: 7pt; }}
.figs {{ display: flex; gap: 10px; margin: 10px 0 12px 0; }}
.fig {{ flex: 1; border: 1px solid {RULE}; border-top: 3px solid {A}; padding: 6px 9px; }}
.fig .n {{ font: 600 18pt 'HD'; color: {P}; }} .fig .t {{ font-size: 7.2pt; color: {MUTED}; }}
.cols {{ display: flex; gap: 22px; }} .cols > div {{ flex: 1; }}
.how li {{ margin-bottom: 4px; }}
.toc td {{ font-size: 8.4pt; padding: 2.5px 5px; }} .toc td.pg {{ text-align: right; width: 12%; }}
.tbig {{ font: 600 30pt/1.05 'HD'; color: {P}; margin: 26px 0 4px 0; }}
.tsub {{ font: 500 12pt 'HD'; color: {MUTED}; }}
"""

    def header(self, right_html):
        left = f'<img src="{self.logo}">' if self.logo else f'<div class="word">{e(self.builder)}</div>'
        return f'<div class="hdr">{left}<div class="hmeta">{right_html}</div></div>'

    def pdf(self, body, footer_left, path):
        doc = f'<html><head><meta charset="utf-8"><style>{self.css(footer_left)}</style></head><body>{body}</body></html>'
        HTML(string=doc, base_url=HERE).write_pdf(path)
        return len(PdfReader(path).pages)


def sheet_html(L, s):
    job = L.job['name']
    right = (f'<b>{e(job)}</b> · Sheet <b>SS-{s["ss"]:02d}</b><br>{e(s["revision"])}'
             f'<span class="pill">{e(s["status_pill"])}</span>')
    b = [L.header(right), f'<h1>{e(s["title"])}</h1><div class="cap">{e(s["caption"])}</div>']
    img = s['image']
    try:
        from PIL import Image
        w, h = Image.open(img).size
    except Exception:
        w, h = 16, 9
    box_w = 6.13   # inches: 64% of the 10in content width less the gap
    max_h = 5.15
    hgt = min(max_h, box_w * h / w)
    fit = s.get('image_fit', 'cover')
    keys = ''.join(
        f'<div class="key"><div class="sw {"tbd" if k["tbd"] else ("" if k["color"] else "none")}"'
        f'{(" style=" + chr(34) + "background:" + k["color"] + chr(34)) if (k["color"] and not k["tbd"]) else ""}></div>'
        f'<div><div class="kl">{e(k["label"])}</div><div class="kv{" tbd" if k["tbd"] else ""}">{e(k["value"])}</div></div></div>'
        for k in s['keys'])
    chips = ''.join(f'<span class="chip {"on" if c["filled"] else "off"}">{e(c["name"])}</span>' for c in s['chips'])
    b.append(f'<div class="p1"><div class="imgbox"><img src="file://{img}" style="height:{hgt:.2f}in;object-fit:{fit}"></div>'
             f'<div class="side"><div class="lab">Rooms shown</div><div class="rooms">{e(" · ".join(s["rooms"]) or s["title"])}</div>'
             f'<div class="lab">Key finishes</div>{keys or "<div class=kl>No selections yet.</div>"}'
             f'<div class="chips"><div class="lab">Trades on this sheet</div>{chips}'
             f'<div class="legend">Filled: specified on the next page(s). Outlined: per rendering and plans.</div></div>'
             f'</div></div>')
    rows = []
    for gi, g in enumerate(s['groups']):
        trs = []
        for r in g['rows']:
            rm = f'<span class="rm">{e(r["room"])}</span>' if r['room'] and r['room'] not in s['rooms'] else ''
            st = r['status']
            stc = ' class="st open"' if r['open'] else ' class="st"'
            trs.append(f'<tr><td class="it">{e(r["item"])}{rm}</td>'
                       f'<td class="sel{" open" if not r["selection"] else ""}">{e(r["selection"] or "TBD")}</td>'
                       f'<td class="nt">{e(r["notes"])}</td><td class="fn">{e(r["finish"])}</td><td{stc}>{e(st)}</td></tr>')
        head = ('<table><thead><tr><th>Item</th><th>Selection</th><th>Model / notes</th><th>Finish</th><th>Status</th>'
                '</tr></thead><tbody>')
        if gi == len(s['groups']) - 1 and s.get('closing'):
            # keep the last rows and the closing note together, so no page holds only the note
            keep = trs[-3:]
            lead = trs[:-3]
            close = f'<div class="close"><b>NO SELECTION YET</b> &nbsp;{e(s["closing"])}</div>'
            part = f'<h2>{e(g["title"])}</h2>' + (head + ''.join(lead) + '</tbody></table>' if lead else '')
            tail = ('' if lead else f'') + head + ''.join(keep) + '</tbody></table>' + close
            if not lead:
                rows.append(f'<div class="tail"><h2>{e(g["title"])}</h2>{tail}</div>')
            else:
                rows.append(part + f'<div class="tail">{tail}</div>')
        else:
            rows.append(f'<h2>{e(g["title"])}</h2>{head}{"".join(trs)}</tbody></table>')
    if rows:
        b.append('<div class="p2">' + L.header(right) + f'<h1 style="font-size:13pt">{e(s["title"])} · Specifications</h1>'
                 + ''.join(rows))
        b.append('</div>')
    return ''.join(b)


def sheet_name(L, s):
    return safe(f'SS-{s["ss"]:02d} {s["title"]} - {L.job["name"]} - Spec Sheet') + '.pdf'


def text_of(path):
    return '\n'.join((p.extract_text() or '') for p in PdfReader(path).pages)


def check(path, builder):
    t = text_of(path)
    out = []
    for pat in BANNED:
        if builder and re.search(pat, builder):
            continue
        if re.search(pat, t, flags=re.I if pat == 'lighting plan' else 0):
            out.append(f'{os.path.basename(path)}: matched {pat}')
    return out


def book(L, data, outdir, sheet_files):
    sheets = data['sheets']
    job = L.job['name']
    counts = [len(PdfReader(os.path.join(outdir, f)).pages) for f in sheet_files]
    nrows = sum(len(g['rows']) for s in sheets for g in s['groups'])
    # open items, merged across sheets by item + selection
    opens = {}
    for s in sheets:
        for g in s['groups']:
            for r in g['rows']:
                if r['open']:
                    k = (r['item'], r['selection'])
                    o = opens.setdefault(k, dict(item=r['item'], sel=r['selection'], trade=g['title'], room=r['room'], ss=[]))
                    if s['ss'] not in o['ss']:
                        o['ss'].append(s['ss'])
    # trade index
    trades = {}
    for s in sheets:
        for c in s['chips']:
            t = trades.setdefault(c['name'], dict(spec=[], per=[]))
            (t['spec'] if c['filled'] else t['per']).append(s['ss'])
    right = f'<b>{e(job)}</b><br>Spec Book · {e(L.date_label)}'

    def front(start_pages):
        pg = {s['ss']: p for s, p in zip(sheets, start_pages)}
        toc = ''.join(f'<tr><td>SS-{s["ss"]:02d}</td><td>{e(s["title"])}</td><td class="pg">{pg[s["ss"]]}</td></tr>'
                      for s in sheets)
        figs = [(len(sheets), 'Room spec sheets'), (nrows, 'Specified items'), (len(trades), 'Trades'),
                (len(opens), 'Open items')]
        bs = f'<span class="pill">{e(data["book_status"])}</span>' if data.get('book_status') else ''
        cover = (L.header(right) + f'<div class="tbig">Spec Book</div><div class="tsub">{e(job)} · {e(L.date_label)}{bs}</div>'
                 + '<div class="figs">' + ''.join(f'<div class="fig"><div class="n">{n}</div><div class="t">{t}</div></div>'
                                                 for n, t in figs) + '</div>'
                 + '<div class="cols"><div class="how"><div class="lab">How to use this book</div><ul>'
                 '<li>Every trade gets the whole book. Find your trade in the index for the sheets that specify it.</li>'
                 '<li>Each sheet shows the rendering, the key finishes and the trades that work in that room. '
                 'Filled trades are specified on the sheet; outlined trades work per rendering and plans.</li>'
                 '<li>Items in <span class="open">orange</span> are not selected or need confirming. Price them as '
                 'noted and call them out in your bid.</li>'
                 '<li>Your Exhibit A scope of work and the plans govern quantities. This book shows what goes where.</li>'
                 '</ul></div><div><div class="lab">Contents</div><table class="toc">'
                 f'<tr><td></td><td>Trade index</td><td class="pg">{front_idx}</td></tr>'
                 f'<tr><td></td><td>Open items</td><td class="pg">{front_open}</td></tr>{toc}</table></div></div>')
        idx_rows = ''.join(
            f'<tr><td class="it">{e(n)}</td><td>{", ".join(f"SS-{x:02d} (p. {pg[x]})" for x in t["spec"]) or "—"}</td>'
            f'<td class="nt">{", ".join(f"SS-{x:02d}" for x in t["per"]) or "—"}</td></tr>'
            for n, t in sorted(trades.items()))
        idx = ('<div class="p2">' + L.header(right) + '<h1 style="font-size:14pt">Trade index</h1>'
               '<table><thead><tr><th>Trade</th><th>Specified on</th><th>Per rendering and plans</th></tr></thead>'
               f'<tbody>{idx_rows}</tbody></table></div>')
        orows = ''.join(
            f'<tr><td class="it">{e(o["item"])}<span class="rm">{e(o["room"])}</span></td>'
            f'<td class="sel open">{e(o["sel"] or "No selection yet")}</td><td class="nt">{e(o["trade"])}</td>'
            f'<td>{", ".join(f"SS-{x:02d}" for x in o["ss"])}</td></tr>'
            for o in sorted(opens.values(), key=lambda o: (min(o['ss']), o['trade'], o['item'])))
        opn = ('<div class="p2">' + L.header(right) + '<h1 style="font-size:14pt">Open items</h1>'
               + ('<table><thead><tr><th>Item</th><th>Status</th><th>Trade</th><th>Sheets</th></tr></thead>'
                  f'<tbody>{orows}</tbody></table>' if orows else '<p>None. Every item on every sheet has a selection.</p>')
               + '</div>')
        return cover, idx, opn

    # re-flow until the front matter page counts are stable
    front_idx, front_open, n_front = 2, 3, 3
    for _ in range(5):
        starts, p = [], n_front + 1
        for c in counts:
            starts.append(p)
            p += c
        cover, idx, opn = front(starts)
        tmp = os.path.join(outdir, '_front.pdf')
        n_cover = L.pdf(cover, f'Spec Book · {job}', tmp)
        n_idx = L.pdf(idx, f'Spec Book · {job}', tmp)
        n_open = L.pdf(opn, f'Spec Book · {job}', tmp)
        new = (n_cover + 1, n_cover + n_idx + 1, n_cover + n_idx + n_open)
        if new == (front_idx, front_open, n_front):
            break
        front_idx, front_open, n_front = new
    L.pdf(cover + idx + opn, f'Spec Book · {job}', tmp)
    w = PdfWriter()
    fr = PdfReader(tmp)
    for pg_ in fr.pages:
        w.add_page(pg_)
    w.add_outline_item('Cover', 0)
    w.add_outline_item('Trade index', front_idx - 1)
    w.add_outline_item('Open items', front_open - 1)
    for s, f, st in zip(sheets, sheet_files, starts):
        for pg_ in PdfReader(os.path.join(outdir, f)).pages:
            w.add_page(pg_)
        w.add_outline_item(f'SS-{s["ss"]:02d} {s["title"]}', st - 1)
    name = safe(f'Spec Book - {job}') + '.pdf'
    with open(os.path.join(outdir, name), 'wb') as fh:
        w.write(fh)
    os.remove(tmp)
    # contents check: each listed page is that sheet's first page
    probs = []
    R = PdfReader(os.path.join(outdir, name))
    for s, st in zip(sheets, starts):
        t = R.pages[st - 1].extract_text() or ''
        if f'SS-{s["ss"]:02d}' not in t:
            probs.append(f'contents: SS-{s["ss"]:02d} not on page {st}')
    return name, len(R.pages), n_front, probs, len(opens)


def main():
    if len(sys.argv) < 3:
        raise SystemExit(__doc__)
    src, outdir = sys.argv[1], sys.argv[2]
    opt = lambda k: sys.argv[sys.argv.index(k) + 1] if k in sys.argv else None
    if os.path.isdir(src):
        parts = [json.load(open(os.path.join(src, f))) for f in sorted(os.listdir(src)) if f.endswith('.json')]
        if not parts:
            raise SystemExit(f'no sheet JSONs in {src}')
        data = dict(parts[-1])
        data['sheets'] = sorted([sh for p in parts for sh in p['sheets']], key=lambda x: x['ss'])
        data['skipped'] = []
    else:
        data = json.load(open(src))
    if opt('--settings'):
        now = json.load(open(opt('--settings')))
        data['brand'], data['job'] = now['brand'], dict(now['job'])
    if opt('--date'):
        data['job'] = dict(data['job'], date=opt('--date'))
    data['book_status'] = opt('--book-status') or ''
    os.makedirs(outdir, exist_ok=True)
    L = Look(data)
    want_book = '--book' in sys.argv or '--book-only' in sys.argv
    made, checks = [], []
    files = []
    for s in data['sheets']:
        name = sheet_name(L, s)
        files.append(name)
        path = os.path.join(outdir, name)
        if '--book-only' not in sys.argv:
            n = L.pdf(sheet_html(L, s), f'Spec Sheet SS-{s["ss"]:02d} · {L.job["name"]}', path)
            checks += check(path, L.builder)
            made.append(dict(id=s['id'], rendering=s['rendering'], ss=s['ss'], file=name, pages=n,
                             bytes=os.path.getsize(path),
                             open_items=sum(r['open'] for g in s['groups'] for r in g['rows'])))
    man = dict(job=L.job['name'], builder=L.builder, date=L.job['date'], sheets=made, skipped=data.get('skipped', []))
    if want_book and data['sheets']:
        name, pages, front, probs, nopen = book(L, data, outdir, files)
        checks += check(os.path.join(outdir, name), L.builder) + probs
        man['book'] = dict(file=name, pages=pages, front_pages=front, bytes=os.path.getsize(os.path.join(outdir, name)),
                           open_items=nopen)
    man['checks'] = checks
    with open(os.path.join(outdir, 'manifest.json'), 'w') as f:
        json.dump(man, f, indent=1)
    print(json.dumps(man, indent=1))


if __name__ == '__main__':
    main()
