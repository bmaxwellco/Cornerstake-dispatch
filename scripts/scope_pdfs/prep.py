#!/usr/bin/env python3
"""Turn the Airtable exports for one job into data.json for build.py (scope PDFs).

Usage:
    python3 prep.py --job job.json --budgets budgets.json --library library.json \
        --finish finish.json --settings settings.json --out data.json \
        [--today YYYY-MM-DD] [--approved-dir DIR] [--flags flags.txt]

Every input is the JSON the Airtable connector returns from list_records_for_table
({"records": [{"id", "cellValuesByFieldId": {...}}]}), saved as is:
  job.json       Job Name, the one job (fields: see JOB below)
  budgets.json   Budgets rows of that job (fields: see BUD below)
  library.json   Scope Library, every row (fields: see LIB below)
  finish.json    Finish Schedule rows of that job (fields: see FIN below)
  settings.json  Settings, the Live row (Builder Name and the brand fields: see SET below)
--approved-dir  optional folder holding <budget record id>.pdf = the line's approved Scope of Work file,
                when the task could download it; approved lines without one are re-rendered from text.
--flags         optional text file, one quantity flag per line, for the book cover. Left out, the
                "Flags" block of the newest entry in Claude Scope Reply is used.

Field IDs are the same in every Cornerstake builder base (copies of the Master Template).
Prints a short summary; data.json lists every line, what it gets, and whether it needs a new PDF.
"""
import argparse, datetime, json, os, re, sys

JOB = dict(name='fldreXXwWHylHOUEA', status='fldQJB69iG4WhALOC', scope_status='fldf9JbznqPCGpus9',
           reply='fldX8Vu2lMSOAp2Hf', done='fldarbnVDmVYHBF4b', book_date='fldGFIPILRuOAV74v',
           takeoff_status='fldfH2dT1Yny3Bk7L', takeoff_pass='fldjj4Az2VLOks1ys', plan_set='fldghfRHUmMYebLX2',
           selections='fldJO6pZBofjMYzqB', address='flds63rwN7qaS9HMu')
BUD = dict(desc='fldMWbqrQtnveW4zU', cat='flddhAjh7Vp8ovtXV', order='fldFA0EtayoeiBH1R', phase='fldQX21J8BGqZZljo',
           task='fld16PZ16p0CKHDKT', scope_status='fldXVlzXXiFrJzrgZ', scope_type='flddaJ8RpnN53lRPc',
           lib='fld9n0oiifYafvG1Q', specifics='fldxvpXZ82pNtukyX', open_items='fldAL3nEElF5YFl5Q',
           exa='fldqb21vjuLYnjcEk', sheet='fldDouQO8V1ZDLC2u', sow='fldcZSfvTsWZuq8Ig', rerender='fldzp64ulC31QmzKD',
           bid_status='fldXaqfkUXhjvR5fu')
LIB = dict(name='fldc9j7IjMHtwODrS', purpose='fldI1OuCnZUH23zrj', includes='fldZdZNHBfVXVW6GK',
           excludes='fldnuX2fSvDpV0eTU', standards='fldn1fJe29WOhQRFN', submittals='fld5DpaKUb7hJqjWO',
           qty_basis='fldYML4OMsSVDOLHq', status='fldvRneF5aC0ixVdz', version='fldEJhhGoPypvV0zf',
           contract='fldRy7q4s2QDvuqrm', scope_type='fldQmCLDha3jqhS5i')
FIN = dict(room='fldO3sJMqnFMcybIa', item='fld7HfyUfxf6gx8hH', status='fldLqG6zzOK4Ah3pR', qty='fldG51NhWftf29XRQ',
           unit='fld0jO33IKZkC924N', order='fldhsAz9HIXfzFtMg', qty_source='fld0XIAbjMvawPUQK', spec='fldj1MxYvnTjmPilp',
           lines='fldcjfj8WRaSFStus', layout='fldpyRkbRMxQ8xpzP', group='fldNRkEWCXC8yH64R')
SET = dict(builder='fldHT0mJv3tp0M1EY', accent='fldWaJfwMt7pHxfuL', primary='fldctGLQ3OxGS4mWg',
           heading_font='fldTv2OCknoBPbKgz', body_font='fldUJE1mTnYKVFo5Y', footer='fldmZUvg6CHV0mlLh',
           prepared='fldkmLFjlCBWe27B0')

