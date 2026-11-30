# Critical review of the game mechanics (Workline Factory)

Date 2026-11-29. Written by a game-designer agent, read-only. **Partial**: the agent had no shell, so every number was derived by hand, and it read about 1,000 of the 6,272 lines of `index.html`. Treat the verdict as a strong hypothesis, not a measurement. Items marked FACT cite code; OPINION is judgement.

Summary verdict: PIVOT. The prototype question (does mounting, wiring and configuring machines with minigames, then discovering the best order, hold as a relaxing loop?) was not answered by evidence: no row of `evidence/changes.tsv` records a human fun-playtest, the "discover the best order" half was designed away by `revealRecipes` (index.html:2102-2105), and 52 of the last 53 iterations (81-133) were not loop work.

---

# Workline Factory (Fabbrica CNC) - mechanics review (read-only, partial)

Method note: I had no shell tool, so no script was run. All numbers were derived by hand from config.js, index.html and evidence/changes.tsv. I read index.html only by ranges (about 1,000 of 6,272 lines). Not read: updateFactory details beyond 1839-1855, line-planning code (3227-3456), skill-web effects beyond 1892-1961, shop UI, power-station UI. FACT = in code/config with file:line. OPINION = my judgement or an estimate built on FACTs. File names: C = config.js, H = index.html, T = evidence/changes.tsv.

## Verdict first
PIVOT. The prototype's question has not been answered by evidence, and the code suggests the answer is no for the "discover the best order" half.
- No human playtest of fun is recorded anywhere in T (OPINION, based on reading all 133 rows). The brief's own kill condition ("minigames tire by the third machine", game-brief.md:249) was never checked in any row.
- The order puzzle was designed away (see Q1/Q6).
- 52 of the last 53 iterations (81-133) are not about the loop (see Q8).

## Q1. Core loop, minute 5 / 30 / 120
Start: 900 coins (C:11), 40 bars (C:316), level 1, only the Troncatrice unlocked (C:23).
- Goal chain, H:317-341, 23 goals. Goals 0-4 are walk-through steps: touch shelves, buy T, build T, an operator sits, sell 5 pieces. Goal 5 needs level 3 (Tornio), goal 6 needs level 5 (rack), goal 9 needs level 6 (Fresa), goal 11 needs level 6 (site 1). Noah's text for goals 5, 6 and 9 is "meanwhile keep selling / keep the lines working" (H:3707, 3712, 3716). FACT.
- Minute 5: the player has bought T, done two minigames (about 7.6 s at par, see Q2), and watched one machine make 10-coin pieces. There is no real choice yet.
- Minute 30 (x1, about 3.4 game days; one day is 525 s, C:234): waiting for XP. Level 2 needs 80 XP, level 3 needs 320 XP (levelXp, H:412; C:117-118). Selling a "Barra tagliata" gives 1 XP (H:1875, xpValueRef C:75). Goals give 20 XP each (H:2118). OPINION: money is not the constraint here. Costs (L 450, F 900) are small against income, so the gate is XP.
- Minute 120: at x1 this is about 13.7 game days. At x8 it is about 110 days. The author's bot reached level 10 at day 40 and level 20 at about day 146 (T row 63, row 73). So 2 hours at x1 is roughly level 5-6, and at x8 roughly level 15-20. OPINION, interpolated.
- Real decisions: which recipe line to start (Ricette > Produzione, H:4004), which jobs to accept, where to spend tokens, when to buy a site. Pure tapping or waiting: building each machine, repairs, and everything between level gates.
- OPINION: the order puzzle is gone as a decision. revealRecipes (H:2102-2105) puts every recipe whose machines are unlocked into the book. The production page lists them with value, sorted, with one "Avvia" button (T rows 55, 64). "Migliora linea" suggests the better piece by itself (H:4005; T row 63). Noah's tip still says "try different combinations" (H:3980). The player reads a list; they do not discover anything.
- Value per recipe (C:99-114): length 1 = 10; length 2 = 22-34; length 3 = 60-95; length 4 = 160-200; length 5 = 900. Value per machine rises almost monotonically with chain length, so "more machines" is nearly always the answer. Order inside one length changes value by at most about 40% (TLF 85 vs TFL 60; TLFD 200 vs TFLD 160).

