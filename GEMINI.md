# GEMINI.md — project briefing

Briefing for an AI assistant picking this project up. Read this first; `CLAUDE.md` holds the detailed diagram/visual rules, `ARCHITECTURE.md` explains why the code looks the way it does.
**The owner writes Hebrew — reply in Hebrew. Code, identifiers and comments stay as they are in the repo.**

## 1. What this is

"גאומטריה — לומדים חכם": a Hebrew, RTL, single-page web app for learning geometry (middle/high school). 101 theorems in 4 categories (angles 5, triangles 40, quadrilaterals 29, circles 27), 36 definitions, ~100 hand-built SVG diagrams, definition pop-up windows, and three quiz games under "Learning" (with sounds).

**Stack (a hard constraint): plain HTML + CSS + vanilla JavaScript. No framework, no bundler, no npm, no build step, no tests.** Every JS file is a classic `<script>` that defines one global `const Name = (() => {...})()` IIFE. Do not introduce modules/imports/React/TypeScript unless the owner asks.
(We explored a thin React wrapper layer in a past session — `dangerouslySetInnerHTML` around `DIAGRAM_RENDERERS[key](cfg)` — but it was discussed only; **nothing React exists in the repo**.)

## 2. Run it

```powershell
powershell -ExecutionPolicy Bypass -File .claude/serve.ps1     # then open http://localhost:3333
```
A 30-line static server (also serves `.wav/.mp3/.ogg`). Does **not** work from `file://`. No hot reload — refresh manually. Browser cache can serve stale JS: hard-reload when a change "doesn't take".

## 3. Architecture in one screen

- `index.html` — static shell + **a long hand-maintained list of `<script>` tags; order matters**: data → geometry engine → renderer → **helpers** → template-registry → scene-renderer → templates → ~137 legacy diagram files → core (parser, router, modal) → utils (sound) → pages → main.
- **Routing**: hash-based. `#/theorems/:category/:indexOrSubcat`, `#/definitions/:id`, `#/learning/1|2`. Handled in `js/main.js#onRouteChange`. Theorem index in the URL is **0-based**. Hebrew IDs must go through `encodeURIComponent`.
- **Data (single source of truth)**: `js/data/theorems.js` (`THEOREMS`, `ALL_THEOREMS`), `js/data/definitions.js` (`DEFINITIONS`), `js/data/game2.js` (`GAME2_SCENARIOS`). Adding a theorem/definition = data only, plus the diagram wiring below.
- **Text markers** in data strings: `@id@` definition link (multi-word ids use **underscores**, e.g. `@ישרים_מקבילים@`), `*bold*`, `{a/b}` fraction, `~...~` blue inline highlight, `\n` new line. Parsed by `js/core/parser.js` (`parseText`, `stripLinks`, `parseFormulas`).
- **Pages**: `js/pages/*.js`, each `PageXxx.render(el, ...)` writes `el.innerHTML` once then attaches listeners. No inline `onclick`, no inline `<script>`.
- **Definition pop-up**: `Modal.open(defId)` (`js/core/modal.js`) shows title + text + the definition's diagram (if any).
- **Games** (`js/pages/learning.js`): Game 1 = identify the theorem from its diagram; Game 2 = mark all true statements for a shape (true statements pulled live from `THEOREMS`, false ones from `game2.js`); Game 3 = identify the definition shown (radio) and tick all its relevant theorems (checkboxes), data in `game3.js`; it opens with a level `<select>` (grade 8/9/10) that filters questions by their `level` field. Sounds via `SoundManager.playCorrect()/playWrong()` (`public/sounds/correct.wav`, `wrong.mp3`).

## 4. The diagram system (the heart of the project)

- Each diagram is `js/geometry/diagrams/<name>.js` exporting `DiagramXxx = (() => { function render(cfg){ ... return svgString } ... })()`. `render(cfg)` is **pure** (cfg in → SVG string out, no DOM, no shared mutable state). Builds on `Geo` (`engine.js`: math) and `GeoRenderer` (`renderer.js`: SVG primitives; numbers formatted to 3 decimals).
- Registered by key in the `DIAGRAM_RENDERERS` object at the top of `js/pages/theorem-detail.js`; theorems/definitions reference it with `diagram: 'key'`.
- **To add a diagram you must touch 3 places**: the diagram file, one entry in `DIAGRAM_RENDERERS`, one `<script>` tag in `index.html` (in the legacy-diagrams block). Forgetting one fails silently as a blank diagram.
- A newer "template" system exists (`js/geometry/templates/`, `TemplateRegistry`, `SceneRenderer`) but only **one** template (`parallel-transversal`) was ever migrated; the migration stalled. Legacy `render(cfg) → string` is the de-facto standard. Don't start migrating unless asked.
- **Shared helpers**: `js/geometry/helpers.js` → `DiagramHelpers` (`rightAngle, chevQuad, chevronOptions, chevHorizontal, fracFormula, leftLabel, inwardLabel, hTickMark, sideLabelOut`; signatures in `CLAUDE.md`). They replaced ~65 files' worth of copy-pasted inline functions, extracted **byte-for-byte**. **Call them, do not re-define them inline.** Two files intentionally keep a local `sideLabel` (`circle-tangent-quad.js`, `trapezoid-midsegment-length.js`) because their behavior differs.

