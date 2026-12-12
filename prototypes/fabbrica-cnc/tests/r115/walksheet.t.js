// PROTOTYPE - NOT FOR PRODUCTION
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
  await p.goto('http://127.0.0.1:8765/index.html'); await p.waitForTimeout(800); await p.keyboard.press('Enter'); await p.waitForTimeout(300); await p.keyboard.press('Enter'); await p.waitForTimeout(1500);
  await p.waitForFunction(() => ['walk_build0.png', 'walk_it0.png', 'build0.png', 'it0.png'].every(n => hdImg(n)), null, { timeout: 30000 });
  const url = await p.evaluate(() => { const S = 3, h = tune.hdWorkerH, cw = 60, rows = [['walk_build0.png', 'build0.png'], ['walk_it0.png', 'it0.png']], W = cw * 9 * S, H = rows.length * 2 * 70 * S + 40;
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const c = cv.getContext('2d'); c.fillStyle = '#e8e4da'; c.fillRect(0, 0, W, H); c.imageSmoothingEnabled = false; c.font = 'bold 26px sans-serif';
    let y = 0; for (const [n, st] of rows) for (const mode of ['old', 'new']) { const wk = hdImg(n), im = hdImg(st), B = PERSON_BOX[n], b = PERSON_BOX[st], fw = wk.naturalWidth / 8, gy = y + 62 * S;
      c.fillStyle = '#333'; c.fillText((mode === 'old' ? 'PRIMA  ' : 'DOPO  ') + n.replace('.png', ''), 10, y + 26); c.strokeStyle = '#c0392b'; c.lineWidth = 2; c.beginPath(); c.moveTo(0, gy); c.lineTo(W, gy); c.stroke();
      for (let k = 0; k < 9; k++) { c.save(); c.translate((k + 0.5) * cw * S, gy); c.scale(S, S);
        if (k === 8) { if (mode === 'old') { const w = im.naturalWidth * h / im.naturalHeight; c.drawImage(im, -w / 2, -h, w, h); } else { const sc = h / (b[3] - b[1]); c.drawImage(im, -b[4] * sc, -b[3] * sc, im.naturalWidth * sc, im.naturalHeight * sc); } }
        else if (mode === 'old') { const dw = fw * h / wk.naturalHeight; c.drawImage(wk, k * fw, 0, fw, wk.naturalHeight, -dw / 2, -h, dw, h); }
        else { if (!B.ref) { const hs = B.f.map(f => f[3] - f[1]).sort((a, b) => a - b); B.ref = (hs[3] + hs[4]) / 2; } const f = B.f[k], sc = h / B.ref; c.drawImage(wk, k * B.fw, 0, B.fw, wk.naturalHeight, -f[4] * sc, -f[3] * sc, B.fw * sc, wk.naturalHeight * sc); }
        c.restore(); }
      c.fillStyle = '#555'; c.font = '20px sans-serif'; c.fillText('fermo', (8.5 * cw - 12) * S, gy + 22); c.font = 'bold 26px sans-serif'; y += 70 * S; }
    return cv.toDataURL('image/png'); });
  require('fs').writeFileSync('/home/user/Claude-Code-Game-Studios/prototypes/fabbrica-cnc/evidence/iter124-walk-frames.png', Buffer.from(url.split(',')[1], 'base64')); await b.close();
})();
