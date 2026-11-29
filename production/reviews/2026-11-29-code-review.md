# Code review: Workline Factory (game, save layer, Capacitor shells)

Date 2026-11-29. Scope: `prototypes/fabbrica-cnc/index.html` (6272 lines), `config.js` (335 lines), `apps/workline-factory/` and the iOS repo
`Patolorini/workline-factory-ios`. Method: seven read-only reviewers, each on a line range (units A-L from
`production/plans/2026-11-29-ios-repo-and-review.md`), no game code changed. No browser or device was used by the reviewers, so text widths,
costs and anything iOS-specific are estimates. Terms: "backend" = simulation, economy, state, save path and the Capacitor shell; "frontend" =
rendering, UI, input and performance (the game has no server).

Verified by the lead after the reports came in: the tap threshold of 10 logical px (line 175), the mid-line `//` that comments out code in
`drawTruck` (line 5373), `ctx.roundRect` with no polyfill (lines 4991-5002), 13 uses of `??`, no `pagehide`/`visibilitychange` handler anywhere,
and no `isIdleTimerDisabled` in `AppDelegate.swift`. The other findings below come from the reviewers' own reading and are not re-verified.

No blocker was found. The shell and the game build, the checks in `prototypes/fabbrica-cnc/tests/run-all.sh` pass (baseline 2026-11-29).

## Top ten, in the order I would fix them

| # | Where | Problem | Why it matters |
|---|---|---|---|
| 1 | `index.html:429-453`, `6200` | `load()` guards only `JSON.parse`. A v:9 save with a missing or wrong-typed field throws and leaves a half-built state; any other version is rejected and then overwritten by the 5 s autosave. No migration, no backup. | A bad save or any future format change silently destroys a player's game. |
| 2 | save path, no `pagehide`/`visibilitychange` | `save()` runs only on game events (59 call sites) plus the autosave. iOS can kill a backgrounded WebView. | Progress since the last event is lost; the iOS README's own "backgrounding keeps the save" check will probably fail. |
| 3 | `index.html:427` | Save lives only in `localStorage` (key `fabbricaCNC_v9`), errors swallowed, no export or import. iOS can evict WebView storage. | Reinstall or storage pressure loses everything with no way back. |
| 4 | `index.html:5373` | A `//` comment mid-line swallows `if (fade <= 0) return; ctx.save(); ctx.globalAlpha = fade;` while `ctx.restore()` on the next line still runs. | Every delivery lorry pops the camera transform: everything drawn after it that frame is misplaced; lorries never fade at the lane ends. This is a bug from a past iteration. |
| 5 | `index.html:2361-2375` | Net minigame: a finger held diagonally to the cable head, with obstacles on both forward neighbours, charges the penalty every frame. A 1 s hold produced 30 s of penalty in a pure-JS replica. | The run drops to the 40% floor through no fault of the player. |
| 6 | `index.html:28` (`tune` Proxy), `config.js` `toolMax` | The `tune` Proxy throws on unknown keys; `toolMax` may be set to 6 but only `toolCost2..4` exist, so 5 or 6 gives NaN coins or crashes the tools panel every frame. | One config edit or corrupt save value crashes every frame. |
| 7 | `index.html:2388` (`afterResult`) | No null guard on `state.mg`; two "Fatto" taps in one step throw, which kills the `requestAnimationFrame` chain. | Game continues only through the 50 ms `setInterval` fallback at a degraded rate until reload. |
| 8 | `index.html:175`, `197`, `6124` | Tap threshold is 10 logical px, about 5 CSS px on a phone; `pointercancel` mid-drag commits the wall rectangle (spends coins); stale pointers after blur turn later touches into a pinch. | Taps get lost on real phones; coins can be spent by a cancelled gesture. |
| 9 | UI text, `index.html:76-84` | Layout is 1280x720 scaled down. At a scale of 0.5 most text is 8 CSS px, the smallest 6.5 CSS px; about 80 text calls at size 13 or below in the panels. | Unreadable on phones, the primary target. |
| 10 | `index.html:4991-5002`, `1415-1536`, `1305-1323` | `ctx.roundRect` (Chrome 99/iOS 16) has no polyfill and `tick()` has no try/catch, so the title fallback stops rendering on WebView 80; the factory floor and walls are redrawn every frame with no cache (about 1,800-2,500 raster ops per frame); a synchronous BFS per person at 08:00 and 16:00. | Performance and hard crashes on the 2015-era phones the app claims to support. |

Also important, not in the top ten:

- **Bars/Demolish without confirmation, taps through the bottom bar** (`2927`, `6131`): on tablet or desktop a tap on a gap in the bar reaches
  `worldTap` and can demolish, place or cancel with no confirmation.
- **Hidden routes** (`3213`): `routes.slice(0, 7)` hides every route after the seventh, no paging.
- **Wages loophole** (`1641-1657`): wages are charged on the head-count at one instant (day%30); firing everyone before and rehiring after
  avoids them; unpayable wages are forgiven.
- **Commute** (`1317-1337`): at 16:00 the whole crew vanishes at once and reappears one by one (about 20 s for 40 people) before walking out.
- **`HAIR_TINT`** (`702-745`): full-size canvases cached without eviction, about 61 MB worst case, plus about 16.6 MB for the two decoded menu images
  that stay referenced all session. Matters on old phones.
- **Capacitor/iOS** (unit L): the README claims the screen stays on while playing but only Android does (`FLAG_KEEP_SCREEN_ON`);
  no app-level `PrivacyInfo.xcprivacy`; `UIRequiredDeviceCapabilities` is `armv7` and should be `arm64`; no `viewport-fit=cover` or safe-area
  handling for notch iPhones; WebAudio is muted by the silent switch and not resumed after interruptions; iOS audio is unlocked on
  `pointerdown` only (WebKit may not count it as a gesture). Play Store target API: repo (a) targets SDK 34; moving to a newer target means
  Capacitor 7 and raises the minimum Android above the stated 5.1 (from memory of Play policy, unverified).
- **`??`** (13 lines) is a parse error on iOS 13.0-13.3; the README promises iOS 13.
- **Dead code**: the whole meadow section (`3732-3970`) is unreachable; `drawEntry`, `drawEntryRoom` and about 170 lines of surroundings code
  run only when `darkOutside` is 0; the "Banco veloce" skill node is dead because the bench was removed.
- **Style rule**: the project rule says no `//` in the middle of one-line code. There are hundreds of trailing `//` comments after code
  (about 30 in lines 1-480, 214 in 481-1560, 102 in 1561-2800, 252 in 2799-4800, 170 in 4795-6272, plus 221 in `config.js`); all but the one at 5373
  are harmless today, but the rule exists because of exactly that bug. Decide whether the rule means "mid-line" only or all trailing comments.
- **Test hooks**: `window.game` is always exposed; `?seed=`/`?world=` override on every reset including load; an unvalidated `?scene=` crashes
  the page. Only reachable by editing the URL (not inside the Capacitor app).

## Suggested fix batches (each testable with `bash prototypes/fabbrica-cnc/tests/run-all.sh`)

1. **Save safety**: validate and default every field in `load()`, keep a copy of the previous save before overwriting, add a version migration
   hook, save on `pagehide` and `visibilitychange` (hidden), add export/import of the save as text.
2. **Crash guards**: null-guard `afterResult`, `crimp` and other minigame step functions; clamp `toolMax`; make `tune` return a default or log instead of
   throwing in production; wrap `tick()` body in try/catch that logs and keeps the loop alive.
3. **The lorry comment bug** (line 5373): split the comment so the `return`/`save`/`alpha` code runs.
4. **Net minigame penalty**: remember all rejected cells, charge once per entry into an obstacle.
5. **Input**: raise the tap threshold to about 12 CSS px (scaled), handle `pointercancel`, clear pointers on `blur`, no pinch while a panel or minigame is open.
6. **Phone legibility**: set a minimum on-screen text size, enlarge the small fonts, make the bottom bar a hit area, confirm Demolish/Vendi/Licenzia.
7. **Performance for old phones**: cache the static floor and walls, one BFS tree per door for the commute, evict `HAIR_TINT` and free the menu images, polyfill or
   remove `roundRect`.
8. **Syntax floor**: replace `??` (13 lines) so iOS 13.0-13.3 parses.
9. **iOS shell**: `arm64`, privacy manifest, keep-awake via `isIdleTimerDisabled`, safe areas, silent-switch audio, README corrected to what was tested.
10. **Config and data-driven values**: move the MK_* tables, perk multipliers, token awards, MATS/SUPPLIERS, job constants and week/month lengths into
    `config.js`; remove unused keys (`maxCols`, `maxRows`, `sitH`, `roadReach`); validate inverted pairs (`zoomMin/zoomMax` and similar).

Not reviewed by anyone: `townTap` (from line 4896), skill-web effects, power-station rules, anything that needs Xcode or a device. See the
"Not reviewed / uncertain" section at the end of each appendix.

---

# Appendix: reviewer reports (unedited)


## Appendix unit-AB-K

# Review unit A (index.html 1-240), B (239-480), K (config.js)
Read-only review. Files: /home/user/Claude-Code-Game-Studios/prototypes/fabbrica-cnc/index.html and config.js.

## Input / screen / audio (unit A)

[major] index.html:175 - Tap/drag threshold is 10 LOGICAL px (1280x720 space) but phones show the game at VIEW_K ~0.5. Scenario: iPhone SE landscape 667x375 -> k=0.52; a finger that drifts 6 CSS px (=11.5 logical) between down and up sets q.moved=true, so endPtr (line 188) drops the tap and the camera pans instead. Buying/placing/minigame taps are lost on any slightly shaky touch. Fix: slop = max(10, 10/VIEW_K) logical (about 10 CSS px), or put it in config (tapSlopPx, real pixels).

[major] index.html:196-198,6122-6124 - pointercancel sets ptr.down=false but leaves state.wallDrag; the step at 6124 treats !ptr.down as "released" and calls commitDraw(rect), which charges coins and builds. Scenario: player drags a lot rectangle in the meadow, iOS edge-swipe/palm rejection/notification pull fires pointercancel -> partial rectangle is bought. Fix: in pointercancel set state.wallDrag=null (and abort any other drag state) before ptr.down changes.

[minor] index.html:161-163,176-181,188 - Pinch starts whenever 2 pointers are down, regardless of scene/state.mg/state.panel (the wheel handler at 201 does check them). Scenario: fast alternating two-finger tapping in a tap minigame (crimp, BUG smash): second finger lands while first is down -> pinch set, first finger's release is dropped (line 188 needs !pinch) and jitter calls setZoom, changing the world zoom behind the minigame. Fix: only start pinch when scene==='play' && !state.mg && !state.panel; otherwise treat each pointer as an independent tap.

