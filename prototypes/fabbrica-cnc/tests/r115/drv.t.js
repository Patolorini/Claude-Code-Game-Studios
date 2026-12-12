// PROTOTYPE - NOT FOR PRODUCTION
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('file:///home/user/Claude-Code-Game-Studios/prototypes/fabbrica-cnc/index.html'); await p.waitForTimeout(800);
  console.log(await p.evaluate(() => { const t0 = performance.now(); TOWN_L = null; COUNTRY = null; const L = townLayout(); const t1 = performance.now(); return 'drives ' + L.drives.length + ' ms ' + (t1 - t0).toFixed(0) + ' kinds ' + JSON.stringify(L.drives.reduce((m, d) => (m[d.of.kind || 'house'] = (m[d.of.kind || 'house'] || 0) + 1, m), {})); }));
  console.log('ERR', errs); await b.close();
})();
