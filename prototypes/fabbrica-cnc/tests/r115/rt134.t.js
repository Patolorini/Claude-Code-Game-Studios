// PROTOTYPE - NOT FOR PRODUCTION
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 720 } }); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto(process.argv[2] || 'http://127.0.0.1:8765/index.html'); await p.waitForTimeout(800); await p.keyboard.press('Enter'); await p.waitForTimeout(300); await p.keyboard.press('Enter'); await p.waitForTimeout(1200);
  await p.evaluate(() => { startSandbox(); }); await p.waitForTimeout(1000);
  const r = await p.evaluate(() => { const diff = (a, b, path, out) => { if (a === b) return; if (typeof a !== 'object' || typeof b !== 'object' || !a || !b) { out.push(path + ': ' + JSON.stringify(a)?.slice(0, 60) + ' -> ' + JSON.stringify(b)?.slice(0, 60)); return; } const ks = new Set([...Object.keys(a), ...Object.keys(b)]); for (const k of ks) diff(a[k], b[k], path + '.' + k, out); };
    const s1 = JSON.parse(serialize()); const raw = JSON.stringify(s1); localStorage.setItem(SAVE_KEY, raw); (typeof loadRaw === 'function' ? loadRaw(raw) : load()); const s2 = JSON.parse(serialize()); const out = []; diff(s1, s2, '', out); return out.slice(0, 20); });
  console.log(r.length ? r.join('\n') : 'no differences'); console.log('ERR', errs); await b.close();
})();