CLOSED_TASK = {'Complete', 'Complete - Needs Billing', 'Not Applicable'}
CONTRACTED_TASK = {'Contracted', 'Approved Bid'}
INTERNAL_LINE = 'Lux Purchased Finishes'   # the internal-purchase line's name in every Cornerstake base


def load(p):
    with open(p) as f:
        d = json.load(f)
    return d['records'] if isinstance(d, dict) and 'records' in d else d


def val(rec, fid):
    """Plain value of a cell: select -> name, links -> [names], lookup -> [values], attachments -> list."""
    x = rec.get('cellValuesByFieldId', rec.get('fields', {})).get(fid)
    if isinstance(x, dict):
        if 'valuesByLinkedRecordId' in x:   # lookup
            out = []
            for vs in x['valuesByLinkedRecordId'].values():
                for v in vs:
                    out.append(v.get('name') if isinstance(v, dict) else v)
            return out
        return x.get('name', x)
    if isinstance(x, list):
        return [i.get('name', i) if isinstance(i, dict) and 'url' not in i else i for i in x]
    return x


def link_ids(rec, fid):
    x = rec.get('cellValuesByFieldId', {}).get(fid) or []
    return [i['id'] for i in x if isinstance(i, dict) and 'id' in i]


def first(x):
    if isinstance(x, list):
        return x[0] if x else None
    return x


def file_date(att):
    """YYYY-MM-DD at the end of the newest attachment's filename, else None (counts as older)."""
    if not att:
        return None
    names = [a.get('filename', '') for a in att if isinstance(a, dict)]
    ds = []
    for n in names:
        m = re.search(r'(\d{4}-\d{2}-\d{2})(?:\s*\(\d+\))?\.pdf$', n, re.I)
        if m:
            ds.append(m.group(1))
    return max(ds) if ds else '0000-00-00'


def bullets(text):
    """'• a\n• b' (or plain lines) -> list of strings."""
    out = []
    for ln in (text or '').splitlines():
        s = ln.strip()
        if not s:
            continue
        if re.match(r'^(open items|job specifics)\s*:?\s*$', s, re.I):
            continue
        s = re.sub(r'^[•\-\*·]\s*', '', s)
        out.append(s)
    return out


def blocks(text):
    """Job specifics text -> [{"head": str|None, "items": [...]}]. ALL-CAPS lines start a block."""
    out, cur = [], None
    for ln in (text or '').splitlines():
        s = ln.strip()
        if not s:
            continue
        if re.match(r'^(job specifics|open items)\s*:?\s*$', s, re.I):
            continue
        letters = re.sub(r'[^A-Za-z]', '', s.split('(')[0])
        if not s.startswith('•') and len(letters) > 3 and letters.isupper() and len(s) < 110:
            cur = {'head': s.rstrip(':').strip(), 'items': []}
            out.append(cur)
            continue
        if cur is None:
            cur = {'head': None, 'items': []}
            out.append(cur)
        cur['items'].append(re.sub(r'^[•\-\*·]\s*', '', s))
    return [b for b in out if b['items']]


def make_cleaner(builder):
    """Sub-facing text: builder's name for Lux/Builder, no attributions, no '(default std)' tags."""
    def clean(s):
        if not s:
            return s
        s = re.sub(r'\s*\((?:default std|default standard|default)[^)]*\)', '', s, flags=re.I)
        s = re.sub(r'\s*\([^()]*\b\d{1,2}/\d{1,2}/\d{2,4}\b[^()]*\)', '', s)          # (Ben, 11/4/26)
        s = re.sub(r'\bLux Purchased Finishes\b', '\x00B\x00-purchased finishes', s)
        s = re.sub(r'\bLUX\b|\bLux\b', '\x00B\x00', s)
        s = re.sub(r'\bBuilder\b(?! Standards| Name| Mailbox)', '\x00B\x00', s)
        s = s.replace('\x00B\x00', builder)
        s = re.sub(r'\s+([.,;:])', r'\1', s)
        return s.strip()
    return clean


def scope_reply_flags(reply):
    """Bullets under 'Flags' in the newest dated entry of Claude Scope Reply."""
    if not reply:
        return []
    entries = re.split(r'\n(?=\d{1,2}/\d{1,2}/\d{2,4}\s)', reply)
    for entry in entries:   # newest first; take the newest entry that has a Flags block
        m = re.search(r'\n\s*Flags\s*\n(.*?)(?:\n\s*\n|\Z)', entry, re.S)
        if m:
            return [re.sub(r'^[-•]\s*', '', l.strip()) for l in m.group(1).splitlines() if l.strip()]
    return []


