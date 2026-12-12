// PROTOTYPE - NOT FOR PRODUCTION
// Iteration 154: text that comes out of its box. Wraps the drawing of text and of boxes (rrect), and for each screen lists the texts that reach past the smallest box that holds their anchor, with the line of the code that draws them. node overflow154.t.js [phone|desk] [outFile]
const { chromium } = require('playwright'); const fs = require('fs');
const mode = process.argv[2] || 'phone', [w, h, mob] = mode === 'phone' ? [800, 360, true] : [1280, 720, false];
(async () => {
  const b = await chromium.launch(); const ctx0 = await b.newContext({ viewport: { width: w, height: h }, isMobile: mob, hasTouch: mob, deviceScaleFactor: 1 }); const p = await ctx0.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.addInitScript(() => { try { localStorage.setItem('workline_video_seen', '1'); } catch (e) {} });
  await p.goto('http://127.0.0.1:8765/index.html'); await p.waitForTimeout(900); await p.keyboard.press('Enter'); await p.waitForTimeout(300); await p.keyboard.press('Enter'); await p.waitForTimeout(900);
  await p.evaluate(() => { startSandbox(); game.state.banner = null; game.state.guideHidden = true; }); await p.waitForTimeout(900);
  await p.evaluate(() => goToSite(game.state.buildings[game.state.buildings.length - 1])); await p.waitForTimeout(1200);
  await p.evaluate(() => { // the recorder
    window.__rects = []; window.__over = new Map(); window.__scr = ''; window.__inScroll = 0; const osc = window.scrollText; window.scrollText = function () { __inScroll++; try { return osc.apply(this, arguments); } finally { __inScroll--; } };
    const orr = window.rrect; window.rrect = function (x, y, w, h) { __rects.push([x, y, w, h]); if (__rects.length > 400) __rects.splice(0, 200); return orr.apply(this, arguments); };
    const ft = CanvasRenderingContext2D.prototype.fillText; CanvasRenderingContext2D.prototype.fillText = function (s, x, y) {
      try { if (window.__inScroll) return ft.apply(this, arguments); const wd = this.measureText(s).width, a = this.textAlign, x0 = a === 'center' ? x - wd / 2 : a === 'right' ? x - wd : x, x1 = x0 + wd;
        let best = null; for (let i = __rects.length - 1; i >= Math.max(0, __rects.length - 120); i--) { const [rx, ry, rw, rh] = __rects[i]; if (rw > 900 || rh > 150 || rw < 14) continue; if (x >= rx && x <= rx + rw && y >= ry && y <= ry + rh) { if (!best || rw * rh < best[2] * best[3]) best = __rects[i]; } }
        if (best && (x0 < best[0] - 1.5 || x1 > best[0] + best[2] + 1.5)) { const st = (new Error().stack.split('\n').slice(2, 5).map(l => (l.match(/<anonymous>:(\d+):/) || l.match(/:(\d+):\d+\)?$/) || [])[1]).filter(Boolean)).join('>'); const k = window.__scr + '|' + s + '|' + st; if (!__over.has(k)) __over.set(k, { scr: window.__scr, s, over: Math.round(Math.max(best[0] - x0, x1 - best[0] - best[2])), box: Math.round(best[2]), lines: st }); }
      } catch (e) {}
      return ft.apply(this, arguments);
    };
  });
  const named = n => p.evaluate(n => !!ui.named[n], n); const tap = async n => { const q = await p.evaluate(n => ui.named[n], n); if (!q) return false; await p.evaluate(([x, y]) => { hitButtons(x, y); }, [q.x + q.w / 2, q.y + q.h / 2]); await p.waitForTimeout(250); return true; };
  const look = async name => { await p.evaluate(n => { window.__scr = n; __rects.length = 0; }, name); await p.waitForTimeout(450); };
  const open = async id => { await p.evaluate(id => { state.panel = null; state.mg = null; if (id) openPanel(id); }, id); await p.waitForTimeout(250); };
  await open(null); await look('play');
  for (let t = 0; t < 3; t++) { await open('shop'); await p.evaluate(t => { state.shopTab = t; }, t); await look('shop' + t); }
  await open('office'); await look('office-buy'); await tap('otab_jobs'); await look('office-jobs'); await open('ledger'); await look('ledger');
  await open('store'); await look('store'); await open('recipes'); await look('recipes-book'); await tap('recView'); await look('recipes-lines');
  await open('schema'); await look('schema');
  await open('crew'); await look('crew'); for (let i = 0; i < 5; i++) if (await tap('crewTab' + i)) await look('crew-tab' + i);
  await open('skills'); await look('skills'); for (const n of ['ch_gen', 'ch_T', 'ch_L', 'ch_F', 'ch_D', 'ch_X', 'ch_map']) if (await tap(n)) await look('skills-' + n);
  await open('tools'); await look('tools'); await open('calendar'); await look('calendar'); await open('power'); await look('power');
  await p.evaluate(() => { state.panel = null; const m = F.machines[0]; if (m) { state.sel = m; state.panel = 'machine'; } }); await look('machine');
  await p.evaluate(() => { state.panel = null; openNetPick(); }); await look('netpick');
  await p.evaluate(() => { state.panel = null; toggleTown(); }); await p.waitForTimeout(1800); await look('city'); await p.evaluate(() => { toggleTown(); }); await p.waitForTimeout(1500);
  await p.evaluate(() => { state.panel = null; scene = 'pause'; }); await look('pause'); await p.evaluate(() => { scene = 'play'; });
  const res = await p.evaluate(() => [...__over.values()]);
  const by = {}; for (const r of res) { const k = r.s + '|' + r.lines; (by[k] = by[k] || { s: r.s, lines: r.lines, over: r.over, box: r.box, scr: [] }).scr.push(r.scr); }
  const list = Object.values(by).sort((a, b) => b.over - a.over); fs.writeFileSync(process.argv[3] || `${__dirname}/overflow_${mode}.json`, JSON.stringify(list, null, 1));
  console.log(mode, 'overflowing texts:', list.length, 'ERR', [...new Set(errs)].slice(0, 3)); for (const r of list.slice(0, 60)) console.log(` ${r.over}px over a ${r.box}px box: "${r.s}"  line ${r.lines}  [${[...new Set(r.scr)].slice(0, 4).join(', ')}]`);
  await b.close();
})();
