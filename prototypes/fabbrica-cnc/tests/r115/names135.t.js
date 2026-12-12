// PROTOTYPE - NOT FOR PRODUCTION
// Iteration 135 check: the machine names by generation, in the shop, the skill web, the schema, the crew panel, the machine panel and the messages
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 720 } }); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto(process.argv[2] || 'http://127.0.0.1:8765/index.html'); await p.waitForTimeout(800); await p.keyboard.press('Enter'); await p.waitForTimeout(300); await p.keyboard.press('Enter'); await p.waitForTimeout(1200);
  await p.evaluate(() => { startSandbox(); game.state.banner = null; game.state.guideHidden = true; }); await p.waitForTimeout(1200);
  await p.evaluate(() => goToSite(game.state.buildings[game.state.buildings.length - 1])); await p.waitForTimeout(2500);
  const out = {};
  out.table = await p.evaluate(() => Object.keys(MACH).map(t => t + ': ' + [1, 2, 3, 4, 5].map(k => mName(t, k) + ' / ' + mShort(t, k)).join(' | ')));
  out.sentences = await p.evaluate(() => { const r = []; for (const t of ['T', 'L', 'F', 'D', 'X']) for (const k of [1, 5]) r.push(mSay(t, k, '{La} {name} è troppo vecchi{a}: tocca{l} e sostituisci{l}. {name} vendut{a}, {sul} {name}, con {un} nuov{a}')); return r; });
  out.tSay = await p.evaluate(() => ['T', 'L', 'X'].map(t => tSay(t, '{La} {name} lavora; pezzi {dal} {name}; qualità {del} {name}')));
  // shop: each generation of each machine
  for (const k of [1, 3, 5]) { await p.evaluate(k => { state.shopMk = {}; for (const t of ORDER) state.shopMk[t] = Math.min(k, mkAvail(t)); openPanel('shop'); state.shopTab = 0; }, k); await p.waitForTimeout(500); await p.screenshot({ path: `${__dirname}/n135_shop${k}.png` }); }
  // machines placed: one of every kind, generations 1-5, then the panels
  await p.evaluate(() => { state.panel = null; const all = []; ORDER.forEach(t => [1, 2, 3, 4, 5].forEach(k => all.push([t, k]))); window.__placed = []; let c = 1, r = 1; for (const [t, k] of all) { const m = makeMachine(t, c, r, 0, state.nextId++, 2, [90, null, 90], null); m.mk = k; m.quality = 0.9; F.machines.push(m); window.__placed.push(m.id); c += 3; if (c > 12) { c = 1; r += 3; } } });
  const msgs = await p.evaluate(() => F.machines.filter(m => window.__placed.includes(m.id)).length);
  out.placed = msgs;
  await p.evaluate(() => openPanel('crew')); await p.waitForTimeout(500); await p.screenshot({ path: `${__dirname}/n135_crew.png` });
  await p.evaluate(() => { openPanel('skills'); state.webView = 'map'; }); await p.waitForTimeout(500); await p.screenshot({ path: `${__dirname}/n135_skillmap.png` });
  for (const t of ['T', 'X']) { await p.evaluate(t => { openPanel('skills'); state.webView = t; }, t); await p.waitForTimeout(500); await p.screenshot({ path: `${__dirname}/n135_skill_${t}.png` }); }
  await p.evaluate(() => { state.panel = null; openPanel('schema'); }); await p.waitForTimeout(500); await p.screenshot({ path: `${__dirname}/n135_schema.png` });
  await p.evaluate(() => { state.panel = null; const m = F.machines.find(x => x.type === 'L' && x.mk === 2); state.sel = m; openPanel('machine'); }); await p.waitForTimeout(500); await p.screenshot({ path: `${__dirname}/n135_machine.png` });
  await p.evaluate(() => { const m = F.machines.find(x => x.type === 'D' && x.mk === 1); m.broken = 'repair'; incident(m, 'si è guastat{a}: va riparat{a}'); const o = F.machines.find(x => x.type === 'L' && x.mk === 3); o.broken = 'old'; showBanner('x', 'y'); }); await p.waitForTimeout(300);
  out.banner = await p.evaluate(() => JSON.stringify(state.banner));
  for (let i = 0; i < 30; i++) await p.evaluate(() => game.step(2, true));
  console.log(JSON.stringify(out, null, 1)); console.log('ERR', [...new Set(errs)].slice(0, 5)); await b.close();
})();
