# Review, 50 simulated games and 50 city worlds (iterations 142-149)

## 50 quick games (bot, seeds 1-50, 40 days each, `tests/sim/run9.js`, summary `evidence/iter150-sim-summary.txt`)
- Page errors: 0. Bot invariants (coins, crew seats, stock, caps, lines, jobs): 0 failures.
- Final level: median 10 (4 to 14); level 10 reached in 32 of 50 runs by day 40 (median day 27); second site bought in 49 of 50 (median day 8), third in 2 of 50.
- Two "5 days without income" flags, both read as design, not defects:
  - seed 28, day 10: the only running line is a commessa line (`forJob`), which earns nothing until the job is delivered, and the job priority (iteration 137) paused the ordinary lines. A large job starves the cash for days.
  - seed 38, day 19: a Fresatrice waits for repair and a Tornio has no operator (crew short); the player must hire or repair.
- 22 of 50 runs hit "power full in stage 0" by day 6: the first shed's power cap stops buying machines (design pace).

## 50 city worlds (`tests/r115/world150.t.js`, `evidence/iter150-worlds-*.png`)
- Layout checks over all 50: no building on the river, none on another, none under a road, no tree in the river or in a building: 0 findings.
- Pictures: 46 clean. 4 odd frames, all taken about 1.7 s after entering the city while five browsers ran at once:
  - seeds 16 and 41: sepia tiles over most of the screen with a sharp square in the middle;
  - seed 3: a smaller brown patch bottom right; seed 40: the whole map area dark with only the HUD.
  - Not reproduced alone, nor with the CPU slowed 6x and 20x (`entry150.t.js`): it looks like the tile cache of the city (old-scale tiles shown while new ones are made, or no tile yet) during the zoom into the city on a loaded CPU. It could show on a slow phone. Not fixed.

## Code review of this session's changes
- Start-up: `setWorld` works the town and country layouts out 400 ms after the page loads: 0.4 s on this machine with the country now 70 cells wide (it was 22 ms); on a phone 3 to 6 times that, a visible hitch in the first seconds. Suggest working it out in slices.
- `panelStack` is cleared only when a window closes; a pause or a load in between leaves it (harmless today).
- `toast`: when more than three wait, the second is dropped, whichever it is.
- City camera fixed on the five sites: a very tall or very narrow screen shows the box differently (fit zoom is by width and height of the box, tested only at 16:9 and 20:9).
- Not checked on a real phone or iOS.