def main():
    ap = argparse.ArgumentParser()
    for a in ('job', 'budgets', 'library', 'finish', 'settings', 'out'):
        ap.add_argument('--' + a, required=True)
    ap.add_argument('--today')
    ap.add_argument('--approved-dir')
    ap.add_argument('--flags')
    ap.add_argument('--logo', help='local copy of Settings > Logo (header lockup), else Brand Logo')
    A = ap.parse_args()

    job = load(A.job)[0]
    S = load(A.settings)[0]
    builder = (val(S, SET['builder']) or '').strip()
    if not builder:
        sys.exit('Settings > Builder Name is blank')
    accent = (val(S, SET['accent']) or '').strip()
    hexok = lambda c: bool(re.match(r'^#[0-9A-Fa-f]{6}$', (c or '').strip()))
    brand = dict(builder=builder)
    if hexok(accent):
        brand['accent'] = accent.strip()
    if hexok(val(S, SET['primary'])):
        brand['primary'] = val(S, SET['primary']).strip()
    for k in ('heading_font', 'body_font', 'footer'):
        if (val(S, SET[k]) or '').strip():
            brand[k] = val(S, SET[k]).strip()
    brand['prepared_by_cornerstake'] = bool(val(S, SET['prepared']))
    if A.logo and os.path.exists(A.logo):
        brand['logo'] = os.path.abspath(A.logo)
    clean = make_cleaner(builder)
    today = A.today or datetime.date.today().isoformat()
    done = val(job, JOB['done']) or ''
    lib = {r['id']: r for r in load(A.library)}
    fin = load(A.finish)

    rows_by_line = {}
    for r in fin:
        for lid in link_ids(r, FIN['lines']):
            rows_by_line.setdefault(lid, []).append(r)

    def cat_key(c):
        m = re.match(r'(\d+)', c or '')
        return int(m.group(1)) if m else 999

    lines, not_in_book, warnings = [], [], []
    for r in load(A.budgets):
        g = lambda k: val(r, BUD[k])
        desc = g('desc') or ''
        L = lib.get(first(link_ids(r, BUD['lib'])))
        lv = (lambda k: val(L, LIB[k])) if L else (lambda k: None)
        stype = first(g('scope_type')) or (lv('scope_type') if L else None)
        if desc == INTERNAL_LINE:
            stype = 'Internal purchase'
        phase, task, sstat = g('phase'), g('task'), g('scope_status')
        spec_txt, oi_txt = g('specifics') or '', g('open_items') or ''
        lib_status = lv('status') or ''
        bid_status = g('bid_status') or []
        contracted = task in CONTRACTED_TASK or 'Accepted' in bid_status
        base = dict(id=r['id'], description=desc, category=g('cat') or '', order=g('order') or 0,
                    bid_phase=phase or '', task_status=task or '', scope_status=sstat or 'Blank',
                    scope_type=stype or '', contract_type=lv('contract') or '', contracted=contracted,
                    rerender=bool(g('rerender')))
        reason = None
        if sstat == 'N/A':
            reason = 'Not applicable (Scope Status N/A)'
        elif 'Retired' in str(lib_status):
            reason = 'Retired line (Scope Library record retired): should not be on this job'
        elif stype == 'Internal purchase':
            pass
        elif phase == 'Do Not Send Email':
            reason = 'Do Not Send Email (budget-only or job cost line)'
        elif stype == 'None':
            reason = 'Scope Type None (no scope, sheet or invites)'
        elif task in CLOSED_TASK:
            reason = f'Task Status {task}'
        if reason:
            not_in_book.append(dict(line=desc, reason=reason, rerender=base['rerender'], id=r['id']))
            continue

        if stype == 'Supplier sheet' or stype == 'Internal purchase':
            rows = []
            for fr in rows_by_line.get(r['id'], []):
                fv = lambda k: val(fr, FIN[k])
                item = (fv('item') or '').strip()
                spec = (fv('spec') or '').strip()
                sel = spec[len(item) + 1:].strip() if item and spec.startswith(item + ':') else spec
                sel = sel.strip().strip('"').replace('""', '"')
                if sel == item:
                    sel = ''
                if fv('layout') and fv('layout').lower() not in sel.lower():
                    sel = (sel + ' · ' if sel else '') + 'Layout: ' + fv('layout')
                rows.append(dict(room=fv('room') or '', item=item, selection=clean(sel),
                                 status=fv('status') or '', net=fv('qty'), unit=fv('unit') or '',
                                 order=fv('order'), source=fv('qty_source') or '', group=fv('group') or ''))
            rows.sort(key=lambda x: (x['room'] != 'Whole House', x['room'], x['item']))
            if not rows:
                not_in_book.append(dict(line=desc, id=r['id'], rerender=base['rerender'],
                                        reason='Supplier sheet line with no Finish Schedule rows linked: no sheet made'))
                continue
            have = file_date(g('sheet'))
            need = base['rerender'] or not have or (done and have < done)
            lines.append(dict(base, kind='sheet', rows=rows, current_file_date=have, needs_pdf=bool(need),
                              open_items=bullets(oi_txt)))
            continue

        # Exhibit A lines
        if not spec_txt.strip():
            if contracted:
                not_in_book.append(dict(line=desc, reason='Contracted or bid approved with no Exhibit A text', id=r['id'],
                                        rerender=base['rerender']))
            elif not L:
                not_in_book.append(dict(line=desc, id=r['id'], rerender=base['rerender'],
                                        reason='No Scope Library link and no Exhibit A text (retired or unlinked line)'))
            else:
                why = 'No Exhibit A text yet' + (' (open items only: builder to mark N/A or request a scope)' if oi_txt.strip() else '')
                not_in_book.append(dict(line=desc, reason=why, id=r['id'], rerender=base['rerender']))
            continue
        if not L:
            warnings.append(f'{desc}: no Scope Library link; Exhibit A has job specifics only')
        have = file_date(g('exa'))
        need = base['rerender'] or not have or (done and have < done)
        approved_pdf = None
        if sstat == 'Approved' and A.approved_dir:
            p = os.path.join(A.approved_dir, r['id'] + '.pdf')
            approved_pdf = p if os.path.exists(p) else None
        lines.append(dict(base, kind='exhibit', current_file_date=have, needs_pdf=bool(need and not contracted),
                          approved_pdf=approved_pdf,
                          library=dict(purpose=clean(lv('purpose') or ''),
                                       includes=[clean(b) for b in bullets(lv('includes'))],
                                       excludes=[clean(b) for b in bullets(lv('excludes'))],
                                       standards=[clean(b) for b in bullets(lv('standards'))],
                                       submittals=[clean(b) for b in bullets(lv('submittals'))],
                                       qty_basis=clean(lv('qty_basis') or ''), version=lv('version') or ''),
                          specifics=[dict(head=b['head'], items=[clean(i) for i in b['items']]) for b in blocks(spec_txt)],
                          open_items=bullets(oi_txt)))

    lines.sort(key=lambda l: (cat_key(l['category']), l['order']))
    not_in_book.sort(key=lambda n: n['line'])
    if A.flags and os.path.exists(A.flags):
        flags = [l.strip() for l in open(A.flags) if l.strip()]
    else:
        flags = scope_reply_flags(val(job, JOB['reply']) or '')

    data = dict(
        brand=brand,
        job=dict(id=job['id'], name=val(job, JOB['name']), date=today, scope_request_done=done,
                 scope_status=val(job, JOB['scope_status']) or '', takeoff_status=val(job, JOB['takeoff_status']) or '',
                 takeoff_pass=val(job, JOB['takeoff_pass']) or '', plan_set=val(job, JOB['plan_set']) or '',
                 selections_status=val(job, JOB['selections']) or '', book_date=val(job, JOB['book_date']) or ''),
        lines=lines, not_in_book=not_in_book, flags=flags, warnings=warnings)
    with open(A.out, 'w') as f:
        json.dump(data, f, indent=1)
    ex = [l for l in lines if l['kind'] == 'exhibit']
    sh = [l for l in lines if l['kind'] == 'sheet']
    print(json.dumps(dict(builder=builder, job=data['job']['name'], exhibit_a=len(ex),
                          exhibit_a_need_pdf=sum(l['needs_pdf'] for l in ex), sheets=len(sh),
                          sheets_need_pdf=sum(l['needs_pdf'] for l in sh), not_in_book=len(not_in_book),
                          rerender_ticked=[l['description'] for l in lines if l['rerender']] +
                                          [n['line'] for n in not_in_book if n.get('rerender')],
                          warnings=warnings), indent=1))


if __name__ == '__main__':
    main()