## Q2. Minigames
Par times from C and H:2297-2328:
| Machine | Bolts (par) | Dials (par) | Build par |
|---|---|---|---|
| T | 4 x 1.1 = 4.4 s | 2 x 1.6 = 3.2 s | 7.6 s |
| L | 5.5 s | 4.8 s | 10.3 s |
| F | 6.6 s | 4.8 s | 11.4 s |
| D | 6.6 s | 4.8 s | 11.4 s |
| X | 8.8 s | 6.4 s | 15.2 s |
Network cable: path length x 0.28 + 1.0 s, about 3.5-5 s, once for the whole group (H:2322, T row 54).
- Whole set of 5 machines is about 56 s at par. A casual player takes 2-3 times that; the limit is 3x par and the floor is 40% (C:125-126, H:2292-2296). Intro and result cards come on top.
- Reward for a perfect run: output multiplier = 0.5 + quality (H:1858, 473). Worst case is 0.9; a perfect build with network gives about 1.5. With Mk V (+0.46), perks and a maxed Crimpatrice it reaches about 2.5. OPINION: the first-try quality swing is about 1.7x, which is real but modest.
- Tools remove the challenge. Wrench level 4 is 1 turn per bolt; Crimpatrice level 4 is 1 tap; Tester level 4 gives a green zone of 28% and a needle at 55% speed (H:280-283, C:130-141). Tool level requirements are levels 4/9/14, 6/11/16, 8/13/18 (C:148-151). After level 18 the minigames are near-certain 100%.
- Ricalibra (H:3445) can be repeated with no cost and keeps the better result (H:2382). A bad first config is trivially fixed.
- Technician (level 8, H:2278-2287): each technician has 35% to skip the minigame on a new machine, capped at 80%. With 3 technicians that is about 72%. They install at 85% quality.
- Repair is the bolt minigame again, and it is free in coins (H:2380). Replacing an old machine costs 0.6 x the BASE price, not the Mk price (H:5932). A Mk V costs 10x to buy but only 0.6x base to replace.
- Fun the tenth time: OPINION, no. There are three mechanics with only the count (bolts, dials) or the random obstacles varying. They scale down with tools and technicians, and no later content builds on them.
- Does automation erase the loop the prototype asks about? OPINION: yes, partly. Technicians and tools remove the minigames, haulers and auto-crew (H:2211-2224) remove the walking and seating, and "Avvia linea" removes the order discovery. What remains is reading lists and waiting.

## Q3. Economy (derived table)
Sources and sinks:
- Sale: v = recipeVal x (0.5 + q) (H:1858). XP per sale = max(1, round(sqrt(v/10))).
- Material multiplier (H:5228-5232): steel x1, aluminium x1.5, brass x2, stainless x2.7, titanium x4.5. Material-only recipes pay another x1.3 (H:271).
- Bar cost = material price x barCost 1 x supplier factor (0.82-1.3) x weekly swing (0.75-1.25) (H:5249-5252). Steel is about 1 coin, titanium about 6.
- Jobs (H:5552-5562): coins = qty x base value x (1.4 to 2.0), x1.35 for the big client. XP = qty x (12 + 10 x length) x (0.8 + level/20), x1.25 for the big client. Quality is not applied to the job reward.
- First-time recipe prize = 25 x piece value (C:74, H:1883). Derived total: steel recipes 2,821 x 25 = 70.5k coins. Material recipes: about 15.1k x 25 = 378k. Total about 448k coins.
- Goals: 100 x (1 + floor(n/3)) coins (H:2118).
- Sinks:
  - Machines: base costs T 200, L 450, F 900, D 1,600, X 5,000 (C:14-18). Copies cost x(1 + 0.5 x owned) counted across all sites (H:408). Mk multipliers are 1/2/3.5/6/10 (H:1904). Set of 5 at Mk I is 8,150; at Mk V it is 81,500.
  - Sites: 1,500 / 4,000 / 9,000 / 18,000 at levels 6/14/24/34 (C:183-196). Build days are 8/14/20/28 (C:330-333).
  - Power stations: 20,000 x (1 + stage) x (1 + k) (H:2688). Derived total for 5 sites x 4 sections is about 3.0M. Unlock levels are 35/39/43/47 (C:88-89).
  - Racks 0 / 2,500 / 9,000; tools 400 / 1,500 / 5,000 each (C:85, 145-147). Wages are 60 + 40 x level per hire per 30 days (C:83-84, H:1640): 460 at level 10, 2,060 at level 50.
  - Replacement is 0.6 x base price.