[major, partly uncertain] index.html:206-215,156-157 - Audio is created and resume()d only on pointerdown/keydown. On iOS WebKit (13-15) pointerdown/touchstart do not count as an activation for WebAudio; only touchend/click do (libraries such as StartAudioContext listen to touchend). Scenario: iPhone, tap Play -> AudioContext stays "suspended", resume() promise rejects (unhandled), the game is silent until a later gesture happens to work; there is no retry on pointerup. Also the check is `state==='suspended'`; after a call/background iOS can report "interrupted". Fix: also call startAudio() from pointerup and touchend, test `state !== 'running'`, and add .catch(()=>{}) to resume(). Verify on a real iOS 13/15 device.

[minor] index.html:143,196-198 - blur only clears keys. If a touch is lost without pointerup/cancel (app switched, mouse released outside the window without capture), the stale entry stays in ptrs forever; every later touch then makes ptrs.size===2, starts a bogus pinch and all taps are dropped until reload. Fix: clear ptrs/pinch/ptr.down on blur, visibilitychange (hidden) and lostpointercapture.

[minor] index.html:12-14 - touch-action:none only on the canvas. Letterbox area around the canvas (wide tablets) is body; iOS WKWebView may pinch-zoom the page there although user-scalable=no (Safari ignores it). Fix: touch-action:none on html,body. (Capacitor may already disable it; verify.)

[nit] index.html:230 - sfx.cable() consumes rng() for a sound; argument is evaluated even when muted/no audio, so the seeded stream advances with player input (pointer-driven count). Gameplay replays from the same seed diverge if cable() is called per input event. Fix: use Math.random (audio only) or a separate rng.

[nit] index.html:2790 - `mg.pressedAt`/`mg.pressedT` appear only on lines 2790-2791 and are never assigned; dead code (pointerdown uses state.mg.pressDone, line 165).

## Data / save (unit B)

[major] index.html:429-453, 6200 - load() has only the JSON.parse in try/catch. After reset() and `state.buildings = []` anything else that throws leaves a half-built state, and the caller (6200) does not catch. Scenario: valid JSON with v:9 but a missing key (`{"v":9}` -> `for (const bd of d.buildings)` TypeError; or tools undefined -> crash later; found undefined -> `.includes` crash in goals). Continue button throws every time; only "New game" (with confirm, wipes the save) recovers. Fix: wrap the whole body in try/catch, build into locals, on failure call reset() and return false; validate shape.

[major] index.html:433 - Object.assign copies d.coins, d.xp, d.level, d.sold, d.tools, d.found, d.goal, d.nextId with no defaults/type checks. Scenario: save where coins is null (serialize writes NaN as null) -> coins null/undefined -> NaN in HUD and `state.coins < cost` comparisons wrong; coins as string "500" -> `state.coins += 10` concatenates; level undefined -> levelXp(NaN)=NaN -> xp NaN. Fix: a small sanitize step: Number.isFinite, clamp to [0, sane max], arrays via Array.isArray, tools clamp 1..tune.toolMax.

[major] index.html:28,284,461,373,440 + save fields - The `tune` Proxy throws (CONFIG[k] undefined) for any key that does not exist, and several keys are built from unvalidated save data: bd.stage (staffCap+stage, power+stage, shedNCols), rack o.size (`rack`+size+`Cap` at 461), tools level (toolCost at 284, only toolCost2..4 exist). Scenario: a corrupt/edited save with stage 7 or rack size 4 -> TypeError every frame, game unplayable, only wipe recovers. Fix: clamp stage to 0..4, size to 1..3, tools to 1..toolMax in load().

[major] index.html:431,6200-6201 - Upgrade path: any version other than 9 returns false; the caller then runs reset() into the intro with no message, and the 5 s autosave (5097) overwrites the old key. There is no migration and no backup. Scenario: next release bumps v to 10 -> every player's factory is replaced by a new game after the first 5 s (key is also v9, so older keys are simply never read). Same for downgrade (v10 save read by v9 build is destroyed). Fix: write a migrate(d) chain (v9->v10), keep old key as backup before overwriting, show a toast when a save is rejected.

[major, platform] index.html:427 - Save lives only in localStorage and save() swallows every error silently. Scenario A (iOS): WKWebView localStorage can be evicted by the OS under storage pressure (documented Capacitor caveat) -> whole game lost, no export/import. Scenario B: quota/blocked storage -> game says nothing and progress is silently not kept. Fix: Capacitor Preferences (or SQLite) for the main save + localStorage mirror, an "export save" button, and a visible warning when setItem throws.

[minor] index.html:447 - On load, if the site's max col/row extent is below shedSize(stage), cells are replaced by a fresh rectCells(0,0,C,R) and `notched=false`. Scenario: designer raises shed0Cols 8->9 (or the tweak panel does) -> every existing save loses its custom/notched hall shape. Condition also assumes cells start at 0. Fix: only add the missing cells, keep existing ones, keep the notch.

[minor] index.html:421-422 - Not serialized: machine in-flight state (m.cur, m.out, m.proc), pieces carried by workers/magazzinieri, b.lastSale, state.storeSeen (goal 0), tipNext/toldFast/siteToldDone, noahOpenUntil. Scenario: save during production, reload -> items on machines and in hands vanish (small loss); goal 0 re-armed; "site ready" toast repeats. Acceptable for a prototype; decide and document.

[minor] index.html:414-425 - serialize() runs inside save()'s try. If any saved object ever becomes circular (state.crew is saved raw at line 417; crew objects carry routes/m, lines 1664-1676) JSON.stringify throws and the swallow at 427 means the game silently never saves again. I could not prove a cycle exists today. Fix: serialize an explicit whitelist for crew and log once on failure.

[minor] index.html:443,449 - Hostile/huge input is unbounded: bd.workers (`for i<bd.workers addWorker`), bd.tiles, bd.cells lengths. Scenario: edited save with workers:1e9 -> browser freezes on Continue. Fix: clamp counts (workers <= staffCap*4, tiles <= maxCols*maxRows etc.).

[minor] index.html:432 - load() calls reset() first (builds world, default building, draws random world seed and rng), then rebuilds everything: the world is generated twice and addWorker(false) at 449 uses rng() seeded from CONFIG.seed, so worker start positions after a load are not those saved and the rng stream restarts from the same seed every launch (rng state is not in the save). Fix: save worker x/y and rng seed, or accept and document.

[nit] index.html:358 - the only Date.now() in setup: world seed is time-derived unless ?world= is given, so `?seed=` alone does not reproduce a world. It is saved, so gameplay is fine. All other performance.now() uses are render/UI/budget only (687, 748, 1197, 3459, 3477, 4637, 5880, 6243); 5880 limits steps per frame but the step size is fixed, so results stay deterministic. No Math.random anywhere in code (only in a comment).

[nit] index.html:323-324 - GOALS text interpolates CONFIG.unlockL.value / rackLvl.value once at load; the tweak panel then changes tune.* but the text keeps the old level while prog uses the new one. Scenario: set unlockL to 5 -> goal still says "Livello 3". Fix: make `text` a getter.

[nit] hard-coded gameplay values in unit A/B (project rule says data-driven): line 383 (+2 tokens per new site) and 2099 (level%5 -> 2 tokens), 375 `st > 4`, 288 LOT {c:14,r:10} (duplicates unused maxCols/maxRows), 322 `sold >= 5`, 331 `6 ricette`, 182 webPan clamps, 175/190 tap slop and 60 ms twin window, 366 welcome:6.

## Syntax floor
- No `??=`, `||=`, `&&=`, `.at(`, `Object.hasOwn`, `structuredClone`, `replaceAll`, top-level await, `?.`, lookbehind. `Object.fromEntries`, `flatMap`, `padStart` are fine for Chrome 80 / iOS 13.
[minor] index.html:417,422,433,435,443 (13 lines total in file, e.g. 744, 838, 1340, 2283, 4325, 5571) - `??` is fine for Chrome 80 but Safari/iOS only from 13.4. On iOS 13.0-13.3 the whole script is a SyntaxError (blank game). If the stated floor really is iOS 13.0, replace with a helper; if 13.4+ is acceptable, state it.
[minor, outside my range] index.html:4991,4996,4997,5002 - `ctx.roundRect` (Chrome 99 / Safari 16) with no polyfill; only used by drawTitleCartoon (fallback menu when menu pictures are missing), so it only breaks that fallback on Android WebView 80-98 and iOS 13-15 (TypeError each frame).

## Mid-line // comments
Lines matching `;\s*//` in index.html 1-480: 30 (whole file 316); config.js trailing `//` after a value: 221 lines. These are end-of-line comments, none swallow code (node --check passes). Examples: index.html:28 `const tune = ...; // live: ...`, :358 `...; // the world seed is drawn once...`, :447 `{ ... } // sites grew: ...`. Only true "comment in the middle" cases found: config.js:259 and :301 and :280 carry two comments in one line (a second, orphaned `//` after the first), e.g. 259 `// altezza di chi e seduto ... // facce diverse per mestiere` - the second comment belongs to facesPerJob (line 254) and the one on 301 belongs to hdTexCells (253), 280 to a removed key. Misplaced/stale comments.

## config.js (unit K)
Parsed with node; every object has value/min/max/step and value is within [min,max] (no OUTRANGE). `seed` and nothing else lacks min/max (allowed).

[minor] config.js:213,214,257,276 - Keys never read by index.html: maxCols, maxRows (index uses hard-coded LOT 14x10 at 288), sitH, roadReach. (Dynamic prefix reads checked by hand: cost/time/bolts/dials/pow/unlock via mcfg; val_, toolCost, building*Lvl/Cost, shed*, rack*Cap/Lvl/Cost, staffCap, power, annex/office, multiMat, build*Days are all reached. `tune.speed` appears only in a comment.) Fix: delete them or wire them.

[major] config.js:144,147 - toolMax allows 5-6 but only toolCost2..toolCost4 exist. Scenario: set toolMax=5 in the tweak panel, own a tool at level 4 and open the Attrezzi panel -> index.html:3409/2258 toolCost(4) -> tune['toolCost5'] -> Proxy TypeError every frame. Fix: set max to 4, or add toolCost5/6.

[minor] config.js:138-139 - zoneBase max 0.5 + zonePerLvl max 0.2 x (toolMax-1) can give a green zone > 1 (index.html:282). Dial placement `0.1 + rng()*(0.8 - z)` then goes negative and the gauge is unfailable. Fix: clamp zoneAt to <=0.9 or lower the maxima.

[minor] config.js:229-230,283-284,296-297,171-172 - Paired keys can be set contradictory: zoomMin (max 2) > zoomMax (min 1) pins zoom; resLowFps (max 60) > resHighFps (min 20) makes adaptRes flip RES every 2.5 s; idleWaitMin > idleWaitMax and itCheckMin > itCheckMax give negative waits (index.html:1810, 1836). Fix: clamp at use (Math.max/min) or tie max of one to the other's value.

