<!-- PROTOTYPE - NOT FOR PRODUCTION -->
# Game checks

Playwright scripts that drive the browser game in `prototypes/fabbrica-cnc` and print what they find.
They were written during iterations 105-133 and moved here from a scratch folder so they outlive the session.

## Run

```bash
bash prototypes/fabbrica-cnc/tests/run-all.sh
```

It starts `python3 -m http.server 8765` in `prototypes/fabbrica-cnc` if nothing answers there (a server is needed:
`file://` taints the canvas and breaks the hair recolour check). It runs the six core scripts and prints one line each:

| Script | Checks |
|---|---|
| `qa.js` | sandbox play-through, ERRORS count |
| `qa2.js` | panels and minigames, ERRORS count |
| `vis.t.js` | visual issues per site |
| `walls.t.js` | nobody walks through walls |
| `off.t.js` | nothing drawn off the map |
| `preload.t.js` | every file in `PX_FILES` loads, none missing |

Needs Node 18+ and the `playwright` package (global install is enough; `NODE_PATH` is set from `npm root -g`).
Screenshots are written next to the scripts and ignored by git.

`r115/` holds the per-iteration checks (walks, hair, lessons, hit boxes, town tiles, and so on). Run one with
`cd prototypes/fabbrica-cnc/tests/r115 && node hair132.t.js`. They are not part of `run-all.sh`.

Not recovered: the one-off `dbg*.js` probes, which were throwaway.
