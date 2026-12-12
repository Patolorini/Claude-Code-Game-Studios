// PROTOTYPE - NOT FOR PRODUCTION
// a whole-map check for visual clashes: buildings on buildings, trees in buildings, things on streets, water or the railway
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const errs = [];
  const p = await b.newPage({ viewport: { width: 1280, height: 720 } }); p.on('pageerror', e => errs.push(e.message));
  await p.goto('file:///home/user/Claude-Code-Game-Studios/prototypes/fabbrica-cnc/index.html'); await p.waitForTimeout(800);
  await p.evaluate(() => startSandbox()); await p.waitForTimeout(1500);
  const res = await p.evaluate(() => {
    const out = [];
    const ov = (a, b, m = 0) => a.c < b.c + b.w + m && a.c + a.w + m > b.c && a.r < b.r + b.h + m && a.r + a.h + m > b.r;
    const inR = (x, y, o, m = 0) => x > o.c - m && x < o.c + o.w + m && y > o.r - m && y < o.r + o.h + m;
    for (const seed of [0, 1, 7, 42, 1234, 99991]) {
      setWorld(seed); const L = townLayout(), C = countryLayout(), B = townBridges();
      const bld = [];
      L.houses.forEach(h => bld.push(['house', h])); L.sheds.forEach(h => bld.push([h.kind, h])); L.big.forEach(h => bld.push([h.kind, h]));
      GROWTH.forEach(g => bld.push(['g:' + g.kind, g])); TIERS.forEach((T, i) => bld.push(['site' + i, T.site]));
      C.farms.forEach(f => bld.push(['farm', { c: f.c - 1, r: f.r, w: 5.6, h: 4.2 }])); C.hamlets.forEach(h => bld.push(['hamlet', { c: h.c, r: h.r, w: 2, h: 2 }]));
      const issues = {};
      const add = (k, v) => { (issues[k] = issues[k] || []).push(v); };
      for (let i = 0; i < bld.length; i++) for (let j = i + 1; j < bld.length; j++) if (ov(bld[i][1], bld[j][1], -0.05)) add('bld-bld', bld[i][0] + '@' + bld[i][1].c + ',' + bld[i][1].r + ' x ' + bld[j][0] + '@' + bld[j][1].c + ',' + bld[j][1].r);
      const trees = L.trees.map(t => ['tree', t]).concat(C.woods.map(t => ['wood', t]));
      for (const [k, [x, y]] of trees) { const hit = bld.find(([n, o]) => inR(x, y, o, 0.3)); if (hit) add('tree-in-bld', k + '@' + x.toFixed(1) + ',' + y.toFixed(1) + ' in ' + hit[0]); }
      for (const [k, [x, y]] of trees) { if (L.streets.some(s => s.pts.some(q => Math.hypot(q[0] - x, q[1] - y) < s.w * 0.75))) add('tree-on-street', k + '@' + x.toFixed(1) + ',' + y.toFixed(1)); if (L.river.some(q => Math.hypot(q[0] - x, q[1] - y) < 1.2)) add('tree-in-river', k + '@' + x.toFixed(1) + ',' + y.toFixed(1)); }
      const rail = { c: RAIL_W - 0.6, r: RAIL_R - 0.5, w: RAIL_E() + 2.1 - RAIL_W, h: 1 };
      for (const [n, o] of bld) if (ov(o, rail, -0.05) && n !== 'g:station') add('bld-on-rail', n + '@' + o.c + ',' + o.r);
      for (const [k, [x, y]] of trees) if (inR(x, y, rail, 0.2)) add('tree-on-rail', k + '@' + x.toFixed(1) + ',' + y.toFixed(1));
      for (const [n, o] of bld) if (Math.hypot(o.c + o.w / 2 - PIAZZA.c, o.r + o.h / 2 - PIAZZA.r) < 1.6) add('bld-on-fountain', n);
      for (const br of B) for (const [n, o] of bld) if (inR(br.c, br.r, o, 1.2)) add('bridge-x-bld', n);
      out.push({ seed, issues: Object.fromEntries(Object.entries(issues).map(([k, v]) => [k, v.length + ': ' + v.slice(0, 4).join(' | ')])) });
    }
    // round each site
    setWorld(0); const sites = [];
    for (const bd of state.buildings) { const keep = F; F = bd; const S = surroundings(); const built = S.lots.filter(o => o.k !== 'trees');
      const issues = {}; const add = (k, v) => { (issues[k] = issues[k] || []).push(v); };
      for (const [x, y] of S.trees) { const h = built.find(o => inR(x, y, o, 0.5)); if (h) add('tree-in-lot', h.k); }
      const bb = bboxOf(shellKeys(F)); for (const o of S.lots) if (ov(o, { c: bb.c0 - 1, r: bb.r0 - 1, w: bb.c1 - bb.c0 + 2, h: bb.r1 - bb.r0 + 2 }, 0)) add('lot-on-plot', o.k);
      for (let i = 0; i < S.lots.length; i++) for (let j = i + 1; j < S.lots.length; j++) if (ov(S.lots[i], S.lots[j], -0.05)) add('lot-lot', S.lots[i].k + 'x' + S.lots[j].k);
      const kinds = new Map(S.cells.map(([c, r, , k]) => [c + ',' + r, k]));
      for (const o of S.lots) for (let i = 0; i < o.w; i++) for (let j = 0; j < o.h; j++) { const k = kinds.get((o.c + i) + ',' + (o.r + j)); if (k && k !== 'land') add('lot-on-' + k, o.k); }
      sites.push({ site: bd.name, stage: bd.stage, issues: Object.fromEntries(Object.entries(issues).map(([k, v]) => [k, v.length])) }); F = keep; }
    return { out, sites };
  });
  for (const r of res.out) console.log(JSON.stringify(r)); for (const s of res.sites) console.log(JSON.stringify(s));
  console.log('ERR', errs); await b.close();
})();
