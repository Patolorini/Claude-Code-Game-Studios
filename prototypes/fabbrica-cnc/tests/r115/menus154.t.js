// PROTOTYPE - NOT FOR PRODUCTION
// Iteration 154: a picture of every screen and menu on a phone (800x360, or the size given) to review the texts and icons. node menus154.t.js [phone|desk] [outDir]
const { chromium } = require('playwright'); const fs = require('fs');
const mode = process.argv[2] || 'phone', OUT = process.argv[3] || `${__dirname}/menus_${mode}`; fs.mkdirSync(OUT, { recursive: true });
const [w, h, mob, dsf] = mode === 'phone' ? [800, 360, true, 2] : [1280, 720, false, 1];
(async () => {
  const b = await chromium.launch(); const ctx0 = await b.newContext({ viewport: { width: w, height: h }, isMobile: mob, hasTouch: mob, deviceScaleFactor: dsf }); const p = await ctx0.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message + ' @' + (e.stack || '').split('\n').slice(1,3).join('>')));
  await p.addInitScript(() => { try { localStorage.setItem('workline_video_seen', '1'); } catch (e) {} });
  await p.goto('http://127.0.0.1:8765/index.html'); await p.waitForTimeout(900); await p.keyboard.press('Enter'); await p.waitForTimeout(300); await p.keyboard.press('Enter'); await p.waitForTimeout(900);
  await p.evaluate(() => { startSandbox(); game.state.banner = null; game.state.guideHidden = true; }); await p.waitForTimeout(900);
  await p.evaluate(() => goToSite(game.state.buildings[game.state.buildings.length - 1])); await p.waitForTimeout(1200);
  const tap = async n => { const q = await p.evaluate(n => ui.named[n], n); if (!q) return false; await p.evaluate(([x, y]) => { hitButtons(x, y); }, [q.x + q.w / 2, q.y + q.h / 2]); await p.waitForTimeout(250); return true; };
  const open = async id => { await p.evaluate(id => { state.panel = null; state.mg = null; state.toasts = []; if (id) openPanel(id); }, id); await p.waitForTimeout(300); };
  const shot = async n => { await p.evaluate(() => { state.toasts = []; }); await p.waitForTimeout(150); await p.screenshot({ path: `${OUT}/${n}.png` }); };
  await open(null); await shot('01-play');
  for (let t = 0; t < 3; t++) { await open('shop'); await p.evaluate(t => { state.shopTab = t; }, t); await shot('02-shop' + t); }
  await open('office'); await shot('03-office-buy'); await tap('otab_jobs'); await shot('04-office-jobs'); await open('ledger'); await shot('05-ledger');
  await open('store'); await shot('06-store'); await open('recipes'); await shot('07-recipes-book'); await tap('recView'); await shot('08-recipes-lines');
  await open('schema'); await shot('09-schema');
  await open('crew'); await shot('10-crew'); for (let i = 1; i < 5; i++) if (await tap('crewTab' + i)) await shot('10-crew-tab' + i);
  await open('skills'); await shot('11-skills'); for (const n of ['ch_gen', 'ch_T', 'ch_X']) if (await tap(n)) await shot('11-skills-' + n);
  await open('tools'); await shot('12-tools'); await open('calendar'); await shot('13-calendar'); await open('power'); await shot('14-power');
  await p.evaluate(() => { state.panel = null; const m = F.machines[0]; if (m) { state.sel = m; state.panel = 'machine'; } }); await p.waitForTimeout(300); await shot('15-machine');
  await p.evaluate(() => { state.panel = null; openNetPick(); }); await p.waitForTimeout(300); await shot('16-netpick');
  await p.evaluate(() => { state.panel = null; toggleTown(); }); await p.waitForTimeout(2200); await shot('17-city'); await p.evaluate(() => { toggleTown(); }); await p.waitForTimeout(1500);
  await p.evaluate(() => { state.panel = null; scene = 'pause'; }); await p.waitForTimeout(300); await shot('18-pause'); await p.evaluate(() => { scene = 'play'; });
  await p.evaluate(() => { state.panel = null; if (F.machines[0]) startBuild(F.machines[0], true); }); await p.waitForTimeout(400); await shot('19-minigame'); 
  console.log(mode, 'done', fs.readdirSync(OUT).length, 'ERR', [...new Set(errs)].slice(0, 3)); await b.close();
})();
