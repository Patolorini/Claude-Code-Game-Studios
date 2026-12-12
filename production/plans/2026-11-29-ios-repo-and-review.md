# Plan: separate iOS repo, full code review, critical game-mechanics review, skill shortlist

Written 2026-11-29 by Sonnet 5.5 with Opus 5.5 as advisor. This plan is meant to be executed later, by a fresh
Sonnet session working in advisor mode with Opus. Nothing in it has been executed yet. Paths are relative to the
repository root of `Patolorini/Claude-Code-Game-Studios`, branch `claude/epic-brahmagupta-b2evcr`.

Language: talk to the user in Italian, terse (the `caveman` skill is the standing reply style). Files stay in normal prose.
Commits: Conventional Commits, trailer lines as given by the session reminder, never a model ID in the message body.
Commit, push and republish only when the user writes "Salva".

## 0. Terms to confirm with the user first

There is no server. The game is one HTML file (`prototypes/fabbrica-cnc/index.html`, 6272 lines, about 477 functions)
plus `config.js`, with saves in `localStorage` only (no `fetch`, XHR or WebSocket anywhere). So:

- "Backend" in this plan means the simulation and rules: state, economy, production, power, jobs, calendar, the
  `serialize()` / `load()` save path (format `v: 9`), and the Capacitor shell. 
- "Frontend" means rendering (canvas, isometric drawing, sprites, ground tiles), UI panels and HUD, input, audio,
  and performance.

If the user meant something else (for example a future online backend), stop and ask before doing section 2.

## 1. Separate iOS-only repository

### 1.1 What the user must do (cannot be done from this container)

The GitHub MCP is retired, `gh` porcelain is refused, `create_repository` is out of scope, and `add_repo` only attaches
repositories that already exist. So:

1. The user creates an EMPTY private repo on GitHub, suggested name `Patolorini/workline-factory-ios`, no README,
   no license, default branch `main`.
2. The user says it is ready. The executor attaches it with `mcp__claude-code-remote__add_repo` (owner, repo,
   `access: "push"`), then clones it into a new empty directory outside the main checkout.
3. Pushing to the new repo's `main` needs the user's explicit OK in that session.

### 1.2 What goes in the repo

The iOS project cannot stand alone: `ios/App/Podfile` resolves `../../node_modules/@capacitor/*`, and `ios/` needs the
web build. Keep the same layout as `apps/workline-factory/` so those relative paths stay valid. The new repo root is
the contents of `apps/workline-factory/` minus `android/`:

```
package.json, package-lock.json, capacitor.config.json (drop the "android" block)
ios/                      (App, App.xcodeproj, App.xcworkspace, Podfile, capacitor-cordova-ios-plugins)
assets/                   (icon and splash sources)
scripts/update-web.sh     (new, see below)
www/                      (COMMITTED here: the built game, about 13 MB of pictures plus index.html and config.js)
README.md                 (rewritten for iOS only)
.gitignore                (node_modules/, ios/App/Pods/, ios/App/build/, DerivedData, xcuserdata, .DS_Store)
LICENSE or a "private" note, as the user prefers
```

Decisions already taken (do not reopen unless something breaks):

- `www/` is committed in the iOS repo, because that repo has no access to the game source. In the main repo `www/` is a
  build output and stays uncommitted.
- `scripts/update-web.sh` copies a built game into `www/`. It takes the path of a checkout of the main repo as its
  argument, runs that checkout's `bash .claude/scripts/one-shot-share.sh prototypes/fabbrica-cnc`, then copies
  `prototypes/fabbrica-cnc/dist/.` into `www/` and prints the file count. It must fail with a clear message if the
  argument is missing. It replaces `scripts/copy-web.sh`, which assumes it lives inside the main repo.
- Drop `android/`, `@capacitor/android`, and the `android:apk` script from `package.json`. Keep `@capacitor/ios`,
  `core`, `screen-orientation`, `splash-screen`, `status-bar`.
- `apps/workline-factory/` stays in the main repo for now (Android still builds from it). Remove the iOS parts from the
  main repo only if the user asks later.
