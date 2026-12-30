#!/usr/bin/env python3
"""Turn the Airtable exports for one job into sheets.json for build.py (room spec sheets + Spec Book).

Usage:
    python3 prep.py --job job.json --renderings renderings.json --finish finish.json --budgets budgets.json \
        --settings settings.json --images DIR --out sheets.json [--today YYYY-MM-DD] [--logo logo.png] \
        [--rows recA,recB] [--status "Draft Spec Sheet"]

Inputs are the JSON the Airtable connector returns from list_records_for_table, saved as is:
  job.json         Job Name, the one job
  renderings.json  Renderings rows of the job (fields: REN below)
  finish.json      Finish Schedule rows of the job (fields: FIN below)
  budgets.json     Budgets rows of the job (Description, Exhibit A Job Specifics)
  settings.json    Settings, the Live row (Builder Name and brand fields, as scope_pdfs/prep.py)
--images  folder holding <Renderings record id>.jpg|.png = the row's image (the task downloads the
          row's Image attachment there; a row with no image file gets no sheet)
--rows    only these Renderings records (default: every row that gets a sheet)
--status  only rows at this Status (the task passes "Draft Spec Sheet"; default: any status)

Every sheet lists the row's Finish Selections plus the job's Finish Schedule rows whose Room is one of
the row's Rooms Shown (lighting only per room, never whole-house lighting rows). Finish Schedule Notes,
prices and supplier names never print.
"""
import argparse, datetime, json, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, '..', 'scope_pdfs'))
from prep import load, val, link_ids, first, make_cleaner, SET  # noqa: E402

REN = dict(name='fldn4h20DPoRWcQc3', view='fldQrTRqNRc32TZpO', rooms='fldRWB5NppGLLesFM', status='fldpGYQdC0424bC0g',
           image='fldLZlXwatP4SzYNA', lines='fldkXrS08I4rrOjZK', selections='fldgJhVdPrGHOpAWb',
           sheet='fldEkEbq1wEZBHS37', notes='fldA5tithV9s5c9Up', desc='fldN6ponbnmGbXv69', angle='fldJocKZD1SKzYFfF')
FIN = dict(room='fldO3sJMqnFMcybIa', item='fld7HfyUfxf6gx8hH', status='fldLqG6zzOK4Ah3pR', qty='fldG51NhWftf29XRQ',
           unit='fld0jO33IKZkC924N', spec='fldj1MxYvnTjmPilp', lines='fldcjfj8WRaSFStus', std='fldB2Nfbo8YBOHVij',
           layout='fldpyRkbRMxQ8xpzP', color='fld6iHw1d9YzFLGNT', brand='fldB9DU6CldZ1M1kA', model='fld319gGC0cnOU9gd',
           product='fldpHzk4f8JDzXE82')
JOB_NAME = 'fldreXXwWHylHOUEA'
BUD_DESC, BUD_SPEC = 'fldMWbqrQtnveW4zU', 'fldxvpXZ82pNtukyX'

# fixed sheet order (methods: lux-spec-sheets, made builder-neutral)
SS_ORDER = [('front', 1), ('rear', 2), ('fireplace', 3), ('kitchen', 4), ('dining', 5), ('bar', 6), ('primary bed', 7),
            ('master bed', 7), ('primary bath', 8), ('master bath', 8), ('primary closet', 9), ('master closet', 9),
            ('2nd bath', 10), ('3rd bath', 11), ('4th bath', 12), ('5th bath', 13), ('powder', 14), ('laundry', 15),
            ('mud room', 16), ('specialty trim', 17), ('stair', 18), ('landscap', 19), ('overhead', 19)]
KEY_SKIP = re.compile(r'disposal|air gap|air-switch|drain|strainer|flange|stopper|damper|blower|duct|kit\\b|panel|valve|trim kit|downspout|accessory|module|pump', re.I)
SKIP_VIEWS = ('lighting plan', 'interior paint scheme', 'paint scheme')
FLOOR_VIEWS = ('flooring', 'floor breaks')

