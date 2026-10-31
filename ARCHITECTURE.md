# ARCHITECTURE.md

Hand-off document for whoever (or whatever assistant) picks up this project next. This is not a rulebook — `CLAUDE.md` is the prescriptive one, keep following it. This document is a candid snapshot of **how the system actually turned out** after a long stretch of incremental, feature-at-a-time development, so you don't have to re-discover the shape of the codebase from scratch or mistake organic growth for intentional design.

Read this once, then treat `CLAUDE.md` as your day-to-day reference.

---

## 1. What this app is, in one paragraph

A Hebrew RTL, no-build, vanilla-JS single page app that teaches geometry theorems and definitions, each optionally illustrated by a hand-built SVG diagram, plus two quiz-style "Learning" games. Everything is static files served by a 30-line PowerShell HTTP server — no npm, no bundler, no transpiler, no tests.

---

## 2. Original intent vs. what shipped

The project started from `INSTRUCTIONS.md.txt`, a short spec calling for: one `data.js`, one `app.js`, one `style.css`, no duplication, no hardcoding, clean modular code. That document describes a project roughly 1/10th the current size.

What actually exists today:

| Planned | Shipped |
|---|---|
| `data.js` (one file) | `js/data/` — 4 files (`theorems.js`, `definitions.js`, `game.js`, `game2.js`) |
| `app.js` (one file) | `js/` — ~20 modules across `core/`, `pages/`, `geometry/`, `utils/` |
| `style.css` (one file) | 7 CSS files, ~1,200 lines total |
| No diagrams mentioned | **137 legacy diagram files** + 1 template file, ~132 registry entries |
| "Learning" screens unspecified | Two fully interactive quiz games with scoring, shuffling, and sound |

None of this growth is wrong — the app needed it. But it means the original "everything is simple and centralized" mental model no longer matches reality, and a few structural decisions that were fine at 10 diagrams are now straining at 137.

---

## 3. How a request actually flows through the app today

```
URL hash change
  → Router (js/core/router.js) parses segments
  → main.js: onRouteChange() — one big hand-written if/else dispatching on
    [section, sub, idx], with extra branches for "does this category have
    subcats" and "does this subcat have a summaryDiagram"
  → PageXxx.render(el, ...) — writes innerHTML once, wires listeners
  → if a diagram is involved: PageTheoremDetail/PageDefinitionDetail resolve it via
      • item.template + TemplateRegistry + SceneRenderer   (new path, 1 diagram uses it)
      • item.diagram  + DIAGRAM_RENDERERS[key](cfg)          (legacy path, 136 diagrams use it)
```

This still works, and is understandable when explained — but nothing here enforces it. It grew branch-by-branch as each new feature (sub-categories, summary diagrams, games) needed one more `if`.

---

## 4. Where the architecture has drifted — read this before changing things

This is the part actually worth handing off: things that look like they should be "the pattern" but are really just how the most recent similar feature happened to be built.

### 4.1 The template migration stalled at 1 file
`CLAUDE.md` documents templates (`js/geometry/templates/`) as "the new approach" and legacy diagrams (`js/geometry/diagrams/`) as being "migrated one-by-one." In practice: **1 template exists, 137 legacy files exist**, and no legacy file has been converted in a long time. Don't assume templates are the live standard — for any given task, legacy is what everything actually looks like, and is the path of least resistance. If you want to push the template migration forward, that's a real, large, standalone project — not something to half-do inside an unrelated task.

### 4.2 Adding one diagram means touching 3 files by hand, with no safety net
Per `CLAUDE.md`: add the diagram file → add one entry to `DIAGRAM_RENDERERS` in `theorem-detail.js` → add one `<script>` tag in `index.html`, in the right load-order section. There is no manifest, no build step, no lint rule, no test that catches a missed step — the failure mode is a silent blank diagram at runtime. This has clearly worked so far (132 entries, all wired correctly), but it's a manual process with zero automated verification.

### 4.3 SVG helper functions are copy-pasted across dozens of files, not centralized
`CLAUDE.md`'s diagram-convention rules describe small helpers — `rightAngle()`, `chev()`/`chevron()`, `fracFormula()`, `leftLabel()`, `hTick()`, `inwardLabel()`, `sideLabel()` — as things to *define inline in each diagram file*. That's exactly what happened: e.g. `chevron`-style helpers are redefined in **29 separate files**, `rightAngle` in **17 files**, `fracFormula` in **3 files**. This directly contradicts the project's own "no duplication" principle, but it's the path every diagram file has followed, because `GeoRenderer`/`Geo` (the shared engine/renderer) never grew these helpers themselves. If you touch one of these helpers to fix a bug (e.g. a chevron rendering issue), **check whether the same copy-pasted function exists in other files with the same bug** — it very likely does.

