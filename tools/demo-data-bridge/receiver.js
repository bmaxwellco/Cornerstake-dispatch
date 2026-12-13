async function main() {
  // TEMP demo data import (receiver). Body: {p: JSON string}.
  // p = {cmd:'setup'} | {table, pass:1|2, h:{k:[fieldId, fieldName]}, recs:[{o: oldRecordId, f:{k: value}}]}
  const a = JSON.parse(input.config().p || '{}');
  const SKIP = new Set(['autoNumber','createdTime','lastModifiedTime','createdBy','lastModifiedBy','button','aiText','count','formula','rollup','multipleLookupValues','externalSyncSource','singleCollaborator','multipleCollaborators']);
  if (a.cmd === 'setup') {
    let n = 0;
    for (const t of base.tables) {
      if (!t.fields.some(f => f.name === 'Old ID')) { await t.createFieldAsync('Old ID', 'singleLineText', null, 'Temporary: record ID in the old demo base, used by the demo data import.'); n++; }
    }
    output.set('result', 'setup: added Old ID to ' + n + ' tables'); return;
  }
  if (a.cmd === 'fix') {
    // Fill select values that were skipped on import because the option did not exist here, then clear the note.
    const MAP = {'Contract Type=Homeowner - Fixed Bid': 'Homeowner - Lump Sum', 'Description=Interior Selections': 'Preliminary Interior Selections',
      'Description=Exterior Selections': 'Preliminary Exterior Selections', 'Status=Delivered': 'Owner Approved', 'Status=Ordered': 'Owner Approved'};
    let n = 0;
    for (const t of base.tables) {
      const of = t.fields.find(f => f.name === 'Old ID'); if (!of) continue;
      const q = await t.selectRecordsAsync({fields: [of.id]}); const ups = [];
      for (const r of q.records) {
        const v = r.getCellValueAsString(of.id); const k = v.indexOf('|SKIPPED '); if (k < 0) continue;
        const fields = {[of.id]: v.slice(0, k)}, left = [];
        for (const part of v.slice(k + 9).split('; ')) {
          const e = part.indexOf('='); const val = MAP[part] || part.slice(e + 1);
          const f = t.fields.find(x => x.name === part.slice(0, e));
          if (f && f.type === 'singleSelect' && f.options.choices.some(c => c.name === val)) fields[f.id] = {name: val}; else left.push(part);
        }
        if (left.length) fields[of.id] = v.slice(0, k) + '|SKIPPED ' + left.join('; ');
        ups.push({id: r.id, fields});
      }
      for (let i = 0; i < ups.length; i += 50) await t.updateRecordsAsync(ups.slice(i, i + 50));
      n += ups.length;
    }
    output.set('result', 'fix: ' + n + ' records'); return;
  }
  if (!a.table || !Array.isArray(a.recs)) { output.set('result', 'nothing to do'); return; }
  const T = base.getTable(a.table);
  const oldF = T.getField('Old ID');
  const byId = new Map(T.fields.map(f => [f.id, f])), byName = new Map(T.fields.map(f => [f.name, f]));
  const res = h => byId.get(h[0]) || byName.get(h[1]);
  const q = await T.selectRecordsAsync({fields: [oldF.id]});
  const o2n = new Map(), ids = new Set();
  for (const r of q.records) { ids.add(r.id); const o = (r.getCellValueAsString(oldF.id) || '').slice(0, 17); if (o) o2n.set(o, r.id); }
  const nm = v => (v && typeof v === 'object') ? String(v.name || '') : String(v);
  function conv(f, v, skips) {
    switch (f.type) {
      case 'singleSelect': { const n = nm(v); if (!f.options.choices.some(c => c.name === n)) { skips.push(f.name + '=' + n); return undefined; } return {name: n}; }
      case 'multipleSelects': { const arr = (Array.isArray(v) ? v : [v]).map(nm); const ok = arr.filter(n => f.options.choices.some(c => c.name === n));
        if (ok.length < arr.length) skips.push(f.name + '=' + arr.filter(n => !ok.includes(n)).join(',')); return ok.length ? ok.map(n => ({name: n})) : undefined; }
      case 'multipleAttachments': { const at = Array.isArray(v) ? v.filter(x => x && x.url).map(x => ({url: x.url, filename: x.filename})) : []; return at.length ? at : undefined; }
      case 'checkbox': return v ? true : undefined;
      case 'number': case 'currency': case 'percent': case 'rating': case 'duration': { const n = Number(v); return isFinite(n) ? n : undefined; }
      case 'singleLineText': case 'multilineText': case 'richText': case 'email': case 'url': case 'phoneNumber': return (v && typeof v === 'object') ? (Array.isArray(v) ? v.map(nm).join(', ') : nm(v)) : String(v);
      case 'date': case 'dateTime': return String(v);
      default: return v;
    }
  }
  let made = 0, fell = 0;
  if (a.pass === 1) {
    const rows = [];
    for (const r of a.recs) {
      if (ids.has(r.o) || o2n.has(r.o)) continue;   // already here (same record carried from the template, or imported earlier)
      const fields = {}, skips = [];
      for (const [k, v] of Object.entries(r.f || {})) {
        const f = res(a.h[k]);
        if (!f || f.isComputed || SKIP.has(f.type) || f.type === 'multipleRecordLinks' || f.id === oldF.id) continue;
        const c = conv(f, v, skips); if (c !== undefined) fields[f.id] = c;
      }
      fields[oldF.id] = r.o + (skips.length ? '|SKIPPED ' + skips.join('; ').slice(0, 600) : '');
      rows.push({fields});
    }
    for (let i = 0; i < rows.length; i += 50) {
      const chunk = rows.slice(i, i + 50);
      try { await T.createRecordsAsync(chunk); made += chunk.length; }
      catch (e) {
        console.log('batch failed, going one by one: ' + e.message);
        for (const row of chunk) {
          try { await T.createRecordAsync(row.fields); made++; }
          catch (e2) {
            const id = await T.createRecordAsync({[oldF.id]: row.fields[oldF.id]}); const bad = [];
            for (const [k, v] of Object.entries(row.fields)) { if (k === oldF.id) continue; try { await T.updateRecordAsync(id, {[k]: v}); } catch (e3) { bad.push(byId.get(k).name); } }
            if (bad.length) await T.updateRecordAsync(id, {[oldF.id]: (row.fields[oldF.id] + '|FAILED ' + bad.join('; ')).slice(0, 900)});
            made++; fell++;
          }
        }
      }
    }
  } else if (a.pass === 2) {
    const cache = new Map();
    async function mapFor(tid) {
      if (cache.has(tid)) return cache.get(tid);
      const LT = base.getTable(tid); const of = LT.fields.find(f => f.name === 'Old ID');
      const q2 = await LT.selectRecordsAsync({fields: of ? [of.id] : []}); const m = new Map();
      for (const r of q2.records) { m.set(r.id, r.id); if (of) { const o = (r.getCellValueAsString(of.id) || '').slice(0, 17); if (o) m.set(o, r.id); } }
      cache.set(tid, m); return m;
    }
    const ups = [];
    for (const r of a.recs) {
      const nid = o2n.get(r.o); if (!nid) continue;   // only records this import created
      const fields = {};
      for (const [k, v] of Object.entries(r.f || {})) {
        const f = res(a.h[k]);
        if (!f || f.type !== 'multipleRecordLinks' || f.isComputed || !Array.isArray(v)) continue;
        const m = await mapFor(f.options.linkedTableId);
        let l = [...new Set(v.map(x => m.get(x)).filter(Boolean))];
        if (f.options.prefersSingleRecordLink) l = l.slice(0, 1);
        if (l.length) fields[f.id] = l.map(id => ({id}));
      }
      if (Object.keys(fields).length) ups.push({id: nid, fields});
    }
    for (let i = 0; i < ups.length; i += 50) {
      const chunk = ups.slice(i, i + 50);
      try { await T.updateRecordsAsync(chunk); made += chunk.length; }
      catch (e) {
        console.log('link batch failed, going one by one: ' + e.message);
        for (const u of chunk) for (const [k, v] of Object.entries(u.fields)) { try { await T.updateRecordAsync(u.id, {[k]: v}); } catch (e3) { fell++; console.log('link failed ' + u.id + ' ' + byId.get(k).name + ': ' + e3.message); } }
        made += chunk.length;
      }
    }
  }
  output.set('result', a.table + ' pass ' + a.pass + ': ' + made + ' of ' + a.recs.length + (fell ? ' (' + fell + ' slow path)' : ''));
}
await main();
