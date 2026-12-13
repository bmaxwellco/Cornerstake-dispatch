async function main() {
  // TEMP demo data export (sender). Body: {p: JSON string}.
  // p = {tables:[names], ti:0, start:0, pass:1|2, chain:true}
  const RECV = '<receiver webhook address>';
  const SELF = '<this automation own webhook address>';
  const a = JSON.parse(input.config().p || '{}');
  if (!Array.isArray(a.tables) || !a.tables.length) { output.set('result', 'nothing to do'); return; }
  const SKIP = new Set(['autoNumber','createdTime','lastModifiedTime','createdBy','lastModifiedBy','button','aiText','count','formula','rollup','multipleLookupValues','externalSyncSource','singleCollaborator','multipleCollaborators']);
  const t0 = Date.now();
  const ti = a.ti || 0, pass = a.pass || 1;
  const T = base.getTable(a.tables[ti]);
  const fields = T.fields.filter(f => !f.isComputed && !SKIP.has(f.type) && (pass === 1 ? f.type !== 'multipleRecordLinks' : f.type === 'multipleRecordLinks'));
  const q = await T.selectRecordsAsync({fields: fields.map(f => f.id)});
  const recs = [...q.records].sort((x, y) => x.id < y.id ? -1 : 1);
  const h = {}; fields.forEach((f, k) => { h[k] = [f.id, f.name]; });
  const sleep = ms => { const e = Date.now() + ms; while (Date.now() < e) {} };   // setTimeout is not available in automation scripts
  const post = async (url, obj) => {
    const body = JSON.stringify({p: JSON.stringify(obj)});
    for (let n = 0; n < 8; n++) {
      const r = await fetch(url, {method: 'POST', headers: {'Content-Type': 'application/json'}, body});
      if (r.status !== 429) return r;
      sleep(4000);
    }
    throw new Error('still rate limited after 8 tries');
  };
  let i = a.start || 0, sent = 0;
  while (i < recs.length && Date.now() - t0 < 120000 && sent < 40) {
    const batch = []; let size = 0;
    while (i < recs.length && batch.length < 40 && size < 55000) {
      const r = recs[i++]; const f = {};
      fields.forEach((fl, k) => {
        let v = r.getCellValue(fl.id);
        if (v === null || v === undefined || v === '' || v === false || (Array.isArray(v) && !v.length)) return;
        if (fl.type === 'singleSelect') v = v.name;
        else if (fl.type === 'multipleSelects') v = v.map(x => x.name);
        else if (fl.type === 'multipleAttachments') v = v.map(x => ({url: x.url, filename: x.filename}));
        else if (fl.type === 'multipleRecordLinks') v = v.map(x => x.id);
        f[k] = v;
      });
      if (pass === 2 && !Object.keys(f).length) continue;
      const row = {o: r.id, f}; size += JSON.stringify(row).length; batch.push(row);
    }
    if (batch.length) {
      const resp = await post(RECV, {table: T.name, pass, h, recs: batch});
      if (!resp.ok) throw new Error('receiver said ' + resp.status + ' ' + (await resp.text()).slice(0, 200) + ' at ' + T.name + ' ' + i);
      sent++;
      sleep(1500);
    }
  }
  let next = null;
  if (i < recs.length) next = {...a, ti, start: i, pass};
  else if (ti + 1 < a.tables.length) next = {...a, ti: ti + 1, start: 0, pass};
  if (next && a.chain !== false) { sleep(1500); const r2 = await post(SELF, next); if (!r2.ok) throw new Error('could not continue: ' + r2.status); }
  output.set('result', T.name + ' pass ' + pass + ' rows ' + (a.start || 0) + '-' + i + ' of ' + recs.length + (next ? ' -> continuing' : ' -> finished'));
}
await main();