### 4.4 Two parallel "diagram registry" concepts
`DIAGRAM_RENDERERS` (in `theorem-detail.js`) is the registry for theorem/definition diagrams. `GAME2_RENDERERS` (a separate, local map inside `learning.js`) is a second, smaller registry for the 5 `game2-*` diagrams, which intentionally aren't attached to any theorem. They look similar but are not interchangeable, and there's no shared interface between them — just a convention that both map a string key to `(cfg) => svgString`.

### 4.5 The data model has no schema and several optional, interacting fields
A `THEOREMS[category]` entry may or may not have `subcats`. A `subcats` entry may or may not have `summaryDiagram`/`summaryLayout`. An item may have `diagram`, or `template`+`config`, or neither. All of this is validated by nothing — a typo in a `subcat` key, or a `summaryDiagram` key that doesn't exist in `DIAGRAM_RENDERERS`, fails silently (empty diagram, or item just doesn't show up where expected). When adding a new category, read a category that already uses the feature you need (e.g. `triangles` for `subcats`, `quadrilaterals` for `summaryDiagram`) and copy its shape exactly rather than inventing a new combination.

### 4.6 `js/pages/learning.js` is doing the job of a small quiz engine, undeclared as one
It grew from a placeholder into ~300 lines containing two independent games (diagram-matching, true/false-statement-picking) that both reimplement: shuffling, a result screen with an animated score bar, and a "reveal/next" flow. Nothing is shared between them beyond a couple of text-cleanup helpers at the top of the file. If a third game is ever added, that's the moment to decide whether to extract a shared mini "quiz scaffold" — don't add a third copy-pasted `renderXResult`/`renderXQuestion` pair without at least considering it.

### 4.7 Known stray/dead artifacts (safe to ignore or clean up, not signs of a bug to chase)
- `js/data/game.js` (`GAME_QUESTIONS`) is unused — Game 1 builds its pool from `ALL_THEOREMS` directly instead. A cleanup task for this is already flagged.
- There's a duplicate `sounds/correct.wav` at the repo root, separate from the actually-used `public/sounds/correct.wav`. Leftover from moving the asset into `public/`.
- `index.html` currently has a leftover debug `<button onclick="playTestSound()">TEST SOUND</button>` with an inline `<script>` block — added while wiring up `SoundManager`, and in direct violation of the project's own "no inline scripts/onclick" rule. Worth removing next time you're in that file.
- A few page files (e.g. `triangle-subcats.js`) reach for inline `style="..."` attributes on generated markup instead of a CSS class, quietly eroding the "styling lives in CSS files" boundary. Not urgent, but don't copy the pattern forward.

### 4.8 No tests, no build, no lint
Every one of the above risks (missed script tag, duplicated buggy helper, malformed data shape) is currently caught only by opening the app in a browser and looking. There is no CI, no smoke test, nothing that runs on save. This is a deliberate consequence of the "no build tools" requirement, not an oversight — but it means **manual verification in the browser after any change touching diagrams, routing, or data is not optional**, regardless of how small the change looks.

---

## 5. What's still solid — build on these, don't route around them

- `js/geometry/engine.js` (`Geo`) and `renderer.js` (`GeoRenderer`) — the actual math/SVG-primitive layer is clean and has absorbed 137 diagrams without needing to change its own shape.
- `js/core/router.js`, `parser.js`, `modal.js` — small, stable, unchanged in spirit since the original design.
- The core data-driven principle itself (`THEOREMS`/`DEFINITIONS` as sole sources of truth, `@id@`/`*text*` text markers) has held up — content growth has not forced any change to how content is authored.
- The RTL/Hebrew handling, hash routing, and back-button behavior all still work exactly as designed.

---

## 6. If you're picking a next task, in rough priority order

1. **Don't break what silently works** — before editing a diagram helper function, grep for other files defining the same-named function; you're probably about to fix (or introduce) the same bug in multiple places.
2. If you're adding a diagram: follow the existing legacy pattern (`CLAUDE.md` § "Attaching a diagram"), don't reach for the template system unless you're deliberately investing in that migration.
3. If you're adding a data field to `THEOREMS`/`DEFINITIONS`, copy the shape from an existing entry that already uses the closest similar feature — don't invent a new combination of optional fields.
4. Treat any change to routing (`main.js`'s `onRouteChange`) or the diagram registries as something to manually click through in the browser afterward, in all the affected routes — there's no test suite to catch a regression for you.
5. The dead/stray files in §4.7 are low-risk cleanup if you're ever in those files anyway; not worth a dedicated pass on their own.
