// PROTOTYPE - NOT FOR PRODUCTION
// Iteration 125 check: the SpriteCook pieces and bars in play: every recipe in every metal draws its picture, the recipe book shows them, the bar benches hold their own bars, a running factory shows pieces on its machines and in hands
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 720 } }); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://127.0.0.1:8765/index.html'); await p.waitForTimeout(800); await p.keyboard.press('Enter'); await p.waitForTimeout(300); await p.keyboard.press('Enter'); await p.waitForTimeout(1500);
  await p.evaluate(() => { startSandbox(); game.state.banner = null; game.state.guideHidden = true; }); await p.waitForTimeout(1500);
  await p.waitForFunction(() => RECIPES.every(r => hdImg('part_' + r.seq + '.png')) && MATS.every(m => hdImg('bar_' + m.id + '.png')), null, { timeout: 30000 });
  const r = await p.evaluate(() => { let ok = 0, miss = []; for (const rc of RECIPES) for (const m of MATS) { const im = pieceArt(rc.seq, m.id); if (im && im.naturalWidth > 0) ok++; else miss.push(rc.seq + '/' + m.id); } for (const m of MATS) { if (pieceArt('', m.id)) ok++; else miss.push('bar/' + m.id); }
    for (const ops of ['TFLDX', 'TFLX', 'TDD']) if (!pieceArt(ops, 'acc')) miss.push('partial ' + ops); return { pictures: ok, missing: miss }; });
  console.log('pictures', JSON.stringify(r));
  // a sheet of every piece in every metal, as drawn by the game
  const url = await p.evaluate(() => { const cw = 70, cv = document.createElement('canvas'); cv.width = cw * 16; cv.height = cw * 5 + 10; const c = cv.getContext('2d'); c.fillStyle = '#d9d4c7'; c.fillRect(0, 0, cv.width, cv.height); const keep = ctx; ctx = c;
    MATS.forEach((m, j) => { const bar = pieceArt('', m.id); const k = 56 / Math.max(bar.naturalWidth, bar.naturalHeight); c.drawImage(bar, 35 - bar.naturalWidth * k / 2, j * cw + 35 - bar.naturalHeight * k / 2, bar.naturalWidth * k, bar.naturalHeight * k);
      RECIPES.forEach((rc, i) => { const im = pieceArt(rc.seq, m.id), kk = 50 / Math.max(im.naturalWidth, im.naturalHeight); c.drawImage(im, (i + 1) * cw + 35 - im.naturalWidth * kk / 2, j * cw + 35 - im.naturalHeight * kk / 2, im.naturalWidth * kk, im.naturalHeight * kk); }); });
    ctx = keep; return cv.toDataURL('image/png'); });
  require('fs').writeFileSync(__dirname + '/parts_all_metals.png', Buffer.from(url.split(',')[1], 'base64'));
  // the recipe book
  await p.evaluate(() => { for (const rc of RECIPES) { const k = recipeKey(rc); if (!game.state.found.includes(k)) game.state.found.push(k); } game.state.panel = 'recipes'; game.state.recView = 'book'; game.state.recPage = 'acc'; }); await p.waitForTimeout(600); await p.screenshot({ path: __dirname + '/parts_book.png' });
  await p.evaluate(() => { game.state.recPage = 'ott'; }); await p.waitForTimeout(400); await p.screenshot({ path: __dirname + '/parts_book_ott.png' });
  // a factory: bar benches of three metals and machines holding pieces, close up
  await p.evaluate(() => { game.state.panel = null; goToSite(game.state.buildings[game.state.buildings.length - 1]); }); await p.waitForTimeout(1500);
  const at = await p.evaluate(() => { const free = []; for (let r = 0; r < 60; r++) for (let c = 0; c < 60; c++) if (inShed(c, r) && !cellAt(c, r) && !isEntry(c, r)) free.push([c, r]);
    const benches = []; const mats = ['acc', 'ott', 'tit', 'all', 'inx']; let k = 0;
    for (const [c, r] of free) { if (k >= 5) break; if ([[0,0],[1,0],[0,1],[1,1],[-1,0],[0,-1]].some(([dc, dr]) => cellAt(c + dc, r + dr))) continue; setCell(c, r, { kind: 'src', dir: 0, t: 9, mat: mats[k], stock: Array.from({ length: 4 + k * 2 }, () => ({ ops: '', mat: mats[k] })) }); benches.push([c, r, mats[k]]); k++; }
    const kinds = Object.keys(MK_FP), placed = []; let n = 0, pieces = [['TFLD', 'ott'], ['TLX', 'acc'], ['TFDX', 'tit'], ['TFD', 'inx'], ['TLFDX', 'all']];
    for (let r = 0; r < 60 && n < 5; r++) for (let c = 0; c < 60 && n < 5; c++) { const type = kinds[n % kinds.length], mk = 3; if (fitsAt(c, r, mk, 0, null, type)) { const m = makeMachine(type, c, r, 0, undefined, 2); m.mk = mk; m.phase = 2; m.input = defaultInput(m, F); m.out = { ops: pieces[n][0], mat: pieces[n][1] }; m.inbox = { ops: pieces[n][0].slice(0, -1), mat: pieces[n][1] }; F.machines.push(m); placeMachineCells(m); placed.push(type + ':' + pieces[n].join('/')); n++; } }
    const q = iso(benches[0][0] + 1, benches[0][1] + 1); cam.x = q[0]; cam.y = q[1]; setZoom(2.4); return { benches, placed }; });
  await p.waitForTimeout(900); await p.screenshot({ path: __dirname + '/parts_factory.png' });
  await p.evaluate(() => { const m = F.machines[0]; const q = iso(m.c + 1, m.r + 1); cam.x = q[0]; cam.y = q[1]; setZoom(2.6); }); await p.waitForTimeout(700); await p.screenshot({ path: __dirname + '/parts_machines.png' });
  await p.evaluate(() => { for (const m of F.machines.slice()) { clearMachineCells(m); } F.machines.length = 0; const q = iso(8, 1.5); cam.x = q[0]; cam.y = q[1]; setZoom(3); }); await p.waitForTimeout(700); await p.screenshot({ path: __dirname + '/parts_benches.png' });
  console.log('factory', JSON.stringify(at), 'ERR', errs); await b.close();
})();