INTERIOR_GROUPS = [
    ('Lighting · Electrical', ['Lighting Package', 'Electrical', 'Low voltage']),
    ('Appliances', ['Appliances']),
    ('Plumbing fixtures · Plumbing', ['Plumbing Fixtures', 'Plumbing']),
    ('Fireplace', ['Fireplace']),
    ('Cabinetry · Countertops · Cabinet hardware', ['Cabinetry', 'Countertops', 'Cabinetry hardware']),
    ('Tile', ['Tile Materials', 'Tile Labor']),
    ('Metal work · Stair', ['Metal Work', 'Wood stair treads']),
    ('Interior doors, trim & finish carpentry', ['Finish Carpentry Labor', 'Trim, door and hardware materials',
                                                'Interior Door Materials', 'Interior Trim Materials', 'interior detail walls']),
    ('Mirrors · Glass', ['Glass and Mirrors', 'Mirrors']),
    ('Door, bath & exterior hardware', ['Door, bath and exterior Hardware', 'Hardware install Labor', 'Lux Purchased Finishes']),
    ('Hardwood · Flooring', ['Hardwood', 'Carpet labor & materials', 'Rubber gym floor']),
    ('Interior paint · Drywall', ['Interior Paint', 'Drywall']),
]
EXTERIOR_GROUPS = [
    ('Lighting · Electrical', ['Lighting Package', 'Electrical', 'Low voltage']),
    ('Roofing & gutters', ['Roofing and Gutters']),
    ('Masonry', ['Masonry Labor', 'Masonry Materials']),
    ('Siding, stucco & metal', ['Framing siding and Window Labor', 'Stucco', 'Metal Siding', 'Front slat wall carpentry']),
    ('Windows & doors', ['Window package', 'Patio sliding doors', 'Exterior Doors', 'Front door', 'Garage door and opener',
                         'Door, bath and exterior Hardware']),
    ('Exterior paint & stain', ['Exterior Paint Labor']),
]
LANDSCAPE_GROUPS = [('Landscaping', ['Landscaping', 'Site work and grading'])]
DISPLAY = {'Door, bath and exterior Hardware': 'Door, Bath & Exterior Hardware', 'Cabinetry hardware': 'Cabinetry Hardware',
           'interior detail walls': 'Interior Detail Walls', 'Wood stair treads': 'Wood Stair Treads',
           'Carpet labor & materials': 'Carpet Labor & Materials', 'Rubber gym floor': 'Rubber Gym Floor',
           'outdoor kitchen': 'Outdoor Kitchen', 'Lux Purchased Finishes': 'Builder Purchased Finishes'}

SWATCH = [('white', '#F3F1EC'), ('cream', '#EEEDE7'), ('ivory', '#EFE9DA'), ('black', '#1D1D1F'), ('matte black', '#1D1D1F'),
          ('stainless', '#B9BCC0'), ('nickel', '#B4B2AC'), ('chrome', '#C9CDD2'), ('brass', '#B28B4A'), ('gold', '#B8954E'),
          ('bronze', '#6A4E36'), ('pewter', '#8C8F91'), ('walnut', '#5B3E2B'), ('oak', '#B08A5E'), ('cedar', '#9C6B45'),
          ('grey', '#8C8F93'), ('gray', '#8C8F93'), ('charcoal', '#3E4144'), ('navy', '#22344C'), ('blue', '#3F5F86'),
          ('green', '#5D6B53'), ('travertin', '#D8CCB6'), ('limestone', '#CFC6B5'), ('marble', '#E6E3DE'), ('plaster', '#DCD6CC'),
          ('limewash', '#D9D3C7'), ('stone', '#9A958C'), ('stain', '#7A5A3E'), ('tobacco', '#6E5238'), ('wheat', '#D9C69E')]


JOBNAME = ['']


def clean_line(name):
    n = (name or '').strip()
    j = JOBNAME[0]
    if j and n.endswith(' - ' + j):
        n = n[:-len(j) - 3]
    return n.strip()


def ss_for(view, name):
    k = f'{view} {name}'.lower()
    for key, n in SS_ORDER:
        if key in k:
            return n
    return None


def swatch(text):
    t = (text or '').lower()
    for k, c in SWATCH:
        if k in t:
            return c
    return None


