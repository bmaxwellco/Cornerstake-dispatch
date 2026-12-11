"""Estimate engine: Builder Standards x Estimate Setup answers -> draft estimate lines.

Usage (in a run):  python3 estimate_engine.py standards.json setup.json > draft.json
  standards.json = list of Builder Standards records (Airtable field names -> values, as list_records returns them)
  setup.json     = one Estimate Setup record's fields (Airtable field names -> values)
Output: {"lines": [...], "total": n, "open_items": [...]}  (one line per active standard that applies)
"""
import json, math, sys

UNIT = {'SF': ' SF ', 'LF': ' LF ', 'SQ': ' SQ ', 'Units': ' Units ', 'Job': ' Job '}


def v(x):
    """Airtable single selects come back as {'name': ...}."""
    if isinstance(x, dict):
        return x.get('name')
    return x


def applies(rule, s):
    rule = rule or 'Always'
    siding = v(s.get('Siding Type')) or 'Prestained'
    appl = v(s.get('Appliance Package')) or ''
    utl = bool(s.get('Utilities Stubbed'))
    return {
        'Always': True,
        'Client projects only': v(s.get('Project Type')) == 'Client',
        'Demolition only': bool(s.get('Demolition')),
        'No seller soils report': not s.get('Seller Soils Report'),
        'Not a new subdivision': not s.get('New Subdivision'),
        'Utilities stubbed': utl,
        'Utilities not stubbed': not utl,
        'Appliances: Basic': appl == 'Basic', 'Appliances: Upgrade': appl == 'Upgrade', 'Appliances: Premium': appl == 'Premium',
        'Firepit': bool(s.get('Firepit')), 'Outdoor kitchen': bool(s.get('Outdoor Kitchen')),
        'Siding: Prestained': siding.startswith('Prestained'),
        'Siding: Paintable': siding == 'Paintable',
        'Siding: Hemlock / fir': siding.startswith('Hemlock'),
        'Siding: Paintable or hemlock / fir': siding == 'Paintable' or siding.startswith('Hemlock'),
        'Siding: Prestained or none': siding.startswith('Prestained') or siding == 'None',
    }.get(rule, False)


def qty(src, s):
    if src == '1 per house':
        return 1
    if src == 'Carpet SY':
        return round((s.get('Carpet SF') or 0) * 1.25 / 9, 1)
    if src == 'Dumpsters' and not s.get('Dumpsters'):
        return math.ceil(1.35 * (s.get('Gross SF') or 0) / 1000)
    return s.get(src) or 0


def build(standards, s):
    lines, open_items = [], []
    pct_rows = []
    for st in sorted(standards, key=lambda r: r.get('Sort') or 0):
        if not st.get('Active'):
            continue
        if not applies(v(st.get('Applies When')), s):
            continue
        basis = v(st.get('Basis'))
        src = v(st.get('Quantity From')) or '1 per house'
        unit = v(st.get('Unit Type')) or 'Job'
        rate = st.get('Rate')
        if basis == 'Percent of cost':
            pct_rows.append(st)
            continue
        if basis == 'Job amount':
            q, rate = 1, (s.get(src) or 0)
            if not rate:
                open_items.append(f"{st['Standard']}: no {src} in the setup (entered $0).")
        else:
            q = qty(src, s)
            if rate is None:
                if q:
                    open_items.append(f"{st['Standard']}: no rate yet for {q} {unit} (left at $0).")
                rate = 0
        if v(st.get('Location Factor')) == 'City of Denver 2x' and s.get('City of Denver'):
            rate = rate * 2
        lines.append(dict(standard=st['Standard'], standard_id=st.get('id'), budget_line=st['Budget Line'],
                          description=st.get('Estimate Description') or '', qty=q, rate=round(rate, 4),
                          unit=unit, unit_type=UNIT.get(unit, ' Job '), amount=round(q * rate, 2),
                          qty_source=src, basis=basis))
    base = sum(l['amount'] for l in lines)
    for st in pct_rows:
        p = st.get('Percent') or 0
        lines.append(dict(standard=st['Standard'], standard_id=st.get('id'), budget_line=st['Budget Line'],
                          description=st.get('Estimate Description') or '', qty=1, rate=round(p * base, 2), unit='Job',
                          unit_type=' Job ', amount=round(p * base, 2), qty_source=f'{p:.2%} of construction cost',
                          basis='Percent of cost'))
    return dict(lines=lines, total=round(sum(l['amount'] for l in lines), 2), open_items=open_items)


if __name__ == '__main__':
    standards = json.load(open(sys.argv[1]))
    setup = json.load(open(sys.argv[2]))
    print(json.dumps(build(standards, setup), indent=1))