- Copy with a plain file copy. `apps/` has one commit, so no history split is needed.

### 1.3 Steps and acceptance

1. Copy the files above into the clone. Edit `package.json`, `capacitor.config.json`, `.gitignore`, `README.md`.
2. Write `scripts/update-web.sh`, run it against the main checkout, confirm `www/index.html` and `www/config.js` exist
   and the file count matches `prototypes/fabbrica-cnc/dist` (about 234 files).
3. Run `npm ci` in the clone. Run `npx cap sync ios` (this works on Linux for the copy step; `pod install` does not).
   Check that `ios/App/App/public/` (or the current Capacitor 6 path) now holds the game.
4. `git status`: confirm no `node_modules`, no `Pods`, no build output, no secrets, no `.apk`.
5. README Mac steps: `npm ci`, `npx cap sync ios`, `cd ios/App && pod install`, open `App.xcworkspace`, set Signing
   Team and a unique bundle id if `com.worklinefactory.game` is taken, run on an iPhone or simulator (iOS 13 minimum).
   Say plainly that nothing iOS can be built or verified in this container, and list what was NOT tested.
6. Commit in the new repo with a message that explains the layout. Push only after the user's OK.

Acceptance: a fresh clone on a Mac, after the README steps, opens in Xcode with no missing file errors in the Pods or
`www` references. The executor cannot prove this here; the report must say "not verified on a Mac" and give the user
the three checks to run.

## 2. Full review of "backend" and "frontend"

### 2.0 Step zero: move the test harness into the repo

The tests that gave "ERRORS 0" all through iterations 105-133 live in the container scratchpad
(`.../scratchpad/qa.js`, `qa2.js`, `vis.t.js`, `walls.t.js`, `off.t.js`, `preload.t.js`, `r115/*.t.js`, and the helper
servers). The scratchpad is lost when the container goes away, and `evidence/` holds only some copies. Before any
review work:

1. Ask the user where to put them (suggestion: `prototypes/fabbrica-cnc/tests/`), copy the files that still exist,
   add a `README.md` with the command to start `python3 -m http.server 8765` in `prototypes/fabbrica-cnc` and the
   command for each script, and a `run-all.sh` that prints one line per script and exits non-zero on any ERROR.
2. If a file is already gone, recover it from `prototypes/fabbrica-cnc/evidence/iter*-check.js` copies, or note it as lost.
3. Run `run-all.sh` once on the current code and save the output as the baseline. Every later fix is judged against it.

### 2.1 Method

- Read by section, never the whole file. Use the section map below (from the `// ----` headers) and read each range
  with offset and limit. `validate-read.sh` refuses whole-file reads of big docs.
- Use the repo's own review tools before writing anything by hand: `/code-review`, `/perf-profile`, `/security-audit`
  (save tampering and `localStorage` input), `/ux-review`, `/balance-check`, and the agents `lead-programmer`,
  `performance-analyst`, `security-engineer`, `ui-programmer`, `qa-lead`. Spawn them in parallel only when their inputs
  are independent (units 2.3 A-H do not depend on each other).
- Every finding uses one format: severity (blocker, major, minor, nit), `file:line`, what is wrong, a concrete failure
  scenario with inputs and result, and a proposed fix in one or two lines. No finding without a scenario.
- The review does not change game code. Fixes are a separate step the user approves per group of findings.
- Output goes to `production/reviews/2026-11-29-code-review.md` (one file, one heading per unit).

### 2.2 Cross-cutting checks (apply to every unit)

- Determinism: `rng()` seeded use versus `Math.random`, `Date.now()` and `performance.now()` inside simulation code.
- State that can desynchronise: `state` fields written outside `reset()`, `serialize()`, `load()`; fields added in
  iterations 105-133 (`howSeen`, hair colour from crew id, `PX_FILES`, tile caches) and whether old saves load.
- Save safety: `load()` accepts only `d.v === 9`; what happens with a corrupt or hostile JSON, missing keys, huge
  arrays, NaN coins, negative stock. No version migration path today: decide if one is needed before any store release.