[nit] config.js:96 - qualityBase min 0: with qualityBase=0 an unbuilt machine (quality 0) has mult(m)=0 (index.html:473) and earns nothing; legal per min/max, not a crash. Other zero/low minima checked (dayLength 50, time* 0.3, cartSteps 4, cellsPerWorker 4) are safe divisors.

[nit] config.js - Missing units/ranges in comments: volume, seed, roadReach, hdTexCells, facesPerJob, zoomMin/zoomMax/zoomStart (no unit), tileKeep (unit "pieces"), shed0..4Cols/Rows (cells, no comment), maxCols/maxRows. Duplicated concept: rackLvl (5) vs rack1Lvl missing while rack2Lvl/rack3Lvl exist; rackCost vs rack1Cost vs rack2Cost/rack3Cost split across two places (lines 85 and 158); maxBuildings (max 4) vs building2..4 only (adding a 5th building would need building5*).

## Not reviewed / uncertain
- iOS audio unlock behaviour and `??` support on 13.0-13.3 are from platform knowledge, not run on devices.
- State fields set in code after line 480 (machines, crew shape beyond 1664, worker task objects) were only grepped, not read; the circular-reference risk in crew serialization is unproven.
- Touch target sizes (phoneTouch, overButton) are implemented outside my ranges (button helper) and were not checked.
- Canvas size: r = k * min(dpr, 2) * RES gives at most about 9.4M px on a 2048x1536 iPad and 14.7M on a 5120x1440 window; below the 16.7M iOS limit, no failing scenario found. The pcan/world canvas and offscreen canvases (backdrop, tile cache) were not reviewed.
- Resize/orientation: no stale-innerWidth workaround for iOS orientationchange; no concrete failure demonstrated.
- tests/ and dist/ not read.

## Appendix unit-CD

# Review of units C and D (index.html 481-1560), read-only

All paths: /home/user/Claude-Code-Game-Studios/prototypes/fabbrica-cnc/index.html
Facts used: config.js has darkOutside=1 (so the surroundings/backdrop code is not the default path), dayLength=525, WORK=0.8 (shift = 420 s), shed sizes 56/80/120/165/252 cells, backdropMargin=0.35, maxPixelRatio=2. `node --check` of the whole script passes.

## Findings

[major] index.html:1317-1322 + 1336-1337 - leaving crew vanish at 16:00 and pop back one by one. shiftEndFor sets `w.hidden = true` at once, operators are not drawn because `atWork` is false, and drawCommuter returns while `k.wait > 0` (wait = k*0.5 s). Scenario: 12 crew, shift ends -> everybody disappears in the same frame; person #k re-materialises at their old spot k*0.5 s later (5.5 s for #11; 19.5 s with 40 crew) and then walks out. Happens every day. Fix: draw `leaving` commuters while they wait (`if (k.wait > 0 && !k.leaving) return`), or set hidden only when the wait expires.

[major] index.html:720-745 (HAIR_TINT, 702) - uncapped full-size tint canvases. Every (file, hair colour) pair keeps a full canvas copy of the strip/sprite. Counting assets/px: 50 files covered by HAIR_RULE = 12.2 MB decoded per colour, x5 colours = ~61 MB worst case, never evicted. Plus the two 1920x1080 menu JPEGs (16.6 MB decoded) stay referenced in HD_IMG for the whole session, plus the browser's own decoded copies of the other ~150 images. Scenario: crew of 8 with all five hair colours on a 1-2 GB 2015 phone/iOS 13 -> canvas memory pressure/OOM kill. Fix: tint only the head-band rectangle into a small cache and draw it over the untouched sprite, or cap the Map (LRU); release menu images after the title scene (`delete HD_IMG[n]` and `im.src = ''`).

[major] index.html:1415-1483 (drawFloor), 1484-1536 (wallSegs) - static floor and walls re-rendered every frame, uncached. Wood floor (stage 0/1, 56 and 80 cells): 8 plank polys (fill+stroke) + 16 highlight lines per cell = ~32 raster ops per cell -> ~1,800-2,500 per frame, plus ~70-200 polys and 5 gradients per wall run, plus one `createRadialGradient` per lamp cell. All of it is rebuilt with fresh `iso()` arrays (thousands of tiny arrays per frame). Scenario: stage-1 hall on a Snapdragon 4xx-class phone -> floor alone eats most of the 16 ms budget (not measured; adaptRes only lowers pixel count, not path count). Fix: draw floor+walls once into an offscreen canvas keyed on (stage, GRID_V, cell count, zoom, canvas size) as drawBackdrop already does, and draw only the lamp glow per frame.

[major] index.html:1305-1323 (shiftStartFor/EndFor) + 1563-1578 (bfs) - synchronous BFS per person for every building at 08:00 and 16:00. Each commuter runs its own flood fill; every neighbour test builds `K(c,r)` strings twice (walkable -> inShed + cellAt) and diagonals add two more. Scenario: 40 crew over 3 buildings, 120-250-cell floors -> ~120 BFS in one `updateWorld` call; est. tens to hundreds of ms on a 2015 phone (unmeasured), one visible freeze at the start and end of every shift (tick clamps to 0.25 s, so sim time is also lost). Fix: one BFS from the door per building, read all paths off the prev-tree (reverse it for leaving), or compute paths lazily over several frames.

[major, outside my range, found while tracing fallbacks] index.html:4991, 4996, 4997, 5002 (drawTitleCartoon) - `ctx.roundRect` needs Chrome 99 / iOS 16, no polyfill. Scenario: Android WebView 80-98 or iOS 13-15 and a menu picture that fails to load (or hdArt=0) -> TypeError every frame. `tick()` has no try/catch and `requestAnimationFrame(frame)` is after it, so rendering stops for good. Fix: use the existing `rrect()` helper or add a polyfill.

[minor] index.html:1368-1374, 1393-1398 - a seated clerk can "stand up" at the desk. `officePath` returns `[]` when start and target snap to the same node (`out[out.length-1] = ...` on an empty array only sets property -1; verified with a node snippet). `free` includes the clerk's own desk (only others' desks are excluded). Scenario: office with 1-2 desks, timer expires, 60% x 1/len(free) chance to re-pick the same desk -> path empty -> `k.mode = 'idle'`, `desk = null` -> the desk_sit sprite is replaced by desk_free and a standing person for >= 0.5 s. Fix: return `[to.slice()]` when a == z, or exclude the clerk's own desk from `free`.

[minor] index.html:1377-1382 - clerks spawn stacked, and have no commute. `spawn()[0], spawn()[1]` is called twice but is deterministic, so all `want` clerks (e.g. 6) appear at the exact same point at 08:00 until their first timer; they also pop in with no walk from the door and are deleted instantly at 16:00 (`b.clerks = []`) while operators walk out. Technicians and Noah (drawn only when `atWork`) pop the same way. Fix: call spawn() once and offset by index, or put clerks in b.commute.

[minor] index.html:1382-1395 - cosmetic clerk code consumes the gameplay PRNG (`rng()` is the seeded mulberry32 that "every gameplay random call reads", line 43). Clerks are stepped with `dt*min(2, speed)` while game time moves at `speed`, so the number of draws between two `onWorkHour` breakdown rolls depends on game speed. Scenario: same worldSeed, play at x1 vs x3 -> different clerk draws -> different breakdown rolls (5819-5828). Fix: separate cosmetic RNG (or Math.random) for clerk wandering.

[minor] index.html:1357-1374 - officePath cost. `officeSolid` calls `officePlants` (allocates 4 point arrays + filter + 4 string keys) for every BFS node; a node is 0.25 cells so a 40-cell office is up to 640 nodes x 4 neighbours = ~2,560 calls per path, and each of ~6+ clerks re-plans every 4-10 s. Hitches on old phones. The 4000-node cap also makes offices over ~250 cells return "no path". Fix: cache plant list and a solid-grid per office (key GRID_V), use an index-based queue.

[minor] index.html:720-745 and 1037-1050 - first-use cost and missing guard. hairPic does a full-canvas getImageData/putImageData synchronously inside draw for each new (file, colour); a new hire with a new hair colour triggers ~10-14 strips (walk/walkb/carry/work/workb/cheer/lift...) in the same second. pieceArt (PIECE_TINT) has no try/catch unlike hairPic: if `getContext('2d')` returns null (canvas memory exhausted on iOS) `c2.drawImage` throws inside draw and the game stops. Fix: warm tints one per frame/idle, wrap pieceArt in try/catch with the untinted image as fallback.

[minor] index.html:734, 744, 838, 1340 (13 in file) - `??` is a parse error on iOS 13.0-13.3 (Safari 13.4+/Chrome 80 are fine). Scenario: iPhone on iOS 13.3 -> whole script SyntaxError, blank page. No `?.`, `??=`, `.at()`, `replaceAll` etc. found. Fix: `x != null ? x : y`.

[minor] index.html:1307, 1317, 1328-1333, 1380, 1385, 1388, 1394, 612-618 - gameplay/feel numbers hardcoded instead of in config.js: commute stagger 0.5 + 0.7*k s (start) and 0.5*k s (end), fade rate 2/s, clerk speed 1.1 cells/s, clerks = ceil(desks*0.6), sit time 4+6*rng, desk probability 0.6, spawn/retry counts, MK_FP footprint table. Scenario: 40 crew -> last operator is released after 0.5+39*0.7 = 27.8 s plus walking, ~6.6% of a 420 s shift lost on the last machines, and nobody can tune it. Fix: tune.commuteGap, tune.clerkSpeed, tune.clerkDeskShare, etc.

[minor] index.html:703-707 vs 694-699, 717-719 - hair colour lookup collides for numeric seeds. crewFemale restricts numeric seeds to mach/mag/it/tech, crewOfSeed does not, so a clerk (seed = pal index 0..n) or builder (seed = worker index) gets the hair of whichever crew member has `id == index`. Scenario: clerk pal 2 with crew id 2 present -> hair index (2*7+3)%6 = 5; fire crew 2 -> the clerk's hair changes colour mid-session (both desk and standing sprites use hairOf). Fix: apply the same role filter in crewOfSeed.

[minor] mid-line `//` comments: 214 `//` comments follow code on the same line in 481-1560 (the rule says none in the middle of one-line code); 4 lines chain a second `//` inside the first: 857, 887, 1088, 1168. Examples: 857 `...GROUND_LAYERS = true; // GROUND_LAYERS false: ... // a check can collect every disc...`; 887 `...(h / 2 - 0.14) * k; // at the front-left corner of the machine as drawn // the status light: ...`; 1088 `if (tune.plainSurroundings) {...} // a stack of containers on 2x2 ... // like an aerial photo ...`. None swallows code today (syntax check passes), but one-liners with trailing comments break silently on the next edit.

