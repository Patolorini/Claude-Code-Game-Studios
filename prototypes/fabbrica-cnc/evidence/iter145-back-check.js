// PROTOTYPE - NOT FOR PRODUCTION
// Iteration 145: the way back between menus. Opens a window from another one, checks the arrow ("back") and Esc return to the window you came from, and the red cross closes all
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 720 } }); const errs = []; p.on('pageerror', e => errs.push(e.message)); const out = {};
  await p.addInitScript(() => { try { localStorage.setItem('workline_video_seen', '1'); } catch (e) {} });
  await p.goto(process.argv[2] || 'http://127.0.0.1:8765/index.html'); await p.waitForTimeout(800); await p.keyboard.press('Enter'); await p.waitForTimeout(300); await p.keyboard.press('Enter'); await p.waitForTimeout(1200);
  await p.evaluate(() => { startSandbox(); game.state.banner = null; game.state.guideHidden = true; }); await p.waitForTimeout(1200);
  await p.evaluate(() => goToSite(game.state.buildings[game.state.buildings.length - 1])); await p.waitForTimeout(1500);
  const panel = () => p.evaluate(() => state.panel); const named = n => p.evaluate(n => !!ui.named[n], n);
  const tap = async n => { const q = await p.evaluate(n => ui.named[n], n); if (!q) return false; await p.mouse.click(q.x + q.w / 2, q.y + q.h / 2); await p.waitForTimeout(250); return true; };
  const open = async id => { await p.evaluate(id => openPanel(id), id); await p.waitForTimeout(250); };
  // 1. a window opened from the game has no arrow
  await open('office'); out.officeNoBack = !(await named('back'));
  // 2. Ufficio > Magazzino > back > Ufficio
  await tap('toStore'); out.toStore = await panel(); out.storeHasBack = await named('back'); await tap('back'); out.backToOffice = await panel(); out.officeAfterBack = !(await named('back'));
  // 3. Magazzino > Ufficio > Esc > Magazzino
  await p.evaluate(() => { state.panel = null; }); await p.waitForTimeout(200); await open('store'); await tap('toOffice'); out.toOffice = await panel(); await p.keyboard.press('Escape'); await p.waitForTimeout(250); out.escToStore = await panel(); await p.keyboard.press('Escape'); await p.waitForTimeout(250); out.escCloses = await panel();
  // 4. Schema > Linee e ricette > back > Schema; the cross closes everything
  await p.evaluate(() => { state.panel = null; }); await p.waitForTimeout(200); await open('schema'); out.schemaNames = await p.evaluate(() => Object.keys(ui.named).join(',')); await tap('scLines'); out.toRecipes = await panel(); out.recipesHasBack = await named('back'); await tap('back'); out.backToSchema = await panel(); await tap('scLines'); await tap('close'); out.crossCloses = await panel();
  // 5. a chain: Ufficio > Magazzino > Ufficio goes back to Ufficio then Magazzino (no loop of the same window)
  await open('office'); await tap('toStore'); await tap('toOffice'); out.chain = await panel(); await tap('back'); out.chainBack1 = await panel(); await tap('back'); out.chainBack2 = await panel(); await p.evaluate(() => { state.panel = null; }); await p.waitForTimeout(200);
  // 6. every window opened by hand has a close
  const wins = ['shop', 'recipes', 'skills', 'crew', 'schema', 'office', 'store', 'ledger', 'calendar', 'power', 'tools']; out.noClose = [];
  for (const w of wins) { await open(w); if (!(await named('close'))) out.noClose.push(w); await p.evaluate(() => { state.panel = null; }); await p.waitForTimeout(150); }
  await open('office'); await tap('toStore'); await p.screenshot({ path: __dirname + '/back_store.png', clip: { x: 100, y: 30, width: 1080, height: 140 } });
  out.ERR = [...new Set(errs)].slice(0, 3); console.log(JSON.stringify(out, null, 1)); await b.close();
})();