- Performance: per-frame allocation in draw functions, unbounded caches (`HAIR_TINT`, `TG` tiles, `CRL_MEMO`,
  `HD_IMG`), listeners never removed, time spent per frame at zoom out in a big town.
- Old-device budget: syntax newer than Chrome 80 (project rule; `??=` was already removed), canvas size limits on
  iPhone 6s class devices, memory with 200+ images decoded.
- Mobile input: touch targets under 44 px, pinch and drag conflicts, `pointercancel`, iOS safe areas, no hover-only UI.
- Accessibility basics: text contrast, text size on small phones, colour-only signals, sound-only signals.
- Comments: the standing rule says no `//` comment in the middle of a one-line statement. Count violations.
- Dead code and leftovers: unused assets in `PX_FILES` (for example `worker.png`, `forklift.png`, `assets/hd/`), unused
  config keys in `config.js`, functions with no callers (use `.claude/scripts/code-markers.sh` and grep).

### 2.3 Units (line ranges are from the current file; re-grep the `// ----` headers if the file changed)

| Unit | Lines (approx.) | Topic | Extra checks |
|---|---|---|---|
| A | 1-240 | Header, "built to be checked" hooks, screen scaling, input, audio | DPR and resize handling, pointer events, audio start on iOS (first touch), mute state saved? |
| B | 239-480 | Data tables, `reset()`, `serialize()`, `load()` | save versioning, migration, corrupt save, localStorage quota, storage blocked |
| C | 481-1064 | Camera, drawing primitives, machines, sprite and ground-texture loading, `hdImg`, `hairPic` | image preload failure, cache growth, canvas `getImageData` on `file://` (Capacitor uses `capacitor://`), taint |
| D | 1064-1560 | Factory floor, surroundings, arrival and departure, clerks | pathing, wall crossing, stuck workers |
| E | 1561-2270 | Workers, production, power, skill web, progress, actions | economy math, rounding, negative or overflow values, double-spend on rapid taps |
| F | 2270-2800 | Minigames, network, bug game, schema, ledger, power panel | tap-through between panels, penalty math, par times vs tool levels |
| G | 2799-3731 | UI widgets, HUD, panels, production lines, lessons | layout at 16:9, 19.5:9 and 4:3, overflow of Italian text, button hit areas, escape/back behaviour |
| H | 3732-4800 | Outside meadow, Noah and tutorial, intro flight, town ground cache | tutorial soft-locks, goal chain dead ends, intro skip |
| I | 4795-5260 | Story, five sites, town growth, world tap, scenes | save/load between sites, `goToSite` edge cases |
| J | 5226-6272 | Materials and prices, warehouse and office, client jobs, store, calendar, loop, check hooks | price drift, order flow, calendar skip with broken machines, fixed-step loop and frame clamp, background tab behaviour (iOS pauses timers) |
| K | `config.js` (335 lines) | All tunables | values with no effect, values never read, values that can break rules when edited, units and ranges documented? |
| L | `apps/workline-factory/` | Capacitor shell | `capacitor.config.json` (`allowMixedContent`, `webContentsDebuggingEnabled`, navigation allow-list), orientation lock, status bar, splash, no network permission, App Transport Security, privacy manifest needs on iOS, min versions claimed vs tested |

### 2.4 Deliverable

A single report: counts by severity per unit, the top ten findings overall, a fix plan grouped into batches (each batch
independently testable with `run-all.sh`), and a list of things NOT reviewed and why. The user picks which batches to fix.

## 3. Critical review of the game mechanics

Anchor everything to the prototype's own question, written on line 3 of `index.html`: "Does mounting, wiring and
configuring each machine with minigames, then discovering which order of machines makes the best piece, hold up as a
relaxing loop?" The review must answer that question with evidence, from the point of view of a sceptical player and a
sceptical designer.

### 3.1 Inputs

`design/game-brief.md`, `prototypes/fabbrica-cnc/brief.md`, `prototypes/fabbrica-cnc/config.js`,
`prototypes/fabbrica-cnc/evidence/changes.tsv` (133 iterations, one row each), the sections E, F, J above, and
`production/` if it holds playtest notes. Use the `game-designer`, `systems-designer`, `economy-designer`, and
`ux-designer` agents, plus `/balance-check`, `/playtest-report` and `/scope-check`.

