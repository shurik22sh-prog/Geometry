// js/utils/quiz.js — question-building code shared by the learning games (PageLearning)
// and "בואו נלמד" (PageLetsLearn), so a fix to how a question is built applies to both.

const Quiz = (() => {

  function shuffle(arr) {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  const pickOne = arr => arr[Math.floor(Math.random() * arr.length)];

  // Links/underscores stripped, no HTML yet — safe to measure/cut by character length.
  function plainText(text) {
    return Parser.stripLinks(text).replace(/_/g, ' ');
  }

  // Formula formatting ({a/b}, ~text~) applied on top of plainText, matching how the
  // same markers render in the full theorem sentence (Parser.parseText).
  function cleanText(text) {
    return Parser.parseFormulas(plainText(text));
  }

  // Truncates the plain text first, then converts formulas — so a cut can never land
  // in the middle of generated HTML (e.g. slicing a <span class="frac"> tag in half).
  function truncate(text, max = 110) {
    const t = plainText(text);
    const cut = t.length > max ? t.substring(0, max) + '…' : t;
    return Parser.parseFormulas(cut);
  }

  // A theorem's forward and converse phrasings ("…וההפך: …") as separate statements.
  function theoremClauses(rawText) {
    return cleanText(rawText).split(/\s*וההפך:\s*/).map(s => s.trim()).filter(Boolean);
  }
  const pickTheoremText = rawText => pickOne(theoremClauses(rawText));

  // Topic level of a theorem / Game 2 scenario source (THEOREM_LEVELS in game-levels.js).
  function levelOf(categoryKey, subcat) {
    return THEOREM_LEVELS.subcats[`${categoryKey}/${subcat}`] ?? THEOREM_LEVELS.categories[categoryKey];
  }

  // ── Diagrams ─────────────────────────────────────────────────────────────────
  const hasDiagram = key => !!(key && DIAGRAM_RENDERERS[key]);
  const diagram = key => hasDiagram(key) ? DIAGRAM_RENDERERS[key]({ color: '#cc2222' }) : '';

  // Game 2 shapes aren't attached to any theorem, so they have their own map.
  const GAME2_RENDERERS = {
    'game2-parallelogram':  () => DiagramGame2Parallelogram.render({}),
    'game2-isosceles':      () => DiagramGame2Isosceles.render({}),
    'game2-rectangle':      () => DiagramGame2Rectangle.render({}),
    'game2-right-triangle': () => DiagramGame2RightTriangle.render({}),
    'game2-rhombus':        () => DiagramGame2Rhombus.render({}),
    // template-based (new diagrams use templates, not legacy files)
    'game2-parallel':       () => scene('parallel-transversal', {
                                    highlight: 'none', showLineLabels: false, showParallelMarks: true }),
    'game2-triangle':       () => scene('triangle', {}),
    'game2-midsegment':     () => scene('triangle', { midsegment: true }),
  };
  function scene(templateKey, config) {
    return SceneRenderer.render(TemplateRegistry.get(templateKey).build(config), {});
  }
  const game2Diagram = key => GAME2_RENDERERS[key] ? GAME2_RENDERERS[key]() : '';

  // ── Game 1 — theorem from its diagram ────────────────────────────────────────
  // Three distractors from `pool`, same category first.
  function theoremDistractors(correct, pool) {
    const sameCat  = pool.filter(t => t.categoryKey === correct.categoryKey && t !== correct);
    const otherCat = pool.filter(t => t.categoryKey !== correct.categoryKey);
    const from = sameCat.length >= 3 ? sameCat : [...sameCat, ...otherCat];
    const picked = shuffle(from).slice(0, 3);
    return picked.length === 3 ? picked : null;
  }

  // ── Game 2 — all true statements for a shape ─────────────────────────────────
  // The true statements come live from THEOREMS (never stored in game2.js).
  // correctSource.only (optional) = the theorem ids that follow from the shape itself — an explicit
  // list, so it counts even theorems without a diagram of their own; without it, the topic's theorems
  // that have a diagram. correctSource.forwardOnly = never the converse ("וההפך:") phrasing.
  function scenarioTheorems(scenario) {
    const { categoryKey, subcat, only } = scenario.correctSource;
    return ALL_THEOREMS.filter(t => t.categoryKey === categoryKey && t.subcat === subcat
      && (only ? only.includes(t.id) : hasDiagram(t.diagram)));
  }

  // A true statement about the shape: one phrasing of the theorem, as the scenario allows.
  const scenarioStatement = (scenario, t) =>
    scenario.correctSource.forwardOnly ? theoremClauses(t.text)[0] : pickTheoremText(t.text);

  function game2Statements(scenario) {
    const theorems = scenarioTheorems(scenario);
    if (!theorems.length) return null;
    const totalCount = 8 + Math.floor(Math.random() * 8); // 8–15
    // at least 3 false statements, even when a shape has many true ones (the general triangle has 10)
    const numFalse = Math.max(3, totalCount - theorems.length);
    const falseSubset = shuffle(scenario.falseStatements).slice(0, numFalse);
    return shuffle([
      ...theorems.map(t => ({ text: scenarioStatement(scenario, t), isCorrect: true, theoremId: t.id })),
      ...falseSubset.map(text => ({ text, isCorrect: false })),
    ]);
  }

  const theoremById = id => ALL_THEOREMS.find(t => t.id === id);

  return {
    shuffle, pickOne, plainText, cleanText, truncate, theoremClauses, pickTheoremText, levelOf,
    hasDiagram, diagram, game2Diagram, theoremDistractors, scenarioTheorems, scenarioStatement, game2Statements, theoremById,
  };
})();
