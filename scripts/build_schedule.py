#!/usr/bin/env python3
"""LUX nightly schedule builder - plans a job's Schedules rows from the Template job.

Ben's rules (11/5/26):
  * Only the Template's construction tasks (Tag 2000+) and interior design tasks
    (Phase = Interior Design, Tags 1086-1093) are built. Precon / permitting /
    site prep / demo 1000s live on Job Name and the Precon Gaps / Site Prep pages.
  * Interior design starts the Monday after the build date. The first design task
    gets NO predecessor, so permit moves never move the design tasks.
  * Construction follows the standard logic: Permit Received (2001) on the actual
    permit date, else projected, else Permit Target Date; tasks right after 2001
    start on the latest of (workday after 2001's Due), (permit + Construction
    Hold Days, rolled to a workday) and the next workday after the build date. Every other task starts the workday after its
    predecessor's Due. Roots other than 2001 (e.g. 2108 Order Fireplace) start the
    next workday after the build date. Due = Start + Duration - 1 workdays (Mon-Fri).

Usage:
  plan:  build_schedule.py plan --template template.json --job job.json --today 2026-11-06 --out plan.json
         template.json = raw list_records_for_table output for the Template's Schedules rows
         job.json      = {"id": "rec...", "name": "...", "actual": "YYYY-MM-DD"|null,
                          "projected": ...|null, "target": ...|null, "hold": 0}
         plan.json     = {"anchor":..., "anchor_source":..., "rows":[{"tag":..,"pred":..,"start":..,"due":..,"fields":{...}}]}
         Create each row with its "fields" (batches of 10-50).
  links: build_schedule.py links --plan plan.json --created created.json --budget budget.json --job-name "Lot 3 - Renegade" --out updates.json
         created.json = [{"id": "rec...", "tag": 2001}, ...] for the rows just created
         budget.json  = [{"id": "rec...", "name": "Framing - Lot 3 - Renegade"}, ...] the job's budget lines
         updates.json = update batches (50 each) setting Predecessor Link, Budget Link and the
                        schedule automation's helper fields, plus "unmatched" budget names.
"""
import argparse, datetime as dt, json, sys

F = {
    'job': 'fldTEf5l02lMT2R0b', 'tag': 'fldNMKiHxtji0AGRV', 'desc': 'fldcoMMNX7OIjuNiB', 'dur': 'fld8CcGO8yLPqVtVp',
    'start': 'fldyKYh18aR6XbIKj', 'done': 'fldqWvXa6GGvaCHHk', 'phase': 'fldcexhs2Crsbld7X', 'timing': 'fldreEdnCYJUgSnRQ',
    'pred': 'fldRrlm5C0LWW1UOd', 'predLink': 'fldjRF0sx0htuFKRk', 'descBudget': 'fldEfGZf5mUNlCQre', 'budgetLink': 'fldoN4bMSXNhNV7sg',
    'bidLead': 'fld645IhroKE6WtRa', 'excludeBid': 'fldwypavQBDX12ju0', 'role': 'fldY1MDr70nfgs4tk', 'notes': 'fld6N0yyoy7vAN5QD',
    'baseline': 'fldpLjuY1050xrKTj', 'lastStart': 'fldD5VrDpFZa6MFaH', 'lastDue': 'fldUj0ketsBzK0yNG', 'lastPreds': 'fldjgX83gK4EFcqzm',
}
DESIGN_PHASE = 'Interior Design'


def d(s):
    return dt.date.fromisoformat(s[:10])


def workday_on_or_after(x):
    while x.weekday() >= 5:
        x += dt.timedelta(days=1)
    return x


def next_workday(x):
    return workday_on_or_after(x + dt.timedelta(days=1))


def add_workdays(start, n):
    """Due for a task starting on `start` lasting n workdays (n>=1)."""
    x = start
    for _ in range(max(1, n) - 1):
        x = next_workday(x)
    return x


def name_of(v):
    if isinstance(v, dict):
        return v.get('name')
    if isinstance(v, list):
        return [name_of(x) for x in v]
    return v


def load_template(path):
    raw = json.load(open(path))
    recs = raw['records'] if isinstance(raw, dict) else raw
    rows = []
    for r in recs:
        f = r.get('cellValuesByFieldId') or r.get('fields') or {}
        jobs = json.dumps(f.get(F['job']))
        if '"Template"' not in jobs:
            continue
        tag = f.get(F['tag'])
        phase = name_of(f.get(F['phase']))
        if tag is None:
            continue
        if not (tag >= 2000 or phase == DESIGN_PHASE):
            continue
        rows.append({'tag': int(tag), 'pred': f.get(F['pred']), 'dur': f.get(F['dur']) or 1, 'phase': phase,
                     'desc': name_of(f.get(F['desc'])), 'timing': name_of(f.get(F['timing'])),
                     'descBudget': name_of(f.get(F['descBudget'])), 'bidLead': f.get(F['bidLead']),
                     'excludeBid': bool(f.get(F['excludeBid'])), 'role': name_of(f.get(F['role'])) or []})
    return rows


