// PROTOTYPE - NOT FOR PRODUCTION
// Iteration 132 check: every worker's hair recoloured by the game (no new pictures): each colour on the still, back, walk, work at the panel and cheer, for him and her
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 720 } }); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('http://127.0.0.1:8765/index.html'); await p.waitForTimeout(800); await p.keyboard.press('Enter'); await p.waitForTimeout(300); await p.keyboard.press('Enter'); await p.waitForTimeout(1500);
  const names = (process.argv[2] || 'mag0,back_mag0,walk_mag0,lift_mag0,carry_mag0,mag1,back_mag1,walkb_mag1,lift_mag1,tech1,back_tech1,walk_tech1,it0,back_it0,walk_it0,it1,back_it1,walkb_it1,clerk0,back_clerk0,walk_clerk0,clerk1,back_clerk1,walk_clerk1,desk_sit0,desk_sit1').split(',');
  await p.waitForFunction(n => n.every(x => hdImg(x.split('#')[0] + '.png')), names, { timeout: 30000 });
  const r = await p.evaluate(names => { const cw = 64, rh = 92, cv = document.createElement('canvas'); cv.width = cw * names.length; cv.height = rh * HAIR.length; const c = cv.getContext('2d'); c.fillStyle = '#e8e4da'; c.fillRect(0, 0, cv.width, cv.height); c.imageSmoothingEnabled = false; let changed = 0;
    for (let v = 0; v < HAIR.length; v++) names.forEach((nk, i) => { const [n, kk] = nk.split('#'); const src = hdImg(n + '.png'), im = hairPic(src, n + '.png', v); if (im !== src) changed++; const B = PERSON_BOX[n + '.png'], strip = B && B.f, fw = strip ? B.fw : im.naturalWidth, k = strip ? Math.min(B.f.length - 1, kk ? +kk : /cheer|lift|carry/.test(n) ? 3 : 2) : 0, h = n.startsWith('desk') ? 84 : 84, sc = h / im.naturalHeight; c.drawImage(im, k * fw, 0, fw, im.naturalHeight, i * cw + cw / 2 - fw * sc / 2, v * rh + 4, fw * sc, h); });
    return { changed, url: cv.toDataURL() }; }, names);
  require('fs').writeFileSync(__dirname + '/hair_sheet132.png', Buffer.from(r.url.split(',')[1], 'base64'));
  console.log('recoloured pictures', r.changed, 'ERR', errs); await b.close();
})();
