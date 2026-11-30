// PROTOTYPE - NOT FOR PRODUCTION
// Iteration 158: tap on a rack opens a menu (connect, move, turn, sell). Checks each action through real taps on the menu buttons and the world
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1280, height: 720 } }); const errs = []; p.on('pageerror', e => errs.push(e.message + ' @' + (e.stack || '').split('\n').slice(1, 3).join('>')));
  await p.addInitScript(() => { try { localStorage.setItem('workline_video_seen', '1'); } catch (e) {} });
  await p.goto(process.argv[2] || 'http://127.0.0.1:8765/index.html'); await p.waitForTimeout(800); await p.keyboard.press('Enter'); await p.waitForTimeout(250); await p.keyboard.press('Enter'); await p.waitForTimeout(800);
  await p.evaluate(() => { startSandbox(); game.state.banner = null; game.state.guideHidden = true; }); await p.waitForTimeout(800);
  await p.evaluate(() => goToSite(game.state.buildings[game.state.buildings.length - 1])); await p.waitForTimeout(1200);
  const out = {};
  const tapN = async n => { const q = await p.evaluate(n => ui.named[n], n); if (!q) return false; await p.mouse.click(q.x + q.w / 2, q.y + q.h / 2); await p.waitForTimeout(250); return true; };
  const info = () => p.evaluate(() => { const o = Object.values(F.grid).filter(o => o && o.kind === 'rack'); return { n: o.length, o: o.map(x => [x.c, x.r, x.size, x.dir || 0, x.paid]), panel: state.panel, placing: !!state.placing, coins: Math.round(state.coins) }; });
  await p.evaluate(() => { for (const k of Object.keys(F.grid)) if (F.grid[k] && F.grid[k].kind === 'rack') delete F.grid[k]; const P = { kind: 'rack', size: 2, cost: 2500, dir: 0 }; state.placing = P; const free = cellList(F).filter(([c, r]) => inShed(c, r) && !inAnnex(c, r) && !cellAt(c, r)); for (const [c, r] of free.slice(30)) if (canPlaceAt(c, r, P)) { placeAt(c, r); break; } state.placing = null; state.panel = null; state.mg = null; });
  out.start = await info(); const [c0, r0] = out.start.o[0];
  // tap the rack in the world
  await p.evaluate(([c, r]) => { const w = iso(c + 0.5, r + 0.5, 25); cam.x = w[0]; cam.y = w[1]; cam.zoom = 1.6; clampCam(); }, [c0, r0]); await p.waitForTimeout(300);
  const tapRack = async () => { await p.evaluate(([c, r]) => { state.panel = null; state.placing = null; const w = iso(c + 0.5, r + 0.5, 25), s = toScreen(w[0], w[1]); worldTap(s[0], s[1]); }, [c0, r0]); await p.waitForTimeout(250); };
  await tapRack(); out.tapOpens = (await info()).panel; out.dbgTap = await p.evaluate(([c, r]) => { const w = iso(c + 0.5, r + 0.5, 25), s = toScreen(w[0], w[1]); const q = toCell(s[0], s[1]); return { s, q, cell: cellAt(c, r) && cellAt(c, r).kind, inShed: inShed(Math.floor(q[0]), Math.floor(q[1])), at: cellAt(Math.floor(q[0]), Math.floor(q[1])) && cellAt(Math.floor(q[0]), Math.floor(q[1])).kind, zoom: cam.zoom, scene, town: state.town }; }, [c0, r0]);
  // connect -> netpick, back arrow returns to the menu
  await tapN('rackLink'); out.link = (await info()).panel; out.backBtn = await p.evaluate(() => !!ui.named.back); await tapN('back'); out.afterBack = (await info()).panel;
  // turn
  await tapN('rackTurn'); out.turned = (await info()).o[0][3];
  // move: pick, place elsewhere
  await tapN('rackMove'); out.moving = await p.evaluate(() => ({ placing: !!state.placing, mv: !!(state.placing && state.placing.mv), dir: state.placing && state.placing.dir }));
  console.log('DBG', JSON.stringify(out)); const dest = await p.evaluate(() => { const P = state.placing; if (!P) return null; const free = cellList(F).filter(([c, r]) => inShed(c, r) && !inAnnex(c, r) && !cellAt(c, r)); for (const [c, r] of free.slice(80)) if (canPlaceAt(c, r, P)) { placeAt(c, r); return [c, r]; } return null; });
  const mv = await info(); out.moved = { n: mv.n, at: mv.o[0], from: [c0, r0], dest, paidKept: mv.o[0] && mv.o[0][4], dirKept: mv.o[0] && mv.o[0][3], coins: mv.coins, coinsBefore: out.start.coins };
  // sell: two taps
  const [c1, r1] = mv.o[0]; await p.evaluate(([c, r]) => { state.rackSel = K(c, r); openPanel('rack'); }, [c1, r1]); await p.waitForTimeout(200); const before = await info();
  await tapN('rackSell'); out.firstSellTap = (await info()).n; await tapN('rackSell'); const after = await info(); out.sold = { n: after.n, gained: after.coins - before.coins, panel: after.panel };
  // the PC
  await p.evaluate(() => { const P = { kind: 'pc', cost: 0, dir: 0 }; state.placing = P; const free = cellList(F).filter(([c, r]) => inShed(c, r) && !inAnnex(c, r) && !cellAt(c, r)); for (const [c, r] of free.slice(40)) if (canPlaceAt(c, r, P)) { placeAt(c, r); break; } state.placing = null; state.panel = null; state.mg = null; });
  out.pcMenu = await p.evaluate(() => { const o = Object.values(F.grid).find(x => x && x.kind === 'pc'); if (!o) return null; state.rackSel = K(o.c, o.r); openPanel('rack'); return { panel: state.panel }; }); await p.waitForTimeout(200); out.pcButtons = await p.evaluate(() => ['rackLink', 'rackMove', 'rackTurn', 'rackSell'].map(n => !!ui.named[n]));
  await p.screenshot({ path: `${__dirname}/rackmenu158_desk.png` });
  out.ERR = [...new Set(errs)].slice(0, 3); console.log(JSON.stringify(out, null, 1)); await b.close();
})();