def plan(args):
    rows = load_template(args.template)
    job = json.load(open(args.job))
    today = d(args.today)
    tags = {r['tag'] for r in rows}
    anchor_src = 'actual' if job.get('actual') else 'projected' if job.get('projected') else 'target' if job.get('target') else None
    if not anchor_src:
        sys.exit('No permit date (actual, projected or Permit Target Date) on the job - stop and report.')
    anchor = d(job[anchor_src])  # Permit Received sits on the permit date itself (same as the permit-date automation)
    hold_start = workday_on_or_after(anchor + dt.timedelta(days=int(job.get('hold') or 0)))
    earliest = next_workday(today)  # construction is never placed before the next workday
    design_start = today + dt.timedelta(days=(7 - today.weekday()) or 7)  # the Monday after today
    first_design = min((r['tag'] for r in rows if r['phase'] == DESIGN_PHASE), default=None)

    by_tag = {r['tag']: r for r in rows}
    start, due = {}, {}

    def compute(tag, stack=()):
        if tag in due:
            return
        if tag in stack:
            sys.exit('Predecessor loop at tag %s' % tag)
        r = by_tag[tag]
        p = r['pred']
        if r['phase'] == DESIGN_PHASE and (tag == first_design or p not in tags):
            s = design_start
            r['pred'] = None  # design is not tied to the permit or precon tasks
        elif tag == 2001:
            s = anchor
            r['pred'] = None
        elif p is None or p not in tags:
            s = next_workday(today)
            r['pred'] = None
        else:
            compute(p, stack + (tag,))
            s = next_workday(due[p])
            if p == 2001:
                s = max(s, hold_start, earliest)
        start[tag], due[tag] = s, add_workdays(s, int(r['dur']))

    for t in sorted(by_tag):
        compute(t)

    out = []
    for t in sorted(by_tag):
        r = by_tag[t]
        f = {F['job']: [job['id']], F['tag']: t, F['desc']: r['desc'], F['dur']: r['dur'], F['start']: start[t].isoformat(),
             F['phase']: r['phase']}
        if r['pred'] is not None:
            f[F['pred']] = r['pred']
        if t == 2001 and anchor_src == 'actual':
            f[F['done']] = True  # actual permit is in
        if r['timing']:
            f[F['timing']] = r['timing']
        if r['descBudget']:
            f[F['descBudget']] = r['descBudget']
        if r['bidLead'] is not None:
            f[F['bidLead']] = r['bidLead']
        if r['excludeBid']:
            f[F['excludeBid']] = True
        if r['role']:
            f[F['role']] = r['role']
        out.append({'tag': t, 'pred': r['pred'], 'start': start[t].isoformat(), 'due': due[t].isoformat(), 'fields': f})
    co = next((x for x in out if x['tag'] == 2105), None)
    res = {'job': job, 'today': today.isoformat(), 'anchor': anchor.isoformat(), 'anchor_source': anchor_src,
           'construction_start': start.get(2003, hold_start).isoformat() if 2003 in start else max(hold_start, earliest).isoformat(), 'design_start': design_start.isoformat(),
           'co_due': co['due'] if co else None, 'count': len(out), 'rows': out}
    json.dump(res, open(args.out, 'w'), indent=1)
    print(json.dumps({k: v for k, v in res.items() if k != 'rows'}, indent=1))


def links(args):
    p = json.load(open(args.plan))
    created = json.load(open(args.created))
    budget = json.load(open(args.budget))
    id_by_tag = {int(c['tag']): c['id'] for c in created}
    bud_by_name = {b['name'].strip().lower(): b['id'] for b in budget if b.get('name')}
    ups, unmatched, missing = [], [], []
    for r in p['rows']:
        rid = id_by_tag.get(r['tag'])
        if not rid:
            missing.append(r['tag'])
            continue
        f = {F['baseline']: r['start'], F['lastStart']: r['start'], F['lastDue']: r['due']}
        if r['pred'] is not None:
            pid = id_by_tag.get(int(r['pred']))
            if pid:
                f[F['predLink']] = [pid]
                f[F['lastPreds']] = pid
            else:
                missing.append(r['pred'])
        else:
            f[F['lastPreds']] = ''
        db = r['fields'].get(F['descBudget'])
        if db:
            bid = bud_by_name.get(('%s - %s' % (db, args.job_name)).strip().lower())
            if bid:
                f[F['budgetLink']] = [bid]
            else:
                unmatched.append(db)
        ups.append({'id': rid, 'fields': f})
    batches = [ups[i:i + 50] for i in range(0, len(ups), 50)]
    json.dump({'batches': batches, 'unmatched_budget': sorted(set(unmatched)), 'missing_tags': missing}, open(args.out, 'w'), indent=1)
    print(json.dumps({'updates': len(ups), 'batches': len(batches), 'unmatched_budget': sorted(set(unmatched)), 'missing_tags': missing}, indent=1))


if __name__ == '__main__':
    ap = argparse.ArgumentParser()
    sub = ap.add_subparsers(dest='cmd', required=True)
    a = sub.add_parser('plan')
    a.add_argument('--template', required=True); a.add_argument('--job', required=True)
    a.add_argument('--today', required=True); a.add_argument('--out', required=True)
    b = sub.add_parser('links')
    b.add_argument('--plan', required=True); b.add_argument('--created', required=True)
    b.add_argument('--budget', required=True); b.add_argument('--job-name', required=True); b.add_argument('--out', required=True)
    args = ap.parse_args()
    plan(args) if args.cmd == 'plan' else links(args)
