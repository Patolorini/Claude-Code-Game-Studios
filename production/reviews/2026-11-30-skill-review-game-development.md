# Game review with the `game-development` skill (antigravity-awesome-skills)

Installed from sickn33/antigravity-awesome-skills (MIT, 1,935+ skills; the `game-development` orchestrator and its 11 sub-skills, text only, 120 KB, no scripts) into `.claude/skills/game-development/`. The whole library was not installed: it would put thousands of skill descriptions in front of every session. Checked against its `web-games`, `mobile-games`, `2d-games` and `game-design` pages. Evidence: `prototypes/fabbrica-cnc/tests/r115/touch150.t.js`, the 50-game and 50-world results of 2026-11-30.

## Mobile (the game ships on phones, sideways)
| Check | Result |
|---|---|
| Touch targets at least 44 dp | **Partly fixed in iteration 151** (hit areas, shop stepper; worst case from 7-10 dp to 10-14 dp half-size, see `evidence/iter151-devices-touch.md`); a full 44 dp box still needs a phone layout. Before the fix: **fails.** On an 800x360 dp phone the 1280x720 screen is scaled 0.5: HUD speed buttons 29x20 dp, the three HUD toggles 20x19, the bottom bar buttons 50x41, the window close 26x26, shop tabs 93x20, the Mk level pickers 17x14, Compra 76x27, site arrows 17x41. Every screen has them (`ui.named` hit boxes, 11 screens scanned). |
| Visual feedback on touch | Not checked. |
| Avoid precise timing | The gauges minigame needs a tap in a moving window; there is no easy mode. |
| Orientation, safe areas | Landscape lock done; safe areas (`viewport-fit=cover`) not tested on a notched phone. |
| Pause on background | Done (`visibilitychange` saves; the loop ticks only while visible). |
| Battery / thermal | 60 fps always, also in pause and menus; no frame cap or quality step-down when warm. `adaptRes` lowers resolution only. |
| Store requirements | Not started: privacy labels, screenshots, target API (see the earlier review items 8-10). |

## Web / canvas
| Check | Result |
|---|---|
| Startup assets under 2 MB, load on demand | **Fails.** All 201 pictures plus machine art are loaded up front (16 MB of PNG in `assets`, `index.html` alone 676 KB, the APK 26 MB). No WebP, no staged loading. |
| Compress assets | PNG only; WebP would roughly halve it. |
| Audio unlock on first tap | Done. |
| Tab hidden pause | Done. |
| Object pooling / GC | Not measured; town tiles are pooled. |

## 2D
| Check | Result |
|---|---|
| Atlas | **Not used**: about 200 separate PNGs (more requests, more texture switches). Fine for a canvas 2D game at this size, but an atlas would cut load time. |
| Camera | Now fixed on the five sites in the city, free inside a factory; smooth. |
| Animation principles | Storekeeper lift uses squash and anticipation; no follow-through. |

## Game design
| Check | Result |
|---|---|
| 30-second loop | Action (buy, place, build) to reward (first coin) takes about 33 s in the recorded first run, including a lesson window: borderline but acceptable. |
| Flow / balance | In 22 of 50 simulated games the first shed's power cap stops buying machines by day 6 (frustration risk); a big commessa pauses every other line and starves cash (seed 28). |
| Early wins | Level 5 on day 5 in 49 of 50 runs: good. Level 10 by day 27. |
| Progression types | Skill (minigames), power (levels, perks), content (recipes, sites): all three present. |
| Playtest with real people | **Not done.** The bot is not a player; the skill says fun is found by playtesting. |

## What to do first (by effect)
1. Touch sizes: raise the minimum hit box to 44 dp on phones (scale the hit area, not the drawing) and enlarge the HUD speed buttons, close buttons and shop pickers.
2. Load: stage the assets (core under 2 MB, the rest on demand) and convert to WebP.
3. Battery: 30 fps in pause, menus and the fixed city camera.
4. Early balance: give the first shed more power or an early warning at day 4.
5. A real playtest on a phone (2 or 3 people, 10 minutes each).
