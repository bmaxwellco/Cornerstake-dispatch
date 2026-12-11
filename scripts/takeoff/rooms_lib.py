"""Finish Schedule / Renderings from takeoff rooms (11/24/26).
Builds each job's room list from its takeoff room_schedule.json, then plans the Finish Schedule
and Renderings rows from the Template's room-type library.
Copied from Lux Builders' takeoff kit for Cornerstake cloud runs. TEMPLATE below is the Template job's record id in Lux's base: confirm it in the builder's base before relying on it."""
import json, re, collections, glob, os

TEMPLATE = 'recT8S4xbrc8dkWtw'
UP = '/mnt/user-data/uploads/Lux-builders Dropbox/Lux - Projects'

FLOORS = ['Basement', 'Main', '2nd Floor', '3rd Floor']
def floor_of(level):
    l = level.lower()
    if l.startswith(('basement', 'lower')): return 'Basement'
    if l.startswith(('main', 'first')): return 'Main'
    if l.startswith(('upper', 'second')): return '2nd Floor'
    if l.startswith('third'): return '3rd Floor'
    raise ValueError(level)

TYPE_ORDER = ['Whole House', 'Exterior', 'Outdoor Living', 'Kitchen', 'Great Room', 'Dining Room', 'Bar', 'Fireplace', 'Stairs',
              'Office', 'Primary Bed', 'Primary Bath', 'Primary Closet', 'Bath', 'Powder', 'Bedrooms', 'Laundry', 'Mud Room',
              'Gym', 'Lower Level', 'Other']
# Template library room name per type (the Template job's Rooms rows)
TPL_ROOM = {t: t for t in TYPE_ORDER}
TPL_ROOM['Lower Level'] = 'Basement'
FLOOR_OF_TYPE = {'Exterior': 'Exterior', 'Outdoor Living': 'Exterior'}

def clean(n): return re.sub(r'\s*\(.*?\)\s*', ' ', n).replace('*', '').strip().lower()
def fin(f): return (f or '').split(' (')[0].strip()

def classify(r):
    """Room type for one takeoff room, or None (closets, halls, toilet rooms, mech...)."""
    full = r['name'].lower(); n = clean(r['name']); t = r.get('type') or ''
    if r['kind'] in ('garage', 'unfinished', 'otb'): return None
    if 'linen' in n or t == 'mech' or n.startswith('mech') or n.startswith('fau'): return None
    if ('toilet' in n or n.startswith('primary wc') or t == 'toilet') and 'bath' not in n: return None
    prim = 'primary' in n or 'master' in n
    if (t == 'primary_closet') or (prim and ('closet' in n or 'wic' in n)): return 'Primary Closet'
    if t == 'bedroom_closet' or t == 'living_closet' or 'closet' in n or n.startswith('coat'): return None
    if 'kitchen' in n: return 'other'
    n = full if 'shower' in full else n
    if t == 'powder' or ('powder' in n and 'shower' not in n): return 'Powder'
    if t == 'bath' or 'bath' in n or 'shower' in n:
        return 'Primary Bath' if prim else 'Bath'
    if t == 'primary_bedroom' or (prim and 'bed' in n): return 'Primary Bed'
    if t == 'bedroom' or re.search(r'\bbed(room)?\b', n) or 'guest room' in n: return 'Bedrooms'
    if t == 'gym' or 'gym' in n or 'fitness' in n: return 'Gym'
    if t == 'laundry' or 'laundry' in n: return 'Laundry'
    if t == 'mud' or 'mud' in n: return 'Mud Room'
    if 'office' in n or 'study' in n: return 'Office'
    return 'other'   # living spaces: kitchen / great room / dining / bar are read from the name below