[nit] index.html:1066/1068 - `fromTown` declared twice (identical body); 1303 vs 1712 - `opSpot` declared twice, the 1303 one is dead (later declaration wins) and uses a different formula, misleading when reading shiftEndFor.

[nit] dead code: drawEntry (1277) and drawEntryRoom (1258) are never called; surroundings/drawGround/drawGroundLayers/drawBackdrop (~170 lines, 1065-1230) only run with darkOutside=0 (default 1).

[nit] index.html:1195-1209 (only with darkOutside=0) - `ctx = bgCtx` swap has no try/finally; an exception in drawGround leaves the global ctx on the offscreen canvas. bgCan is (w+2M)x(h+2M) with M = 0.35*max(w,h): a 2560x1440 canvas gives 4352x3232 = 14 Mpx = 56 MB, never shrunk or released. The key also lacks IMG_LOADS, so the backdrop drawn before sprites load stays plain until the 10 s refresh.

[minor, adjacent] index.html:5106-5118 (darkenOutside, default path) - every frame: clear + fill + destination-out + drawImage of a full-size canvas (4 full-screen passes; 2560x1440 -> ~15 Mpx/frame), `shellKeys` spread + `k.split(',').map(Number)` and 4 `iso()` arrays per shell cell. Plus `cellList()` (297) re-splits every key 3-4 times per frame (drawFloor x2, wallSegs, drawCellMarks while placing). Fix: cache cellList by (F.cells identity, size) like cellsBox; cache the outside mask or use a single even-odd clip path.

[nit] index.html:640-644 - hdImg never retries: one transient `onerror` (low-memory decode failure) pins that sprite to the vector fallback until restart. Also 201 `new Image()` are started at once in preloadPx's rest().

[nit] index.html:652-657 - hdPattern allocates `ctx.getTransform()` and `new DOMMatrix` on every `tex()` call (several per frame in the town ground).

