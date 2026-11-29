// PROTOTYPE - NOT FOR PRODUCTION
// Iteration 129 check: every sequence of up to three machines (and five-machine ones) has a picture: its recipe, or the reject of its last machine, in every metal; and an operator holding a reject up shows it
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 720 } }); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://127.0.0.1:8765/index.html'); await p.waitForTimeout(800); await p.keyboard.press('Enter'); await p.waitForTimeout(300); await p.keyboard.press('Enter'); await p.waitForTimeout(1500);
  await p.waitForFunction(() => PX_FILES.filter(n => /^(part|scrap|bar)_/.test(n)).every(n => hdImg(n)), null, { timeout: 30000 });
  const r = await p.evaluate(() => { const ops = 'TLFDX', seqs = new Set(); const add = (s, d) => { if (s) seqs.add(s); if (d < 3) for (const o of ops) add(s + o, d + 1); }; add('', 0); for (const rc of RECIPES) seqs.add(rc.seq + 'X'), seqs.add(rc.seq);
    let ok = 0, miss = [], kinds = {}; for (const s of seqs) for (const m of MATS) { const im = pieceArt(s, m.id); if (im && (im.naturalWidth || im.width)) { ok++; const k = RECIPES.some(x => x.seq === s) ? 'recipe' : 'reject'; kinds[k] = (kinds[k] || 0) + 1; } else miss.push(s + '/' + m.id); }
    const cv = document.createElement('canvas'); cv.width = 5 * 90; cv.height = 5 * 70; const c = cv.getContext('2d'); c.fillStyle = '#d9d4c7'; c.fillRect(0, 0, cv.width, cv.height);
    ['L', 'F', 'D', 'X', 'LLX'].forEach((s, i) => MATS.forEach((m, j) => { const im = pieceArt(s, m.id), w = im.naturalWidth || im.width, h = im.naturalHeight || im.height, k = 56 / Math.max(w, h); c.drawImage(im, i * 90 + 45 - w * k / 2, j * 70 + 35 - h * k / 2, w * k, h * k); }));
    return { sequences: seqs.size, pictures: ok, kinds, missing: miss.slice(0, 10), url: cv.toDataURL() }; });
  require('fs').writeFileSync(__dirname + '/scrap_metals.png', Buffer.from(r.url.split(',')[1], 'base64')); delete r.url;
  console.log(JSON.stringify(r), 'ERR', errs); await b.close();
})();
