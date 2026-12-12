// PROTOTYPE - NOT FOR PRODUCTION
// node run.js <first> <count> <maxDays> <maxMinutes>
const { chromium } = require('playwright'); const fs = require('fs');
const [first, count, maxDays, maxMin] = process.argv.slice(2).map(Number);
(async () => {
  const br = await chromium.launch();
  for (let i = first; i < first + count; i++) {
    const r = (k => { let s = i * 7919 + k * 104729; return () => ((s = (s * 48271) % 2147483647) / 2147483647); })(1);
    const opts = { seed: i + 1, skill: 0.55 + r() * 0.45, speed: r() < 0.2 ? 3 : 8, react: 0.3 + r() * 0.7, jobs: 0.3 + r() * 0.7, mk: r() < 0.8, reserve: 1.1 + r() * 2, shuffle: r() < 0.5, multiMat: r() < 0.5, drawEvery: 4, skipEvery: r() < 0.3 ? 15 : 0, cfg: process.env.CFG ? JSON.parse(process.env.CFG) : null };
    const p = await br.newPage({ viewport: { width: 1280, height: 720 } });
    const pageErr = []; p.on('pageerror', e => pageErr.push(e.message + ' @' + (e.stack || '').split('\n')[1])); p.on('console', m => { if (m.type() === 'error') pageErr.push('console ' + m.text()); });
    if (!process.env.RAF) await p.addInitScript(() => { window.requestAnimationFrame = () => 0; }); // only the bot moves time: every run is repeatable
    await p.goto(`file:///home/user/Claude-Code-Game-Studios/prototypes/fabbrica-cnc/index.html?seed=${i + 1}&world=${i + 11}`);
    await p.waitForTimeout(300);
    await p.addScriptTag({ path: __dirname + '/bot.js' });
    await p.evaluate(o => BOT.init(o), opts);
    const t0 = Date.now(); let st;
    while (true) {
      st = await p.evaluate(() => BOT.day());
      if (process.env.STOPSTALL && await p.evaluate(() => (BOT.R.zero || 0) >= 2)) { console.log(await p.evaluate(() => BOT.deep())); break; }
      if (st.done || st.d >= maxDays || Date.now() - t0 > maxMin * 60000) break;
    }
    const rep = await p.evaluate(() => BOT.report()); rep.pageErr = [...new Set(pageErr)].slice(0, 20); rep.done = st.done;
    fs.writeFileSync(`${__dirname}/out10/run${String(i).padStart(2, '0')}.json`, JSON.stringify(rep));
    console.log(`run ${i}: day ${rep.day} lvl ${rep.level} sites ${rep.sites} done ${st.done} issues ${rep.issues.length} errors ${rep.errors.length + rep.pageErr.length} ${Math.round(rep.ms / 1000)}s`);
    await p.close();
  }
  await br.close();
})();
