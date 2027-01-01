# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## README.md maintenance

`README.md` is the user-facing project overview. Keep it in sync when any of these change:

- **Theorem/definition counts** — update the table whenever theorems or definitions are added or removed (counts come from `js/data/theorems.js` and `js/data/definitions.js`)
- **New category** — add a row to the table with its name and theorem count
- **New feature** — add a bullet to the "תכונות" section if it's user-visible

Do **not** add implementation details, file paths, or architecture to README.md — those belong in CLAUDE.md.

## ARCHITECTURE.md

`ARCHITECTURE.md` is a hand-off snapshot of where the codebase has organically drifted from its original clean-slate design (diagram duplication, the stalled template migration, data-model quirks, known dead code). Read it once for context on *why* things look the way they do; `CLAUDE.md` remains the source of truth for conventions to follow.

---

# Geometry Learning App – Claude Code Instructions

## Project Overview

A Hebrew RTL single-page application for learning math (middle/high school level). Two top-level **subjects**: geometry (everything below unless stated otherwise) and normal distribution (grade 11, 4 units) — see "Subjects".
Stack: **HTML + CSS + Vanilla JavaScript only** — no frameworks, no build tools, no bundler.
Routing: **hash-based** (`#/theorems/angles/2`) — browser back/forward works natively, every screen has a real URL.

---

## Running the App

Serve with the built-in PowerShell server (port 3333):

```powershell
powershell -ExecutionPolicy Bypass -File .claude/serve.ps1
```

Then open `http://localhost:3333` in a browser. The server is a minimal static file server — no hot-reload.

> **Cannot open as `file://`** — the browser blocks module loading from the filesystem.

---

## File Structure

```
index.html               ← static shell only; no logic, no inline scripts
css/
  base.css               ← CSS variables, reset, fonts, scrollbar
  layout.css             ← header, content area, breadcrumb, responsive
  components.css         ← modal, search, badges, def-link, section headers
  pages/
    home.css
    theorems.css         ← category grid, theorem list, theorem detail
    definitions.css
    learning.css
    lets-learn.css       ← "בואו נלמד" stream + cards pages (question areas reuse learning.css classes)
    normal.css           ← normal-distribution home + Z table
js/
  data/
    definitions.js       ← DEFINITIONS object (sole source of truth)
    theorems.js          ← THEOREMS + ALL_THEOREMS (sole source of truth)
    game.js              ← GAME_QUESTIONS — currently unused; Game 1 builds its pool from ALL_THEOREMS directly (see "Learning Games")
    game-levels.js       ← GAME_LEVELS (level picker options) + THEOREM_LEVELS (topic → level) — shared by all three Learning Games
    game2.js             ← GAME2_SCENARIOS for Learning Game 2 (true/false statements)
    game3.js             ← GAME3_QUESTIONS for Learning Game 3 (definition + theorems)
    lets-learn.js        ← LETS_LEARN – settings/texts for "בואו נלמד" (topics, tiers, unlock rule, question types)
    subjects.js          ← SUBJECTS – top-level subject cards on #/ (geometry, normal)
    normal.js            ← NORMAL_DIST – texts/modules/table range for the normal-distribution subject
  core/
    parser.js            ← Parser: parseText, stripLinks, findDefinitionId
    router.js            ← Router: navigate, current, init
    modal.js             ← Modal: open, close, init
  utils/
    sound.js             ← SoundManager IIFE: playCorrect() / playWrong() via public/sounds/ (correct.wav, wrong.mp3)
    quiz.js              ← Quiz IIFE: question building shared by the games and "בואו נלמד" (text helpers, diagrams, GAME2_RENDERERS, distractors, Game 2 statements)
    quiz-ui.js           ← QuizUI IIFE: shared answer areas — choice, mark-all statements (Game 2), definition+theorems (Game 3)
    cards.js             ← Cards IIFE: "בואו נלמד" cards, saved progress, unlocking, question batches (no DOM)
    normal-dist.js       ← NormalDist IIFE: pdf, cdf (Φ), invCdf, tableValue (Φ rounded to 4 places), prob(z, side), zFor(p, side), solveZScore
    normal-ui.js         ← NormalUI IIFE: curveSvg(z, {side, zText, legend}), zTableHeadRow/zTableRows, parseNumber, fmtP/fmtPct/fmtZ/fmtNum, math, segGroup/bindSegGroups/resultRow/flipSign (shared by Z table, calculator, z-score page, game)
  pages/
    subjects.js          ← PageSubjects – subject picker (#/)
    home.js              ← PageHome – geometry home (#/geometry)
    theorems-menu.js     ← PageTheoremsMenu
    theorem-list.js      ← PageTheoremList (also exports renderItems, reused by subcat pages)
    triangle-subcats.js  ← PageTriangleSubcats – sub-category buttons + full item list
    subcat-with-diagram.js ← PageSubcatWithDiagram – sub-category with a summary diagram
    theorem-detail.js    ← PageTheoremDetail + DIAGRAM_RENDERERS registry
    definitions-list.js  ← PageDefinitionsList
    definition-detail.js ← PageDefinitionDetail (also uses DIAGRAM_RENDERERS)
    learning.js          ← PageLearning – three interactive games (see "Learning Games")
    lets-learn.js        ← PageLetsLearn – "בואו נלמד" question stream + cards pages (see "בואו נלמד")
    normal-home.js       ← PageNormalHome – normal-distribution home (#/normal)
    z-table.js           ← PageZTable – interactive Z table (#/normal/z-table)
    normal-calculator.js ← PageNormalCalculator – probability calculator (#/normal/calculator)
    normal-zscore.js     ← PageNormalZScore – z-score formula solver (#/normal/zscore)
    normal-game.js       ← PageNormalGame – timed "find it in the table" game (#/normal/game)
  main.js                ← init, route dispatcher, header updates
  geometry/
    engine.js            ← Geo IIFE – pure math (points, lines, intersections, arcs)
    renderer.js          ← GeoRenderer IIFE – SVG string generation
    helpers.js           ← DiagramHelpers IIFE – shared SVG mark helpers (see "Shared diagram helpers")
    template-registry.js ← TemplateRegistry – register/get named templates
    scene-renderer.js    ← SceneRenderer – converts a Scene → SVG string
    templates/           ← NEW approach: constraint-based geometry templates
      parallel-transversal.js ← ParallelTransversalTemplate; self-registers
      triangle.js        ← TriangleTemplate (scalene triangle, optional midsegment); self-registers
    diagrams/            ← LEGACY: direct SVG builders (migrated one-by-one to templates)
      *.js               ← DiagramXxx IIFEs with build() + render()
      game2-*.js         ← standalone diagrams for Learning Game 2 (no theorem attached)
public/
  sounds/                ← audio assets served to the browser (e.g. correct.wav)
```

Script load order in `index.html`:
**data → geometry engine → geometry renderer → helpers → template-registry → scene-renderer → templates → legacy diagrams → core → utils → pages → main**

---

## Core Principles (strictly enforced)

- **No duplication** — one function per responsibility, one data source
- **No hardcoded content in HTML** — all text comes from `js/data/`
- **No quick fixes or hacks** — clean architecture only
- **No inline scripts in HTML** — all JS lives in `js/`
- **Scalability first** — adding a theorem/definition/category touches only `js/data/`
- **No inline onclick attributes** — all event listeners are attached in JS after render

---

## Module Pattern

Since there is no bundler, each JS file exposes a single `const` namespace via IIFE:

```js
const PageFoo = (() => {
  function render(el, ...params) { ... }
  return { render };
})();
```

This avoids global pollution while keeping the file:// compatible.

---

## Routing

Hash-based: `window.location.hash`. Format: `#/section/sub/index`

