// PROTOTYPE - NOT FOR PRODUCTION
const { chromium } = require('playwright'); const fs = require('fs');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://127.0.0.1:8765/index.html'); await p.waitForTimeout(3000);
  const r = await p.evaluate(() => [PX_FILES.length, Object.keys(HD_IMG).length, Object.values(HD_IMG).filter(i => !i.complete).length, Object.entries(HD_IMG).filter(([k, i]) => i.bad).map(([k]) => k)]);
  const disk = fs.readdirSync('/home/user/Claude-Code-Game-Studios/prototypes/fabbrica-cnc/assets/px').filter(f => /\.(png|jpg)$/.test(f));
  const list = await p.evaluate(() => PX_FILES); const missing = disk.filter(f => !list.includes(f)), extra = list.filter(f => !disk.includes(f));
  console.log('listed', r[0], 'asked', r[1], 'pending', r[2], 'bad', r[3], 'not listed', missing, 'listed but gone', extra, 'ERR', errs); await b.close();
})();