def build_rooms(R, job_name, src, cfg=None):
    """R = room_schedule rows. cfg = per-job overrides:
       names: {takeoff name prefix: new room name}, merge: {takeoff prefix: takeoff prefix it joins},
       extra: [ {name, floor, type, note} ] rooms the takeoff missed, fireplaces: int."""
    cfg = cfg or {}
    rooms = collections.OrderedDict()
    def add(name, floor, typ, tr=None, sf=0):
        if name not in rooms:
            rooms[name] = dict(name=name, floor=floor, type=typ, takeoff=[], sf=0, src=src)
        if tr:
            rooms[name]['takeoff'].append(tr['name']); rooms[name]['sf'] += tr.get('floor') or 0
        return rooms[name]
    levels = sorted({floor_of(r['level']) for r in R}, key=FLOORS.index) if R else []
    baths = collections.defaultdict(list); powders = collections.defaultdict(list)
    merged = {}
    for r in R:
        for a, b in cfg.get('merge', {}).items():
            if clean(r['name']).startswith(clean(a)): merged[r['name']] = b
    for r in R:
        typ = classify(r); fl = floor_of(r['level']); n = r['name'].lower()
        if typ is None: continue
        if r['name'] in merged: continue
        if typ == 'Bath': baths[fl].append(r)
        elif typ == 'Powder': powders[fl].append(r)
        elif typ == 'other':
            if 'kitchen' in n: add('Kitchen', fl, 'Kitchen', r)
            if 'dining' in n: add('Dining Room', fl, 'Dining Room')
            if re.search(r'\bbar\b', n): add('Bar' if fl != 'Basement' else 'Basement Bar', fl, 'Bar', r)
            if fl == 'Main' and ('living' in n or 'great room' in n): add('Great Room', fl, 'Great Room', r)
        elif typ == 'Laundry':
            if 'mud' in n: add('Mud Room', fl, 'Mud Room', r)
            add('Laundry' if 'Laundry' not in rooms else f'{fl} Laundry', fl, 'Laundry', r)
        elif typ == 'Mud Room': add('Mud Room', fl, 'Mud Room', r)
        elif typ == 'Bedrooms': add('Bedrooms', 'Whole House', 'Bedrooms', r)
        else: add(typ, fl, typ, r)
    # primary bath also takes the primary toilet room / WC
    for r in R:
        n = r['name'].lower()
        if classify(r) is None and ('toilet' in n or n.startswith('primary wc')) and ('primary' in n or 'master' in n) and 'Primary Bath' in rooms:
            rooms['Primary Bath']['takeoff'].append(r['name']); rooms['Primary Bath']['sf'] += r.get('floor') or 0
    names = cfg.get('names', {})
    def name_set(groups, word):
        for fl in FLOORS:
            lst = groups.get(fl, [])
            if not lst: continue
            fixed = {}
            for r in lst:
                for pre, nm in names.items():
                    if clean(r['name']).startswith(clean(pre)): fixed[r['name']] = nm
            rest = [r for r in lst if r['name'] not in fixed]
            rest.sort(key=lambda r: -(r.get('floor') or 0))
            used = set(fixed.values()); k = 1
            for r in rest:
                if len(lst) == 1: nm = f'{fl} {word}'
                else:
                    while f'{fl} {word} {k}' in used: k += 1
                    nm = f'{fl} {word} {k}'; used.add(nm)
                fixed[r['name']] = nm
            for r in lst:
                rm = add(fixed[r['name']], fl, word if word == 'Powder' else 'Bath', r)
                for mn, tgt in merged.items():
                    if clean(r['name']).startswith(clean(tgt)):
                        mr = next(x for x in R if x['name'] == mn); rm['takeoff'].append(mn); rm['sf'] += mr.get('floor') or 0
    name_set(baths, 'Bath'); name_set(powders, 'Powder')
    for e in cfg.get('extra', []):
        rm = add(e['name'], e['floor'], e['type']); rm['takeoff'].append(e.get('note', 'not on takeoff'))
        if e['floor'] in FLOORS and e['floor'] not in levels: levels.append(e['floor'])
    levels.sort(key=FLOORS.index)
    # standard rooms every job gets
    for t in ('Whole House', 'Exterior', 'Outdoor Living', 'Kitchen', 'Great Room', 'Office'):
        if not any(v['type'] == t for v in rooms.values()):
            add(t, FLOOR_OF_TYPE.get(t, 'Whole House' if t == 'Whole House' else ('Main' if R else 'Whole House')), t)
    nf = cfg.get('fireplaces', 1)
    for k in range(nf):
        add('Fireplace' if k == 0 else f'Fireplace {k + 1}', 'Whole House', 'Fireplace')
    if len(levels) > 1: add('Stairs', 'Whole House', 'Stairs')
    if R and any(fin(r['finish']) == 'LVP' and floor_of(r['level']) == 'Basement' for r in R if r['kind'] == 'room'):
        add('Basement', 'Basement', 'Lower Level')
    out = list(rooms.values())
    for v in out:
        v['sort'] = TYPE_ORDER.index(v['type']) * 100 + (FLOORS.index(v['floor']) if v['floor'] in FLOORS else 0) * 10 + (int(re.findall(r'\d+$', v['name'])[0]) if re.findall(r'\d+$', v['name']) else 0)
    out.sort(key=lambda v: v['sort'])
    return out, levels
