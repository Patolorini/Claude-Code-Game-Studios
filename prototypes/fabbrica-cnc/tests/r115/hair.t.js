// PROTOTYPE - NOT FOR PRODUCTION
// Iteration 131 check: operators' hair recoloured by the game (no new pictures): each colour on the still, back, walk, work at the panel and cheer, for him and her
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 720 } }); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://127.0.0.1:8765/index.html'); await p.waitForTimeout(800); await p.keyboard.press('Enter'); await p.waitForTimeout(300); await p.keyboard.press('Enter'); await p.waitForTimeout(1500);
  const names = ['op0', 'back_op0', 'walk_op0', 'work_op0', 'workb_op0', 'cheer_op0', 'op1', 'back_op1', 'walk_op1', 'work_op1', 'workb_op1', 'cheer_op1'];
  await p.waitForFunction(n => n.every(x => hdImg(x + '.png')), names, { timeout: 30000 });
  const r = await p.evaluate(names => { const cw = 64, rh = 80, cv = document.createElement('canvas'); cv.width = cw * names.length; cv.height = rh * HAIR.length; const c = cv.getContext('2d'); c.fillStyle = '#e8e4da'; c.fillRect(0, 0, cv.width, cv.height); c.imageSmoothingEnabled = false; let changed = 0;
    for (let v = 0; v < HAIR.length; v++) names.forEach((n, i) => { const src = hdImg(n + '.png'), im = hairPic(src, n + '.png', v); if (im !== src) changed++; const B = PERSON_BOX[n + '.png'], strip = B && B.f, fw = strip ? B.fw : im.naturalWidth, k = strip ? Math.min(B.f.length - 1, n.startsWith('cheer') ? 6 : 2) : 0, h = 70, sc = h / im.naturalHeight; c.drawImage(im, k * fw, 0, fw, im.naturalHeight, i * cw + cw / 2 - fw * sc / 2, v * rh + 4, fw * sc, h); });
    return { changed, url: cv.toDataURL() }; }, names);
  require('fs').writeFileSync(__dirname + '/hair_sheet.png', Buffer.from(r.url.split(',')[1], 'base64'));
  console.log('recoloured pictures', r.changed, 'ERR', errs); await b.close();
})();
