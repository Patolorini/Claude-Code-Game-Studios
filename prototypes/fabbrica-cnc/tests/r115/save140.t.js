// PROTOTYPE - NOT FOR PRODUCTION
// Iteration 140 check: the game is kept in a compact binary form (not JSON), older JSON saves still load, damage is caught, the phone's own store backs it up and restores it, the app locks landscape
// node save140.t.js [url]
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch(); const ctx = await b.newContext({ viewport: { width: 1280, height: 720 } });
  await ctx.addInitScript(() => { window.__native = { store: {}, calls: [], locks: [] }; window.Capacitor = { Plugins: {
    Preferences: { set: o => { window.__native.calls.push('set ' + o.key); window.__native.store[o.key] = o.value; return Promise.resolve(); }, remove: o => { window.__native.calls.push('remove ' + o.key); delete window.__native.store[o.key]; return Promise.resolve(); }, get: o => Promise.resolve({ value: window.__native.store[o.key] === undefined ? null : window.__native.store[o.key] }) },
    ScreenOrientation: { lock: o => { window.__native.locks.push(o.orientation); return Promise.resolve(); } } } }; });
  const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto(process.argv[2] || 'http://127.0.0.1:8765/index.html'); await p.waitForTimeout(1500);
  const out = {};
  out.landscapeLock = await p.evaluate(() => window.__native.locks.slice());
  await p.keyboard.press('Enter'); await p.waitForTimeout(300); await p.evaluate(() => { try { closeVideo(); } catch (_) {} });
  await p.evaluate(() => { startSandbox(); game.state.banner = null; game.state.guideHidden = true; }); await p.waitForTimeout(1200);
  await p.evaluate(() => goToSite(game.state.buildings[game.state.buildings.length - 1])); await p.waitForTimeout(1500);
  out.format = await p.evaluate(() => { SAVE_KEY = MAIN_KEY; const o = saveObject(), j = JSON.stringify(o), t = packedSave(); const back = wlDecode(t); return { jsonBytes: j.length, packedBytes: t.length, ratio: +(t.length / j.length).toFixed(2), startsWith: t.slice(0, 5), identical: JSON.stringify(back) === j, notJson: (() => { try { JSON.parse(t); return false; } catch (_) { return true; } })() }; });
  out.saveWrites = await p.evaluate(() => { SAVE_KEY = MAIN_KEY; localStorage.removeItem(SAVE_KEY); window.__native.calls.length = 0; save(); const raw = localStorage.getItem(SAVE_KEY); return { stored: raw.slice(0, 5), nativeCalls: window.__native.calls.slice(), nativeSame: window.__native.store[SAVE_KEY] === raw }; });
  out.loadPacked = await p.evaluate(() => { SAVE_KEY = MAIN_KEY; const ok = loadRaw(localStorage.getItem(SAVE_KEY)); const a = JSON.stringify(saveObject()); const ok2 = loadRaw(localStorage.getItem(SAVE_KEY)); return { ok, again: ok2, stable: a === JSON.stringify(saveObject()) }; });
  out.oldJsonSave = await p.evaluate(() => { SAVE_KEY = MAIN_KEY; const json = serialize(); localStorage.setItem(SAVE_KEY, json); const ok = load(); return { ok, rewrittenCompact: localStorage.getItem(SAVE_KEY).slice(0, 5), prevKeptAsRead: localStorage.getItem(SAVE_KEY + '_prev') === json }; });
  out.damaged = await p.evaluate(() => { SAVE_KEY = MAIN_KEY; const good = packedSave(); localStorage.setItem(SAVE_KEY + '_prev', good); const t = good.slice(0, 60) + (good[60] === 'A' ? 'B' : 'A') + good.slice(61); localStorage.setItem(SAVE_KEY, t); const decodes = wlDecode(t); const ok = load(); return { damagedDecodes: decodes !== null, fellBackToPrev: ok && localStorage.getItem(SAVE_KEY) === good, keptTheBadOne: localStorage.getItem(SAVE_KEY + '_bad') === t }; });
  out.nativeRestore = await p.evaluate(async () => { SAVE_KEY = MAIN_KEY; save(); const raw = localStorage.getItem(SAVE_KEY); localStorage.removeItem(SAVE_KEY); const lost = !hasSave(); restoreFromNative(); await new Promise(r => setTimeout(r, 100)); return { lost, restored: hasSave() && localStorage.getItem(SAVE_KEY) === raw }; });
  out.nativeRemove = await p.evaluate(() => { window.__native.calls.length = 0; wipeSave(); return { calls: window.__native.calls.slice(), gone: !window.__native.store[SAVE_KEY] }; });
  out.exportImport = await p.evaluate(() => { SAVE_KEY = MAIN_KEY; scene = 'pause'; save(); openSaveBox(); const ta = document.querySelector('#saveBox textarea'); const shown = ta.value.slice(0, 5); const packed = ta.value; const okPacked = importSave(packed); scene = 'pause'; const okJson = importSave(serialize()); scene = 'pause'; const okBad = importSave('WLF1:abc'); const okNope = importSave('nonsense'); closeVideo(); const w = document.getElementById('saveBox'); if (w) w.remove(); return { shown, okPacked, okJson, okBad, okNope }; });
  console.log(JSON.stringify(out, null, 1)); console.log('ERR', [...new Set(errs)].slice(0, 5)); await b.close();
})();