| URL                              | Screen              |
|----------------------------------|---------------------|
| `#/` (empty)                     | Subject picker      |
| `#/geometry`                     | Geometry home       |
| `#/normal`                       | Normal-distribution home |
| `#/normal/z-table`               | Interactive Z table |
| `#/normal/calculator`            | Probability calculator (z ↔ p) |
| `#/normal/zscore`                | Z-score formula solver: find p, x, μ or σ |
| `#/normal/game`                  | Game menu: timed game + three untimed practice games |
| `#/normal/game/timed`            | Game: find it in the Z table against the clock |
| `#/normal/game/:practiceKey`     | Practice game (no clock): `z2p`, `p2z`, `p2z-type` |
| `#/theorems`                     | Theorems menu       |
| `#/theorems/all`                 | All theorems list   |
| `#/theorems/:category`           | Category list, or sub-category buttons if the category has `subcats` |
| `#/theorems/:category/:subcatKey`| Sub-category theorem list, or a summary-diagram layout if the subcat has `summaryDiagram` |
| `#/theorems/:category/:index`    | Theorem detail (index is numeric — disambiguated from `:subcatKey` in `main.js` via `parseInt`/`isNaN`) |
| `#/definitions`                  | Definitions list    |
| `#/definitions/:id`              | Definition detail   |
| `#/learning/1`                   | Learning Game 1 — identify theorem from diagram |
| `#/learning/2`                   | Learning Game 2 — select all true statements for a shape |
| `#/learning/3`                   | Learning Game 3 — identify the definition shown + pick its relevant theorems |
| `#/learning/:otherId`            | "Under construction" placeholder |
| `#/learn`                        | "בואו נלמד" — questions in a row (main path) |
| `#/learn/cards`                  | "הכרטיסיות שלי" — one row per topic |
| `#/learn/cards/:topicKey`        | A topic's cards + "תרגל את הנושא הזה" |
| `#/learn/practice/:topicKey`     | Questions in a row on that topic only |

`Router.current()` returns decoded URL segments (handles Hebrew IDs via `decodeURIComponent`).

**Category vs. sub-category route disambiguation**: the third URL segment can be either a numeric theorem index or a sub-category key (e.g. `isosceles`, `right`). `main.js`'s `onRouteChange` resolves this with `parseInt` + `isNaN` — a sub-category key is never purely numeric, so this is unambiguous. Do not add a numeric-looking `subcat` key.

**URL index is 0-based**: `#/theorems/circles/22` renders item at index 22 in `THEOREMS.circles.items` — which is the 23rd theorem (c23). When debugging diagrams, verify with `THEOREMS[category].items[index]`.
`Router.navigate(path)` sets `window.location.hash`. Browser back = native `history.back()`.
Definition IDs in URLs must be encoded with `encodeURIComponent` on navigate.

---

## Data Architecture

All content in `js/data/`. Never duplicate data between files.

- `DEFINITIONS` — object keyed by Hebrew snake_case ID (e.g. `"זווית_ישרה"`). Entries may include `diagram: '<key>'` to show a diagram on the definition detail page (uses the same `DIAGRAM_RENDERERS` registry as theorems).
- `THEOREMS` — object keyed by category (`angles`, `triangles`, `quadrilaterals`, `circles`)
  - Each category: `{ meta: {icon, label, detailLabel}, title, items[] }` where each item is `{ id, text, diagram? }`
  - A category may optionally add `subcats: [{ key, label, icon, summaryDiagram?, summaryLayout? }]` to split its item list into sub-groups (e.g. `triangles.subcats` has `isosceles`, `right`, `congruence`, …). Items opt into a subcat via a matching `subcat: '<key>'` field.
    - `summaryDiagram` (a `DIAGRAM_RENDERERS` key) renders a shape overview via `PageSubcatWithDiagram` instead of the plain button/list layout (`PageTriangleSubcats`).
    - `summaryLayout` picks the diagram position: `'left'` (default, side-by-side split), `'top'`, or `'top-left'` (smaller top diagram) — see `js/pages/subcat-with-diagram.js`.
    - A category with `subcats` but no `summaryDiagram` on a given subcat just shows that subcat's filtered theorem list (`PageTheoremList.renderItems` reused directly).
- `ALL_THEOREMS` — flat array derived at bottom of `theorems.js`; each item gets a `categoryKey` field
- `GAME2_SCENARIOS` (`js/data/game2.js`) — array of `{ id, diagramKey, title, correctSource: {categoryKey, subcat}, falseStatements[] }` for Learning Game 2. `correctSource` is resolved against `THEOREMS` at runtime rather than duplicating theorem text — see "Learning Games" below.

**Category keys are consistent everywhere** — URL, THEOREMS object, CSS classes, and CATEGORY_META in `theorems-menu.js` all use the same key. The old `quads` alias is gone; use `quadrilaterals`.

---

## Text Format in `js/data/`

Two markers in theorem/definition text strings:
- `@id@` — renders as a clickable definition link (matched by `Parser.findDefinitionId`)
- `*text*` — renders as `<strong>`

The `@id@` value is matched with Hebrew morphology fuzzy matching — test new entries before shipping.
Do **not** use the unused `specialLinks` field pattern; use standard `@id@` syntax.

---

## Rendering Rules

- Each `PageXxx.render(el, ...params)` writes `el.innerHTML` once, then attaches listeners
- No DOM manipulation outside render functions (except `Modal.open/close`)
- Event delegation is used for `.def-link` clicks (wired globally in `Modal.init`)
- Never attach the same listener twice — listeners are set up fresh on each render call

---

## Learning Games

`PageLearning` (`js/pages/learning.js`) implements three self-contained quiz games, routed via `#/learning/1`, `#/learning/2` and `#/learning/3`. Any other `moduleId` falls back to an "under construction" placeholder — this is intentional, not dead code to remove.

**Level picker — every game starts with it** (owner's request): `withLevelPicker(el, start)` in `learning.js` shows only a `<select>` (options from `GAME_LEVELS` in `js/data/game-levels.js`: 1 = up to grade 8, 2 = up to grade 9, 3 = up to grade 10 / everything). Choosing a level hides the picker and calls `start(stage, level)`; the small "שנה רמה" button hides the game and restores the picker (select reset to its placeholder). "Play again" replays at the same level. Topic split (owner's definition): **level 1** = parallel lines/angles and triangles (basic definitions, congruence, similarity); **level 2** = right triangle and all quadrilaterals; **level 3** = circles. A question at a chosen level must not show *any* item (even a distractor) from a higher-level topic.
- Games 1 and 2 derive the level from the theorem's topic: `levelOf(categoryKey, subcat)` reads `THEOREM_LEVELS` (`categories` + `subcats` overrides, e.g. `'triangles/right': 2`). Game 1 filters its pool (and therefore its distractors) to `level <= chosen`; Game 2 filters scenarios by their `correctSource`. Game 3 keeps an explicit `level` per question (it mixes definitions and theorems).
- Game 2 level-1 scenarios: parallel lines + transversal (`angles`, no subcat), general triangle (`general`), midsegment (`midpoint`), isosceles; the other four are level 2. A new scenario's `falseStatements` must stay within its own topic. Each question shows at least 3 false statements (the general triangle has 10 true ones).

**Game 1 — "מה המשפט?"** (identify the theorem from its diagram)
- Question pool = every `ALL_THEOREMS` entry that has a `diagram` key present in `DIAGRAM_RENDERERS` — no separate data file, it's derived directly from `theorems.js`.
- Each question shows one diagram with 4 candidate theorem texts (1 correct + 3 shuffled distractors, preferring same-category distractors first).