### 3.2 Questions to answer

1. Core loop: what does a player do in the first 5, 30 and 120 minutes? Where are the decisions, and where is only waiting?
2. Minigames: three kinds plus bug hunt. Are they fun the tenth time? Time cost per machine versus reward, tool upgrades that
   shorten them, the technician and IT workers that remove them. Does automation erase the loop the question is about?
3. Economy: sources and sinks, price drift per week, margin per piece, break-even time per site, what happens at level 50
   ("Livello massimo"), whether money stops mattering. Build a small table from `config.js`, not from impressions.
4. Progression: five sites, skill web with tokens, machine generations, power from level 35. Pacing gaps, content droughts, cliffs.
5. Failure and pressure: breakdowns, power limits, client jobs and deadlines. Is there any way to lose or get stuck? Is it "relaxing"?
6. Information design: can the player see why a piece is good or bad, what limits production, what to do next? Noah's
   hints versus the real bottleneck.
7. Dominant strategies and exploits: calendar skip, price timing, selling versus storing, hiring cheap workers.
8. Scope drift: from `changes.tsv`, count how many of the 133 iterations changed rules or the loop versus visual polish,
   native packaging or tooling. State the ratio and what it says about where effort went.
9. Retention hooks for a mobile game: session length, offline progress, reasons to return, monetisation assumptions (none today).

### 3.3 Deliverable and verdict

`production/reviews/2026-11-29-mechanics-review.md` in normal prose with the numbers used. End with a proceed, pivot or
kill recommendation in the `/prototype` style, the three changes that would most improve the loop, and the three
things to leave alone. Facts from the code and config are marked as facts; opinions are marked as opinions.

## 4. Skill and plugin shortlist (research done, nothing installed)

Source: a read-only research pass on 2026-11-29. Stars are as GitHub displayed them that day. Last-commit dates could not
be verified for any repo. No SKILL.md or script was read, so risk notes come from READMEs only. The executor must read
each SKILL.md and any hooks before enabling anything, and must ask the user before installing.

Already installed in this project (do not install again): superpowers, frontend-design, design:design-critique,
design:accessibility-review, the 49 studio agents and 75 studio skills (balance-check, playtest-report, perf-profile,
qa-plan, code-review), the caveman skill.

