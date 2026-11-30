// PROTOTYPE - NOT FOR PRODUCTION
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage();
  await p.goto('file:///home/user/Claude-Code-Game-Studios/prototypes/fabbrica-cnc/index.html'); await p.waitForTimeout(800);
  console.log(await p.evaluate(() => { const L = townLayout(), C = countryLayout(), out = [];
    for (const [x, y] of [[18, 31], [8, 31], [-1, 16]]) { for (const s of L.streets) { const e = [s.pts[0], s.pts[s.pts.length - 1]]; for (const q of s.pts) if (Math.hypot(q[0] - x, q[1] - y) < 2.5) { out.push('street ' + L.streets.indexOf(s) + ' ends ' + JSON.stringify(e.map(z => z.map(v => +v.toFixed(2))))); break; } }
      for (const rd of C.roads) if (Math.hypot(rd.from[0] - x, rd.from[1] - y) < 3) out.push('country from ' + rd.from.map(v => +v.toFixed(2)) + ' dir ' + rd.dir.map(v => +v.toFixed(2)));
      for (const a of L.access) if (a.some(q => Math.hypot(q[0] - x, q[1] - y) < 2.5)) out.push('access ' + JSON.stringify([a[0], a[a.length - 1]].map(z => z.map(v => +v.toFixed(2))))); out.push('--'); }
    return out.join('\n'); }));
  await b.close();
})();