## 5. Owner's strict preferences (from months of feedback — respect them)

- **Minimal, surgical changes.** No refactors, cleanups or "improvements" that weren't asked for. Diagram work is a pure-refactor mindset: zero visual change unless asked.
- **No duplication, no hacks, no hardcoded content in HTML, no fallback/legacy logic.** Content lives in `js/data/`.
- **Diagram content rules:** diagram shows only what the theorem *gives*, never what is to be proved; marks/labels are added only when the owner asks. Colors: angles/right-angle marks red `#cc2222`; sides/ticks/side letters blue `#2D5FA6`; parallel marks orange `#FF8C00` chevrons; structural names (בסיס/שוק) green `#16a34a`; area labels purple `#7C3AED`; lines black `#1a1a1a`. Equal angles in angle/parallel diagrams → `noLegs` fill; elsewhere `strokeOnly`; definition diagrams that introduce an angle use the filled style. Equal-side groups use 1/2/3 ticks. Diagonals solid, never dashed. SVG math text needs `direction="ltr"`.
- **Cleanliness:** drop intermediate construction dots (keep main vertices + circle center when it is the subject); no Greek angle labels in circle diagrams from c16 on (except c25); definition diagrams maximally simple (no vertex letters, no formulas, bolder emphasis lines `width:4`).
- Theorem card layout with a diagram is **text on the right, 340px diagram on the left** (stacks on mobile) — do not change.
- RTL: `<html dir="rtl" lang="he">`; do not override per element. Hover transforms use `translateX(-2px)`.
- Keep `README.md` counts in sync if theorem/definition counts change (currently 101 / 36).

## 6. Current state — READ BEFORE TOUCHING ANYTHING

- **Nothing from the latest long session is committed.** `git status` shows ~82 modified/untracked entries (helpers extraction across ~65 diagram files, modal diagram, game text/sound fixes, CLAUDE.md/ARCHITECTURE.md/GEMINI.md). The last commit is a visual-design pass (indigo gradients, fonts). **First action: ask the owner to commit this state** so there is a safe rollback point.
- Done recently: shared `helpers.js`; fractions in game answers render as real fractions (not `{a/b}`) and use the button's text color; wrong-answer sound added; definition pop-up now shows the diagram; fixed `@ישרים_מקבילים@` resolving to "ישרים מאונכים".
- A full sweep was run after the refactor: all 101 theorem pages, 36 definition pages, category/subcat pages, both games — **0 exceptions**. No automated tests exist; see §7 to re-check.
- Visual design (fonts, gradients, glass buttons) was changed in the git history *after* some rules in `CLAUDE.md` were written — when a color/typography rule conflicts with what the page actually looks like, trust the current CSS (`css/base.css` variables) and ask.

## 7. How to verify a change (there is no test suite)

1. Reload the app and open the affected page(s); check the browser console is empty.
2. For anything touching diagrams, parser, pages or helpers, paste this in the console on the running app — it renders every page through the real code paths and reports exceptions and silently-empty diagrams:

```js
(function(){
  const el=document.createElement('div'), fails=[]; let n=0;
  const t=(l,f)=>{n++;try{f()}catch(e){fails.push(l+': '+e.message)}};
  t('home',()=>PageHome.render(el)); t('menu',()=>PageTheoremsMenu.render(el)); t('defs',()=>PageDefinitionsList.render(el));
  Object.keys(THEOREMS).forEach(c=>THEOREMS[c].items.forEach((it,i)=>{
    t(c+'/'+i,()=>{PageTheoremDetail.render(el,c,i);
      if((it.diagram||it.template)&&!el.querySelector('.theorem-diagram svg'))throw new Error('empty diagram '+it.id)});}));
  Object.keys(DEFINITIONS).forEach(d=>t('def '+d,()=>{PageDefinitionDetail.render(el,d);
      if(DEFINITIONS[d].diagram&&!el.querySelector('svg'))throw new Error('empty diagram')}));
  ['1','2'].forEach(g=>t('game'+g,()=>PageLearning.render(el,g)));
  return {checked:n,failures:fails};
})()
```
Expect `failures: []`. (`PageLearning.render` uses randomness; run it a few times.)
3. After any `<script>`/registry edit, click through at least one page that uses the new diagram.

## 8. Known issues / debt (don't "fix" unprompted — mention and ask)

- `js/data/game.js` (`GAME_QUESTIONS`) is dead data (still loaded in `index.html`).
- Stray folder `sounds/` at repo root (duplicate `correct.wav`) — the app reads `public/sounds/`.
- Debug `console.log('answer clicked')` lines remain in `learning.js`.
- Several files have now-unused color constants (`red`/`blue`/`orange`) left over from the helper extraction.
- `INSTRUCTIONS.md.txt` was renamed to `INSTRUCTIONS.md.md` (the project's original spec; partly obsolete).
- 3-place manual wiring per diagram; no schema validation on data shapes. See `ARCHITECTURE.md`.
- Chevron/label helper parameter lists are long and positional — easy to misorder; check the table in `CLAUDE.md`.

## 9. How to work with the owner

Make the smallest change that solves the stated problem; show what you changed and why; verify in the browser before saying "done"; for anything ambiguous or visually subjective (diagram look, wording of theorems), propose and ask rather than decide. Don't commit or push unless asked.
