// PROTOTYPE - NOT FOR PRODUCTION
// Difficulty test: node run11.js <diff> <firstSeed> <count> <maxDays> <maxMinutes>  -> out11/<diff>_<seed>.json
const { chromium } = require('playwright'); const fs = require('fs');
const [diff, first, count, maxDays, maxMin] = [process.argv[2], ...process.argv.slice(3).map(Number)];
fs.mkdirSync(__dirname + '/out11', { recursive: true });
(async () => {
  const br = await chromium.launch();
  for (let i = first; i < first + count; i++) {
    const r = (k => { let s = i * 7919 + k * 104729; return () => ((s = (s * 48271) % 2147483647) / 2147483647); })(1);
    const opts = { diff, seed: i + 1, skill: 0.55 + r() * 0.45, speed: 8, react: 0.3 + r() * 0.7, jobs: 0.3 + r() * 0.7, mk: r() < 0.8, reserve: 1.1 + r() * 2, shuffle: r() < 0.5, multiMat: 1, drawEvery: 9999, forget: Number(process.env.FORGET || 0) };
    const p = await br.newPage({ viewport: { width: 1280, height: 720 } }); const pageErr = []; p.on('pageerror', e => pageErr.push(e.message));
    await p.addInitScript(() => { window.requestAnimationFrame = () => 0; });
    await p.goto(`file:///home/user/Claude-Code-Game-Studios/prototypes/fabbrica-cnc/index.html?seed=${i + 1}&world=${i + 11}`); await p.waitForTimeout(300);
    await p.addScriptTag({ path: __dirname + '/bot.js' }); if (process.env.OVER) { const [f, rt, st] = process.env.OVER.split(':').map(Number); await p.evaluate(([d, f, rt, st]) => { DIFF[d].fixed = f; DIFF[d].rate = rt; if (st) DIFF[d].strikes = st; }, [diff, f, rt, st]); }
    await p.evaluate(o => BOT.init(o), opts);
    const t0 = Date.now(); let st;
    while (true) { st = await p.evaluate(() => BOT.day()); if (st.done || st.d >= maxDays || Date.now() - t0 > maxMin * 60000) break; }
    const rep = await p.evaluate(() => BOT.report()); const dl = rep.daily || [];
    const at = d => (dl.find(x => x[0] >= d) || dl[dl.length - 1] || []);
    const sum = { diff, seed: i + 1, skill: +opts.skill.toFixed(2), failed: rep.failed, day: rep.day, level: rep.level, sites: rep.sites, coins: rep.coins, earned: rep.earned, debt: rep.debt, strikes: rep.strikes, d30: at(30).slice(1, 3), d60: at(60).slice(1, 3), d90: at(90).slice(1, 3), errs: rep.errors.length + pageErr.length, errMsg: [...new Set(pageErr)].slice(0, 3) };
    fs.writeFileSync(`${__dirname}/out11/${process.env.TAG || ''}${diff}_${String(i).padStart(2, '0')}.json`, JSON.stringify(sum)); console.log(JSON.stringify(sum)); await p.close();
  }
  await br.close();
})();