## Checked and fine
- Asset 404/decode failure: `bad` flag, `complete && naturalWidth` guard -> null -> every caller has a drawn fallback (drawPerson false -> sprite(), drawBld false -> vector, drawPlot false -> drawStaffRoom). No exception, no blank draw.
- getImageData taint (file://): hairPic and legGap are wrapped in try/catch, failure cached as null so it is not retried per frame; same-origin capacitor://, https://localhost is untainted.
- Caches: HD_IMG bounded by file names (~201), HD_PAT <= names x 6 mip levels, PIECE_TINT bounded by parts x materials, MACH_IMG 25, PERSON_MEM keys bounded by crew/machine ids, RD_MEMO resets per town layout.
- Loading a save at 15:59 or any time: commute/present/hidden are not serialized (serialize() 413-427 is explicit), load rebuilds workers; the first updateWorld handles 16:00 normally. Skipping days: the skip loop crosses 08:00/16:00 through the same transitions; dt is clamped (tick 0.25 s) so no boundary is missed.
- bfs returns [] (never null), so `[...pathFor()]` cannot throw; unreachable operators teleport to the door and `end()` still fires, so nobody stays absent.
- offCanvas culling in drawBld is correct for flipped sprites.

## Not reviewed / uncertain
- No performance was measured; all cost numbers are counts of path/raster operations or estimates. No browser/server was started (read-only brief).
- darkOutside=0 code paths (surroundings, drawGroundLayers, drawBackdrop, roadNetMarks) were read for hazards only, not traced for visual correctness.
- Town-view unit: noticed line 4638 puts IMG_LOADS into the town-ground cache key, so each of ~200 image loads can invalidate it (likely 200 rebuilds during preload); not verified, belongs to another unit.
- Where workers' own pathing (updateWorkers, routeTo/unstick, lines >1560) can wedge was not reviewed.
- Machine vector fallback (drawMachineGen) allocates ~10 closures and many gradients per machine per frame; only runs when sprites are missing/loading, judged not worth a finding.
- Whether the browser keeps decoded copies of all 201 images resident (they are discardable) was not measured; the 61 MB figure is the non-discardable tint canvases only.

## Appendix unit-EF

# Review units E+F (index.html 1561-2800), read-only

Files: /home/user/Claude-Code-Game-Studios/prototypes/fabbrica-cnc/index.html, config.js

## Findings

[major] index.html:2361-2375 (netDragTo) + 2354 (netExtend) - holding a finger diagonal to the cable head with obstacles on both forward orthogonal neighbours charges the obstacle penalty every frame. netDragTo tries `first`, then `second`; each is a different obstacle cell, and `mg.lastBad` only remembers one of them, so A resets B and B resets A. Scenario: head (3,2), obstacles at (4,2) and (3,3), finger held at (5,4) -> 2 penalties per frame; a pure-JS replica of the two functions gave 30 s of penalty after a 1 s hold at 60 fps, so the run drops to pctFloor (40%) and the net bonus with it. With 9+ obstacles on a 10x5 grid this layout is common. Fix: keep a Set of bumped cells (`mg.bumped`) and charge once per cell per approach, or skip `second` when `first` was an obstacle bump; clear the set when the head moves.

[major] index.html:2388-2389 (afterResult) - no null guard on `state.mg`. Scenario: low-end device, frame hitch over 60 ms, two taps on "Fatto" (>60 ms apart, so the dup filter at line 190 passes them). Both taps are spliced in one step and hit the same stale ui.buttons (lines 6127-6131). First call sets `state.mg = null`; second call throws TypeError on `state.mg.bug`. The exception escapes step()/tick(), so `requestAnimationFrame(frame)` is never re-queued; only the 50 ms setInterval fallback (line 6269) keeps ticking, so the game runs at a degraded rate until reload. Fix: first line `if (!state.mg) return;`. Also guard crimp(), tapBolt() and squash() the same way.

[major] index.html:1653-1657 (payWages) with 1641-1655 (hireOne/fireOne) - wages are charged on the head-count at one instant (onNewDay, dayNum%30===0, line 5915). Hiring costs nothing and has no cooldown. Scenario: hire up to the cap (e.g. 6-28 people), work the month with them, fire them all the day before day 30, rehire after the tick -> wage paid = 0. Also an unpayable wage is forgiven (paid = min(due, coins), no debt): with 0 coins at the tick the wage is 0 and only a toast appears. Fix: accrue wages daily per hired person (or charge a hiring fee and pro-rate); carry the unpaid part as debt or morale loss.

[minor] index.html:2254-2260 (upgradeTool) + 2262 toolCost (line 284) + config.js:144-147 - config allows toolMax up to 6 but only toolCost2..toolCost4 exist. Scenario: toolMax=5 -> toolCost(4) = tune.toolCost5 = undefined -> `coins < undefined` is false -> `state.coins -= undefined` -> coins NaN, save corrupted. Fix: add toolCost5/6 or clamp toolMax max to 4; also guard `Number.isFinite(cost)`.

[minor] index.html:2782-2786 (crimp) - no `mg.step === 'play'` / phase guard. Scenario: last crimp tap delivered twice in one step (same stale-button cause as above): crimpLeft goes to -1 and finishPhase() runs twice -> addXp(pct*xpPerPct) twice, two 'phase' events, `mg.better` flips to false. Fix: `if (!mg || mg.step !== 'play' || !mg.linked) return;`.

[minor] index.html:2388-2399 (afterResult), phase-0 path - same double tap after the assembly result: first call opens the phase-2 intro mg, second call runs on that new mg, falls to `state.mg = null` and shows "Macchina accesa! Qualita 0%" while m.phase is still 1. The configuration minigame is silently dropped and the machine stays off until tapped again. Fix: guard with `mg.step === 'result'` at the top.

[minor] index.html:2280-2281 (startBuild) - `m.techTried` is not serialized (load at line 443 never sets it). Scenario: place machine, tap "Piu tardi" at the intro, reload the page, tap the machine -> another technician roll (35% per tech). Repeat to get a free 85% install. Fix: save/restore `techTried`.

[minor] index.html:2188-2197 (toggleOp) - removing an operator on a site with autoCrew on is undone within 2 s. toggleOp does not set `b.autoCrew = false` (setJob does, line ~2204), and organizeCrew/autoSeat (2211, 2082 loop at 2073) re-seat the 'none' person. Scenario: auto site, op tool on a machine -> toast "Operatore tolto: ora e Libero" -> 2 s later the person is back. Fix: switch autoCrew off with the same toast as setJob.

[minor] index.html:2234-2238 (cycleInput) - changing a machine's input while a warehouse worker is bringing a piece for the old input. `m.cur = null` destroys the piece being worked (bar already taken from stock), and the hauler later puts the old-input piece into `inbox` (line ~1832, `t.to.inbox = w.carry`), so the machine turns it into scrap (val_scrap). Scenario: tap input cycle mid-delivery -> bar lost + wrong piece. Fix: refuse change while `m.cur || m.inbox || m.inRes`, or clear the booking.

[minor] index.html:2164-2172 (placeAt, move branch) - moving a machine sets `P.m.cur = null; P.m.out = null`, silently deleting the piece in work and the finished piece waiting for pickup (bars already paid). Free, no warning. Fix: block "Sposta" while cur/out is set or hand the pieces to the hauler logic.

[minor] index.html:3451 vs 2268 (sell button/sellMachine) - panel "Vendi" sells at once, no second tap, 10 px from "Ruota"/"Ricalibra" (58 px buttons); the demolish tool needs a confirm tap (line 2236 area, `state.demo`). Scenario: misplaced tap on "Vendi" -> machine gone for 50% refund, its cur/out/inbox pieces lost. Fix: same two-tap confirm.

[minor] index.html:2407-2408 + 2436 (startNetGroup/drawNetPick) - when rack ports are full and the picker was opened for one unlinked machine (`openNetPick([m.id])`), startNetGroup trims the list to 0 and shows "Spunta almeno una macchina" although the machine is ticked. Fix: toast "Porte del rack finite" when `ms.length` was > 0 before trimming.

[minor] index.html:2436 (drawNetPick) - only the first 12 machines are drawn (`ms.slice(0,12)`) but "Tutte" selects every machine id and the default pick can include machines beyond slot 12; the button count `sel.length` then disagrees with what is shown/linked. Fix: render all (scroll) or limit the pick to the shown ones.

[minor] index.html:2310-2316 + config.js:41 - boltsX allows up to 10 but beginPhase has only 8 spots (2 rows x 4 cols); n=10 shows 8 bolts while par stays n*parBolt (too generous). Fix: clamp config max to 8 or add spots.

[nit] index.html:2230-2233 (cycleCrewB) - dead code (no caller). It would bypass staffCap and leave `cw.m`/`m.op` stale. Delete.

[nit] index.html:2540-2544 (cycleBench) - unreachable code after `return;`; `spareBench = []` (line ~2560) is dead; `coming` in drawLedger (line ~2672) unused; `x;` stray statement in drawNetPick (line ~2428). Cleanup.

[nit] index.html:2644+ (drawLedger) - forecast `inc / el * left` with `el = max(1, d + dayPhase())`: on day 1 one shift of sales is multiplied by 29, so "Previsto" and "Da tenere da parte" swing wildly early in the month. Wages are paid on day 1 of the NEXT month (book() rolls the ledger first) while the text says "a fine mese"; last month's "uscite" omits them. Fix: wording or book the wage into the closing month.

[nit] index.html:2297-2301 (mgPct) - e <= par returns 100; division by (lim - par) is safe because limitMult min is 1.5. Verified no NaN, no value above 100, none below pctFloor. (No finding; recorded as checked.)

## Checked and fine (no finding)
- Money cannot go negative: buy/placeAt/pzBuy/upgradeTool/replaceMachine all check coins; payWages clamps (but see wage finding). whTake/stock never negative; sell() cannot sell non-existent pieces.
- Double-spend: perk purchase guarded by perkState 'own'; pzBuy guarded by P.building; new site guarded by siteProgress; placeAt clears `state.placing`.
- Tokens: +1/level, +2 on every 5th level, +2 per site; 49+10+8 = 67 >= 66 nodes at maxLevel 50. Load keeps `tokens` as saved; `tok5` flag prevents double bonus.
- Power: checked at buy time (placing cleared on site switch, line 2973), cap only rises. Moving does not change draw.
- Minigame cannot be quit during play (Escape only closes intro/how, line 6101); world is paused while mg is open (updateMinigame branch at 6121), so selling/removing a machine mid-minigame is not reachable.
- Syntax: no `??=`, `||=`, `.at(`, `replaceAll`, `structuredClone`, `hasOwn`; one `??` (line 2282 area, `m.pct[0] ?? ...`) is Chrome 80-safe. No `?.` in range.

## Hardcoded gameplay numbers that belong in config.js
- 1679 MK_POW [1,1.6,2.2,3.2,4.5]; 1904 MK_T, MK_Q, MK_COST (the Mk tiers: speed, quality, price).
- 1680 eco perk 0.8; 1895 qualPerk 0.67 factor; 1896 bench 0.7; 1897 magSpeed 1.25/1.25/1.3; 1898 barCost 0.6/0.8; 1899 delivery 0.5/0.6; 1900 shelf 1.5/1.5; 1901 break 0.6/0.6/0.5; 1902 age 1.5/1.5; 1903 net perk 0.05/0.05. Perk descriptions (lines ~1940-1975) repeat the percentages as text, so they drift when tuned.
- 383 (+2 tokens per site) and 2095 (every 5th level gives 2) - token economy; 2089 text repeats it.
- 1908-1915 ZONES level gates 3/15/25/35 and perk node levels `U+2..U+12`, 2310 minigame grid 10x5, 2354 and 2525 penalty factors 0.25 and 0.3 of mgPenalty (also in intro text).
- 2095/2113 goal coin multiplier `1 + floor(n/3)`; month length 30 days in ledger/payWages (calendar, low impact).

## Mid-line `//` comments
- Trailing `//` after code on the same line: 102 in range 1561-2800 (plus 35 full-line). None has code after the `//` (checked with a string-aware scan), so no code is swallowed. Examples: 1570, 1571, 1638. Two mid-line block comments `/* */` followed by code at 2721 and 2727 (safe form, but not the usual style).
- All comments checked are in English.

## Not reviewed / uncertain
- Old saves without `tokens` get `level-1` tokens regardless of perks already owned (index.html:436); I did not know whether such perks can exist, so no finding.
- Whether hitButtons can really receive two taps in one step depends on device frame stalls; code path (taps.splice, stale ui) is confirmed by reading, not by running.
- Soft-lock by age: one machine marked 'old' (maxAge 120 days) with coins < 0.6*cost cannot be replaced; selling gives only 0.5*cost, but any other machine or stock gives an exit. I could not build a realistic reachable case, so dropped.
- Haul/idle/IT worker code (1700-1850) and the lesson code at 3456-3731 were read only for context; no run-time test of pathing.
- netFault trigger, autoOrder, store/jobs, drawHowTo are outside my units.

## Appendix unit-GH

# Review: units G (2799-3731) and H (3732-4800), fabbrica-cnc/index.html

Method: read both ranges in full. Cross-read the callers I needed: text()/hitButtons()/pointer input/Escape handling/reset()/scenes.play/move/intro. `node --check` on the extracted script passes. Nothing was run in a browser, so pixel widths are estimates (bold 13px Trebuchet is about 0.55em per character) and are marked as such.

Scale facts used below: the layout is a fixed 1280x720 scaled by k = min(w/1280, h/720). A 640x360 phone gives k=0.5, a 915x412 phone gives k=0.57, and a 4:3 iPad (1024x768) gives k=0.8 (not "SMALL", since phoneBelow=0.8, with vertical letterbox). At phone size, text() grows any size below 16 to min(16, size*1.45).

## Findings

[major] index.html:76-84 (text(), used by every HUD and panel in G) - Text is far too small on a phone. After the phone growth, almost everything is 16 logical px. At k=0.5 that is 8 CSS px (about 1.3 mm cap height on a 5-inch screen). The 9px "CAPO" tag (4060) becomes 13 logical = 6.5 CSS px, and size 10 becomes 14.5 = 7.3 CSS px. Even the 28px coin counter is only 14 CSS px. Sizes <=13 in unit G: 9 x2, 10 x30, 11 x15, 12 x16, 13 x16 (call-site count). Unit H: 9 x3, 10 x10, 11 x1, 12 x5, 13 x2. Scenario: Pixel-class phone, open Negozio -> the card lines (size 11-13, e.g. 3041-3042) render at 8-9 CSS px -> unreadable for most players. Fix: for SMALL use a floor of about 24 logical (12 CSS px at k=0.5) and give panels a phone layout with fewer, larger rows. A bigger phoneMinText alone will overflow the current rows.

[major] index.html:2927 + 6131 - The bottom bar background (`rrect(-4, y0, W+8, ...)`) is not a hit area, so taps on dead space in the bar (gaps, separators, the strip beside "Menu", x=110..120, or the empty strip beside the site switch) fall through to worldTap() for the world drawn under the bar. Scenario: tablet or desktop (k>=0.8, so the phone tap-slop in hitButtons() is off), demolish tool active (`state.tool==='demo'`, button "Fine demolisci"). Tap the separator at x~548,y~660 -> worldTap -> toolTap(c,r) -> demolish() of the machine or object under the bar, with no confirm. With `state.placing` active the same tap cancels the placement ("Piazzamento annullato") or places the machine under the bar. Fix: register `btn(0, y0, W, BAR_H, ()=>{})` before the bar buttons so it acts as an inert blocker.

[major] index.html:3213 - `routes.slice(0, 7)` hides every route after the 7th. routesOf() returns one "feed" route per staffed machine plus "sell" routes, so 8+ routes is normal with 6-7 staffed machines. Scenario: 10 staffed machines (about 11 routes), open Percorsi of a warehouse worker, untick "Tutti i percorsi" (cw.routes=[]) -> only the first 7 rows can be re-ticked. The other routes can never be given to this worker, and jobNeeds() will report "nessun magazziniere fa il percorso X" with no way to fix it per worker. The panel (760x600) has about 34px spare below row 7. Fix: page or scroll the list (as drawCrew does with per=10), or shrink rows to 40px and add "<" and ">" buttons.

[major] index.html:3042 - The shop line 'Non c\'è spazio libero di questa misura' is 38 characters at size 11 (about 230px) in a 192px card, centred, with cards 204px apart. When no free cell exists, every unlocked card shows it, and neighbouring texts overlap by about 26px on desktop. On phone the size grows to 16 and is squeezed to 1.2x width (about 280px), so they overlap by about 75px and become unreadable. This is exactly the "full factory" state in which the player opens the shop. The disabled button already says 'Non c\'è spazio'. Fix: shorten to "Niente spazio" and wrap it with wrapText() in w-20.

[major] index.html:3047 - The label 'Corrente insufficiente' (size 14, about 170px by estimate, about 195px on phone after growth) sits in a button 152px wide (w-40). Scenario: power capacity exhausted -> the label spills past both button edges and over the card border. Fix: "Poca corrente" or `size:12`, or scale the font to fit as drawSiteSwitch does (2955).

[minor] index.html:3133-3135 - The hiring status line is 107 characters (about 765px at 13px) starting at P.x+40, but the "Assumi" button starts at P.x+696. Scenario: any hired worker -> the clause "totale N tra D giorni" is drawn under the button and hidden. Fix: put the line in two rows, or drop the "al mese a testa" clause.

[minor] index.html:2946 - Label 'Fine demolisci' (14 chars, about 104px estimated) in a 100px barButton. On phone it grows to 16px (about 119px) and spills about 10px each side over the neighbours' borders (the gap is 6px). Fix: "Esci" or "Finito".

[minor] index.html:3314 and 3273 - "✕" (stopLine) is a 28x28 button (14 CSS px visual on a phone) with no confirmation, 8px from "Migliora". Because the phone tap-slop snaps a tap near a small button to it, a tap on the card text within about 30 logical px of the ✕ stops the line (machines freed, routes reset, `cw.routes=null`). Same pattern: sellMachine (3451, "Vendi +N" sold at sellRefund < cost, with no confirm) and fireOne (3135, "Licenzia" next to "Assumi", 12px gap). Fix: two-tap confirm (as the title screen already does for "Nuova partita"), or move the destructive button away from its neighbours.

[minor] index.html:3299-3350 (drawLines, betterLine at 3314) and 3689-3730 (drawTutorial -> noahAdvice at 3994, called every frame once the goals are done) - Per-frame recomputation: betterLine() runs per line and per known recipe (up to 15 + 20 keys), each running linePlan()/freeFor() (filter + sort of the machines) and temporarily mutating `m.line`/`b.lines` (restored in `finally`, so it is safe but wasteful). With 6 lines and 20 machines this is roughly 60k operations plus Set/array allocations per frame, in the main play view, not just with the panel open. Also: fitsSomewhere() rebuilds its memo key every call (`Object.keys(F.grid)` plus a machines.map/join) 5x per frame in the shop (3012-3014), incomePerMin() filters and mutates state each frame (2126), and text() calls measureText on every small string on phones (80-84, about 100+ per panel frame). rrect() repaints about 700 wood speckles and 45 grain lines per frame on the 1060x580 shop frame (WOODS fills, 87-89). Estimate: 2-5 ms per frame on a 2015 phone. Fix: cache betterLine per (site, grid version, level), cache measureText per font+string, cache the wood panel into an offscreen canvas.

[minor] index.html:6045-6046 (scene `move`, the chapter transition) - For the first moveLength=9 s only Enter/Escape skip; taps are discarded (`taps.length = 0`) and the hint says "Invio per saltare". Scenario: phone, buy "Compra la sede" -> 9 s of unskippable flight at each of the 4 chapters, with no keyboard. Fix: allow a tap to skip (the intro already does at 6067), and show "Tocca per saltare".

[minor] index.html:4876-4877 - toggleTown() clears `placing/tool/demo/panel/sel` before `if (state.tween) return;`. Scenario: machine placing active, tap "Città" during the 0.45-0.6 s camera tween -> the placement is lost and nothing happens. Fix: move the early return above the resets.

[minor] index.html:3330, 3370, 2806 - Contrast: locked material chip text '#6b7178' on a dark card is about 2.8:1 (size 11 -> 8 CSS px on phone). Disabled-button labels '#b5bcc3' on '#59626b' are 3.2:1. Fix: lighten to >=4.5:1 (e.g. '#9aa4ad').

[minor] index.html:3678-3688 (drawConfig) and shop/crew - The "!" red dot on crew tabs, the red price on unaffordable items, and the red/green power line carry state mostly by colour, but each has an accompanying word, so this is fine. The one colour-only case is the dial minigame (3678: the green zone on the gauge versus the red needle), with shape cues absent. Fix: add a tick or label to the green zone (the how-to already explains it).

[nit] index.html:3732-3970 (unit H meadow: plan(), drawCheck(), drawMeadow(), drawOutside(), drawOverlaysOut(), drawWorldHUDBottom(), drawWorldShop(), outsideTap(), enterBuilding()/exitBuilding()) - This is dead code in the shipped flow. reset() (355-371) always creates a building and sets F, `exitBuilding()` has no caller, and openPanel('wshop') is only reachable through the B key with F==null. It carries latent bugs that never show: (a) plan() is called 5x per frame while dragging (drawOutside x3, drawOverlaysOut x2), and its `near` test is O(building cells x tiles) with `[...tiles]` re-spread and `split(',')` for every building cell. With areaBase=30 plus 12/level that would be up to 618 cells at level 50, so 5 x 600 x 400 = 1.2M splits per frame. (b) The world HUD (drawWorldHUDBottom, 3947) has no Menu, zoom or shop button, so touch players could not reach pause or the world shop. (c) A pinch with the draw tool active keeps `wallDrag` and commits a rectangle on release without a confirm (pointerdown 167, commit at 6122). Fix: delete the code, or if it comes back, memoise plan() per frame and add the missing buttons.

[nit] index.html:3443 (`const B = false ? [...] : [...]`), 3203 ("Prima disegna un capannone"), 4688 (`else if (false)` in drawTown's site loop) - leftover dead branches (the old "Migliora" sub-menu, the meadow text). Remove them.

[nit] index.html:2893 - The text "+N al minuto · bilancio ▸" is about 26-30 characters at 13px starting at x=66 in a chip 184px wide (x 14..250). Estimated 170-215px, so it can touch or exceed the chip edge for incomes >=100 (not measured).

[nit] index.html:2918-2924 - The key badges (Q, U, R, K, S, E, B) at 11px on the bottom-bar buttons are meaningless on touch and add clutter at 8 CSS px.

## Checks that came out fine (no finding)

- Panel heights: all panels fit 720 (Squadra 640, Schema 650, Machine 490/560). Shop with 5 machine cards ends at x=1034 of 1060. Recipes (15 recipes = 8 rows, 5 material tabs) fit.
- panelFrame/minigame backdrops: hitButtons() stops at the first W x H button, so nothing below a panel is clickable. The close X has a 52x52 hit box (about 26 CSS px at k=0.5, enlarged to 44 CSS px by the phone slop).
- Escape closes panel/placing/tool and the minigame intro/how step; the pause toggles with Escape/P. There is no Android back-button handler in the repo (no `backButton` listener anywhere), so hardware Back exits the app instead of closing a panel; see "Not reviewed".
- Goal chain 0..11 and hints: every hint points at something registered in the same frame (ui.named is reset each frame at 6135, `N.shop` only exists when `!state.town`, and drawTutorial is skipped in town). Goals 8, 9, 11+ have no arrow but also no dependency on one. No soft-lock found. "Schema > Linee e ricette" (3717) matches the 'scLines' button at 2560.
- Noah: the open bubble (404 px wide, up to about 130 px tall at the bottom left) swallows taps meant for the world, but it auto-closes after guideFullSec=18 s and closes on tap. The "!" bubble re-opens on every changed message; no input blocking beyond that. Intro skips on any tap, Enter, Space or Escape (6067).
- Town tile cache: key includes world seed, image loads, cheap flag and driveW; layout identity invalidates; eviction is by LRU (`tileKeep` 160 x 256 KB); zoom keeps one generation of old tiles and drops them once complete. The ground is static (no `t` or `state` use), so invalidation after building purchases is not needed. Sub-pixel offset stays constant because the town camera is snapped to low-res pixels (6135) in non-CHEAP mode.
- Syntax: no `??=`, `||=`, `&&=`, `.at(`, `replaceAll`, `structuredClone`, `roundRect`, private fields or other Chrome >80 syntax in 2799-4800. `?.`/`??` (4325, 4354) are Chrome 80, `flatMap` 69.
- Mid-line `//`: 252 lines in 2799-4800 end with a trailing `// comment` after code (tokenised, strings excluded). Examples: 2811 `btn(0, 0, W, H, () => {}); // blocks taps below the panel`, 2843 `if (key === 'W') { // wrench`, 2848 `} else if (key === 'C') { // crimper pliers`. None has code after the `//` (so nothing is swallowed), and mid-statement comments use `/* */` (3010). Comments are English.

## Not reviewed / uncertain

- Every pixel width is an estimate; no browser or canvas was available to run measureText.
- Safe areas: index.html has no `viewport-fit=cover` and no `env(safe-area-inset-*)`, and the canvas touches the screen bottom (bar buttons end at y=712 of 720). Whether the Capacitor wrapper insets the WebView (iOS home indicator, Android gesture bar, notch on 19.5:9 pillarboxes) is not visible in this repo, so I cannot say it is a bug.
- Android hardware Back: the Capacitor App plugin config is not in the tree; if no `backButton` listener exists in the native shell, Back closes the app while a panel/minigame is open.
- Input handlers (pointer tap threshold 10 logical px = 5 CSS px at k=0.5, so finger jitter cancels taps on phone) are outside G/H; flagging for the owner of that unit.
- townTap/townSpots (4896+), drawClock/drawStatusStrip, drawBugGame, and the world drawing code in other units were not read.
- Whether `stopLine`, `sellMachine`, `fireOne` have an undo elsewhere (none seen).

## Appendix unit-IJ

# Review units I and J (index.html 4795-6272, config.js read for tunables)

Method: read by ranges; whole-script `node --check` passes; mid-line `//` scan by script (strings skipped); every finding re-read at the cited line.

## Findings

[major] index.html:5373 - A mid-line `//` swallows code: `... never out over water if (fade <= 0) return; ctx.save(); ctx.globalAlpha = fade;` is all comment, but drawTruck still runs `ctx.restore()` on line 5374. Scenario: any delivery lorry on screen (every order, auto or manual) -> drawTruck calls restore() with no matching save() -> it pops drawWorld's own save() (the camera transform) -> every object sorted after the lorry in `objs`, plus darkenOutside/PZ_SIGNS, is drawn without the camera transform (wrong place or off screen) until the lorry leaves. Lorries also never fade at the lane ends (fade is computed and unused). Fix: put the comment at the end of the line or in `/* */`, restore `if (fade <= 0) return; ctx.save(); ctx.globalAlpha = fade;` on its own statements.

[minor] index.html:4991,4996,4997,5002 - `ctx.roundRect` (Chrome 99, Safari 16) used in drawTitleCartoon with no polyfill; Android WebView 80 / iOS 13 throw TypeError. Scenario: menu pictures fail to load (`bad('menu_town.jpg')`) or hdArt=0 -> title falls back to the cartoon -> exception every frame, title screen dead. Fix: use rrect() (already in the file) or a path helper instead of roundRect.

[minor] index.html:5571 (also 410 and elsewhere) - `??` is fine for Chrome 80 but not for iOS 13.0-13.3 (Safari 13.1+). Scenario: iOS 13.0-13.3 device -> script syntax error, nothing runs. Fix: `x != null ? x : d`, or raise the iOS minimum to 13.4.

[minor] index.html:5876 - startSkip has no `day > dayNum()` guard. Scenario: open Calendar, pick tomorrow, leave the panel open until the next 08:00 (time keeps running with a panel open), press Simula -> `S.to` is in the past, runSkip ends at once, `skipLast` is set -> the 60-day cooldown is spent for 0 days simulated. Fix: `if (day <= dayNum()) return toast(...)` before setting skipLast; clear calPick in onNewDay.

[minor] index.html:5880 - skipBudgetMs is per runSkip call, but tick() (6233-6236) runs up to 15 steps per frame (0.25 s clamp) and each step calls runSkip. Scenario: phone, skip of 15 days (about 59k world steps at 1/60 x 8) -> first frame is slow, acc grows toward the 0.25 s clamp, 15 x 12 ms = 180+ ms of simulation per frame -> about 4 fps, the "Ferma qui" button barely responds. Fix: keep one shared per-frame deadline (a module-level `skipFrameStart`), or run skip only on the first step of a tick.

[minor] index.html:6100-6103,6064-6065 - the `move` and `intro` scenes do `state.t += dt*0.3` without going through updateWorld, so onNewDay / endShift / shiftStartFor are never fired for the days or shift edges crossed. `move` has no timeout: it waits for a tap. Scenario: buy a site at 15:59 (or with state.t about 2.7 s before day 30), wait on "Tocca per entrare" -> the 16:00 end of shift and the day-30 payWages are skipped (free month), machines miss a day of ageing. Fix: advance time only through updateWorld, or run onNewDay/endShift when the day or shift changes in these scenes.

[minor] index.html:5385-5393 vs 5273,5352 - a lorry that has unloaded (ph 'leave', about 0.8 s) still counts in onOrder() and is serialized as an order (save() filters `ph !== 'out'`). Scenario: lorry unloads 20 bars, autoOrder/orderBars -> save() fires in that window (the unload branch calls autoOrder right away), or the 5 s autosave lands there -> on reload an order `{at:0}` re-delivers the same 20 bars (free, capped by room). Also autoOrder's `coming` double counts those bars so the reorder is skipped. Fix: filter `ph === 'in'|'back'|'unload'` in both onOrder and serialize/autoOrder.

[minor] index.html:5253 - tune.deliveryHours has min 0 in config.js:319 and supHours divides by it (5253): `h * deliveryE() / 0` = NaN. Scenario: designer sets deliveryHours 0 -> every order gets `at: NaN`; `o.at <= state.t` and `o.at > state.t` are both false, the order is never delivered and never removed, onOrder counts it forever -> "magazzino pieno" after a few orders and coins lost. Fix: raise config min to 0.5, or `supHours = SUPPLIERS[si].h * (PK(..)...)` without the division.

[minor] index.html:5678-5684 (storeToJob) - `s.v -= per * n` leaves fractional values (v 10, n 3, take 1 -> 6.667) while storeTake rounds. Scenario: send a partial lot to a job, then Vendi the remainder -> `state.coins += 6.666...` fractional coins stored in the save. Fix: `s.v = Math.round(s.v - per * n)` as storeTake does.

[minor] index.html:5581-5590 (acceptJob) - no check that `o` is still in J.offers. Scenario: two taps on "Accetta" processed before the next redraw (taps queue, buttons rebuilt only per frame) -> the same offer is pushed twice into `active`; both can complete and pay twice (and use two of the 3 slots). Fix: `if (!J.offers.includes(o)) return;` at the top. Same for rejectJob (harmless).

[minor] index.html:5591 dropJob - pieces already credited (`o.done`, taken from the stores at accept time via storeTake) vanish when the job is dropped; no refund to the store. Scenario: accept with 20 stored pieces (done 20), drop -> 20 pieces lost. Fix: return `done` to the store of F (storePut loop) or warn in the toast.

[minor] index.html:5656 sell()/storePut flow - pieces set aside give no XP and are sold later by storeSell without addXp (storeSell 5666). Scenario: keep = ON for a piece, sell the lot from the store -> coins but zero XP for those pieces versus normal sales. Fix: addXp in storeSell, or document.

[minor] index.html:6264-6270 + 357 - test hooks are always exposed (`window.game` is defined whatever the URL; only the loop start depends on `manual`), and URL params change behaviour in release: `?scene=` is not validated (`?scene=bogus` -> `scenes[scene]` undefined -> TypeError every frame, blank canvas; `?scene=move` / `?scene=pause` crash on missing `state.move`), `?seed=` / `?world=` override rng and world seed on every reset (including when load() calls reset()). Scenario: only reachable by editing the URL (not in the Capacitor app); saves are not broken (worldSeed is saved, load restores it; `?world=Infinity` is saved as null -> world 0). Fix: whitelist scene values; gate `window.game`, `seed`, `world`, `scene` on a build flag or `manual=1`.

[minor] index.html:429-431 (outside range, seen while checking save between sites) - load() is only try/catch around JSON.parse; a parseable v:9 save with a missing field (`{"v":9}`) throws at `for (const bd of d.buildings)` after reset() ran -> "Continua" is dead (throws again on each tap); only "Nuova partita" works. Also rng state is not saved: reset() re-seeds from `?seed`/CONFIG.seed on every load, so the break/offer rolls after each app start follow the same sequence. Fix: wrap the body of load() in try/catch returning false; store `seed` in the save.

[nit] index.html:5067,5069 - dead code: `if (false) { }` and `if (true) { toast; return; }` leave an unreachable bench-cycling branch that still references MATS[1].lvl. MAX_OFFERS (5546) is unused; `nextIn` (5625) is computed and never used.

[nit] index.html:6126 vs 6107 - Escape during a skip never reaches `endSkip(true)`: the first line of play.update turns Escape into pause (no panel open). Only KeyF stops it. Also KeyB/KeyQ/KeyT etc. (6111-6118) still open panels during a skip.

[nit] index.html:5097,5880-5884 - runSkip sets `state.speed = tune.skipSpeed` and restores it after the loop with no try/finally: an exception inside updateWorld leaves speed at 8 and F pointing at another site (updateWorld 5084 also swaps F without finally).

[nit] index.html:5924 - `state.siteToldDone` is not in serialize(): after every app start the "sede pronta" toast fires again at the next morning.

Hardcoded gameplay numbers that belong in config.js (all with line numbers):
- 5226-5237 MATS price/val/lvl and 5238-5249 SUPPLIERS f/h tables; 5252 weekly swing `0.75 + 0.5*h` (+-25%) and floor 0.1 (5251).
- 5555-5568 job generation: qty formula `4 + level*0.5 + rng*6`, `/ (len*0.6)`, min 4, big client 18% and x1.8 qty, x1.35 reward, reward multiplier 1.4-2.0, XP `12 + len*10`, `0.8 + level/20`, x1.25; 5572 locked offer 12% / 4 days / qty 10.
- 5543-5546 repLevel (3 jobs per star, levels 10 and 25), maxJobs/maxOffers, MAX_JOBS.
- 5794-5800 / 5835 / 5918: 30-day month, 7-day week, WORK 0.8 (also nightK 0.72/0.95), `% 30` wage day.
- 5093-5097 crew re-sort every 2 s, autosave every 5 s, speed caps 3 and 2 for Noah/clerks; 5362 truck speeds 3.2, 1.4, 2; 5327 `ph:'in' r: -10 - n*4`.
- 4797-4825 site/tier rects (HOME at 4068 duplicates TIERS[0].site).
- 6064/6101 `state.t += dt * 0.3` in intro/move.

Mid-line `//` comments (code swallowed on the same line): 1 real hit in 4795-6272, at 5373 (the finding above). The scan also found 170 trailing `//` comments at end of code lines, all harmless. No other line had code after a `//`.

Checked, no problem found:
- Price model: stateless hash of (week, supplier, material), so no drift state; swing is exactly [0.75, 1.25] x base x supplier factor; floor 0.1; cannot reach zero, go negative or explode over any realistic number of weeks (hash arguments stay below 2^53 up to about 700k weeks).
- Order flow: orderBars clamps to `cap - stock - onOrder` and checks coins before paying; auto-order only fires below `autoBelow` of the share and cannot exceed capacity, so no reorder loop drains money beyond one capacity of bars. There is no cancel feature.
- Jobs: no deadlines, so no impossible or failing jobs; rewards (1.4-2.0 x value, plus the normal sale since jobDeliver does not remove the sale) exceed cost; unlock-level filtering ensures a recipe can be built. Locked offers cannot be accepted.
- Store: storeSell/storeToJob/storeTake all check `s` exists and counts; no selling of missing pieces.
- Loop: tick clamps frame time at 0.25 s (max 15 steps per frame), no spiral of death; after an hour in the background the game just continues (no catch-up, no offline progress); iOS timer pause is harmless.
- Skip: wages cannot make coins negative (payWages caps at available coins; shortfall is simply forgiven, no consequence); each step spans 0.133 s so no day/shift edge is skipped; save() mid-skip stores a consistent state (skip object is not serialized); onNewDay ages machines day by day.
- Scenes: pause during a minigame resumes correctly; pause/KeyP has no double toggle (hit.clear after every step); goToSite from town replaces the tween and resets icam correctly.
- Syntax newer than Chrome 80 in 4795-6272: only `roundRect` (above) and `??` (iOS note); no `?.`, `.at()`, `replaceAll`, `flat`, class fields or `||=` found.

## Not reviewed / uncertain
- Lines 5-4794 and drawing code details (draw* bodies) were read only for logic, not for visual correctness; HD sprite paths not checked.
- recipeVal / MAT_RECIPES values were not read, so job reward versus material cost per piece is unverified numerically.
- Whether the calendar button / HUD is reachable while `state.mg` is active (skip running together with a minigame) was not verified.
- payWages / unpaid-wage consequences, updateFactory behaviour at speed x40 (config max) and the machine-break rate calibration were not examined.
- The double-tap duplicate accept depends on how the input layer queues taps (not read); treated as plausible, not proven.

## Appendix unit-L

# Unit L review: Capacitor shells (apps/workline-factory and workline-factory-ios)
Read-only. Nothing built; Xcode, device and Play Console items are marked UNVERIFIED.
Paths: (a)=/home/user/Claude-Code-Game-Studios/apps/workline-factory, (b)=scratchpad/workline-factory-ios (commit 643ff8e).

[major] (b) ios/App/App/Info.plist (whole file), (a) same - no app-level PrivacyInfo.xcprivacy anywhere (find returns only Capacitor's and CapacitorCordova's own manifests in node_modules; both podspecs ship theirs as resources). Scenario: Capacitor 6.2.3 frameworks carry their own manifests, so the upload probably passes ITMS-91053 for them; but the app target declares nothing, and Xcode's "Generate Privacy Report" / App Store Connect treat the app as having no declared data collection or required-reason APIs. If any later plugin or code calls UserDefaults/file timestamp/disk space APIs without a manifest -> ITMS-91053 "Missing API declaration". Fix: add ios/App/App/PrivacyInfo.xcprivacy (NSPrivacyTracking false, empty collected data, empty accessed API types) and add it to the App target in project.pbxproj (needs Xcode to add cleanly). UNVERIFIED whether App Store accepts without it.

[major] (b) README.md:9 and (a) README.md ("the screen stays on while playing") - claim false on iOS. Scenario: Android MainActivity sets FLAG_KEEP_SCREEN_ON, but AppDelegate.swift has no `UIApplication.shared.isIdleTimerDisabled = true`, the game uses no Wake Lock (grep: no wakeLock), and no keep-awake plugin is installed. Idle iPhone dims and locks after 30 s-5 min without touches (a relaxing game with few taps) -> game pauses mid-session, user sees it as a bug. Fix: set isIdleTimerDisabled = true in didFinishLaunching (and re-set in applicationDidBecomeActive), or delete the claim.

[major] prototypes/fabbrica-cnc/index.html:427 (save), 6269 - save only happens on events (59 call sites: new site, hire, perk, level...). No `pagehide`/`visibilitychange` handler, no timed autosave (grep). Scenario: player builds machines for 20 min with no level-up, iOS suspends then kills the app in background (memory pressure) -> progress since the last event is lost. README line 15-16 asks the tester to verify this, so it is untested, and the answer is likely "loses it". Fix: call save() on visibilitychange(hidden)/pagehide and every ~30 s.

[major] same file:427-454 - save lives only in localStorage (key fabbricaCNC_v9), no export/import/backup (grep: no Blob/download/export). Scenario: WKWebView localStorage in an app is normally durable but iOS can purge app Library/WebKit data on low storage, and deleting/reinstalling the app, Android "clear storage", or a new phone without backup loses a many-hour save. Android allowBackup=true restores it only via Google backup, iOS only via iCloud/iTunes device backup. Fix: add a "copy/paste save code" export+import button; optionally mirror the save to @capacitor/preferences. UNVERIFIED on device.

[major] (a) android/variables.gradle:4, :3 - targetSdk 34, compileSdk 34. Scenario: Play Console requires new apps/updates to target API 35 (since Aug 2025) and, per the usual yearly schedule, API 36 from Aug 2026; today is 2026-11-29 -> upload of this AAB rejected ("target API level too low"). Capacitor 6 officially supports 34; raising it means Capacitor 7 (compileSdk 35) or beyond, which also moves minSdk to 23 (drops Android 5.1, the stated floor, API 22) and wants AGP 8.7+, Gradle 8.11+. Fix: decide between "Play Store needs Cap 7+ and minSdk 23" and "sideload APK only"; update README/spec. Play requirement dates from memory: UNVERIFIED.

[major] (a) android/app/src/main/AndroidManifest.xml:4 + capacitor.config.json:7-9 - minSdk 22 with `minWebViewVersion: 80`. Scenario: Android 5.1 phones ship WebView ~39 until updated; if Play Store/WebView cannot update (no Google services, old Chinese ROMs), Capacitor shows the "update WebView" page, never the game. Accepted by design, but the README's table "Galaxy S6... and later" overstates: S6 only works after a WebView update. Fix: README wording.

[minor] (b),(a) ios/App/App/Info.plist:29-32 - UIRequiredDeviceCapabilities = armv7. Scenario: minimal impact on iOS 13+, but all supported devices are arm64; Apple templates now use arm64 and armv7 is stale (ITMS warnings are not raised today). Fix: replace with arm64.

[minor] Info.plist:43-46 - UIStatusBarHidden=true with UIViewControllerBasedStatusBarAppearance=true: the key is ignored when view-controller-based; Capacitor's controller does not hide it. Scenario: on iPad (and iPhone with notch rules) landscape the status bar may overlay the top of the canvas; capacitor.config StatusBar "overlaysWebView/style" is Android-only in plugin config (iOS ignores overlaysWebView), and the plugin is not imported in JS so config does nothing. Home indicator also not hidden (needs prefersHomeIndicatorAutoHidden in a subclass of CAPBridgeViewController). UNVERIFIED visually. Fix: set UIViewControllerBasedStatusBarAppearance to false, or subclass controller.

[minor] (b),(a) package.json deps: @capacitor/screen-orientation, @capacitor/splash-screen, @capacitor/status-bar installed; grep of game index.html finds no use of Capacitor.*, ScreenOrientation, StatusBar, SplashScreen.hide. Scenario: splash auto-hides after launchShowDuration 600 ms (works, native); orientation is enforced by Info.plist/manifest instead; the two plugins add pods/Gradle modules for nothing. Fix: remove screen-orientation and status-bar (and their Podfile lines) or use them.

[minor] (b) ios/App/App/Assets.xcassets/Splash.imageset - 9 PNGs, 3.7 MB, the same 2732x2732 file (604959 bytes) for 1x/2x/3x and light/dark, plus 3 duplicate splash-2732x2732*.png (41 KB). Scenario: app size +3 MB, no function loss. LaunchScreen.storyboard background is systemBackgroundColor (white in light mode) while the splash image is scaleAspectFill, so on non-square screens it is cropped, and the Capacitor config colour #141a2e is not used until the WebView loads -> brief white/dark flicker possible. UNVERIFIED. Fix: keep one image per slot or accept.

[minor] (b) ios/App/App.xcodeproj/project.pbxproj (lines 21-29) - references config.xml, capacitor.config.json, `public` folder that are gitignored (ios/.gitignore:12-13, App/App/public) and generated by `cap sync`. Scenario: user follows README order (npm ci, cap sync, pod install) -> fine; user opens Xcode first or runs only `pod install` -> build error "public/config.xml not found". README order is right; add a warning. No hard-coded team id, no /home paths, DEVELOPMENT_TEAM absent (grep), CODE_SIGN_STYLE Automatic, bundle id com.worklinefactory.game, IPHONEOS_DEPLOYMENT_TARGET 13.0 matches Podfile platform 13.0. No shared scheme committed (no xcshareddata/xcschemes): Xcode autocreates "App" on open; `xcodebuild -scheme App` from CLI/CI before first Xcode open could fail. Fix: none needed for the manual flow.

[minor] (b) ios/App/Podfile:1-16 - paths ../../node_modules from ios/App resolves to repo-root node_modules: correct for (b) layout (ios/App -> repo root) and (a) (apps/workline-factory/node_modules exists). OK. No Podfile.lock committed: pod versions of Capacitor float to node_modules version (fine, path pods).

[minor] (b) package.json / package-lock.json - caret ranges resolve to core/ios/cli 6.2.3, plugins 6.0.4/6.0.4/6.0.3. Lock pulls glob 9.3.5 and tar 6.2.1 with npm "deprecated" notices (lock lines 619, 1117; tar 6.2.1 carries known advisories fixed in 7.x, from memory). Both are dev-time CLI dependencies, not shipped in the app. Scenario: `npm audit` warns only; no runtime exposure. Capacitor 6 is two majors behind by 2026 (7, and likely 8), so security fixes to the iOS runtime go to newer lines only. Fix: plan a Capacitor 7/8 migration before store submission. `engines` not set; README says Node 18+, CLI requires >=18: consistent.

[minor] (b) package.json:8 - script `update-web` plus README:35 `bash scripts/update-web.sh /path` both exist. `npm run sync` exists (npx cap sync ios). The README's `npx capacitor-assets generate` is not a dependency and not run here (assets already generated); `npx` would download it unpinned. Fix: say "already generated".

[minor] (b) scripts/update-web.sh:6-13 - failure modes. (1) `rm -rf "$here/www"`: `here` comes from `cd ... && pwd` under `set -e`, so an empty value cannot occur; safe. Runs fine from any cwd (uses $0). (2) one-shot-share.sh exits 5 when it leaves a tune.js reference ("found" rows); output is sent to /dev/null and `set -e` aborts silently with exit 5 and no message -> user sees nothing. (3) The build writes dist/ inside the main repo (side effect, gitignored? not verified). (4) www is deleted before the copy: a failed cp leaves www empty and the committed copy needs `git checkout www`. Fix: build to a temp dir, then swap; print a message on failure.
(a) scripts/copy-web.sh:4-7: same issues; additionally `root` is derived as ../.. so it only works at apps/workline-factory in the main repo (OK there).

[minor] (a) .gitignore - www/ and android public/ ignored (correct for build output); BUT (a) tracks no ios/App/App/Assets.xcassets? It does (filtered from my listing), fine. (b) .gitignore is missing `ios/App/Podfile.lock` handling (nothing wrong either way) and `*.xcworkspace/xcuserdata` is covered by **/xcuserdata/. In (b) `www/` is committed (14 MB, repeats each update in git history; acceptable but grows). Nothing sensitive committed; no generated capacitor.config.json committed (ios/.gitignore covers it).

[minor] (a) AndroidManifest.xml:4 - android:allowBackup="true", no dataExtractionRules/fullBackupContent. Scenario: Android 12+ lint warning; the save is restored on a new phone (a plus here), but any future sensitive data would be backed up. exported flags OK (only MainActivity exported=true with MAIN/LAUNCHER, provider exported=false). Permissions: only INTERNET (not needed by an offline app but required by Capacitor's local server? Capacitor uses a local https://localhost scheme via WebViewAssetLoader, so INTERNET is not strictly required; harmless; removing it makes the "offline, no network" claim stronger for store privacy forms). Cleartext: none, allowMixedContent false, usesCleartextTraffic default false at targetSdk 34. No custom usesCleartextTraffic. webContentsDebuggingEnabled not set: Android defaults to debug builds only; iOS Capacitor 6 reads ios.webContentsDebuggingEnabled and otherwise `isInspectable` follows its debug default (UNVERIFIED that release builds are not inspectable). (b) capacitor.config.json has no android block and no server/allowNavigation: nothing external is navigable, default is fine.

[minor] (b) Info.plist - no ATS exceptions (good), no usage-description strings (good, none needed), UIRequiresFullScreen=true (iPad opts out of Split View; correct for landscape-only; Apple warns it is deprecated, no rejection), iPad landscape-only orientations declared: App Store accepts only if UIRequiresFullScreen true (it is). UILaunchStoryboardName set. No UIApplicationSceneManifest (AppDelegate-based; fine on iOS 13-18; Apple has said scene lifecycle will be required in a future OS: UIKit warns from iOS 26 "will soon require UIScene"; UNVERIFIED how this affects 2026 submission).

[minor] (b) assets - icon-only/AppIcon-512@2x.png 1024x1024 8-bit RGB (no alpha): meets Apple's no-alpha rule. icon-foreground.png is RGBA (only used as Android adaptive, OK). Splash 2732x2732 RGB. Single-size AppIcon Contents.json (platform ios, Xcode 14+ format) fine for Xcode 15+. UNVERIFIED that the icon looks right.

[minor] game code - index.html:208-215 AudioContext resumed on first input (startAudio): iOS Safari/WKWebView unlock needs a user gesture; `window.GAME_AUDIO` exists too. Scenario: iPhone silent switch mutes WebAudio (it does for AudioContext in WKWebView, unlike media playback) -> no sound with the ringer off; and audio after backgrounding stays "interrupted" (state not 'suspended', resume() not called on visibilitychange) -> sound can stay dead after a phone call until app restart. Fix: resume on pointerdown always and on visibilitychange. UNVERIFIED on device. No fullscreen API, no navigator.vibrate, no wakeLock, no screen.orientation use (grep): nothing to break; no network fetch/XHR/http(s) refs in index.html. viewport meta lacks viewport-fit=cover: with contentInset "never" on notch iPhones the canvas stops at the safe area? (UNVERIFIED; no env(safe-area) use either), so side letterboxing is likely and the UI is not under the notch; touches near the home bar edge may trigger iOS edge gesture.

[nit] (a) README.md "Status": cites evidence/changes.tsv iteration 122 - not checked. (b) README.md:14 says `npm ci` and `npx cap sync ios` ran; node_modules and ios/App/App/public absent from the commit as expected; consistent.

## Not reviewed / uncertain
- Everything requiring Xcode/device: build, signing, icon rendering, splash flicker, status bar, notch layout, audio behaviour, storage eviction.
- Play and App Store policy dates/behaviour quoted from memory (target API 35/36, ITMS-91053, UIScene requirement).
- Gradle files beyond variables.gradle/build.gradle excerpts; Android res assets sizes; adaptive icon files.
- Full pbxproj build phases (only grepped keys); Main.storyboard.
- Whether prototypes/fabbrica-cnc/dist is gitignored; contents of www/ beyond top level; the 59 save() call sites individually.