def main():
    ap = argparse.ArgumentParser()
    for a in ('job', 'renderings', 'finish', 'budgets', 'settings', 'images', 'out'):
        ap.add_argument('--' + a, required=True)
    ap.add_argument('--today')
    ap.add_argument('--logo')
    ap.add_argument('--rows')
    ap.add_argument('--status')
    ap.add_argument('--split', help='also write one <Renderings record id>.json per sheet into this folder (kept in _source for the book)')
    ap.add_argument('--captions', help='JSON {record id: one-line view caption} the task writes after looking at each image')
    A = ap.parse_args()

    job = load(A.job)[0]
    JOBNAME[0] = val(job, JOB_NAME) or ''
    S = load(A.settings)[0]
    builder = (val(S, SET['builder']) or '').strip()
    clean = make_cleaner(builder)
    today = A.today or datetime.date.today().isoformat()
    hexok = lambda c: bool(re.match(r'^#[0-9A-Fa-f]{6}$', (c or '').strip()))
    brand = dict(builder=builder)
    for k in ('accent', 'primary'):
        if hexok(val(S, SET[k])):
            brand[k] = val(S, SET[k]).strip()
    for k in ('heading_font', 'body_font', 'footer'):
        if (val(S, SET[k]) or '').strip():
            brand[k] = val(S, SET[k]).strip()
    brand['prepared_by_cornerstake'] = bool(val(S, SET['prepared']))
    if A.logo and os.path.exists(A.logo):
        brand['logo'] = os.path.abspath(A.logo)

    fin = {r['id']: r for r in load(A.finish)}
    carp = ''
    for b in load(A.budgets):
        if val(b, BUD_DESC) == 'Finish Carpentry Labor':
            carp = val(b, BUD_SPEC) or ''
    caps = json.load(open(A.captions)) if A.captions else {}
    only = set((A.rows or '').split(',')) - {''}

    sheets, skipped, used_ss = [], [], set()
    for r in load(A.renderings):
        g = lambda k: val(r, REN[k])
        name, view, status = g('name') or '', g('view') or '', g('status') or ''
        rooms = g('rooms') or []
        if only and r['id'] not in only:
            continue
        why = None
        if status == 'N/A':
            why = 'Status N/A'
        elif any(v in view.lower() or v in name.lower() for v in SKIP_VIEWS):
            why = 'lighting plan or paint scheme (no room sheet)'
        elif A.status and status != A.status:
            why = f'Status is {status or "blank"}, not {A.status}'
        img = None
        for ext in ('.jpg', '.jpeg', '.png'):
            p = os.path.join(A.images, r['id'] + ext)
            if os.path.exists(p):
                img = os.path.abspath(p)
        if not why and not img:
            why = 'no image on the row'
        if why:
            skipped.append(dict(id=r['id'], rendering=name, reason=why))
            continue
        lower = f'{view} {name}'.lower()
        kind = ('floor' if any(v in lower for v in FLOOR_VIEWS) else
                'landscape' if ('landscap' in lower or 'overhead' in lower or 'Landscape' in rooms) else
                'exterior' if (view in ('Front', 'Rear') or 'Exterior' in rooms) else 'interior')

        # rows: linked selections + same-room rows (lighting only per room)
        ids = list(link_ids(r, REN['selections']))
        roomset = {x.lower() for x in rooms}
        for fid, fr in fin.items():
            rn = (val(fr, FIN['room']) or '').lower()
            if rn and rn in roomset and fid not in ids:
                ids.append(fid)
        groups = (EXTERIOR_GROUPS if kind == 'exterior' else LANDSCAPE_GROUPS if kind == 'landscape' else INTERIOR_GROUPS)
        line_to_group = {l: gname for gname, ls in groups for l in ls}
        rows_by_group, carried = {}, set()
        for fid in ids:
            fr = fin.get(fid)
            if not fr:
                continue
            fv = lambda k: val(fr, FIN[k])
            lines = [clean_line(x) for x in (fv('lines') or [])] or list(fv('std') or [])
            room = fv('room') or ''
            if room == 'Whole House' and any(l in ('Lighting Package', 'Electrical') for l in lines):
                continue      # whole-house lighting never prints on a room sheet
            gname = next((line_to_group[l] for l in lines if l in line_to_group), None)
            if not gname:
                gname = 'Outdoor living' if kind in ('exterior', 'landscape') else 'Other'
            item = (fv('item') or '').strip()
            prod = first(fv('product')) or ''
            spec = fv('spec') or ''
            sel = prod or (spec[len(item) + 1:].strip() if spec.startswith(item + ':') else '')
            sel = sel.strip().strip('"').replace('""', '"')
            if sel == item:
                sel = ''
            model = first(fv('model')) or ''
            layout = fv('layout') or ''
            layout = re.sub(r'\s*\(?\bper [A-Z][\w&\'. ]+\)?', '', layout).strip(' ,;')
            notes = ' · '.join(x for x in (model, layout) if x)
            q = fv('qty')
            if q not in (None, ''):
                qs = f"{q:g}" if isinstance(q, (int, float)) else str(q)
                notes = ' · '.join(x for x in (notes, f"{qs} {fv('unit') or ''}".strip()) if x)
            fstat = fv('status') or ''
            if fstat in ('Not Started', '') and sel:
                fstat = 'Not ordered'
            open_ = (not sel) or bool(re.search(r'\b(TBD|confirm|not selected)\b', f'{item} {sel}', re.I))
            if not sel:
                fstat = 'No selection yet'
            for l in lines:
                carried.add(l)
            rows_by_group.setdefault(gname, []).append(dict(
                item=clean(item), selection=clean(sel), notes=clean(notes), finish=clean(first(fv('color')) or ''),
                status=fstat, open=open_, room=room, lines=lines))
        order = [gname for gname, _ in groups] + ['Outdoor living', 'Other']
        group_list = [dict(title=gname, rows=sorted(rows_by_group[gname], key=lambda x: (x['room'] == 'Whole House', x['item'])))
                      for gname in order if gname in rows_by_group]
        if kind == 'landscape' and carp is not None:
            pass
        # key finishes: first visible selections in this priority
        prio = ['Countertops', 'Tile', 'Cabinetry', 'Hardwood', 'paint', 'Plumbing fixtures', 'Lighting', 'Masonry', 'Siding',
                'Roofing', 'Windows', 'Appliances', 'Fireplace', 'Outdoor', 'Landscap']
        cand = []
        for gi in group_list:
            for row in gi['rows']:
                rank = next((i for i, p in enumerate(prio) if p.lower() in gi['title'].lower()), 99)
                cand.append((rank, 0 if row['selection'] else 1, row))
        cand.sort(key=lambda x: (x[1], x[0]))
        keys, seen = [], set()
        for _, _, row in cand:
            if KEY_SKIP.search(row['item']):
                continue
            k = row['selection'] or row['item']
            if k in seen:
                continue
            seen.add(k)
            keys.append(dict(label=row['item'], value=row['selection'] or 'TBD', tbd=not row['selection'],
                             color=swatch(f"{row['finish']} {row['selection']} {row['item']}")))
            if len(keys) == 6:
                break
        send = [x.strip() for x in (g('lines') or [])]
        items_lower = ' | '.join(r['item'].lower() for gi in group_list for r in gi['rows'])
        chips = [dict(name=DISPLAY.get(l, l).replace('Builder', builder), filled=(l in carried or l.lower() in items_lower))
                 for l in send]
        outlined = [c['name'] for c in chips if not c['filled']]
        ss = ss_for(view, name)
        if ss is None or (ss in used_ss and kind != 'floor'):
            ss = max([30] + list(used_ss)) + 1 if ss is None else ss
        if kind == 'floor':
            ss = max([19] + [s for s in used_ss if s >= 20]) + 1
        used_ss.add(ss)
        title = name if name.lower() not in [x.lower() for x in rooms] else ' · '.join(rooms)
        y, m, d = today.split('-')
        sheets.append(dict(
            id=r['id'], ss=ss, rendering=name, view=view, kind=kind, title=title, image=img,
            image_fit='contain' if kind in ('floor', 'landscape') else 'cover',
            caption=clean(caps.get(r['id']) or g('desc') or g('angle') or f"{view or name} view"), revision=f'R1 · {m}.{d}.{y[2:]}',
            status_pill='Draft Spec Sheet', row_status=status, rooms=rooms, keys=keys, chips=chips, groups=group_list,
            revision_notes=g('notes') or '',
            closing=('No selection yet on this sheet: ' + ', '.join(outlined) + ' (per rendering and plans).') if outlined else ''))
    sheets.sort(key=lambda s: s['ss'])
    data = dict(brand=brand, job=dict(id=job['id'], name=val(job, JOB_NAME), date=today), sheets=sheets, skipped=skipped)
    with open(A.out, 'w') as f:
        json.dump(data, f, indent=1)
    if A.split:
        os.makedirs(A.split, exist_ok=True)
        for sh in sheets:
            with open(os.path.join(A.split, sh['id'] + '.json'), 'w') as f:
                json.dump(dict(brand=brand, job=data['job'], sheets=[sh], skipped=[]), f, indent=1)
    print(json.dumps(dict(builder=builder, job=data['job']['name'],
                          sheets=[f"SS-{s['ss']:02d} {s['title']} ({sum(len(g['rows']) for g in s['groups'])} rows)" for s in sheets],
                          skipped=[f"{x['rendering']}: {x['reason']}" for x in skipped]), indent=1))


if __name__ == '__main__':
    main()