| Candidate | Stars | What it adds | Fit | Risk or caveat |
|---|---|---|---|---|
| pbakaus/impeccable (the user's example) | 118.8k | 24 UI design commands: critique, audit, polish, harden, adapt, typeset, layout, animate, optimize, plus a 62-rule "AI-looking UI" detector. Install: `npx impeccable install`, then `/impeccable init` | High for HUD, menus and Italian copy; low for canvas drawing | Installs hooks that run even if commands are denied; first edit downloads an engine binary into `~/.impeccable/bin/`; anonymous telemetry (turn off with `npx impeccable telemetry off` or `DO_NOT_TRACK=1`); `live` Apply can start the `claude` or `codex` CLI with approvals and sandbox off (set `IMPECCABLE_LIVE_COPY_AGENT=off`). Use only critique, audit, polish. |
| anthropics/skills (example-skills) | 202.2k | Official examples, including webapp-testing (Playwright), frontend-design, canvas-design, skill-creator | High for webapp-testing | Folder contents not confirmed; read `skills/webapp-testing` first |
| obra/superpowers | 329.6k | TDD, debugging, review, verification | High | Already installed here |
| Donchitos/Claude-Code-Game-Studios | 41.4k | The studio template this repo uses | High | Already installed here |
| lackeyjb/playwright-skill | 3.3k | Agent writes and runs Playwright scripts | Medium | Overlaps with webapp-testing; install only if that proves insufficient |
| VoltAgent/awesome-claude-code-subagents | 26.8k | Subagents: accessibility-tester, performance-engineer, refactoring-specialist, game-developer, mobile-developer | Medium | README says they do not audit contents. Copy three files by hand after checking each `tools` field. Never use their curl installers. |
| capawesome-team/skills | 56 | Capacitor and Ionic skills (app-upgrades, platforms) | Medium for iOS packaging | Weak community signal. Copy single skills only. Do not enable its MCP or token features. |
| hesreallyhim/awesome-claude-code | 59.0k | Curated index | Medium | Index only; use it to find more |
| anthropics/claude-plugins-official | 48.6k | Official marketplace | Medium | Browse with `/plugin` Discover; contents not confirmed |
| wshobson/agents | 43.0k | 93 plugins, 199 agents, 185 skills | Low-medium | Too big; frontend, game, mobile and accessibility plugins not confirmed; part is commercial |
| openai/skills (develop-web-game) | 29.2k | Canvas game loop test idea with Playwright | Low | Deprecated repo, Codex syntax, skill location unverified |

Gaps found: no well-starred skill for game-balance review, iOS release, or accessibility. Covered by the studio's
`balance-check` and `playtest-report`, and by `design:accessibility-review`. Not yet searched: large-single-file refactoring,
canvas performance profiling, pixel-art pipeline. Star counts quoted elsewhere for other repos (Matt Pocock's skills 225k, the caveman repo 99.3k,
Anthropic skills 170k) come from a LinkedIn post, are unverified, and one conflicts with the 202.2k seen directly.

Recommended order if the user agrees: (1) impeccable, review-commands only, telemetry off; (2) anthropics/skills
webapp-testing; (3) the three VoltAgent agents copied by hand; (4) one or two capawesome Capacitor skills. Verify each
by running it once on a small target and reading what files and network calls it makes.

## 5. Order of work for the executor

1. Ask the user for the iOS repo (1.1) and for the test harness location (2.0). Both are quick answers and unblock the rest.
2. Harness into the repo and baseline run (2.0).
3. Section 1 (iOS repo), up to but not including any push.
4. Section 2 review units A-L, in parallel where independent, one report.
5. Section 3 mechanics review, one report. It can start in parallel with section 2 because it reads different inputs.
6. Section 4: ask which skills to install; install only those, one at a time, each verified.
7. Present all reports to the user; fixes are a separate round, batch by batch, each checked against the baseline.
8. On "Salva": commit plan, reviews, harness, `CLAUDE.md` caveman line and `.claude/skills/caveman/` (still uncommitted
   from the previous request, see `git status`), push, and update `handoff-fabbrica-cnc.md`.

## 6. Out of scope for this plan

Building anything for iOS on Linux, App Store submission, signing, any online backend, new gameplay, new art, spending
SpriteCook credits (50 left), and changes to the Android app.

## 7. Status log

2026-11-29, after the user's answers (repo: prepare it; tests: yes, move them; skills: the first two):

- Section 1: no GitHub repo could be created from the container. The iOS repo was prepared locally as a git repository with one
  commit (`workline-factory-ios.bundle`, 234 files in `www/`, `npm ci` and `npx cap sync ios` ran on Linux, nothing built in
  Xcode). The user still has to create the empty private repo and push the bundle: `git clone workline-factory-ios.bundle
  workline-factory-ios`, `git remote set-url origin <new repo url>`, `git push -u origin main`.
- Section 2.0: done. Tests are in `prototypes/fabbrica-cnc/tests/` (core six scripts, `sim/`, `r115/`, `run-all.sh`, README).
  Baseline run: all six scripts ok (`baseline-2026-11-29.log`). `walls.t.js` needs `sim/bot.js`, which is now copied too.
- Section 4: impeccable (copied from the repo's own `.claude/skills/impeccable`, no hooks and no subagents installed) and
  anthropics/skills `webapp-testing` are in `.claude/skills/`. The impeccable engine binary was downloaded once into
  `~/.impeccable/bin/` by its launcher (checksum-verified against `engine-checksums.txt`) and `impeccable detect` ran on
  `index.html` with no findings (exit 0; it is a canvas game, so this says little). Set `DO_NOT_TRACK=1` when using it.
- Not started: section 2 review units A-L and section 3 mechanics review (they follow in the next session).