- Break-even versus the author's bot: 10.3k coins per day at day 300 (T row 63). Site prices equal 0.15 / 0.4 / 0.9 / 1.7 days of that income. Sites are gated by level, not money. OPINION.
- Unpaid wages are simply forgiven. The code pays min(due, coins) and carries no debt (H:1655-1656). FACT.
- Weekly price drift is decorative. A steel bar is about 1 coin against a piece worth 10 to 900. Titanium is 6 coins against 175 to 5,265 (H:5228-5252). Only the first minutes have any margin pressure (about 10%). OPINION, derived.
- Estimated throughput limit: haulers carry one piece at a time (H:1788-1795) and take about 1.3 s for pickup and drop plus walking. Auto-crew gives 1 hauler per 2 machines (C:94). With about 6 cells of walking at 4 cells/s, a leg is about 4.3 s, so a 3-machine line is about 8.6 s per piece and machines are idle most of the time. This is my estimate, not measured. Consequence if true: Mk speed bonuses (x0.34 time) do nothing for output, and only quality and hauler speed matter. The upper-bound income from this model (about 6k coins per shift for TLF, much more for TLFDX in titanium) is 10x or more above the bot's 10.3k per day for the whole factory, so my model is optimistic. The gap is unresolved.
- End game: by my estimate money stops mattering around level 35-40, once the power stations and Mk V machines are bought. Total sinks are on the order of 6-10M coins. OPINION, rough.
- Max level 50: 80 x 49^2 = 192,080 XP (T row 31). The curve is quadratic (C:118). After max level only the goals "all 35 recipes" and "site 5" remain (H:339-340).

## Q4. Progression, pacing gaps
Unlock events by level (C, H:2107-2115, zone table H:1908-1915): T 1; L 3; aluminium 4; rack 5; F 6 and site 1; brass and technician 8; D 9; X and medium rack 12; site 2 at 14; stainless 15; large rack 22; site 3 at 24; titanium 25; site 4 at 34; Mk V and power section 1 at 35; sections 2-4 at 39/43/47.
- Levels with nothing new except a token: 2, 7, 17, 19-21, 23, 26-33, 36-38, 40-42, 44-46, 48-50. That is 27 of 50 levels. FACT, derived from the config. The longest drought is 26-33 (eight levels) and the whole 36-50 stretch has only three power sections.
- Skill web: tokens are 1 per level plus an extra at every fifth level (H:2095); T row 40 says 67 tokens for 66 nodes. The "Banco veloce" node (H:1955) only affects `spawnGapE`, which is used only by the removed bar bench (H:1841; T row 73). It is a dead node and a wasted token. FACT. "Fornitore di fiducia" (-40% bar cost, H:1953) is near-worthless because bars are under 1% of piece value. OPINION.
- Mk V needs site 5 and level 35 (H:1914, 1950). Four of five machine generations sit before level 25.
- Level pace: jobs dominate XP. A job gives about 190-250 XP at level 3-5 and 1,000-2,000 XP at level 30-45. Selling gives 1-5 XP per piece. My derived ceiling is about 0.9 levels per game day if all 4 daily offers are taken and fulfilled from stock (steady across levels, because both XP per job and XP per level grow roughly linearly). That would put level 50 around day 60-110 (7-14 h at x1, 1-2 h at x8). The author's bot (which does accept jobs with a probability, tests/sim/bot.js:93) got only about 0.09 levels per day from 10 to 20, so reality is somewhere in between and I could not reconcile it. OPINION, flagged as unverified.
- The brief asked for slower leveling (game-brief.md:51, 64). Reputation limits early jobs (H:5542-5545), but the XP weighting of jobs against sales (about 20x) undermines the steeper curve.