**Game 2 — "אילו משפטים נכונים?"** (mark all true statements for a shown shape)
- Driven by `GAME2_SCENARIOS` (`js/data/game2.js`) + standalone diagrams rendered via the `GAME2_RENDERERS` map in `js/utils/quiz.js` (`Quiz.game2Diagram`) (separate from `DIAGRAM_RENDERERS` since these diagrams aren't attached to any theorem). The first five are legacy `game2-*.js` files; newer ones are templates — `parallel-transversal` (`highlight: 'none'`, parallel marks) and `triangle` (`js/geometry/templates/triangle.js`, scalene, optional `midsegment` with ticks on the halves) — rendered through the `scene(templateKey, config)` helper there. The game screens' answer areas (choice, mark-all, definition+theorems) are `QuizUI` components shared with "בואו נלמד".
- True statements are pulled live from `THEOREMS[correctSource.categoryKey].items` filtered by `correctSource.subcat` — **never hardcode the correct statement text in `game2.js`**, only `falseStatements`, so the game can't drift out of sync with the theorem data.
- `correctSource` may narrow the true statements: `only: [ids]` (theorems that follow from the shape itself) and `forwardOnly: true` (never the converse). Used by the parallel-lines scenario (`only: a3–a5, forwardOnly`) — owner's request: vertical/adjacent angles hold for any two crossing lines, so they aren't asked about "two parallel lines and a transversal". Both Game 2 and "בואו נלמד" read it through `Quiz.scenarioTheorems` / `Quiz.scenarioStatement`.
- `pickTheoremText` splits on `וההפך:` and picks one clause at random, so a theorem's forward and converse phrasing both appear as distinct possible statements across plays.

**Game 3 — "זהה את ההגדרה"** (pick the definition shown + all its relevant theorems)
- **Level**: uses the shared picker (above); the pool is `GAME3_QUESTIONS` filtered to `q.level <= chosenLevel`. "Play again" replays the same filtered pool.
- Driven by `GAME3_QUESTIONS` (`js/data/game3.js`): `{ level, targetDefinitionId, definitionDistractors[], correctTheoremIds[], theoremDistractors[] }`. `level` is the *lowest* level at which the question appears; every level must keep at least one question. Topic split (owner's definition): **level 1** = parallel lines/angles and triangles (basic definitions, congruence, similarity); **level 2** = right triangle and all quadrilaterals; **level 3** = circles. A question must not contain *any* item (definition or theorem, **even as a distractor**) from a topic of a higher level than its own — e.g. no circle items below level 3, and no quadrilateral/right-triangle items (incl. `t20`–`t23`) in a level-1 question. Verify by classifying each id by `DEFINITIONS[id].cat` / `ALL_THEOREMS` `categoryKey`+`subcat`, not by trusting the `level` field. Definition ids are `DEFINITIONS` keys; theorem ids are `THEOREMS` item ids (`t15`, `q8`, `c20`…). The diagram is **not stored** — it comes from `DEFINITIONS[targetDefinitionId].diagram` via `DIAGRAM_RENDERERS`.
- Left/right columns: definitions = radio buttons (single choice, shown by `title`), theorems = checkboxes. Each column is re-shuffled on every render. "בדוק תשובה" stays `disabled` until one radio **and** at least one checkbox are chosen.
- Strict scoring: correct only if the right definition is chosen, **every** correct theorem is ticked, and **no** distractor theorem is ticked. After checking, options get `correct` / `wrong` / `revealed` (missed) classes.
- When authoring a question, a distractor must not be arguably correct (e.g. don't use "טרפז" as a distractor for "טרפז שווה שוקיים", or "מקבילית" for "מעוין").
- The result screen is shared with Game 1: `renderResult(el, score, total, restart)`.

**Sound**: all games call `SoundManager.playCorrect()` on a correct answer and `SoundManager.playWrong()` on a wrong one (`js/utils/sound.js`; assets `public/sounds/correct.wav`, `public/sounds/wrong.mp3`).

**Game text formatting**: answer text goes through `plainText()` (strip `@links@`/`*bold*`) → `Parser.parseFormulas()` (`{a/b}` fractions and `~…~` spans). `truncate()` cuts the *plain* text first and only then converts formulas, so a cut can never slice generated HTML. Inside `.game-option` / `.game2-stmt`, fractions use `color: inherit` (not the blue used on theorem pages).

## "בואו נלמד"

Owner's design (two parts):
- **Main screen = questions in a row** (`#/learn`), no topic choice, **no level or topic shown**. Questions come in batches of `batchLength` (10); after each batch a short note fades in above the next question — `"8 מתוך 10 נכונות · +95 נקודות"` — and, when a new topic opened, `"מעולה! מעכשיו יהיו גם שאלות חדשות"` (never naming the topic). No stop/summary screen. `+N` is wrapped in `<bdi dir="ltr">` so it doesn't flip in Hebrew text.
- **"הכרטיסיות שלי"** (button on the main screen): one row per topic → a topic's cards + **"תרגל את הנושא הזה"** (`#/learn/practice/:topicKey`), which asks only that topic's cards — **also a topic the path hasn't opened yet** (owner's choice); its options may come from earlier topics, never later ones. Practice doesn't show the "new questions" note.

Every theorem and definition is a **card** (UI word: כרטיסייה); a correct answer about it fills it (tiers in `LETS_LEARN.tiers`: none → bronze 1 → silver 3 → gold 5 correct answers). **A wrong answer gives no points and takes nothing away** — it only marks the card `review` so it comes back sooner. Name, texts and every number live in `js/data/lets-learn.js`.
- **Topics open cumulatively** (owner's order): ישרים וזוויות → + משולשים → + מרובעים **and the right triangle** (`triangles/right`, owner's choice) → + מעגלים. Topic of a theorem: `theoremTopics` (category + subcat override); of a definition: `definitionTopics` (first `cat` + overrides — `משולש_ישר_זווית` → quads). Next topic opens when `unlock.share` of the newest topic's cards reach `unlock.tier`. Unlocking is **computed from progress, never stored**.
- **Main path: nothing from a locked topic may appear**, not even as a distractor (topic practice: nothing from a topic after the practiced one) — every builder in `Cards` filters by the `open` topic set; Game 3 questions are used only if every id in them is open (`game3Open`). Verified by generating 1500 questions per unlock level (and 1000 per practice topic) and classifying every shown item.
- Question types (`LETS_LEARN.questionTypes`, builders in `Cards`): theorem from diagram (Game 1), true/false about a shown shape (a Game 2 scenario's diagram + title, "האם המשפט נכון לגבי <shape>?"; true = a theorem clause → credits the card; false = one of that shape's `falseStatements` → points only — used only for theorems whose shape has a scenario, since many false statements only make sense for a given shape), term from definition text, term from diagram, definition text from term (first sentence of the definition), shape statements (Game 2 — each click is marked green/red at once, but finding the last true one does **not** end the question: the student presses "סיימתי" themselves, so they can still pick a wrong one (owner's request, applies to Game 2 too — shared `QuizUI.bindStatements`); fully correct = all found, no wrong click → credits all the shape's theorems), definition + theorems (Game 3 — credits the definition and its correct theorems). At most 2 of the long Game 2/3 types per batch. True/false is skipped for a theorem whose shape has no Game 2 scenario (circles, congruence, similarity, square, kite, trapezoid today) — otherwise its answer would always be "true".
- Card choice is weighted: unmastered and `review` cards, and the newest topic, come up more. `confusableDefinitions` pairs (one is a special case of the other, e.g. מלבן/ריבוע) are never distractors of each other.
- **No content is copied**: questions read `THEOREMS`, `DEFINITIONS`, `GAME2_SCENARIOS`, `GAME3_QUESTIONS`, and the answer areas are the same `QuizUI` code the games use — a fix to the content or to how a question works applies to both.
- **One screen per question** (owner's request — "הבא" must never need scrolling): the stream adds `.ll-fill` to `#main-content` (height = `100dvh` − header). The diagram takes the leftover height and shrinks; a question too long for the screen (shape statements) scrolls inside `.ll-qbody`; feedback + "הבא" sit side by side in `.ll-answer`, always at the bottom.
- Progress: `localStorage` `letsLearnProgress` = `{ points, cards: { 't:<id>' | 'd:<key>': { c, review? } } }` (try/catch), per device; "אפס התקדמות" clears it after `confirm()`. Points: `points.correct` + `streakBonus` from the `streakFrom`-th correct in a row.

## Subjects

`SUBJECTS` (`js/data/subjects.js`) drives the picker on `#/`. Geometry pages **keep their original URLs** (`#/theorems/…`, `#/definitions/…`, `#/learning/…`) so existing links never break — only the geometry home moved from `#/` to `#/geometry`. The breadcrumb in `main.js` prefixes those sections with the "גאומטריה" crumb. A new subject = an entry in `SUBJECTS`, a data file, its pages under its own first URL segment, and a `--subject-<key>` color in `base.css`.

### Normal distribution — Z table

- Values are **computed, not stored**: `NormalDist.tableValue(z)` = Φ(z) rounded to 4 places. Φ is built from an accurate upper tail `Q(z)` (Marsaglia series below z = 5, continued fraction above), so the far tails keep their relative accuracy (~1e-10 vs `erfc`, z to ±38); `prob(z,'right')` = Φ(−z) and `zFor(p,'right')` = −Φ⁻¹(p) — never `1 − (number near 1)`. `invCdf` bisects on the lower half (range −40…0) and mirrors for p > 0.5. They match the printed tables (Φ(1.96)=0.9750, Φ(1.64)=0.9495, Φ(2.33)=0.9901…). Don't hardcode a values table.
- Range comes from `NORMAL_DIST.zTable` (`rowMax: 3.4`, 10 columns). There are **two tables** behind tabs (`zTable.tabs`): negative z (rows −0.0 at top down to −3.4, same order as the positive table; column adds to |z|) and positive z (0.0…3.4). Highlighting a cell auto-switches to its table.
- `PageZTable` keeps z as an integer in hundredths (`data-zh="196"`) to avoid float rounding. Negative z → read directly from the negative table (`data-zh="-196"`), with the symmetry Φ(−z) = 1 − Φ(z) shown as a secondary note. Reverse lookup (probability → z) searches the negative table for p < 0.5 and the positive one otherwise, picks the closest cell; on an exact tie (e.g. 0.95 between 1.64/1.65) it shows the average (1.645).
- Math strings use `.zt-math` (`dir="ltr"`, `unicode-bidi: isolate`); the table wrapper is `dir="ltr"` with a sticky z column so it scrolls correctly on phones.

### Normal distribution — calculator

- Uses the **exact function**, not the rounded table: `NormalDist.prob(z, side)` (`'left'` = Φ(z), `'right'` = 1 − Φ(z)) and `NormalDist.zFor(p, side)` (right side inverts 1 − p). Keep the left/right logic in `NormalDist`, not in the page, so it stays testable in Node.
- Three toggles (texts in `NORMAL_DIST.calculator`), stacked vertically in this order: mode `z2p`/`p2z` → input unit `prob`/`pct` (only in `p2z`) → side `left`/`right`. Each group's title sits beside its buttons.
- The result appears **only after pressing "חשב" (or Enter)**; any change to the input or a toggle clears it. Output gives probability (4 places) and percent (2 places) on **separate rows** (plus z in `p2z`), the steps, and the unrounded value.
- Layout **fills the whole screen** (desktop and phone): `#main-content` gets `.layout-compact` + `.layout-fill` (height = `100dvh` − 59px header). Before "חשב" the calculator card alone spans the full width (result column `hidden`) with enlarged controls (`.nc-calc.nc-big`); after a calculation `.nc-calc.has-result` switches to two columns — inputs (right), result (left). Sizes use `clamp(…vh…)` to grow on tall screens. Input errors show under the input field.
- **Bell curve = add-on in the result card, identical on the calculator and the z-score page** (owner's request): it appears only after "חשב", at the end of the result (`NormalUI.resultCurve(svg)` → `.nc-result-curve`, takes the leftover height, `min-height` 80px so it shrinks instead of spilling out when the answer has extra lines, 19px ≈ ½ cm above the card's bottom; the card scrolls internally only as a last resort). The **"הסתר שרטוט" / "הצג שרטוט"** button (`NormalUI.curveToggleButton()`, wired by `NormalUI.bindCurveToggle(outputEl, storageKey)` which returns `apply()` to call after each new result) sits absolutely in the result card's bottom-left corner (static under the curve on phones). With the curve hidden the card gets `.curve-off`: it shrinks to its content (`align-self: start`, no empty white area) and the button drops into the flow under the result, on the left. Choice kept in `localStorage` — `normalCalcHideCurve` (calculator) / `normalZScoreHideCurve` (z-score), try/catch; texts in `NORMAL_DIST.curveToggle`.
- Phone (≤ 700px): one column, intro hidden, group titles above their buttons, the inputs card is at least one screen tall; after "חשב" the page scrolls to the result. A **±** button (z mode only) flips the sign, because phone number keyboards have no minus key.
- **No Φ anywhere in the calculator** (owner's request — students don't learn the symbol): steps use `P(Z ≤ z)` / `1 − P(Z ≤ z)`, and the curve gets `curveSvg(…, { legend: 'p' })`. The Z-table page keeps Φ (it's the table's own notation). Title is centered, no intro text.
- z exactly between two table cells (e.g. 5% → 1.6449) shows a note recommending the school convention `z ≈ 1.645`.
- Verified by a Node test: full grid z = −3.49…3.49 vs an independent `math.erf` reference (max error ~7e-16), printed-table values, inverse lookups (probability and percent, both sides) and round-trips — all match at 4 decimals.

### Normal distribution — z-score formula "נוסחת ציון התקן"

- `#/normal/zscore` (`PageNormalZScore`, texts in `NORMAL_DIST.zscore`). The student picks the unknown — `p` / `x` / `mu` / `sigma` — and enters the other three; side `left` = P(X ≤ x), `right` = P(X ≥ x); a given probability can be entered as probability or percent (`NORMAL_DIST.probUnits`, shared with the calculator; each unit carries its own `error`).
- Math lives in `NormalDist.solveZScore(find, v, side, table = false)` (pure, Node-testable): exact function by default; `table: true` rounds z to 2 places and uses the 4-place table value. Finding σ can be impossible — it returns `error`: `needAbove` / `needBelow` (x on the wrong side of μ for that probability), `zZero` (p = 0.5 but x ≠ μ), `sigmaAny` (p = 0.5 and x = μ), `xEqualsMu` (x = μ but p ≠ 0.5); plus `range` (a non-finite result — inputs too big); messages in `NORMAL_DIST.zscore.errors`. `parseNumber` rejects non-finite numbers. A probability that rounds to 0.0000 / 1.0000 gets `tinyNote` / `nearOneNote`, its unrounded value in scientific form — exponent in `<sup>`, since Assistant has no superscript digits (complement taken from the other tail), and no `1 − …` step; the "לפי הטבלה" line appears only when z is inside the printed table (|z| ≤ 3.49).
- Result: the answer (x/μ/σ rounded to 2 places; probability to 4 + percent) as the main row, z, the substitution steps (z shown to 4 places in the substitution, no Φ), a "לפי הטבלה" line **only when** the table-style answer differs at the displayed precision, the unrounded value, and the bell curve (see the calculator section — same component). The substitution steps (`z = …` and `S = …`) are vertical fractions via `NormalUI.frac(num, den)`.  Notation (owner's request, school convention): mean = **x̄** (written in data/strings as x + combining macron U+0304; `NormalUI.xbar(html)` swaps it for `<span class="xbar">x</span>`, a CSS-drawn bar slightly wider than the letter — run page/result HTML through it), standard deviation = **S** — never μ / σ on screen (internal keys stay `mu` / `sigma`). Inside math strings use symbols (x, x̄, S), never Hebrew — mixed text flips in the LTR span.
- Reuses the calculator's layout classes (`.nc-calc`, `.nc-inputs`, `.nc-seg`, `.nc-row` …) plus `.nz-*`. Shared form helpers are in `NormalUI`: `segGroup`, `bindSegGroups`, `resultRow`, `flipSign` (± button), `fmtNum` — use them, don't copy them into a page.
- Tested in Node: textbook cases, table rounding, all error cases, and round trips p ↔ x/μ/σ over a grid of μ, σ, z and both sides (2000 checks).

### Normal distribution — game "מצא בטבלה"

- One combined table (the Z-table page's two tables stacked: "z שלילי" section −0.0…−3.4, then "z חיובי" 0.0…3.4), built from `NormalUI.zTableRows`. Only the table scrolls; the question/timer bar stays on top (`.layout-fill.ng-page`, fixed height also on phones).
- Three question categories (`NORMAL_DIST.game.categories`), each with an `answer` mode: `z2p` (`answer: 'cell'` — given z → click its probability cell), `p2z` / `pct2z` (`answer: 'headers'` — given probability/percent → **build z from the table frame in two clicks**: first the row header in the z column (`data-row` + `data-sign`, so −1.9 ≠ 1.9), and only if that's right, the column header on top (second decimal) — owner's order; clicking the top header during step 1 is ignored). In headers mode a wrong header = a miss (life lost; the right row/column/cell are revealed, an already-correct row stays green); clicking an inner cell is **not** a miss, it only flashes `frameHint`. One clock covers both clicks. Values are exactly the table's (`NormalDist.tableValue`).
- Pool rules (`PageNormalGame.buildPool`): z = 0 is never asked (it appears twice: −0.00 and 0.00); `p2z`/`pct2z` only use values that appear in exactly one cell (38 duplicated tail values like 0.0003 / 0.9997 are excluded) so every question has a single correct cell.
- **Per-category clock** (owner's spec): `timeFor = max(minSeconds, startSeconds − stepSeconds × correct answers in that category)` → 60, 50, 40, 30, 20, 15. A wrong click or timeout costs a life and does **not** change that category's time. 3 lives; best score in `localStorage` (`normalGameBest`, try/catch).
- Timers stop when the page is replaced (`scoreEl.isConnected` check). Sounds via `SoundManager`.
- **Modes / routes**: `#/normal/game` = menu (timed card + practice cards); `#/normal/game/timed` = the timed game; `#/normal/game/<key>` = a **practice game** from `NORMAL_DIST.game.practice` (`z2p`, `p2z`, `p2z-type`). Practice = no clock, no lives, endless, shows "נכון X מתוך Y" + an exit button. Each practice entry has `cats` (which categories are asked) and `answer`, which **overrides** the category's answer mode: `'cell'`, `'headers'`, or `'type'` (type z into an input — correct only if `round(v·100) === zH`, sign included; non-numeric input only flashes `typeError`; table is reference-only, cell clicks ignored; ± button for phone keyboards). The breadcrumb's third crumb comes from `PageNormalGame.modeTitle(key)`.
- Tested in Node (pool vs independent `math.erf` table, uniqueness, percent text, timing sequence) and by scripted play in the browser.

## Definition modal

`Modal.open(defId)` (`js/core/modal.js`) fills `#modal-title`, `#modal-body` and — if `DEFINITIONS[defId].diagram` exists in `DIAGRAM_RENDERERS` — `#modal-diagram` (stacked under the text, max-width 260px; hidden via the `hidden` attribute when there is no diagram). Multi-word `@id@` markers must use underscores (`@ישרים_מקבילים@`), otherwise `findDefinitionId` falls to fuzzy matching and can resolve the wrong definition.

## Shared diagram helpers (`js/geometry/helpers.js`)

`DiagramHelpers` holds the SVG mark helpers that used to be copy-pasted into dozens of diagram files. **Use these; do not re-define them inline in a diagram file** (this supersedes the inline-helper snippets shown further down in this document — those remain correct as a description of the *visual rule*, not of where the code lives). They are pure `(args) => svgString`; behavior was extracted byte-for-byte.

| Helper | Signature |
|---|---|
| `rightAngle` | `(V, t1, t2, sq, color, strokeWidth)` |
| `chevQuad` | `(seg, n=1, shift=0, sz=10, gap=14, color, strokeWidth)` — parallel-mark chevrons (positional family) |
| `chevronOptions` | `(seg, {color, size, width, shift})` — options-object family (triangle-thales/midpoint files) |
| `chevHorizontal` | `(mx, my)` — fixed chevron for horizontal parallel lines |
| `fracFormula` | `(l1, L1, l2, L2, fy)` |
| `leftLabel` | `(p1, p2, text, offset, size, nx, ny)` — perpendicular label |
| `inwardLabel` | `(cx, cy, V, text, offset, size, nudgeY, nudgeX)` |
| `hTickMark` | `(p1, p2, n=1, color, len=9, width=3, gap=9)` |
| `sideLabelOut` | `(p1, p2, text, gcx, gcy, offset, size, dx=0, dy=0, color)` — label pushed outward from a center point |

Deliberate exceptions that keep a local `sideLabel`: `circle-tangent-quad.js` (pre-rounds coordinates to 1 decimal — not equivalent) and `trapezoid-midsegment-length.js` (perpendicular algorithm, a different function).

---

## What NOT to Add

- A second state object or router
- `onclick="..."` attributes in HTML strings inside template literals
- Fallback/legacy logic
- The `specialLinks` field on theorem items
- Hardcoded category counts or theorem counts (always derive from data)
- Inline `<script>` tags in `index.html`

---

## Adding Content (only `js/data/` changes needed)

**New theorem:** add `{ id, text }` to `THEOREMS[category].items`.

**New definition:** add `"key": { title, text }` to `DEFINITIONS`.

**New category:**
1. Add to `THEOREMS` in `theorems.js` with a `meta: { icon, label, detailLabel }` field — this is the only JS change needed; `theorems-menu.js`, `theorem-detail.js`, and `main.js` all read from it automatically
2. Add CSS color variable in `base.css` (e.g. `--category-newkey`)
3. Add `.cat-icon.newkey` in `theorems.css` and `.category-badge.newkey` in `components.css`

Existing categories: `angles`, `triangles`, `quadrilaterals`, `circles`.

---

## Geometry Diagrams

### Two-tier diagram system

**New diagrams → Template approach** (`js/geometry/templates/`)
- A template is a constraint-based geometry builder: it computes points from configuration, emits a `Scene` (list of typed elements), and self-registers via `TemplateRegistry.register('key', Template)`.
- `SceneRenderer.render(scene, opts)` converts a Scene to SVG. It maps semantic arc roles (`'equal-angle'`, `'supplementary-angle'`) to visual styles — templates never hard-code visual style.
- Template `build(config)` returns `{ viewport: {width, height}, elements: [{type, geo, role?, style?, text?}] }`.
- Supported element types: `'segment'`, `'arc'`, `'label'`, `'ticks'`, `'raw'` — the `'raw'` type passes `el.svg` (an SVG string) through unchanged, useful for chevrons and other complex shapes.

**Existing diagrams → Legacy approach** (`js/geometry/diagrams/`)
- Each file exports a `DiagramXxx` IIFE with `build()` + `render(cfg)` that directly calls `GeoRenderer.*` and returns an SVG string. No `Scene` object.
- These are being migrated to templates one-by-one; **do not create new legacy diagrams**.

### Attaching a diagram to a theorem or definition

1. Add `diagram: '<key>'` to the item in `js/data/theorems.js` or `js/data/definitions.js`.
2. Add `'<key>': cfg => DiagramXxx.render(cfg)` (legacy) or `cfg => SceneRenderer.render(TemplateRegistry.get('key').build(cfg), cfg)` (template) to `DIAGRAM_RENDERERS` in `js/pages/theorem-detail.js`.
3. Add the `<script>` tag in `index.html` in the correct section (templates block or legacy diagrams block).

No other files need to change.

### Layout convention (user preference — do not change)

When a theorem has a diagram, the detail card uses a **side-by-side layout**:
- Theorem text on the **right** (natural RTL reading side)
- Diagram on the **left**, fixed width 340 px
- On mobile (≤ 600 px) the layout stacks vertically

This is set via `.theorem-card.has-diagram` in `css/pages/theorems.css`.

### Diagram render options (parallel-transversal template)

The template-based version (`js/geometry/templates/parallel-transversal.js`) uses:

| Option | Default | Effect |
|---|---|---|
| `angleDeg` | 55 | transversal angle in degrees |
| `spacing` | 110 | perpendicular distance between parallel lines |
| `parallelAngle` | 0 | angle of the parallel lines themselves |
| `highlight` | `'alternate'` | which angle pair to mark — see `HIGHLIGHT_MAP` in the file |
| `showLineLabels` | true | show ℓ₁ / ℓ₂ labels |
| `showL1Label` | true | show ℓ₁ label on upper line (requires `showLineLabels: true`) |
| `showParallelMarks` | false | add orange chevron marks on both parallel lines |
| `width` / `height` | 500 / 320 | SVG viewport size |

`highlight` values: `alternate`, `alternate_left`, `corresponding_UR/LR/LL/UL`, `vertical_P1`, `vertical_P2`, `co_interior`, `co_interior_left`, `supplementary_P1`.

Arc visual style is determined by `SceneRenderer` via role → `ARC_ROLE_STYLES` map — no style flags in the template itself.

The legacy diagram (`js/geometry/diagrams/parallel-transversal.js`) has separate options (`lineLabels`, `angleLabels`, `angleValue`, `noLegs`); prefer the template for new work.

### Visual language rules for angle diagrams (do not deviate)

These rules apply to **all** angle diagrams and must be followed when adding new ones:

| Theorem type | Arc style | Labels | Formula |
|---|---|---|---|
| Angles that are **equal** | `noLegs` (fill + contour) | none | none |
| Angles that **sum to 180°** | `strokeOnly` (contour only) | α / β inside arc | `α + β = 180°` large bold red |
| Equal angles with same letter | same letter (α = α, not α/β) | — | — |

**Rules:**
1. **Equal angles** (corresponding, alternating) → `noLegs: true, strokeWidth: 2, fillOpacity: 0.20` — the shared fill signals equality. No labels, no formula.
2. **Supplementary pairs** (adjacent on line, co-interior) → `strokeOnly: true, strokeWidth: 2` + labels α/β inside arc + formula `α + β = 180°` at `size: 51, bold: true`.
3. **Label placement** — always **inside** the arc: `arcLabelPoint(arc, -arcR * 0.5)` — places the label at exactly 50% of the radius from the vertex, equidistant between vertex and arc. Never outside.
   - **Top vertex** (both sides diagonal, angle opens downward): no correction needed.
   - **Bottom vertex on horizontal base** (one side is the baseline): add `dy: -6` to lift the label clear of the baseline, and `dx: ±5` toward the interior of the angle.
   - **Different arc radii per vertex**: vertices with a horizontal base or a narrow angle need a larger `arcR` (e.g. 54) than top vertices (e.g. 42) to give the label breathing room.
   - **Label font size inside diagrams**: `size: 23` for angle labels inside the SVG (separate from formula text below).
4. **Equal-angle pairs** use the **same Greek letter** for both arcs (both α), not α and β.
5. **No tick marks** on parallel lines — `GeoRenderer.ticks()` is never called in diagram renderers.
6. **Highlight color** — always `#cc2222` (red). Passed as `cfg.color` from `theorem-detail.js`.
7. **SVG height** — increase when a large formula (size 51) is present; add ~60 px headroom (e.g. default 320 → 380).

### Label and marking rules (user preference — strictly enforced)

Labels and marks are added only when the user explicitly asks.

#### Angle bisector — two equal arcs at vertex

When a theorem states that a line **bisects an angle**, mark the two equal half-angles with matching red arc contours at the vertex:
```js
parts.push(GeoRenderer.angleArc(Geo.angleArc(V, P1, bisector, r), {color:red, strokeOnly:true, strokeWidth:2}));
parts.push(GeoRenderer.angleArc(Geo.angleArc(V, bisector, P2, r), {color:red, strokeOnly:true, strokeWidth:2}));
```
When the **same figure has three bisectors** (incenter theorem, c24), use concentric arcs — 1 at first vertex, 2 at second, 3 at third — with gap ~8px between concentric arcs.

#### Perpendicular bisector — right angle + halves

Mark each perpendicular bisector at the midpoint M of side PQ with:
1. **Right angle** (red `#cc2222`) at M, between the side direction and bisector direction
2. **Tick marks** (blue) on both half-segments PM and MQ — different count per side (1, 2, 3 for three sides)
3. **No dot** at M — the right angle mark is sufficient

#### Angles — three ways to mark:
| Method | When to use | How |
|---|---|---|
| **Greek letter** (α, β, γ, …) | When the angle needs a name in a formula | Red `#cc2222`, `size: 23`, inside the arc |
| **Arc contour only** | When showing equality/relationship without naming | Red `#cc2222`, `strokeOnly` or `noLegs` |
| **Right-angle square** | When the angle is exactly 90° | Two segments forming a small square — always red `#cc2222`, `width: 1.5`, square size `sq=16` (use 18 for larger diagrams) |

#### Sides — two ways to mark:
| Method | When to use | How |
|---|---|---|
| **Lowercase letter** (a, b, c, …) | When the side needs a name in a formula | Blue `#2D5FA6`, `size: 22–36`, pushed outward from centroid |
| **Tick mark** (⊥ short perpendicular line) | When showing that sides are equal, without naming | Blue `#2D5FA6`, short perpendicular line at the side's midpoint |

**Tick mark rules:**
- Use `GeoRenderer.ticks(segment, { count: N, color: '#2D5FA6', tickLen: 16, width: 2.5 })`
- When a diagram has **multiple equality groups**, each group gets a different tick count:
  - 1st group of equal sides → `count: 1` (one tick per side)
  - 2nd group of equal sides → `count: 2` (two ticks per side)
  - 3rd group of equal sides → `count: 3` (three ticks per side)
- All sides within the same equality group get the **same** tick count
- Tick color is always blue `#2D5FA6`
- Never mix tick marks and letter labels on the same side

Never mix: Greek letters for angles, Latin lowercase for sides. Never use red for sides or blue for angles.

---

## Theorem-to-diagram correspondence rules

These rules govern **what to mark and how**, based on the theorem's wording. Apply them consistently when creating or editing diagrams.

### Core principle: diagram shows GIVEN information only

The diagram marks **only** what the theorem states as given — never what needs to be proved. When two theorems share the same geometric figure but differ in what is given vs. what is to be proved, they get **separate diagram files** (e.g., `triangle-isosceles-apex-17.js`, `triangle-isosceles-apex-18.js`).

### Tick marks vs. letter labels on segments

| Theorem says… | Marking in diagram |
|---|---|
| Two sides are **equal** | Tick marks — same count per equality group (blue `#2D5FA6`, `tickLen:16`, `width:2.5`) |
| Sides are in a **ratio** (a/b = c/d) | Letter labels (a, b, c, d…) pushed outward from centroid — **no tick marks** |
| **Sum** of sides equals sum of other sides (a+c = b+d) | Different letter per side (a, b, c, d) — **no tick marks** — add formula below |

When letter labels are used (ratio or sum), add a formula below the diagram. For sums: plain bold text, size 34, color blue `#2D5FA6`; for ratios: fraction format (see fracFormula helper below).

### Fraction formula below the diagram

Used whenever the theorem states a proportion or ratio. Built as raw SVG inside the `parts` array using a reusable helper:

```js
function fracFormula(l1, L1, l2, L2, fy) {
  const c = '#2D5FA6', f = 34;
  return `<text x="210" y="${fy}" text-anchor="middle" font-size="${f}" font-weight="bold" fill="${c}" font-family="Assistant">${l1}</text>
<line x1="193" y1="${fy+14}" x2="227" y2="${fy+14}" stroke="${c}" stroke-width="2"/>
<text x="210" y="${fy+47}" text-anchor="middle" font-size="${f}" font-weight="bold" fill="${c}" font-family="Assistant">${L1}</text>
<text x="255" y="${fy+20}" text-anchor="middle" font-size="${f}" font-weight="bold" fill="${c}" font-family="Assistant">=</text>
<text x="300" y="${fy}" text-anchor="middle" font-size="${f}" font-weight="bold" fill="${c}" font-family="Assistant">${l2}</text>
<line x1="283" y1="${fy+14}" x2="317" y2="${fy+14}" stroke="${c}" stroke-width="2"/>
<text x="300" y="${fy+47}" text-anchor="middle" font-size="${f}" font-weight="bold" fill="${c}" font-family="Assistant">${L2}</text>`;
}
```

Key values:
- **Font size**: `f=34` for all formula text
- **Numerator baseline**: `fy`; **bar**: `fy+14`; **denominator baseline**: `fy+47` — the `+47` (not `+40`) gives breathing room below the bar
- **`fy` placement**: at least 55 px below the lowest diagram element (typically fy=320 when diagram content ends at ~265)
- **SVG height**: `fy + 80` minimum (e.g. height=375 when fy=320)
- **Formula order**: "main" ratio first — for similarity theorems, the side fraction comes before the auxiliary element: `a/A = h/H`, not `h/H = a/A`

#### Tall parentheses around fractions

When a formula needs parentheses around a full fraction (numerator + bar + denominator):
- Use font-size ~88, **no bold** (bold makes parens too thick)
- Baseline at `py = fy + 30` to vertically center the paren around the fraction height
- **RTL preference**: use `)` on the LEFT and `(` on the RIGHT — the curved opening faces the content

```js
const py = fy + 30;
`<text x="${x_left}"  y="${py}" font-size="88" fill="${color}" font-family="Assistant">)</text>`
`<text x="${x_right}" y="${py}" font-size="88" fill="${color}" font-family="Assistant">(</text>`
```

#### Exponent superscripts (²)

Place at `y = fy - 12` (above numerator baseline), `font-size=32`, bold, same color as the fraction:
```js
`<text x="${x}" y="${fy-12}" font-size="32" font-weight="bold" fill="${color}" font-family="Assistant">²</text>`
```

### Parallel lines → orange chevrons

When the theorem involves parallel lines, mark them with **orange chevron polylines** (roof/arrowhead shape, `#FF8C00`). Use a `chevron(seg, {color, size, width})` helper that generates a `<polyline>` centered on the segment. Never use tick marks for parallelism.

### Multiple groups of equal angles → concentric arcs

When a diagram has multiple distinct equality groups of angles (e.g., three different vertex angles in the angle-bisectors theorem), use **concentric strokeOnly arcs** — same logic as tick marks for sides:
- 1st equality group → 1 arc
- 2nd equality group → 2 concentric arcs
- 3rd equality group → 3 concentric arcs

All arcs in triangle diagrams use `strokeOnly: true, strokeWidth: 2` (contour only, no fill). The `noLegs` fill style is used only in the angles/parallel-lines category.

### Similarity diagrams — standard layout

All similarity theorem diagrams (triangles category, t33–t40) use this fixed layout:

| Element | Value |
|---|---|
| SVG width | 530 |
| SVG height | 310 (no formula) / 375 (one ratio formula) / larger for complex formulas |
| Large triangle | A1=(30,265), B1=(225,265), C1=(75,58) |
| Small triangle | A2=(335,265), B2=(462,265), C2=(365,131) |
| ∼ symbol | `Geo.point(265,182)`, size:68, red `#cc2222`, bold |
| Large triangle side labels | lowercase a/b/c, blue, size:28 |
| Small triangle side labels | uppercase A/B/C, blue, size:22 |
| All line segments | black `#1a1a1a` (not category color) |
| Angle arcs in triangles | `strokeOnly: true, strokeWidth: 2` (no noLegs fill) |

**Color added in this session**: purple `#7C3AED` for area labels (S₁, S₂) — distinct from blue (sides) and red (angles).

### Congruence theorems → ≅ symbol between triangles

Place a red `#cc2222`, bold, size-52 `≅` label centered horizontally between the two triangles:
```js
parts.push(GeoRenderer.label(Geo.point(midX, midY), '≅', {color:red, bold:true, size:52}));
```

### Text format markers for theorem text (`js/data/theorems.js`)

| Marker | Output | Use for |
|---|---|---|
| `{a/b}` | HTML fraction with bar | Proportion in theorem text |
| `~text~` | Blue `#2D5FA6`, bold, nowrap span | Wrapping a proportion expression (e.g. `~{a/b} = {c/d}~`) |
| `\n` | New line (`.text-line` block) | Separating formula from prose |

A `.text-line` that contains a `.frac-inline` is automatically centered and enlarged (1.4em) via CSS — so placing a proportion on its own line with `\n` makes it stand out as the theorem's key formula.

### Label placement — outward from centroid

For letter labels on triangle sides, push the label away from the triangle centroid:
```js
const cx=(A.x+B.x+C.x)/3, cy=(A.y+B.y+C.y)/3;
function sideLabel(p1,p2,text,gcx,gcy,size=22){
  const mx=(p1.x+p2.x)/2, my=(p1.y+p2.y)/2;
  const dx=mx-gcx, dy=my-gcy, len=Math.hypot(dx,dy);
  return GeoRenderer.label(Geo.point(mx+(dx/len)*24, my+(dy/len)*24), text, {color:blue,size,bold:true});
}
```
For segments on the **baseline** (e.g., BD and DC on BC), add `dx` corrections so labels don't overlap with the bisector or each other.

#### `leftLabel` / `rightLabel` for diagonal inner segments

The centroid-outward approach **fails** for inner segments (altitude, median, bisector) that pass near the centroid — the label ends up inside the triangle. Use perpendicular placement instead:

```js
function leftLabel(p1,p2,text,offset=20,size=22,nx=0,ny=0){
  const mx=(p1.x+p2.x)/2, my=(p1.y+p2.y)/2;
  const dx=p2.x-p1.x, dy=p2.y-p1.y, len=Math.hypot(dx,dy);
  return GeoRenderer.label(Geo.point(mx-(dy/len)*offset+nx, my+(dx/len)*offset+ny), text, {color:blue,size,bold:true});
}
```
- `leftLabel` places the label to the **left** of the direction p1→p2 (counter-clockwise rotation)
- Optional `nx, ny` nudge params for fine-tuning without changing offset
- For a **vertical altitude**, hardcode label position to the right of the segment: `Geo.point(C.x + 13, (C.y + H.y)/2)`

#### Subscript labels (S₁, S₂) in SVG

For area notation, use `<tspan>` for subscripts. Color: purple `#7C3AED`:
```js
`<text x="${x}" y="${y}" text-anchor="middle" font-size="44" font-weight="bold" fill="#7C3AED" font-family="Assistant">S<tspan dy="13" font-size="26">${sub}</tspan></text>`
```

---

## Circle diagram conventions

These rules apply to all diagrams in the `circles` category (c1–c27).

### What to mark — theorem wording signals the marking

| Theorem mentions… | What to draw | How |
|---|---|---|
| **Equal chords** (מיתרים שווים) | Chord lines in blue | `color:'#2D5FA6', width:2.5` — no tick marks |
| **Equal arcs** (קשתות שוות) | Arc highlights on circle | Red `#cc2222`, `stroke-width:4`, `stroke-linecap:round` — no chords |
| **Tangent** (משיק) | Right angle at tangency point | Red `#cc2222`, `stroke-width:2.5` |
| **Parallel lines in circle** | Orange chevrons | Same chevron helper as other categories |
| **Angle bisector** (חוצה זווית) | Two equal red arcs at vertex | `strokeOnly:true`, one per half-angle |
| **Perpendicular bisectors** (אנכים אמצעיים) | Right angle mark + tick marks on halves | Right angle at midpoint (red); halves get different tick counts (1,2,3 per side) |
| **Angle bisectors** (חוצי זוויות) | Concentric red arcs per vertex | 1 arc at vertex A, 2 at B, 3 at C |

### No angle labels in circle diagrams (c16 onward)

**Remove Greek letter labels** (α, β, …) from all circle diagrams from c16 onward. The arc contour alone signals equality. **Exception**: c25 (cyclic quadrilateral) keeps all four angle labels and formula, because the theorem names specific angle relationships.

### Inscribed angles — direction rule

When two inscribed angles subtend the same chord or arc, **both vertices must be on the same arc** (both on the major arc side). This ensures both angles "open" in the same direction — toward the chord from the same side.

### Construction points — remove unless essential

Only show dot markers (`GeoRenderer.point`) at **main vertices and circle center**. Remove dots at:
- Tangent points (נקודות השקה) — unless the point itself is the theorem's subject
- Midpoints where perpendicular bisectors meet sides
- Any other intermediate construction point

### Separate diagram keys for same-figure theorems

When two theorems share the same geometric figure but mark **different aspects** (e.g., c20 marks equal tangent lengths; c21 marks the angle bisector), give them **separate diagram keys** in `DIAGRAM_RENDERERS` and pass a distinguishing flag:

```js
'circle-two-tangents':      cfg => DiagramFoo.render(cfg),
'circle-two-tangents-c21':  cfg => DiagramFoo.render({...cfg, bisector: true}),
```

Update `theorems.js` to give the second theorem its own `diagram:` key.

### Formula below circle diagram

When a circle theorem has a formula (e.g., α + β = γ + δ = 180°, or a + c = b + d), place it below the circle:
- Font: `font-family="Assistant,sans-serif"`, bold
- Size: **34** (standard for all such formulas)
- Gap: at least 40 px from the bottom of the circle
- Color: red `#cc2222` for angle formulas; blue `#2D5FA6` for side/length formulas
- Always `direction="ltr"` on the `<text>` element

---

## Quadrilateral diagram conventions

These rules apply to all diagrams in the `quadrilaterals` category (q1–q29).

### Standard shape coordinates

Each quadrilateral type has fixed canonical coordinates. Use these — do not invent new ones.

| Shape | Coordinates |
|---|---|
| **Parallelogram / rhombus** | `A=(93,60), B=(327,60), C=(407,280), D=(173,280)` — all sides ≈234px (slant=80, height=220) |
| **Rectangle** | `A=(80,75), B=(420,75), C=(420,245), D=(80,245)` |
| **Square** | `A=(120,65), B=(360,65), C=(360,305), D=(120,305)` |
| **Rhombus rotated 45°** (q17 — diagonals equal → square) | `A=(250,50), B=(395,195), C=(250,340), D=(105,195)` — both diagonals 290px |
| **Kite (deltoid)** | `T=(245,40), R=(355,135), B=(245,385), L=(135,135)` — top sides ≈128px, bottom sides ≈228px (elongated vertically) |
| **Trapezoid (general)** | `TL=(150,80), TR=(280,80), BR=(465,255), BL=(70,255)` — asymmetric, right leg longer |
| **Trapezoid (wide, for angle labels)** | `TL=(90,80), TR=(320,80), BR=(465,255), BL=(50,255)` |
| **Isosceles trapezoid** | Symmetric legs — different shape, do not use general trapezoid coords |

**Rule**: all non-isosceles trapezoid diagrams use the general trapezoid shape above. Only diagrams that explicitly state "טרפז שווה שוקיים" use the isosceles shape.

### Chevron helper (parallelism marks)

Orange `#FF8C00`, `sz=7`, `stroke-width=2.5`. Two-pair parallelism: 1 chevron on one pair, 2 chevrons on the other.

```js
function chev(seg, n=1, shift=0) {
  const dx=seg.p2.x-seg.p1.x, dy=seg.p2.y-seg.p1.y, l=Math.hypot(dx,dy);
  const ux=dx/l, uy=dy/l, nx=-uy, ny=ux, sz=7, gap=11;
  const results=[];
  for(let i=0;i<n;i++){
    const off=(i-(n-1)/2)*gap;
    const cx=(seg.p1.x+seg.p2.x)/2+ux*(shift+off), cy=(seg.p1.y+seg.p2.y)/2+uy*(shift+off);
    results.push(`<polyline points="..." fill="none" stroke="${orange}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>`);
  }
  return results.join('\n');
}
```

- `n` — number of chevrons (1 = one pair, 2 = other pair)
- `shift` — moves chevron along the segment to avoid overlapping with tick marks or labels

### Right angle mark

Always red `#cc2222`, `stroke-width=2.5`. Use the `rightAngle(V, t1, t2, sq)` helper:

```js
function rightAngle(V, t1, t2, sq=16) {
  const d1=vn({x:t1.x-V.x,y:t1.y-V.y}), d2=vn({x:t2.x-V.x,y:t2.y-V.y});
  const p1={x:V.x+d1.x*sq, y:V.y+d1.y*sq};
  const p2={x:p1.x+d2.x*sq, y:p1.y+d2.y*sq};
  const p3={x:V.x+d2.x*sq, y:V.y+d2.y*sq};
  return `<polyline points="..." fill="none" stroke="${red}" stroke-width="2.5"/>`;
}
```

| Context | `sq` value |
|---|---|
| Rhombus / parallelogram (large diagram) | 22 |
| Standard quadrilateral | 16 |
| Small context (kite intersection) | 14–16 |

### Angle arcs in quadrilaterals

All arcs in quadrilateral diagrams use `strokeOnly: true, strokeWidth: 2` (contour only, no fill). The `noLegs` fill style is **only** used in the angles/parallel-lines category, never in quadrilaterals.

Concentric arcs for multiple equality groups — same rule as triangles:
- 1st group → 1 arc
- 2nd group → 2 concentric arcs (radii e.g. R1=34, R2=46)

### Diagonal lines

All diagonals are **solid**, never dashed. Color:
- **Black** `#1a1a1a`, `width:1.5` — when diagonals are auxiliary (not the theorem's subject)
- **Blue** `#2D5FA6`, `width:2` — when diagonals are the "given equal" elements (e.g., rectangle, isosceles trapezoid)

Never put tick marks on diagonals. Use blue color to signal equality between diagonals.

### Tick marks on diagonal (non-horizontal) legs

`GeoRenderer.ticks()` draws perpendicular to the segment — on a diagonal leg this looks tilted. When tick marks need to be **parallel to the bases** (e.g., midpoint marks on trapezoid legs), draw raw horizontal `<line>` elements instead:

```js
function hTick(p1, p2) {
  const mx=(p1.x+p2.x)/2, my=(p1.y+p2.y)/2;
  return `<line x1="${(mx-14).toFixed(1)}" y1="${my.toFixed(1)}" x2="${(mx+14).toFixed(1)}" y2="${my.toFixed(1)}" stroke="${blue}" stroke-width="3.5" stroke-linecap="round"/>`;
}
```

Use `hTick` whenever equal-halves marks appear on diagonal trapezoid legs (q28, q29).

### Trapezoid angle labels → `inwardLabel`

When a theorem labels angles with Greek letters (e.g., α, β, 180−α), place labels by pushing from vertex toward centroid:

```js
const cx=(TL.x+TR.x+BR.x+BL.x)/4, cy=(TL.y+TR.y+BR.y+BL.y)/4;
function inwardLabel(V, text, offset=38, size=22, nudgeY=0) {
  const dx=cx-V.x, dy=cy-V.y, len=Math.hypot(dx,dy);
  const x=(V.x+(dx/len)*offset).toFixed(1), y=(V.y+(dy/len)*offset+nudgeY).toFixed(1);
  return `<text x="${x}" y="${y}" text-anchor="middle" dominant-baseline="middle"
    font-family="Assistant,Arial,sans-serif" font-weight="bold" font-size="${size}"
    fill="${red}" direction="ltr">${text}</text>`;
}
```

**Critical**: always add `direction="ltr"` to SVG text with math expressions like "180 - α". Without it, RTL page direction reverses the string to "α - 180".

Fine-tuning per vertex in trapezoid:
- Bottom vertices (BL, BR): `offset=38, size=24` — no nudge
- Top vertices (TL, TR): `offset=36, size=20, nudgeY=-3` to `-10` — smaller because the top base is shorter

### Inline fraction near a segment

For theorems where the formula belongs visually on a segment (not below the diagram), embed it as raw SVG text+line directly in the SVG:

```js
const fx = 205; // x center of fraction
const font = `font-family="Assistant,Arial,sans-serif" font-weight="bold" font-size="20" fill="${blue}"`;
parts.push(`<text x="${fx}" y="134" text-anchor="middle" ${font}>a+b</text>`);
parts.push(`<line x1="${fx-22}" y1="141" x2="${fx+22}" y2="141" stroke="${blue}" stroke-width="1.8"/>`);
parts.push(`<text x="${fx}" y="161" text-anchor="middle" ${font}>2</text>`);
```

Key measurements: numerator baseline → bar `+7px` → denominator `+27px`. Font-size 20 for compact inline fractions (vs. 34 for standalone formula below diagram).

---

## RTL / Hebrew

- `html` has `dir="rtl"` and `lang="he"` — do not override per-element
- Fonts: `Assistant` (UI), `Frank Ruhl Libre` (headings/theorem text)
- Hover transforms use `translateX(-2px)` (RTL direction)
- The header back button's arrow points **right** (owner's request) — the SVG is drawn that way, no rotation
- All text search and URL encoding must handle Hebrew Unicode correctly