## Q5. Pressure and failure
- Can the player lose or get stuck? No loss state exists (brief: no failure). Stuck cases: no free power or cells (shop says so, T row 57), empty warehouse with no money (bars cost about 1 coin, so almost impossible), broken machine (just repair). Wages unpaid are forgiven (H:1655). Replacing needs only 0.6 x base price. I found no hard stuck state. OPINION.
- Breakdowns (H:5816-5824): per machine-hour p = 0.003 x (1 + age/60) x speed factor. At x8 the factor is 3 (C:311). Perks cut it to about 0.11 of base (H:1901 care x0.6, 0.6, 0.5; tough x0.6). A machine breaks about once per 21 days at x1. With 15 machines at x8 (derived) that is roughly one fault per 30 s of real time with no perks. This is the only real pressure, and it is purchasable away with tokens. A break costs a 5-15 s minigame and lost production, not coins.
- Network faults: 0.004 per hour per site, halved with IT (C:65-66). About one per 30 days per site.
- Client jobs: no deadlines (T row 42). Offers vanish each morning but nothing is lost.
- Calendar skip: capped at 15 days once per 60 days (C:61-62, T row 80). It stops at the first breakdown (H:5927). With N machines at 1.5x break rate the mean time to first fault is about 1/(0.0045 x N) hours, so with 6 machines about 4.6 days and with 20 machines about 1.4 days. OPINION, derived: the skip is nearly useless late and does not abuse the economy.
- Tension: almost none. The brief says "relaxing" and avoids pressure (game-brief.md:233), so that is by design, but the result is a game with one real challenge (x8 breakdowns) that the player can opt out of. Relaxing: yes. Engaging: unproven.

## Q6. Information design
- Why a piece is good or bad: the line card shows value and the recipe list is sorted, so "what to make" is clear (T rows 64-65). Quality as multiplier appears in the banner after the build (H:2396, "rende x1.xx"). Not clear: the 0.9-2.5 multiplier breakdown (build quality, network, perks, Mk), and why a finished sale paid what it paid.
- What limits output: not shown. The real limiter is probably the haulers, per my estimate in Q3, but Noah only mentions an empty warehouse, missing jobs in Squadra, idle machines with free people, tokens, power, better lines (H:3987-4014). He never says that haulers or walking distance limit output. The Schema shows machine states ("waits for parts"), so a patient player can infer. Unverified in play.
- What to do next: the 23-goal chain is not a map of the real engine. There is no goal about client jobs, though jobs are about 20x better for XP per piece (H:1875 vs 5561). Noah mentions jobs only when no job is active and level >= 2 (H:4003), after the scripted steps. The scripted text at level < 3 says "sell pieces to gain experience" (H:3707), which is the slowest path. FACT.
- Tip 3 (H:3980) invites trying combinations that the book already lists.

## Q7. Dominant strategies and exploits
- Calendar skip: not dominant, see Q5 (self-limited by the first breakdown, 1 per 60 days).
- Price timing: no effect (bar cost under 1% of value). Selling vs storing: pieces have no market price, so storing is neutral. It matters only for jobs; the code auto-keeps a piece a waiting offer wants (H:1860).
- Jobs from stock: stock pieces, then accept and deliver instantly (H:5586-5588). This is the main XP engine and bypasses the quadratic curve. Late jobs pay less coin than selling at high quality (jobs x1.4-2.0 base vs sales x about 2.0-2.5). They are mostly an XP source.
- Cheap hires: wage 60 + 40 x level per 30 days (C:83-84). At level 50 that is about 69 coins per day, small against any working machine. Unpaid wages are forgiven (H:1655). Hire up to the site cap immediately. OPINION.
- Ordering: longest chain, titanium, all 5 machines: TLFDX is 900 x 4.5 x 1.3 = 5,265 per piece for a 6-coin bar. Everything else is dominated once available. Leveling gates the access.
- Ricalibra spam: free and unlimited, so first-try performance does not matter long-term.

## Q8. Scope drift: classification of the 133 iterations in changes.tsv
Rule (one primary tag per row, by what the row's first clause changes):
- R = rules/loop: a new or changed system that changes what the player decides or does, including management/UI that changes operations (lines, crew, ledger, schema, hints).
- C = content: data entries or instances in existing systems (machine generations, procedural layouts, skill-tree layout).
- V = visual art: how things look or animate (sprites, town, ground, people, menu, office).
- P = performance, T = tooling/packaging (trial game button, native apps), B = bug fix (visual or gameplay; the visual share is stated below).
Counts:
- R 46: 1,2,3,12,13,14,16,17,18,26,27,31,32,34,39,40,41,42,43,44,49,50,51,53,54,55,57,58,59,60,61,62,63,64,65,67,68,70,71,72,73,74,78,79,80,133.
- V 48: 4,5,6,8-11,15,19,20,22-25,30,35,36,38,52,75-77,82-88,90,95-99,105,109,112,113,116,125-132.
- B 29: 21,33,37,45,56,69,81,89,91-94,100-104,106-108,110,111,114,115,117-119,123,124. Of these 22 are visual bugs and 7 gameplay bugs (33,37,45,56,69,81,123).
- C 6: 7,28,46,47,48,66. P 2: 120,121. T 2: 29,122.
- Total 133. Ratios: loop/rules 46 (35%); visual art 48 (36%); visual bugs 22 (17%); visual-related total 70 (53%), 72 (54%) with the two town-lag rows. Gameplay-related (R + C + gameplay bugs) is 59 (44%).
- Last 53 iterations (81-133): R = 1 (row 133), C = 0, P = 2, T = 1, B = 23, V = 26. So 52 of 53 are not about the loop. In 1-80, R is 45 of 80 (56%).
- Sensitivity: UI rows were put in R when they change what the player can do (rows 17, 18, 34, 50, 51, 58, 59, 64, 65). If those 9 move to V, R falls to 37 and visual-related rises to 79 (59%).
- Implication (OPINION): effort went to the town/office/people look after iteration 80. The brief's question (loop and minigames) has had no change since row 70-72 apart from row 133 (a minigame tutorial). The user's own change requests follow the same trend (game-brief.md lines 102-147 are mostly graphics).

## Q9. Mobile retention
- Session fit: one game day is 525 s, shift 420 s at x1 (C:234); a 5-10 minute session is about one day at x1 or 8 days at x8. Natural stopping point: end of shift (time stops at 16:00 in night mode only if the player stops it; the night runs at chosen speed, T row 17). Autosave on events (H:2386 and others).
- Offline progress: none. The loop clamps each frame to 0.25 s (H:6234) and ticks only when the tab is visible (H:6249). Hidden or closed means nothing happens. Daily job offers also advance only by game days. FACT.
- Reasons to return: job offers refreshed each game day, site build days (8/14/20/28, C:330-333, advance only while playing), skill tokens. No push notifications, no streak, no weekly event. OPINION: little pull to return.
- Conflicts with a phone session: the minigame lessons and cards, multi-panel management (Squadra, Ufficio, Ricette, Schema, Abilità, Bilancio), 8.75-minute days, and rendering cost. In iter105-devices.txt all nine device profiles drop to resolution 0.50 except the desktop at 0.59/0.66. The columns are not labelled, so I read them as frame times in ms with worst cases of 100-800 ms. Interpretation unverified.
- Monetisation: none exists (brief lists no currency, game-brief.md:239). Native app packaging was added (T row 122) although the brief said web only (game-brief.md:240).

## Recommendation
PIVOT (not kill, not proceed).
- Keep the building, wiring and configuring idea as a short ritual, but stop treating the minigames as the main fun.
- Make the order puzzle real again: hide recipe names until tried, or make order change quality or throughput rather than value only.
- Measure instead of guess: a real 15-20 minute playtest, with level/day numbers from the bot with jobs on and off.

### Three changes that would most improve the loop
1. Rebalance XP so selling and recipe discovery matter. Jobs give about 20x the XP of sales (H:1875 vs 5561), the tutorial never mentions them, and selling is described as the XP path (H:3707).
2. Restore the order discovery: do not auto-list recipes (H:2102-2105), remove "Migliora linea" advice or limit it, and make sequence affect something beyond the table value.
3. Give the player a real constraint that is not purchasable: make hauling/walking visible as the bottleneck (a throughput readout in the Schema) and let layout, distance and line order change output. Today perks and tools buy away breakdowns and minigames.

### Three things to leave alone
1. The no-failure, no-deadline stance and the stop-time button (the brief's intent, and nothing found contradicts it).
2. Calendar skip limits (15 days, once per 60) and the stop-on-first-breakdown rule, which already self-limit.
3. The production-lines page and Schema (T rows 58, 64-65): they are the clearest information design in the game.

### Not answered or weak
- Real throughput per line (no run); level-50 time (two conflicting estimates, hand-derived); frame times (columns unlabelled); skill-web effects and the full power-station rules (not read).
